import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

import { GlassTabs } from '../../vendor/liquid-glass'
import { resizeTargets } from './resize-targets'

type GlassSurfaceKind = 'hybrid' | 'liquid' | 'frosted'

type NativeTab = {
  source: HTMLButtonElement
  value: string
  label: string
}

type PluginTabsScene = {
  host: HTMLElement
  list: HTMLElement
  label: string
  value: string | null
  tabs: NativeTab[]
  left: number
  top: number
  width: number
  height: number
}

const TABS_SELECTOR = '[data-plugin-header-part="tabs"] [role="tablist"]'
const generatedValue = new WeakMap<HTMLButtonElement, string>()
let generatedSeq = 0

function tabValue(tab: HTMLButtonElement): string {
  if (tab.id !== '') return tab.id
  let value = generatedValue.get(tab)
  if (value === undefined) {
    value = `lg-plugin-tab-${String(++generatedSeq)}`
    generatedValue.set(tab, value)
  }
  return value
}

function readTabs(list: HTMLElement): NativeTab[] {
  return Array.from(list.querySelectorAll<HTMLButtonElement>('[role="tab"]')).map((source) => ({
    source,
    value: tabValue(source),
    label: (source.textContent ?? '').trim(),
  }))
}

function sameScene(previous: PluginTabsScene, next: PluginTabsScene): boolean {
  return previous.host === next.host
    && previous.list === next.list
    && previous.label === next.label
    && previous.value === next.value
    && previous.left === next.left
    && previous.top === next.top
    && previous.width === next.width
    && previous.height === next.height
    && previous.tabs.length === next.tabs.length
    && previous.tabs.every((tab, index) => {
      const other = next.tabs[index]
      return other !== undefined && tab.source === other.source && tab.value === other.value && tab.label === other.label
    })
}

/**
 * Harness' plugin-page tabs stay in the DOM as the state owners. Their native
 * tablist keeps its box for the page header's scroll geometry; one official
 * GlassTabs control is layered over it and forwards a pick to the matching
 * native tab. This replaces the old per-tab GlassButton skin.
 */
export function PluginPageTabsGlass({ surface }: { surface: GlassSurfaceKind }) {
  const [scene, setScene] = useState<PluginTabsScene | null>(null)

  useEffect(() => {
    let raf = 0
    let list: HTMLElement | null = null
    let host: HTMLElement | null = null
    let listInline: {
      visibility: string
      visibilityPriority: string
      pointerEvents: string
      pointerEventsPriority: string
    } | null = null
    let hostPosition: { value: string; priority: string } | null = null
    let listObserver: MutationObserver | null = null
    const targets = resizeTargets(() => schedule())

    const restore = (): void => {
      listObserver?.disconnect()
      listObserver = null
      if (list !== null && listInline !== null) {
        if (listInline.visibility === '') list.style.removeProperty('visibility')
        else list.style.setProperty('visibility', listInline.visibility, listInline.visibilityPriority)
        if (listInline.pointerEvents === '') list.style.removeProperty('pointer-events')
        else list.style.setProperty('pointer-events', listInline.pointerEvents, listInline.pointerEventsPriority)
      }
      listInline = null
      if (host !== null && hostPosition !== null) {
        if (hostPosition.value === '') host.style.removeProperty('position')
        else host.style.setProperty('position', hostPosition.value, hostPosition.priority)
      }
      hostPosition = null
      list = null
      host = null
    }

    const measure = (): void => {
      raf = 0
      const found = document.querySelector<HTMLElement>(TABS_SELECTOR)
      if (found !== list) {
        restore()
        if (found !== null) {
          list = found
          host = found.parentElement
          if (host !== null) {
            if (window.getComputedStyle(host).position === 'static') {
              hostPosition = {
                value: host.style.getPropertyValue('position'),
                priority: host.style.getPropertyPriority('position'),
              }
              host.style.position = 'relative'
            }
            listInline = {
              visibility: list.style.getPropertyValue('visibility'),
              visibilityPriority: list.style.getPropertyPriority('visibility'),
              pointerEvents: list.style.getPropertyValue('pointer-events'),
              pointerEventsPriority: list.style.getPropertyPriority('pointer-events'),
            }
            list.style.setProperty('visibility', 'hidden', 'important')
            list.style.setProperty('pointer-events', 'none', 'important')
            listObserver = new MutationObserver(schedule)
            listObserver.observe(list, {
              attributes: true,
              attributeFilter: ['aria-selected', 'aria-label', 'aria-disabled', 'disabled', 'id', 'hidden', 'style'],
              childList: true,
              characterData: true,
              subtree: true,
            })
          }
        }
      }

      if (list === null || host === null || listInline === null || !list.isConnected || !host.isConnected) {
        targets.sync([])
        setScene(previous => previous === null ? previous : null)
        return
      }

      // React may rewrite the tablist's style object on its own updates.
      if (list.style.getPropertyValue('visibility') !== 'hidden') list.style.setProperty('visibility', 'hidden', 'important')
      if (list.style.getPropertyValue('pointer-events') !== 'none') list.style.setProperty('pointer-events', 'none', 'important')

      const tabs = readTabs(list)
      const rect = list.getBoundingClientRect()
      const hostRect = host.getBoundingClientRect()
      targets.sync([list, host, ...tabs.map(tab => tab.source)])
      if (rect.width <= 0 || rect.height <= 0) {
        setScene(previous => previous === null ? previous : null)
        return
      }

      const next: PluginTabsScene = {
        host,
        list,
        label: list.getAttribute('aria-label') ?? '',
        value: tabs.find(tab => tab.source.getAttribute('aria-selected') === 'true')?.value ?? tabs[0]?.value ?? null,
        tabs,
        left: Math.round((rect.left - hostRect.left - host.clientLeft) * 100) / 100,
        top: Math.round((rect.top - hostRect.top - host.clientTop) * 100) / 100,
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      }
      setScene(previous => previous !== null && sameScene(previous, next) ? previous : next)
    }

    const schedule = (): void => {
      if (raf === 0) raf = requestAnimationFrame(measure)
    }

    schedule()
    const poll = window.setInterval(schedule, 600)
    window.addEventListener('resize', schedule)
    return () => {
      if (raf !== 0) cancelAnimationFrame(raf)
      window.clearInterval(poll)
      window.removeEventListener('resize', schedule)
      targets.disconnect()
      restore()
    }
  }, [])

  if (scene === null) return null

  return createPortal((
    <div
      className="lg-plugin-tabs"
      style={{
        position: 'absolute',
        left: scene.left,
        top: scene.top,
        width: scene.width,
        height: scene.height,
      }}
    >
      <GlassTabs<string>
        aria-label={scene.label === '' ? 'Views' : scene.label}
        value={scene.value}
        onValueChange={(next: string) => {
          scene.tabs.find(tab => tab.value === next)?.source.click()
        }}
        options={scene.tabs.map(tab => ({ value: tab.value, label: tab.label }))}
        surface={surface}
        size="sm"
        className="lg-plugin-tabs-control"
      />
    </div>
  ), scene.host)
}
