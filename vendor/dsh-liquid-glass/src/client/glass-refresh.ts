/**
 * Glass surfaces hold a snapshot of the page behind them. A modal dims that
 * page, so they can keep a dimmed snapshot after its mask is removed; a hover
 * would otherwise be the first thing to make them read the page again.
 * `glass-measure` is the kit's signal for exactly that refresh.
 */
function refreshGlassSurfaces(): void {
  if (document.querySelector('[role="dialog"][aria-modal="true"]') !== null) return
  // Popup anchors and layers handle the same local invalidation event.
  // Avoid invalidating the whole document by mutating the root style.
  for (const host of document.querySelectorAll<HTMLElement>('[data-glass-host], [data-glass-anchor]')) {
    host.dispatchEvent(new Event('glass-measure'))
  }
}

/**
 * Wait for the last modal to leave the page, then refresh every glass host.
 * Both stock Harness modals and GlassDialog use an aria-modal dialog root.
 */
export function installModalGlassRefresh(): () => void {
  let wasOpen = document.querySelector('[role="dialog"][aria-modal="true"]') !== null
  let raf = 0
  let refresh = 0

  const check = (): void => {
    raf = 0
    const isOpen = document.querySelector('[role="dialog"][aria-modal="true"]') !== null
    if (isOpen && refresh) {
      window.cancelAnimationFrame(refresh)
      refresh = 0
    } else if (wasOpen && !isOpen) {
      refresh = window.requestAnimationFrame(() => {
        refresh = 0
        refreshGlassSurfaces()
      })
    }
    wasOpen = isOpen
  }

  const schedule = (): void => {
    if (raf === 0) raf = window.requestAnimationFrame(check)
  }

  const observer = new MutationObserver(schedule)
  observer.observe(document.body, { childList: true })
  return () => {
    if (raf !== 0) window.cancelAnimationFrame(raf)
    if (refresh) window.cancelAnimationFrame(refresh)
    observer.disconnect()
  }
}
