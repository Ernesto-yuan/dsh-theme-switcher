import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { Switch } from '../../vendor/liquid-glass/controls/Switch'

/**
 * Settings keeps the stateful Harness switch as the source of truth and paints
 * an official liquid-glass Switch over it. The source stays focusable (opacity,
 * not visibility) so the form's keyboard order and labels survive.
 */
type SwitchSkin = {
  id: string
  source: HTMLButtonElement
  left: number
  top: number
  width: number
  height: number
  checked: boolean
  label: string
  disabled: boolean
  parent: HTMLElement
}

export function SettingsSwitchSkins({ theme, color }: {
  theme: 'light' | 'dark'
  color: string
}) {
  const [skins, setSkins] = useState<SwitchSkin[]>([])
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

    const findSwitches = (): HTMLButtonElement[] => Array.from(
      document.querySelectorAll<HTMLButtonElement>('button[role="switch"]'),
    ).filter((button) => {
      if (button.closest('.lg-switch-skin-slot, .lg-ui, [data-glass-host], [data-glass-popup]')) return false
      const rect = button.getBoundingClientRect()
      return rect.width > 0 && rect.height > 0
    })

    const measure = (): void => {
      raf = 0
      watchPanel()
      const switches = findSwitches()
      const keep = new Set(switches)

      for (const [button, previous] of hiddenRef.current) {
        if (keep.has(button)) continue
        if (button.isConnected) {
          button.style.opacity = previous.opacity
          button.style.pointerEvents = previous.pointerEvents
        }
        hiddenRef.current.delete(button)
      }

      const next = switches.map((button) => {
        const parent = button.parentElement
        if (parent === null) return null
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
          id = `lg-switch-skin-${String(++idSeqRef.current)}`
          idsRef.current.set(button, id)
        }
        if (!anchors.has(parent) && getComputedStyle(parent).position === 'static') {
          anchors.set(parent, {
            position: parent.style.getPropertyValue('position'),
            priority: parent.style.getPropertyPriority('position'),
          })
          parent.style.setProperty('position', 'relative')
        }
        const rect = button.getBoundingClientRect()
        const parentRect = parent.getBoundingClientRect()
        return {
          id,
          source: button,
          parent,
          left: Math.round(rect.left - parentRect.left - parent.clientLeft),
          top: Math.round(rect.top - parentRect.top - parent.clientTop),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
          checked: button.getAttribute('aria-checked') === 'true',
          label: button.getAttribute('aria-label') ?? '',
          disabled: button.disabled,
        }
      }).filter((skin): skin is SwitchSkin => skin !== null)

      const usedParents = new Set(next.map(item => item.parent))
      for (const [parent, previous] of anchors) {
        if (usedParents.has(parent)) continue
        restorePosition(parent, previous)
        anchors.delete(parent)
      }

      const signature = next.map(item => [
        item.id, item.left, item.top, item.width, item.height,
        item.checked, item.label, item.disabled,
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
      {skins.map((skin) => createPortal((
        <div
          key={skin.id}
          className="lg-switch-skin-slot"
          style={{ left: skin.left, top: skin.top, width: skin.width, height: skin.height }}
          ref={(node) => {
            const control = node?.querySelector<HTMLElement>('[role="switch"]')
            if (control !== null && control !== undefined && skin.label !== '') {
              control.setAttribute('aria-label', skin.label)
            }
          }}
        >
          <Switch
            label=""
            checked={skin.checked}
            onChange={() => { skin.source.click() }}
            disabled={skin.disabled}
            theme={theme}
            color={color}
            size="sm"
          />
        </div>
      ), skin.parent, skin.id))}
    </>
  )
}
