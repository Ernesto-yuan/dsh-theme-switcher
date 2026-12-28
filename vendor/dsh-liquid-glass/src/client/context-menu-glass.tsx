import { Fragment, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { createMenuController } from '@ui-sdk/react/menu'
import {
  GlassMenu,
  GlassMenuContent,
  GlassMenuItem,
  GlassMenuSeparator,
  GlassMenuSub,
  GlassMenuSubContent,
  GlassMenuSubTrigger,
  GlassMenuTrigger,
} from '../../vendor/liquid-glass/glass-menu'
import { LiveGlass } from './live-glass'
import { useGlassSettings } from './settings'

/** The part of the ContextMenus client service this renderer needs. */
export type ContextMenusFace = {
  active: { subscribe: (listener: () => void) => () => void; getSnapshot: () => unknown }
  resolve: (target: unknown) => ContextResolution
  close: () => void
}

type ContextResolution = {
  source: { subscribe: (listener: () => void) => () => void; getSnapshot: () => readonly MenuAction[] }
  select: (id: string) => void
  dispose: () => void
}

type MenuAction = {
  readonly id: string
  readonly label: string
  readonly disabled?: boolean
  readonly danger?: boolean
  readonly separatorBefore?: boolean
  readonly icon?: { readonly key: string; readonly src?: string }
  readonly children?: readonly MenuAction[]
}

function ActionIcon({ action, icons }: {
  action: MenuAction
  icons: Readonly<Record<string, string>>
}) {
  const src = action.icon?.src
  if (src !== undefined && src !== '') {
    return (
      <span className="lg-context-icon" aria-hidden="true">
        <img src={src} width={14} height={14} alt="" draggable={false} />
      </span>
    )
  }
  const icon = icons[action.label]
  return icon === undefined
    ? null
    : <span className="lg-context-icon" aria-hidden="true" dangerouslySetInnerHTML={{ __html: icon }} />
}

function ActionItems({ actions, onSelect, icons }: {
  actions: readonly MenuAction[]
  onSelect: (action: MenuAction) => void
  icons: Readonly<Record<string, string>>
}) {
  return (
    <>
      {actions.map(action => (
        <Fragment key={action.id}>
          {action.separatorBefore ? <GlassMenuSeparator /> : null}
          {action.children !== undefined && action.children.length > 0
            ? (
                <GlassMenuSub>
                  <GlassMenuSubTrigger disabled={action.disabled}>
                    <span className="lg-context-item-content">
                      <ActionIcon action={action} icons={icons} />
                      <span>{action.label}</span>
                    </span>
                  </GlassMenuSubTrigger>
                  <GlassMenuSubContent className="lg-context-submenu">
                    <ActionItems actions={action.children} onSelect={onSelect} icons={icons} />
                  </GlassMenuSubContent>
                </GlassMenuSub>
              )
            : (
                <GlassMenuItem
                  disabled={action.disabled}
                  className={action.danger === true ? 'lg-context-item-danger' : undefined}
                  onSelect={() => { onSelect(action) }}
                >
                  <span className="lg-context-item-content">
                    <ActionIcon action={action} icons={icons} />
                    <span data-lg-context-id={action.id}>{action.label}</span>
                  </span>
                </GlassMenuItem>
              )}
        </Fragment>
      ))}
    </>
  )
}

function findLeaf(actions: readonly MenuAction[], id: string): MenuAction | null {
  for (const action of actions) {
    if (action.id === id && (action.children === undefined || action.children.length === 0)) return action
    if (action.children !== undefined) {
      const found = findLeaf(action.children, id)
      if (found !== null) return found
    }
  }
  return null
}

/**
 * The official GlassMenu presentation of the Harness context menus.
 * Owns no actions of its own: it renders the same ContextMenus contributions
 * and runs their existing select callbacks.
 */
export function ContextMenuGlass({ contextMenus }: { contextMenus: ContextMenusFace }) {
  const settings = useGlassSettings()
  const active = useSyncExternalStore(
    listener => contextMenus.active.subscribe(listener),
    () => contextMenus.active.getSnapshot(),
  ) as { readonly kind?: string } | null
  const supported = active?.kind !== undefined &&
    ['session', 'workspace', 'image', 'file', 'directory', 'url', 'tab'].includes(active.kind)
  const [resolution, setResolution] = useState<ContextResolution | null>(null)
  const [actions, setActions] = useState<readonly MenuAction[]>([])
  const [point, setPoint] = useState({ x: 0, y: 0 })
  const [icons, setIcons] = useState<Readonly<Record<string, string>>>({})
  const [glassMounted, setGlassMounted] = useState(false)
  const pointRef = useRef({ x: 0, y: 0 })
  const controller = useMemo(() => createMenuController(), [])
  const ready = active !== null && supported && resolution !== null && actions.length > 0
  const wasOpen = useRef(false)

  useEffect(() => {
    const remember = (event: PointerEvent | MouseEvent): void => {
      pointRef.current = { x: event.clientX, y: event.clientY }
    }
    document.addEventListener('pointerdown', remember, true)
    document.addEventListener('contextmenu', remember, true)
    document.addEventListener('click', remember, true)
    return () => {
      document.removeEventListener('pointerdown', remember, true)
      document.removeEventListener('contextmenu', remember, true)
      document.removeEventListener('click', remember, true)
    }
  }, [])

  useEffect(() => {
    if (active === null || !supported) return
    // A plugin reload or keyboard invocation can precede any pointer event.
    const native = document.querySelector<HTMLElement>('[data-menu-material]')?.getBoundingClientRect()
    setPoint(pointRef.current.x || pointRef.current.y || !native
      ? pointRef.current
      : { x: native.left, y: native.top })
    const next = contextMenus.resolve(active)
    setResolution(next)
    setActions(next.source.getSnapshot())
    const unsubscribe = next.source.subscribe(() => { setActions(next.source.getSnapshot()) })
    return () => {
      unsubscribe()
      next.dispose()
    }
  }, [active, supported, contextMenus])

  useEffect(() => {
    if (ready) setGlassMounted(true)
  }, [ready])

  useEffect(() => {
    if (!ready) return
    document.documentElement.setAttribute('data-lg-context-menu', '')
    return () => { document.documentElement.removeAttribute('data-lg-context-menu') }
  }, [ready])

  useEffect(() => {
    if (!supported) return
    const collect = (): void => {
      const found: Record<string, string> = {}
      for (const element of document.querySelectorAll<HTMLElement>('[data-menu-material] [role="menuitem"]')) {
        const label = (element.querySelector<HTMLElement>('[class*="_itemLabel"]')?.textContent ?? element.textContent ?? '').trim()
        const icon = element.querySelector<HTMLElement>('[class*="_itemIcon"]')
        if (label !== '' && icon !== null && icon.innerHTML !== '') found[label] = icon.innerHTML
      }
      setIcons(previous => JSON.stringify(previous) === JSON.stringify(found) ? previous : found)
    }
    collect()
    const poll = window.setInterval(collect, 120)
    return () => { window.clearInterval(poll) }
  }, [supported])

  useEffect(() => {
    if (ready && !wasOpen.current) controller.open({ focus: 'first' })
    else if (!ready && wasOpen.current) controller.close()
    wasOpen.current = ready
  }, [controller, ready])

  // The built-in context-menu Menu still exists (hidden by CSS) and closes its
  // own store on an outside pointerdown. Select the GlassMenu leaf before
  // that listener can dismiss the shared popup, so a real mouse click runs the
  // same action that keyboard selection already runs.
  useEffect(() => {
    if (!ready || resolution === null) return
    const onPointerDown = (event: PointerEvent): void => {
      if (event.button !== 0) return
      const element = event.target instanceof Element
        ? event.target.closest<HTMLElement>('.lg-context-anchor [role=menuitem], .lg-context-menu [role=menuitem], .lg-context-submenu [role=menuitem]')?.querySelector<HTMLElement>('[data-lg-context-id]')
        : null
      const id = element?.dataset.lgContextId
      if (id === undefined) return
      const action = findLeaf(actions, id)
      if (action === null) return
      event.stopImmediatePropagation()
      event.preventDefault()
      if (action.disabled) return
      resolution.select(action.id)
      contextMenus.close()
    }
    window.addEventListener('pointerdown', onPointerDown, true)
    return () => { window.removeEventListener('pointerdown', onPointerDown, true) }
  }, [actions, contextMenus, ready, resolution])

  if (!ready && !glassMounted) return null

  const select = (action: MenuAction): void => {
    if (resolution === null || action.disabled === true) return
    resolution.select(action.id)
    contextMenus.close()
  }

  return createPortal((
    <LiveGlass>
      <div className="lg-context-anchor" style={{ left: point.x, top: point.y }}>
        <GlassMenu
          controller={controller}
          onOpenChange={(next: boolean) => { if (!next) contextMenus.close() }}
          onOpenChangeComplete={(next: boolean) => {
            if (next) return
            setGlassMounted(false)
            setResolution(null)
            setActions([])
            setIcons({})
          }}
          tempo="quick"
          surface={settings.surface}
        >
          <GlassMenuTrigger className="lg-command-anchor" aria-hidden />
          <GlassMenuContent className="lg-context-menu" data-lg-kind={active?.kind} side="bottom" align="start" sideOffset={0}>
            <ActionItems actions={actions} onSelect={select} icons={icons} />
          </GlassMenuContent>
        </GlassMenu>
      </div>
    </LiveGlass>
  ), document.body)
}
