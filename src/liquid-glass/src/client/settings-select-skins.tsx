import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { GlassSelect } from '../../vendor/liquid-glass/glass-select'

type SelectOption = { value: string; label: string }
type SourceSelect = {
  options: SelectOption[]
  value: string
  select: (value: string) => void
}

type SelectSkin = {
  id: string
  source: HTMLButtonElement
  left: number
  top: number
  width: number
  height: number
  options: SelectOption[]
  value: string
  label: string
  select: (value: string) => void
  parent: HTMLElement
}

function fiberValue(button: HTMLButtonElement, key: string): unknown {
  return (button as unknown as Record<string, unknown>)[key]
}

/**
 * PreferenceRow's trigger is a real button, but the option list and the
 * setter only exist in its React owner. Read that owner's props through the
 * host node's React fiber so a real GlassSelect can replace the selector
 * without guessing option ids or losing the host-backed setter.
 */
function readSource(button: HTMLButtonElement): SourceSelect | null {
  const fiberKey = Object.getOwnPropertyNames(button).find(key => key.startsWith('__reactFiber$'))
  if (fiberKey === undefined) return null
  let fiber = fiberValue(button, fiberKey) as {
    return?: unknown
    memoizedProps?: Record<string, unknown>
  } | null
  for (let depth = 0; depth < 14 && fiber !== null && fiber !== undefined; depth += 1) {
    const props = fiber.memoizedProps
    const choices = props === null || props === undefined ? null
      : Array.isArray(props.options) ? props.options
        : Array.isArray(props.items) ? props.items
          : null
    const select = props === null || props === undefined ? null
      : typeof props.onSelect === 'function' ? props.onSelect
        : typeof props.onValueChange === 'function' ? props.onValueChange
          : typeof props.onChange === 'function' ? props.onChange
            : null
    const value = props === null || props === undefined ? null
      : typeof props.value === 'string' ? props.value
        : typeof props.selectedId === 'string' ? props.selectedId
          : null
    if (props !== null && props !== undefined
      && choices !== null
      && select !== null
      && value !== null
      && choices.length > 0
      && choices.every((option: unknown) => {
        if (option === null || typeof option !== 'object') return false
        const item = option as { id?: unknown; label?: unknown }
        return typeof item.id === 'string' && typeof item.label === 'string'
      })) {
      const raw = choices as Array<{ id: string; label: string }>
      return {
        options: raw.map(item => ({ value: item.id, label: item.label })),
        value,
        select: (value: string) => {
          (select as (next: string) => void)(value)
        },
      }
    }
    fiber = fiber.return as typeof fiber
  }
  return null
}

export function SettingsSelectSkins({ surface }: {
  surface: 'hybrid' | 'liquid' | 'frosted'
}) {
  const [skins, setSkins] = useState<SelectSkin[]>([])
  const sigRef = useRef('')
  const idsRef = useRef(new WeakMap<HTMLButtonElement, string>())
  const idSeqRef = useRef(0)
  const hiddenRef = useRef(new Map<HTMLButtonElement, { opacity: string; pointerEvents: string }>())

  useEffect(() => {
    let raf = 0
    let observedPanel: HTMLElement | null = null
    let panelObserver: MutationObserver | null = null
    const anchors = new Map<HTMLElement, { position: string; priority: string }>()

    const restorePosition = (parent: HTMLElement, previous: { position: string; priority: string }): void => {
      if (previous.position === '') parent.style.removeProperty('position')
      else parent.style.setProperty('position', previous.position, previous.priority)
    }

    /** Section switches replace the settings content without touching body children. */
    const watchPanel = (): void => {
      const panel = document.querySelector<HTMLElement>('[data-shortcut-modal="settings"]')
      if (panel === observedPanel) return
      panelObserver?.disconnect()
      panelObserver = null
      observedPanel = panel
      if (panel !== null) {
        panelObserver = new MutationObserver(schedule)
        panelObserver.observe(panel, { childList: true, subtree: true })
      }
    }

    const measure = (): void => {
      raf = 0
      watchPanel()
      const buttons = Array.from(
        document.querySelectorAll<HTMLButtonElement>('[data-shortcut-modal="settings"] button[class*="_selector"]'),
      ).filter(button => button.closest('.lg-settings-select-slot') === null)
      const next: SelectSkin[] = []
      const keep = new Set<HTMLButtonElement>()

      for (const button of buttons) {
        const rect = button.getBoundingClientRect()
        if (rect.width === 0 || rect.height === 0) continue
        const parent = button.parentElement
        if (parent === null) continue
        const source = readSource(button)
        if (source === null) continue
        keep.add(button)
        if (!hiddenRef.current.has(button)) {
          hiddenRef.current.set(button, {
            opacity: button.style.opacity,
            pointerEvents: button.style.pointerEvents,
          })
        }
        if (button.style.getPropertyValue('opacity') !== '0' || button.style.getPropertyPriority('opacity') !== 'important') {
          button.style.setProperty('opacity', '0', 'important')
          button.style.setProperty('pointer-events', 'none', 'important')
        }
        let id = idsRef.current.get(button)
        if (id === undefined) {
          id = `lg-settings-select-${String(++idSeqRef.current)}`
          idsRef.current.set(button, id)
        }
        // The glass control lives in the same parent as the source button, so
        // the settings scroll container moves both without any scroll listener.
        if (!anchors.has(parent) && getComputedStyle(parent).position === 'static') {
          anchors.set(parent, {
            position: parent.style.getPropertyValue('position'),
            priority: parent.style.getPropertyPriority('position'),
          })
          parent.style.setProperty('position', 'relative')
        }
        const parentRect = parent.getBoundingClientRect()
        const width = Math.round(rect.width)
        const height = 32
        next.push({
          id,
          source: button,
          parent,
          left: Math.round(rect.right - parentRect.left - parent.clientLeft) - width,
          top: Math.round(rect.top - parentRect.top - parent.clientTop + (rect.height - height) / 2),
          width,
          height,
          options: source.options,
          value: source.value,
          label: button.getAttribute('aria-label') ?? button.textContent?.trim() ?? '',
          select: source.select,
        })
      }

      for (const [button, previous] of hiddenRef.current) {
        if (keep.has(button)) continue
        if (button.isConnected) {
          button.style.opacity = previous.opacity
          button.style.pointerEvents = previous.pointerEvents
        }
        hiddenRef.current.delete(button)
      }

      const usedParents = new Set(next.map(item => item.parent))
      for (const [parent, previous] of anchors) {
        if (usedParents.has(parent)) continue
        restorePosition(parent, previous)
        anchors.delete(parent)
      }

      const signature = next.map(item => [
        item.id, item.left, item.top, item.width, item.height, item.value,
        item.options.map(option => option.value).join(','),
      ].join('\u0001')).join('\u0002')
      if (signature !== sigRef.current) {
        sigRef.current = signature
        setSkins(next)
      }
    }

    const schedule = (): void => {
      if (raf === 0) raf = requestAnimationFrame(measure)
    }

    schedule()
    const onClick = (): void => schedule()
    document.addEventListener('click', onClick, true)
    const portals = new MutationObserver(schedule)
    portals.observe(document.body, { childList: true })
    window.addEventListener('resize', schedule)
    return () => {
      if (raf !== 0) cancelAnimationFrame(raf)
      document.removeEventListener('click', onClick, true)
      portals.disconnect()
      panelObserver?.disconnect()
      window.removeEventListener('resize', schedule)
      for (const [button, previous] of hiddenRef.current) {
        if (button.isConnected) {
          button.style.opacity = previous.opacity
          button.style.pointerEvents = previous.pointerEvents
        }
      }
      hiddenRef.current.clear()
      for (const [parent, previous] of anchors) restorePosition(parent, previous)
      anchors.clear()
    }
  }, [])

  return (
    <>
      {skins.map(skin => createPortal((
        <div
          key={skin.id}
          className="lg-settings-select-slot"
          style={{ left: skin.left, top: skin.top, width: skin.width, height: skin.height }}
          ref={(node) => {
            const control = node?.querySelector<HTMLElement>('[role="combobox"]')
            if (control !== null && control !== undefined && skin.label !== '') {
              control.setAttribute('aria-label', skin.label)
            }
          }}
        >
          <GlassSelect
            label=""
            options={skin.options}
            value={skin.value}
            onValueChange={(value: string | null) => {
              if (value === null) return
              skin.select(value)
              setSkins(previous => previous.map(item => item.id === skin.id
                ? { ...item, value }
                : item))
            }}
            tempo="quick"
            surface={surface}
            className="lg-settings-select"
            contentClassName="lg-settings-select-content"
          />
        </div>
      ), skin.parent, skin.id))}
    </>
  )
}
