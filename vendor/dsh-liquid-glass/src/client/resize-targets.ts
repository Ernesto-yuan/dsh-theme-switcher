// New ResizeObserver subscriptions immediately report their initial size.
// Keep unchanged targets subscribed to avoid scheduling another measure on every frame.
export function resizeTargets(schedule: () => void) {
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule)
  let previous = new Set<Element>()
  return {
    sync(elements: Iterable<Element>) {
      const next = new Set(elements)
      for (const node of previous) if (!next.has(node)) observer?.unobserve(node)
      for (const node of next) if (!previous.has(node)) observer?.observe(node)
      previous = next
    },
    disconnect() {
      observer?.disconnect()
      previous.clear()
    },
  }
}
