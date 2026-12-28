import { resizeTargets } from './resize-targets'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { GlassButton } from '../../vendor/liquid-glass'

/**
 * Paint Harness' composer triggers with the official GlassButton while keeping
 * their original widgets as the state owners. Each skin is portalled next to
 * its source button so Harness' menu-containment checks still see a click as
 * inside the composer. The source stays transparent but keeps its layout and
 * click handler; the skin only forwards the press.
 */
export function ComposerButtonSkins({ surface, tint }: {
  surface: 'hybrid' | 'liquid' | 'frosted'
  tint: number
}) {
  const [skins, setSkins] = useState<Array<{
    id: string
    source: HTMLButtonElement
    parent: HTMLElement
    rect: { left: number; top: number; width: number; height: number }
    html: string
    label: string | null
    title: string | null
    disabled: boolean
    expanded: boolean | undefined
    primary: boolean
  }>>([])
  const sigRef = useRef('')
  const idsRef = useRef(new WeakMap<HTMLButtonElement, string>())
  const idSeqRef = useRef(0)
  const hiddenRef = useRef(new Map<HTMLButtonElement, { opacity: string; pointerEvents: string }>())
  const positionedRef = useRef(new Map<HTMLElement, string>())

  useEffect(() => {
    let raf = 0
    const targets = resizeTargets(() => schedule())

    // Other plugins render inside `display: contents` slot wrappers. Those
    // wrappers have no box to anchor an absolute child, so the skin belongs
    // to the nearest real ancestor instead (the toolbar row).
    const portalHost = (button: HTMLButtonElement): HTMLElement | null => {
      let parent = button.parentElement
      while (parent !== null && parent !== document.body) {
        if (window.getComputedStyle(parent).display !== 'contents') return parent
        parent = parent.parentElement
      }
      return parent
    }

    const findButtons = (): HTMLButtonElement[] => Array.from(
      document.querySelectorAll<HTMLButtonElement>(
        '[data-composer-card] button, [class*="_pageHead"] button, [class*="_pageHead"] [role="button"], [class*="_emptyAction"]',
      ),
    ).filter((button) => {
      if (button.closest('.lg-glass-skin-slot')) return false
      if (button.closest('.lg-model-seat')) return false
      if (button.closest('.lg-permission-seat')) return false
      if (button.matches('[data-model-menu]')) return false
      if (button.closest('[data-composer-overlay]')) return false
      if (button.closest('[class*="_addGroup"]')) return false
      // Tabs have their own segmented glass skin.
      if (button.closest('[role="tablist"], [data-plugin-header-part="tabs"]')) return false
      const pageHeadButton = button.closest('[class*="_pageHead"], [class*="_emptyAction"]') !== null
      if (!pageHeadButton && button.closest('[class*="_tools"], [class*="_trailing"]') === null) return false
      const rect = button.getBoundingClientRect()
      return rect.width > 0 && rect.height > 0
    })

    const measure = (): void => {
      raf = 0
      const buttons = findButtons()
      const keep = new Set(buttons)

      for (const [button, previous] of hiddenRef.current) {
        if (keep.has(button)) continue
        button.style.opacity = previous.opacity
        button.style.pointerEvents = previous.pointerEvents
        hiddenRef.current.delete(button)
      }

      const next = buttons.map((button) => {
        if (!hiddenRef.current.has(button)) {
          hiddenRef.current.set(button, {
            opacity: button.style.opacity,
            pointerEvents: button.style.pointerEvents,
          })
        }
        // Keep the source focusable: the model and permission menus return focus
        // to their trigger, and a visibility:hidden trigger would reject it.
        if (button.style.getPropertyValue('opacity') !== '0' || button.style.getPropertyPriority('opacity') !== 'important') {
          button.style.setProperty('opacity', '0', 'important')
          button.style.setProperty('pointer-events', 'none', 'important')
        }
        let id = idsRef.current.get(button)
        if (id === undefined) {
          id = `lg-composer-skin-${String(++idSeqRef.current)}`
          idsRef.current.set(button, id)
        }
        const rect = button.getBoundingClientRect()
        const parent = portalHost(button)
        if (parent === null) return null
        if (!positionedRef.current.has(parent) && parent !== document.body) {
          const previousPosition = parent.style.position
          if (window.getComputedStyle(parent).position === 'static') {
            positionedRef.current.set(parent, previousPosition)
            parent.style.position = 'relative'
          }
        }
        const parentRect = parent.getBoundingClientRect()
        return {
          id,
          source: button,
          parent,
          rect: {
            left: rect.left - parentRect.left - parent.clientLeft,
            top: rect.top - parentRect.top - parent.clientTop,
            width: Math.round(rect.width),
            height: Math.round(rect.height),
          },
          html: button.innerHTML,
          label: button.getAttribute('aria-label'),
          title: button.getAttribute('title'),
          disabled: button.disabled,
          expanded: button.getAttribute('aria-expanded') === 'true'
            ? true
            : button.getAttribute('aria-expanded') === 'false' ? false : undefined,
          primary: button.className.includes('_primary'),
        }
      }).filter((skin): skin is NonNullable<typeof skin> => skin !== null)

      const signature = next.map(item => [
        item.id,
        item.rect.left, item.rect.top, item.rect.width, item.rect.height,
        item.html, item.label, item.title, item.disabled, item.expanded, item.primary,
      ].join('\u0001')).join('\u0002')
      if (signature !== sigRef.current) {
        sigRef.current = signature
        setSkins(next)
      }

      targets.sync([...document.querySelectorAll('[data-composer-card]'), ...buttons])
    }

    const schedule = (): void => {
      if (raf === 0) raf = requestAnimationFrame(measure)
    }

    schedule()
    const onClick = (): void => schedule()
    const poll = window.setInterval(schedule, 600)
    const portals = new MutationObserver(schedule)
    portals.observe(document.body, { childList: true })
    document.addEventListener('click', onClick, true)
    window.addEventListener('resize', schedule)
    return () => {
      if (raf !== 0) cancelAnimationFrame(raf)
      portals.disconnect()
      window.clearInterval(poll)
      document.removeEventListener('click', onClick, true)
      targets.disconnect()
      window.removeEventListener('resize', schedule)
      for (const [button, previous] of hiddenRef.current) {
        if (button.isConnected) {
          button.style.opacity = previous.opacity
          button.style.pointerEvents = previous.pointerEvents
        }
      }
      hiddenRef.current.clear()
      for (const [parent, previousPosition] of positionedRef.current) {
        if (previousPosition === '') parent.style.removeProperty('position')
        else parent.style.position = previousPosition
      }
      positionedRef.current.clear()
    }
  }, [])

  return (
    <>
      {skins.map((skin) => createPortal((
        <div
          key={skin.id}
          className="lg-glass-skin-slot"
          style={{
            position: 'absolute',
            left: skin.rect.left,
            top: skin.rect.top,
            width: skin.rect.width,
            height: skin.rect.height,
          }}
        >
          <GlassButton
            size="sm"
            pull={false}
            material={skin.primary ? 'tinted' : 'clear'}
            surface={surface}
            tint={tint}
            disabled={skin.disabled}
            aria-label={skin.label ?? undefined}
            title={skin.title ?? undefined}
            aria-expanded={skin.expanded}
            className={`lg-glass-skin-button${skin.primary ? ' lg-glass-skin-primary' : ''}`}
            onMouseDown={(event) => { event.preventDefault(); event.stopPropagation() }}
            onPointerDown={(event) => { event.stopPropagation() }}
            onClick={() => { skin.source.click() }}
          >
            <span
              className="lg-glass-skin-content"
              dangerouslySetInnerHTML={{ __html: skin.html }}
            />
          </GlassButton>
        </div>
      ), skin.parent, skin.id))}
    </>
  )
}
