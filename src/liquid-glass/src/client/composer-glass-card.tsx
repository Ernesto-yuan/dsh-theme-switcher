import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { GlassCard } from '../../vendor/liquid-glass'

/**
 * Put an official GlassCard behind Harness' real composer card. The text editor
 * and its state stay Harness-owned; the card's own fill/shadow becomes
 * transparent while the glass component is behind it.
 *
 * The foreground card is marked `data-glass-skip` so the GlassLayer snapshots
 * only the page behind it, never its own controls or text. While a modal is
 * open the glass is parked and the lightweight CSS composer returns; this
 * keeps a dialog (and its nested glass controls) out of the composer's page
 * snapshot and avoids redrawing a covered full-size canvas.
 */
export function ComposerGlassCard({ surface, tint, blur }: {
  surface: 'hybrid' | 'liquid' | 'frosted'
  tint: number
  blur: number
}) {
  // Card's clear face has a perimeter lens. Use the liquid face when the
  // user explicitly dials in diffusion, since clear ignores the blur prop.
  const face = surface === 'liquid' && blur === 0 ? 'clear' : surface
  const [glass, setGlass] = useState<HTMLElement[]>([])
  const claimedRef = useRef(new Map<HTMLElement, string | null>())

  useEffect(() => {
    let raf = 0

    const release = (card: HTMLElement): void => {
      if (!claimedRef.current.has(card)) return
      const previousSkip = claimedRef.current.get(card) ?? null
      card.removeAttribute('data-lg-glass-backed')
      if (previousSkip === null) card.removeAttribute('data-glass-skip')
      else card.setAttribute('data-glass-skip', previousSkip)
      claimedRef.current.delete(card)
    }

    const releaseAll = (): void => {
      for (const card of [...claimedRef.current.keys()]) release(card)
    }

    // Mount inside the card so layout, the toolbar and the glass share one
    // containing block. New lines never wait on an observer or React commit.
    const collect = (): void => {
      raf = 0
      const cards = document.querySelector('[role="dialog"][aria-modal="true"]')
        ? []
        : Array.from(document.querySelectorAll<HTMLElement>('[data-composer-card]'))
      const keep = new Set(cards)
      for (const card of claimedRef.current.keys()) {
        if (!keep.has(card)) release(card)
      }
      for (const card of cards) {
        if (claimedRef.current.has(card)) continue
        claimedRef.current.set(card, card.getAttribute('data-glass-skip'))
        card.setAttribute('data-glass-skip', '')
        card.setAttribute('data-lg-glass-backed', '')
      }
      setGlass(previous => previous.length === cards.length && cards.every((card, i) => previous[i] === card)
        ? previous : cards)
    }

    const schedule = (): void => {
      if (raf === 0) raf = requestAnimationFrame(collect)
    }

    schedule()
    const portals = new MutationObserver(schedule)
    portals.observe(document.body, { childList: true })
    const poll = window.setInterval(schedule, 600)
    window.addEventListener('resize', schedule)
    return () => {
      if (raf !== 0) cancelAnimationFrame(raf)
      portals.disconnect()
      window.clearInterval(poll)
      window.removeEventListener('resize', schedule)
      releaseAll()
    }
  }, [])

  return (
    <>
      {glass.map((card, index) => createPortal((
        <GlassCard
          aria-hidden="true"
          data-glass-fit={face === 'clear' ? undefined : ''}
          dropShadow={false}
          perimeter={face === 'hybrid'}
          className="lg-composer-glass"
          surface={face}
          data-composer-surface={face}
          darkSurface={surface === 'hybrid' ? 'hybrid' : undefined}
          {...(face === 'clear' ? {} : { tint, blur })}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: -1,
            pointerEvents: 'none',
            borderRadius: 'inherit',
          }}
        />
      ), card, `lg-composer-glass-${String(index)}`))}
    </>
  )
}
