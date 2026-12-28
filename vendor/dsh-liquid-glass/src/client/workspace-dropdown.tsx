import { Children, isValidElement, useLayoutEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import {
  GlassDropdownMenu, GlassDropdownMenuTrigger, GlassDropdownMenuContent,
  GlassDropdownMenuItem, GlassDropdownMenuSeparator,
} from '../../vendor/liquid-glass/glass-dropdown-menu'
import { CheckIcon } from './icons'
import type { GlassSettings } from './settings'

type Entry = { id: string; label: ReactNode; icon?: ReactNode; disabled?: boolean }
type Picker = {
  items: Entry[]
  footer?: Entry[]
  selectedId?: string
  search?: { label: string; emptyMessage: string }
  onSelect: (id: string) => void
}
type Fiber = {
  child?: Fiber; sibling?: Fiber; alternate?: Fiber; return?: Fiber
  stateNode?: { current?: Fiber }
  memoizedProps?: Partial<Picker> & { anchorRef?: { current?: Element } }
}

// Read the existing WorkspacePickFlow's Menu props while closed. Never open a
// second menu behind the dropdown or reproduce the host's directory flow.
function getPicker(row: HTMLElement, trigger: HTMLElement): Picker | undefined {
  const key = Object.keys(row).find(k => k.startsWith('__reactFiber$'))
  if (!key) return
  let fiber = (row as unknown as Record<string, Fiber>)[key]
  let root = fiber
  while (root.return) root = root.return
  if (root.stateNode?.current !== root && fiber.alternate) fiber = fiber.alternate
  function find(node: Fiber | undefined, depth: number): Picker | undefined {
    if (depth > 24) return
    for (let n = node; n; n = n.sibling) {
      const p = n.memoizedProps
      if (p?.anchorRef?.current === trigger && Array.isArray(p.items) && typeof p.onSelect === 'function') {
        return p as Picker
      }
      const result = find(n.child, depth + 1)
      if (result) return result
    }
  }
  return find(fiber.child, 0)
}

function labelText(node: ReactNode): string {
  return Children.toArray(node).map(n => isValidElement<{ children?: ReactNode }>(n)
    ? labelText(n.props.children) : String(n)).join('')
}

type Scene = { row: HTMLElement; trigger: HTMLElement; picker: Picker; html: string; geometry: string }

export function WorkspaceDropdown({ surface }: Pick<GlassSettings, 'surface'>) {
  const [scene, setScene] = useState<Scene>()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  useLayoutEffect(() => {
    const sync = () => {
      const row = document.querySelector<HTMLElement>('[class*="_heroWorkspaceRow"]')
      const trigger = row?.querySelector<HTMLElement>('button[class*="_workspace"][aria-haspopup="menu"]')
      const picker = row && trigger && getPicker(row, trigger)
      if (!row || !trigger || !picker || !picker.items.length || !trigger.offsetWidth) {
        setScene(undefined)
        setOpen(false)
        return
      }
      const html = trigger.innerHTML
      const geometry = [trigger.offsetLeft, trigger.offsetTop, trigger.offsetWidth, trigger.offsetHeight].join(',')
      setScene(prev => prev?.trigger === trigger && prev.picker === picker && prev.html === html && prev.geometry === geometry
        ? prev : { row, trigger, picker, html, geometry })
    }
    sync()
    const timer = window.setInterval(sync, 300)
    return () => window.clearInterval(timer)
  }, [])
  useLayoutEffect(() => {
    const trigger = scene?.trigger
    if (!trigger) return
    trigger.setAttribute('data-lg-workspace-source', '')
    return () => trigger.removeAttribute('data-lg-workspace-source')
  }, [scene?.trigger])
  if (!scene) return null
  const { row, trigger, picker, html } = scene
  const term = query.trim().toLocaleLowerCase()
  const matches = picker.items.filter(item => {
    const path = isValidElement<{ title?: string }>(item.label) ? item.label.props.title : ''
    return (labelText(item.label) + ' ' + (path ?? '')).toLocaleLowerCase().includes(term)
  })
  const renderItem = (entry: Entry, index: number) => (
    <GlassDropdownMenuItem key={entry.id} style={{ '--glass-i': index } as CSSProperties} label={labelText(entry.label)} disabled={entry.disabled}
      aria-current={entry.id === picker.selectedId || undefined}
      onSelect={() => getPicker(row, trigger)?.onSelect(entry.id)}>
      {entry.icon}
      <span className="lg-workspace-label">{entry.label}</span>
      {entry.id === picker.selectedId && <CheckIcon />}
    </GlassDropdownMenuItem>
  )
  return createPortal(
    <div className="lg-workspace-anchor" style={{ left: trigger.offsetLeft, top: trigger.offsetTop,
      width: trigger.offsetWidth, height: trigger.offsetHeight }}>
      <GlassDropdownMenu surface={surface} tempo="quick" open={open} onOpenChange={next => {
        if (next) setQuery('')
        setOpen(next)
      }}>
        <GlassDropdownMenuTrigger className="lg-preset-menu-trigger" aria-label={trigger.getAttribute('aria-label') ?? undefined}>
          <span className="lg-preset-trigger-content" dangerouslySetInnerHTML={{ __html: html }} />
        </GlassDropdownMenuTrigger>
        <GlassDropdownMenuContent className="lg-workspace-dropdown" side="bottom" align="start" sideOffset={8}>
          {picker.search && <label className="lg-workspace-search">
            <svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" fill="none" aria-hidden="true">
              <circle cx="10" cy="10" r="7.5" /><path d="m16 16 6 6" />
            </svg>
            <input type="search" role="searchbox" autoFocus
            placeholder={picker.search.label} aria-label={picker.search.label}
            value={query} onChange={event => setQuery(event.target.value)}
            onKeyDown={event => {
              if (event.nativeEvent.isComposing) { event.stopPropagation(); return }
              if (event.key === 'Enter') {
                event.preventDefault()
                if (matches[0] && !matches[0].disabled) {
                  getPicker(row, trigger)?.onSelect(matches[0].id)
                  setOpen(false)
                }
              }
              if (!['Escape', 'Tab', 'ArrowDown', 'ArrowUp'].includes(event.key)) event.stopPropagation()
            }} /></label>}
          <div className="lg-workspace-options">
            {matches.map(renderItem)}
            {!matches.length && <div role="status">{picker.search?.emptyMessage}</div>}
          </div>
          {!!picker.footer?.length && <GlassDropdownMenuSeparator />}
          {picker.footer?.map((entry, i) => renderItem(entry, matches.length + i + 1))}
        </GlassDropdownMenuContent>
      </GlassDropdownMenu>
    </div>, row)
}
