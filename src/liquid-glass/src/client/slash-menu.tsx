import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type ComponentType,
} from 'react'
import { createMenuController } from '@ui-sdk/react/menu'

import {
  GlassMenu,
  GlassMenuContent,
  GlassMenuItem,
  GlassMenuTrigger,
} from '../../vendor/liquid-glass/glass-menu'
import { IconChevronRightOutlineRegular as ChevronRightIcon, ReferenceIconRegular } from '@deepseek-ai/dsh-client-ui-primitives/client'
import { useGlassSettings } from './settings'

type Candidate = {
  name: string
  label?: string
  description?: string
  section?: string
  drill?: boolean
  icon?: string | ComponentType<{ size?: number }>
}

type MenuState = {
  open: boolean
  highlight: { source: string; index: number } | null
  groups: readonly {
    source: string
    showGroupTitle?: boolean
    status: 'pending' | 'ready'
    items: readonly Candidate[]
  }[]
}

type Crumb = { label: string; value: string; current?: boolean }

type Snapshot<T> = {
  subscribe: (listener: () => void) => () => void
  getSnapshot: () => T
}

/** The injected face of the built-in slash-menu slot. */
export type SlashMenuProps = {
  menu: Snapshot<MenuState>
  headers: Snapshot<ReadonlyMap<string, readonly Crumb[]>>
  onPick: (source: string, index: number, action?: 'pick' | 'drill') => void
  onHover: (source: string, index: number) => void
  onCrumb: (source: string, index: number) => void
  onDismiss: () => void
  t: (key: string) => string
}

function optionId(source: string, index: number): string {
  return `dsh-lg-slash-option-${source}-${index}`
}

function CandidateGlyph({ icon }: { icon: NonNullable<Candidate['icon']> }) {
  if (typeof icon === 'string') {
    return <ReferenceIconRegular kind={icon} size={14} />
  }
  const Icon = icon
  return <Icon size={14} />
}

/**
 * Replaces the built-in slash-menu layer with the same candidate state machine
 * and keyboard ownership, but an official GlassMenu surface. The menu is
 * non-modal with no auto focus: the editor keeps ownership of typing, arrows,
 * Enter and Escape. Rows report hover/selection back to Harness through its
 * existing onPick/onHover callbacks.
 */
export function SlashMenu({ menu, headers, onPick, onHover, onCrumb, onDismiss, t }: SlashMenuProps) {
  const settings = useGlassSettings()
  const state = useSyncExternalStore(
    listener => menu.subscribe(listener),
    () => menu.getSnapshot(),
  )
  const crumbs = useSyncExternalStore(
    listener => headers.subscribe(listener),
    () => headers.getSnapshot(),
  )
  const highlight = state.open ? state.highlight : null

  useEffect(() => {
    if (highlight === null) return
    const element = document.getElementById(optionId(highlight.source, highlight.index))
    if (element !== null && typeof element.scrollIntoView === 'function') {
      element.scrollIntoView({ block: 'nearest' })
    }
  }, [highlight])

  const anchor = useRef<HTMLSpanElement>(null)
  const controller = useMemo(() => createMenuController(), [])
  const wasOpen = useRef(false)
  useEffect(() => {
    if (state.open && !wasOpen.current) controller.open({ focus: 'none' })
    else if (!state.open && wasOpen.current) controller.close()
    wasOpen.current = state.open
  }, [controller, state.open])

  if (!state.open) return null

  const composer = anchor.current?.closest<HTMLElement>('[data-composer-card]') ?? document.querySelector<HTMLElement>('[data-composer-card]')
  const width = composer?.getBoundingClientRect().width ?? 0

  const pick = (source: string, index: number) => {
    const owner = anchor.current?.closest('[data-composer-card]') ?? composer
    const editor = owner?.querySelector<HTMLElement>('[data-composer-input][contenteditable="true"]')
    const before = editor?.querySelector('[data-composer-command]')
    onPick(source, index)
    if (!editor) return
    // Lexical mounts a command as a non-editable inline node. Place the caret
    // after that node, outside the decorator and before any trailing line break.
    requestAnimationFrame(() => {
      const chip = editor.querySelector('[data-composer-command]')
      if (!editor.isConnected || !chip || chip === before || !chip.parentNode) return
      if (document.activeElement !== document.body && document.activeElement !== editor &&
          !document.activeElement?.closest('.lg-command-menu, .lg-command-anchor')) return
      const selection = window.getSelection()
      if (!selection || !selection.isCollapsed) return
      editor.focus({ preventScroll: true })
      const range = document.createRange()
      range.setStartAfter(chip)
      range.collapse(true)
      selection.removeAllRanges()
      selection.addRange(range)
    })
  }

  return (
    <GlassMenu
      controller={controller}
      onOpenChange={(next: boolean, details?: { reason?: string }) => {
        if (next || details?.reason === 'focus-out') return
        onDismiss()
      }}
      tempo="quick"
      surface={settings.surface}
      modal={false}
    >
      <GlassMenuTrigger
        className="lg-command-anchor"
        aria-hidden="true"
        tabIndex={-1}
      ><span ref={anchor} /></GlassMenuTrigger>
      <GlassMenuContent
        className="lg-command-menu"
        finalFocus="none"
        side="top"
        align="start"
        sideOffset={8}
        style={width > 0 ? { width } : undefined}
      >
        {state.groups.map((group) => {
          const trail = crumbs.get(group.source)
          if (trail === undefined) return null
          return (
            <nav key={group.source} className="lg-command-crumbs" aria-label={t('crumbs.aria')}>
              {trail.map((crumb, index) => (
                <Fragment key={`${String(index)}-${crumb.value}`}>
                  {index > 0 && (
                    <span className="lg-command-crumb-separator" aria-hidden="true">
                      <ChevronRightIcon />
                    </span>
                  )}
                  <button
                    type="button"
                    className="lg-command-crumb"
                    aria-current={crumb.current === true ? 'location' : undefined}
                    disabled={crumb.current === true}
                    onMouseDown={(event) => {
                      event.preventDefault()
                      onCrumb(group.source, index)
                    }}
                  >
                    {crumb.label}
                  </button>
                </Fragment>
              ))}
            </nav>
          )
        })}
        <div
          className="lg-command-viewport"
          role="listbox"
          aria-label={t('suggestions.aria')}
          aria-activedescendant={highlight !== null ? optionId(highlight.source, highlight.index) : undefined}
        >
          {state.groups.map(group => (group.status === 'ready' && group.items.length === 0)
            ? null
            : (
              <Fragment key={group.source}>
                {group.showGroupTitle === false || group.items.some(item => item.section !== undefined)
                  ? null
                  : <div className="lg-command-group-title" role="presentation">{t(group.source)}</div>}
                {group.status === 'pending' && group.items.length === 0
                  ? (
                    <div role="status" aria-label={t('loading')}>
                      <div className="lg-command-skeleton"><span style={{ width: '32%' }} /></div>
                      <div className="lg-command-skeleton"><span style={{ width: '48%' }} /></div>
                    </div>
                  )
                  : group.items.map((item, index) => {
                    const active = highlight !== null
                      && highlight.source === group.source
                      && highlight.index === index
                    return (
                      <Fragment key={optionId(group.source, index)}>
                        {item.section !== undefined && item.section !== group.items[index - 1]?.section
                          ? <div className="lg-command-section-title" role="presentation">{item.section}</div>
                          : null}
                        <GlassMenuItem
                          id={optionId(group.source, index)}
                          aria-selected={active}
                          data-active={active ? '' : undefined}
                          className="lg-command-item"
                          onMouseDown={(event) => { event.preventDefault() }}
                          onSelect={() => { pick(group.source, index) }}
                          onMouseMove={active ? undefined : () => { onHover(group.source, index) }}
                        >
                          {item.icon !== undefined && (
                            <span className="lg-command-item-icon" aria-hidden="true">
                              <CandidateGlyph icon={item.icon} />
                            </span>
                          )}
                          <span className="lg-command-item-name">{item.label ?? item.name}</span>
                          {item.label !== undefined && item.label.toLowerCase() !== item.name.toLowerCase() && (
                            <span className="lg-command-item-alias">{item.name}</span>
                          )}
                          {item.description !== undefined && (
                            <span className="lg-command-item-description">{item.description}</span>
                          )}
                          {item.drill === true && (
                            <span
                              role="button"
                              className="lg-command-drill"
                              aria-label={t('drill.aria')}
                              onMouseDown={(event) => {
                                event.preventDefault()
                                event.stopPropagation()
                                onPick(group.source, index, 'drill')
                              }}
                              onClick={(event) => { event.stopPropagation() }}
                            >
                              <ChevronRightIcon />
                            </span>
                          )}
                        </GlassMenuItem>
                      </Fragment>
                    )
                  })}
              </Fragment>
            ))}
        </div>
      </GlassMenuContent>
    </GlassMenu>
  )
}
