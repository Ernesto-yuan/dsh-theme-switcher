import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import {
  GlassMenu,
  GlassMenuContent,
  GlassMenuGroup,
  GlassMenuRadioGroup,
  GlassMenuRadioItem,
  GlassMenuTrigger,
} from '../../vendor/liquid-glass/glass-menu'

type PresetOption = { id: string; name?: string; description?: string }

type PresetOwner = {
  t?: (key: string, params?: Record<string, unknown>) => unknown
  state: {
    options: readonly PresetOption[]
    current: string
    busy?: boolean
  }
  developerTools?: boolean
  select: (id: string) => Promise<string | undefined>
}

type PresetMenu = {
  id: string
  trigger: HTMLButtonElement
  left: number
  top: number
  width: number
  height: number
  html: string
  ariaLabel: string
  options: Array<{ id: string; name: string; description: string }>
  current: string
  busy: boolean
  select: (id: string) => void
}

const TRIGGER = 'button[aria-haspopup="menu"]'
const BUILTIN_COPY: Record<string, { name: string; description: string }> = {
  standard: { name: 'presetStandardName', description: 'presetStandardDescription' },
  chat: { name: 'presetChatName', description: 'presetChatDescription' },
  ptc: { name: 'presetPtcName', description: 'presetPtcDescription' },
  minimal: { name: 'presetMinimalName', description: 'presetMinimalDescription' },
  cordis: { name: 'presetCordisName', description: 'presetCordisDescription' },
}
const CODING_PRESETS = new Set(['ptc', 'minimal'])

function readOwner(trigger: HTMLButtonElement): PresetOwner | null {
  const fiberKey = Object.getOwnPropertyNames(trigger).find(key => key.startsWith('__reactFiber$'))
  if (fiberKey === undefined) return null
  let fiber = (trigger as unknown as Record<string, unknown>)[fiberKey] as {
    return?: unknown
    memoizedProps?: Record<string, unknown>
  } | null
  for (let depth = 0; depth < 26 && fiber !== null && fiber !== undefined; depth += 1) {
    const props = fiber.memoizedProps
    if (props !== null && props !== undefined
      && typeof props.select === 'function'
      && typeof props.t === 'function'
      && props.state !== null
      && typeof props.state === 'object'
      && Array.isArray((props.state as { options?: unknown }).options)
      && typeof (props.state as { current?: unknown }).current === 'string') {
      return props as unknown as PresetOwner
    }
    fiber = fiber.return as typeof fiber
  }
  return null
}

function text(owner: PresetOwner, key: string, fallback: string): string {
  try {
    const value = owner.t?.(key)
    return typeof value === 'string' && value.length > 0 ? value : fallback
  } catch {
    return fallback
  }
}

function display(owner: PresetOwner, option: PresetOption): { name: string; description: string } {
  const copy = BUILTIN_COPY[option.id]
  const name = option.name ?? (copy === undefined ? option.id : text(owner, copy.name, option.id))
  const description = option.description ?? (copy === undefined ? '' : text(owner, copy.description, ''))
  return { name, description }
}

export function AgentPresetMenuSkins({ surface }: {
  surface: 'hybrid' | 'liquid' | 'frosted'
}) {
  const [menus, setMenus] = useState<PresetMenu[]>([])
  const [openId, setOpenId] = useState<string | null>(null)
  const hiddenRef = useRef(new Map<HTMLButtonElement, { opacity: string; pointerEvents: string }>())
  const idsRef = useRef(new WeakMap<HTMLButtonElement, string>())
  const idSeqRef = useRef(0)
  const sigRef = useRef('')

  useEffect(() => {
    let raf = 0
    const measure = (): void => {
      raf = 0
      const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>(TRIGGER))
        .filter(button => button.closest('.lg-preset-menu-anchor') === null)
      const next: PresetMenu[] = []
      const keep = new Set<HTMLButtonElement>()

      for (const button of buttons) {
        const owner = readOwner(button)
        if (owner === null || owner.state.current === '' || owner.state.options.length === 0) continue
        const rect = button.getBoundingClientRect()
        if (rect.width === 0 || rect.height === 0) continue
        const options = owner.state.options
          .filter(option => owner.developerTools !== false || !CODING_PRESETS.has(option.id))
          .map(option => ({ id: option.id, ...display(owner, option) }))
        if (options.length === 0) continue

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
          id = `lg-preset-menu-${String(++idSeqRef.current)}`
          idsRef.current.set(button, id)
        }
        next.push({
          id,
          trigger: button,
          left: Math.round(rect.left),
          top: Math.round(rect.top),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
          html: button.innerHTML,
          ariaLabel: button.getAttribute('aria-label') ?? button.textContent?.trim() ?? 'Agent preset',
          options,
          current: owner.state.current,
          busy: owner.state.busy === true,
          select: (value: string) => { void owner.select(value) },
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

      const signature = next.map(menu => [
        menu.id, menu.left, menu.top, menu.width, menu.height, menu.current, menu.busy ? 1 : 0,
        menu.ariaLabel, menu.html,
        menu.options.map(option => `${option.id}:${option.name}:${option.description}`).join(','),
      ].join('\u0001')).join('\u0002')
      if (signature !== sigRef.current) {
        sigRef.current = signature
        setMenus(next)
      }
      if (next.length === 0) setOpenId(null)
    }

    const schedule = (): void => {
      if (raf === 0) raf = requestAnimationFrame(measure)
    }

    schedule()
    const onClick = (): void => schedule()
    document.addEventListener('click', onClick, true)
    window.addEventListener('resize', schedule)
    const poll = window.setInterval(schedule, 800)
    return () => {
      if (raf !== 0) cancelAnimationFrame(raf)
      document.removeEventListener('click', onClick, true)
      window.clearInterval(poll)
      window.removeEventListener('resize', schedule)
      for (const [button, previous] of hiddenRef.current) {
        if (button.isConnected) {
          button.style.opacity = previous.opacity
          button.style.pointerEvents = previous.pointerEvents
        }
      }
      hiddenRef.current.clear()
    }
  }, [])

  if (menus.length === 0) return null
  return (
    <>
      {menus.map(menu => createPortal((
        <div
          key={menu.id}
          className="lg-preset-menu-anchor"
          style={{ left: menu.left, top: menu.top, width: menu.width, height: menu.height }}
        >
          <GlassMenu
            open={openId === menu.id}
            onOpenChange={(next: boolean) => { setOpenId(next ? menu.id : null) }}
            tempo="quick"
            surface={surface}
          >
            <GlassMenuTrigger className="lg-preset-menu-trigger" aria-label={menu.ariaLabel}>
              <span
                className="lg-preset-trigger-content"
                dangerouslySetInnerHTML={{ __html: menu.html }}
              />
            </GlassMenuTrigger>
            <GlassMenuContent className="lg-preset-menu" side="bottom" align="start" sideOffset={8}>
              <GlassMenuGroup>
                <GlassMenuRadioGroup
                  value={menu.current}
                  onValueChange={(value: string) => {
                    setOpenId(null)
                    menu.select(value)
                  }}
                >
                  {menu.options.map(option => (
                    <GlassMenuRadioItem key={option.id} value={option.id} disabled={menu.busy}>
                      <span className="lg-preset-item">
                        <span className="lg-preset-item-name">{option.name}</span>
                        {option.description !== '' && (
                          <span className="lg-preset-item-description">{option.description}</span>
                        )}
                      </span>
                    </GlassMenuRadioItem>
                  ))}
                </GlassMenuRadioGroup>
              </GlassMenuGroup>
            </GlassMenuContent>
          </GlassMenu>
        </div>
      ), document.body))}
    </>
  )
}
