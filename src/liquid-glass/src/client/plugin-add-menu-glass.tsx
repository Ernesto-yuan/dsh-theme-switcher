import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { GlassButton } from '../../vendor/liquid-glass'
import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuTrigger,
  GlassDropdownMenuItem,
} from '../../vendor/liquid-glass/glass-dropdown-menu'
import { ChevronDownIcon, DownloadIcon } from './icons'

type AddPluginMenuOwner = {
  readonly t?: (key: string) => unknown
  readonly renderSlot?: (name: string, ownerProps: Record<string, unknown>) => ReactNode
}

type AddPluginScene = {
  readonly group: HTMLElement
  readonly primary: HTMLButtonElement
  readonly more: HTMLButtonElement
  readonly primaryHtml: string
  readonly primaryLabel: string
  readonly moreLabel: string
  readonly moreWidth: number
  readonly height: number
  readonly gap: number
  readonly disabled: boolean
  readonly owner: AddPluginMenuOwner | null
}

function readAddPluginOwner(button: HTMLButtonElement): AddPluginMenuOwner | null {
  const fiberKey = Object.getOwnPropertyNames(button).find(key => key.startsWith('__reactFiber$'))
  if (fiberKey === undefined) return null
  let fiber = (button as unknown as Record<string, unknown>)[fiberKey] as {
    return?: unknown
    memoizedProps?: Record<string, unknown>
  } | null
  for (let depth = 0; depth < 30 && fiber !== null && fiber !== undefined; depth += 1) {
    const props = fiber.memoizedProps
    if (props !== null && props !== undefined
      && typeof props.openInstall === 'function'
      && typeof props.renderSlot === 'function'
      && typeof props.t === 'function') {
      return props as AddPluginMenuOwner
    }
    fiber = fiber.return as typeof fiber
  }
  return null
}

function label(owner: AddPluginMenuOwner | null, key: string, fallback: string): string {
  try {
    const value = owner?.t?.(key)
    return typeof value === 'string' && value.length > 0 ? value : fallback
  } catch {
    return fallback
  }
}

/**
 * The plugin page's split Add action gets two separate glass controls: the
 * primary install action and a chevron that opens the official GlassDropdownMenu.
 * The source buttons keep their layout and state; the overlay only presents
 * them. The "create plugin" row is still rendered by its slot owner.
 */
export function PluginAddMenuGlass({ surface, tint }: {
  surface: 'hybrid' | 'liquid' | 'frosted'
  tint: number
}) {
  const [scene, setScene] = useState<AddPluginScene | null>(null)
  const [open, setOpen] = useState(false)
  const source = useRef<HTMLDivElement>(null)
  const [actions, setActions] = useState<HTMLButtonElement[]>([])
  // Let contributed actions retain their own state and callbacks. Only their
  // visual children are mirrored; one SDK item owns keyboard and pointer input.
  useLayoutEffect(() => {
    const container = source.current
    if (!open || !container) {
      setActions([])
      return
    }
    const sync = () => setActions(Array.from(container.querySelectorAll<HTMLButtonElement>('button[role="menuitem"]')))
    const observer = new MutationObserver(sync)
    observer.observe(container, { childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ['disabled', 'aria-disabled'] })
    sync()
    return () => observer.disconnect()
  }, [open])

  useEffect(() => {
    let raf = 0
    const hidden = new Map<HTMLButtonElement, { opacity: string; pointerEvents: string }>()
    const positioned = new Map<HTMLElement, string>()

    const restore = (): void => {
      for (const [button, previous] of hidden) {
        if (!button.isConnected) continue
        button.style.opacity = previous.opacity
        button.style.pointerEvents = previous.pointerEvents
      }
      hidden.clear()
      for (const [element, previous] of positioned) {
        if (element.isConnected) element.style.position = previous
      }
      positioned.clear()
    }

    const measure = (): void => {
      raf = 0
      const group = document.querySelector<HTMLElement>('[class*="_addGroup"]')
      const primary = group?.querySelector<HTMLButtonElement>('button[class*="_addPrimary"]') ?? null
      const more = group?.querySelector<HTMLButtonElement>('button[class*="_addMore"]') ?? null
      if (group === null || primary === null || more === null) {
        setScene(null)
        return
      }
      const rect = group.getBoundingClientRect()
      const primaryRect = primary.getBoundingClientRect()
      const moreRect = more.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) {
        setScene(null)
        return
      }
      for (const button of [primary, more]) {
        if (!hidden.has(button)) {
          hidden.set(button, {
            opacity: button.style.opacity,
            pointerEvents: button.style.pointerEvents,
          })
        }
        button.style.setProperty('opacity', '0', 'important')
        button.style.setProperty('pointer-events', 'none', 'important')
      }
      if (!positioned.has(group)) {
        positioned.set(group, group.style.position)
        if (window.getComputedStyle(group).position === 'static') group.style.position = 'relative'
      }
      const next: AddPluginScene = {
        group,
        primary,
        more,
        primaryHtml: primary.innerHTML,
        primaryLabel: primary.getAttribute('aria-label') ?? '',
        moreLabel: more.getAttribute('aria-label') ?? '',
        moreWidth: Math.round(moreRect.width),
        height: Math.round(rect.height),
        gap: Math.min(8, Math.max(0, Math.round(primaryRect.width) - 60)),
        disabled: more.disabled,
        owner: readAddPluginOwner(primary) ?? readAddPluginOwner(more),
      }
      setScene(previous => {
        if (previous === null) return next
        if (previous.group === next.group
          && previous.primary === next.primary
          && previous.more === next.more
          && previous.primaryHtml === next.primaryHtml
          && previous.primaryLabel === next.primaryLabel
          && previous.moreLabel === next.moreLabel
          && previous.moreWidth === next.moreWidth
          && previous.height === next.height
          && previous.gap === next.gap
          && previous.disabled === next.disabled
          && previous.owner === next.owner) return previous
        return next
      })
    }

    const schedule = (): void => {
      if (raf === 0) raf = requestAnimationFrame(measure)
    }

    schedule()
    const poll = window.setInterval(schedule, 600)
    const portals = new MutationObserver(schedule)
    portals.observe(document.body, { childList: true })
    window.addEventListener('resize', schedule)
    return () => {
      if (raf !== 0) cancelAnimationFrame(raf)
      window.clearInterval(poll)
      portals.disconnect()
      window.removeEventListener('resize', schedule)
      restore()
    }
  }, [])

  useEffect(() => {
    if (scene === null) setOpen(false)
  }, [scene])

  const close = useCallback((): void => { setOpen(false) }, [])
  const owner = scene?.owner ?? null
  const installLabel = label(owner, 'installExisting', '安装第三方插件')
  const installDescription = label(owner, 'installExistingDescription', '支持 npm 包、Git 仓库和本地目录')
  const slotActions = open && owner !== null && owner.renderSlot !== undefined
    ? owner.renderSlot('plugins.add.actions', { onDismiss: close })
    : null

  if (scene === null) return null

  return createPortal((
    <div
      className="lg-add-plugin-skins"
      style={{ position: 'absolute', inset: 0, gap: scene.gap }}
    >
      <div className="lg-add-plugin-primary">
        <GlassButton
          size="sm"
          pull={false}
          material="tinted"
          surface={surface}
          tint={tint}
          disabled={scene.primary.disabled}
          aria-label={scene.primaryLabel === '' ? undefined : scene.primaryLabel}
          className="lg-glass-skin-button lg-glass-skin-primary"
          onMouseDown={(event) => { event.preventDefault(); event.stopPropagation() }}
          onPointerDown={(event) => { event.stopPropagation() }}
          onClick={() => { scene.primary.click() }}
        >
          <span
            className="lg-glass-skin-content"
            dangerouslySetInnerHTML={{ __html: scene.primaryHtml }}
          />
        </GlassButton>
      </div>
      <div className="lg-add-plugin-more" style={{ inlineSize: scene.moreWidth }}>
        <div hidden inert ref={source} style={{ display: 'none' }}>{slotActions}</div>
        <GlassDropdownMenu
          open={open}
          onOpenChange={(next: boolean) => { setOpen(next) }}
          tempo="quick"
          surface={surface}
        >
          <GlassDropdownMenuTrigger
            className="lg-glass-skin-button lg-add-plugin-trigger"
            aria-label={scene.moreLabel === '' ? undefined : scene.moreLabel}
            disabled={scene.disabled}
          >
            <ChevronDownIcon />
          </GlassDropdownMenuTrigger>
          <GlassDropdownMenuContent
            className="lg-add-plugin-popover lg-add-plugin-menu"
            side="bottom"
            align="end"
            sideOffset={8}
          >
            <GlassDropdownMenuItem
                className="lg-add-plugin-item"
                onSelect={() => {
                  setOpen(false)
                  scene.primary.click()
                }}
              >
                <span className="lg-add-plugin-item-icon" aria-hidden="true"><DownloadIcon /></span>
                <span className="lg-add-plugin-item-copy">
                  <span>{installLabel}</span>
                  <span className="lg-add-plugin-item-description">{installDescription}</span>
                </span>
            </GlassDropdownMenuItem>
            {actions.map((action, index) => (
              <GlassDropdownMenuItem
                key={index}
                disabled={action.disabled || action.getAttribute('aria-disabled') === 'true'}
                label={action.textContent ?? ''}
                onSelect={() => { if (action.isConnected) action.click() }}
              >
                <span className="lg-contributed-action" ref={node => {
                  if (node) node.replaceChildren(...Array.from(action.childNodes, child => child.cloneNode(true)))
                }} />
              </GlassDropdownMenuItem>
            ))}
          </GlassDropdownMenuContent>
        </GlassDropdownMenu>
      </div>
    </div>
  ), scene.group)
}
