import { useLayoutEffect, useState, useMemo, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { createMenuController } from '@ui-sdk/react/menu'
import {
  GlassDropdownMenu, GlassDropdownMenuContent, GlassDropdownMenuItem,
  GlassDropdownMenuSeparator, GlassDropdownMenuTrigger,
} from '../../vendor/liquid-glass/glass-dropdown-menu'
import { CheckIcon } from './icons'
import type { GlassSettings } from './settings'

type Entry = {
  id: string; type?: 'label' | 'separator'; text?: ReactNode; label?: ReactNode
  icon?: ReactNode; disabled?: boolean; danger?: boolean; shortcut?: ReactNode
  submenu?: unknown
}
type Menu = {
  items: Entry[]; footer?: Entry[]; selectedId?: string; selectedIds?: string[]
  onSelect: (id: string) => void
  align?: 'start' | 'end'; side?: 'bottom' | 'top'; dense?: boolean
  minWidthFromAnchor?: boolean
}
type Fiber = {
  return?: Fiber; alternate?: Fiber; stateNode?: { current?: Fiber }
  memoizedProps?: Partial<Menu> & {
    anchor?: unknown; onClose?: unknown; open?: boolean; search?: unknown
    children?: unknown; contextual?: boolean; anchorRef?: unknown
  }
}

function supported(item: Entry) {
  if (!item || typeof item.id !== 'string') return false
  if (item.type) return item.type === 'separator' || item.type === 'label'
  return !!item.label && !item.submenu && (item.shortcut == null || typeof item.shortcut === 'string')
}

// Only take over a closed Harness Menu with its own button and plain entries.
// Search, submenus, custom children and external anchors have separate owners.
function menuFor(button: HTMLElement): Menu | undefined {
  const key = Object.keys(button).find(k => k.startsWith('__reactFiber$'))
  if (!key) return
  let current = (button as unknown as Record<string, Fiber>)[key]
  let root = current
  while (root.return) root = root.return
  if (root.stateNode?.current && root.stateNode.current !== root && current.alternate) current = current.alternate
  let f: Fiber | undefined = current
  for (let depth = 0; f && depth < 16; depth++, f = f.return) {
    const p = f.memoizedProps
    if (!p?.anchor || !Array.isArray(p.items) || typeof p.onClose !== 'function') continue
    if (p.open !== false || p.search || p.children || p.contextual || p.anchorRef ||
      typeof p.onSelect !== 'function' || !p.items.length || !p.items.every(supported) ||
      (p.footer && !p.footer.every(supported))) return
    return p as Menu
  }
}

type Scene = { button: HTMLElement; menu: Menu; rect: DOMRect }

function Popup({ scene, surface, release }: {
  scene: Scene; surface: GlassSettings['surface']; release: () => void
}) {
  const { button, menu, rect } = scene
  const controller = useMemo(() => createMenuController(), [])
  useLayoutEffect(() => {
    const previous = button.getAttribute('aria-expanded')
    button.setAttribute('aria-expanded', 'true')
    controller.open({ focus: 'first' })
    const close = () => controller.close()
    const observer = new ResizeObserver(() => {
      if (!button.isConnected || !button.offsetWidth) close()
    })
    observer.observe(button)
    window.addEventListener('resize', close)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', close)
      if (previous === null) button.removeAttribute('aria-expanded')
      else button.setAttribute('aria-expanded', previous)
    }
  }, [button, controller])
  function render(entry: Entry) {
    if (entry.type === 'separator') return <GlassDropdownMenuSeparator key={entry.id} />
    if (entry.type === 'label') return <div key={entry.id} className="lg-dropdown-label">{entry.text}</div>
    const checked = menu.selectedId === entry.id || menu.selectedIds?.includes(entry.id)
    return <GlassDropdownMenuItem key={entry.id} disabled={entry.disabled} destructive={entry.danger}
      aria-current={checked || undefined} onSelect={() => {
        if (button.isConnected && !entry.disabled) menu.onSelect(entry.id)
      }}>
      {entry.icon}<span className="lg-dropdown-name">{entry.label}</span>
      {entry.shortcut && <small>{entry.shortcut}</small>}
      {checked && <CheckIcon />}
    </GlassDropdownMenuItem>
  }
  return createPortal(
    <GlassDropdownMenu controller={controller} tempo="quick" surface={surface}
      onOpenChangeComplete={next => { if (!next) release() }}>
      <GlassDropdownMenuTrigger aria-hidden tabIndex={-1} className="lg-dropdown-origin"
        style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }} />
      <GlassDropdownMenuContent className={menu.dense ? 'lg-action-dropdown lg-dense' : 'lg-action-dropdown'}
        side={menu.side ?? 'bottom'} align={menu.align ?? 'start'} sideOffset={6}
        aria-label={button.getAttribute('aria-label') ?? undefined}
        style={menu.minWidthFromAnchor ? { minWidth: rect.width } : undefined}
        finalFocus={() => button.isConnected ? button : null}>
        {menu.items.map(render)}
        {!!menu.footer?.length && <GlassDropdownMenuSeparator />}
        {menu.footer?.map(render)}
      </GlassDropdownMenuContent>
    </GlassDropdownMenu>, document.body)
}

export function ActionDropdowns({ settings }: { settings: GlassSettings }) {
  const [scene, setScene] = useState<Scene>()
  useLayoutEffect(() => {
    function click(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || !(event.target instanceof Element)) return
      const button = event.target.closest<HTMLElement>('button, [role="button"]')
      if (!button || button.matches(':disabled,[aria-disabled="true"]') ||
        button.closest('[data-glass-host],[data-glass-popup],[data-menu-material],[data-composer-card],[data-lg-workspace-source],[data-signed-out],[class*="_addGroup"]')) return
      const menu = menuFor(button)
      if (!menu || !button.offsetWidth) return
      event.preventDefault()
      event.stopPropagation()
      setScene({ button, menu, rect: button.getBoundingClientRect() })
    }
    document.addEventListener('click', click, true)
    return () => document.removeEventListener('click', click, true)
  }, [])
  return scene ? <Popup scene={scene} surface={settings.surface} release={() => setScene(undefined)} /> : null
}
