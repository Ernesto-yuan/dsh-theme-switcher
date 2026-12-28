import { JSDOM } from 'jsdom'

import { en, zh, type Translate } from '../src/client/locales'
import type { StudioHostProps } from '../src/client/studio'

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
  url: 'http://localhost/',
  pretendToBeVisual: true,
})

const globals = globalThis as typeof globalThis & Record<string, unknown>
globals.window = dom.window
globals.document = dom.window.document
Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true })
for (const name of Object.getOwnPropertyNames(dom.window)) {
  if (name in globalThis) continue
  const descriptor = Object.getOwnPropertyDescriptor(dom.window, name)
  if (descriptor !== undefined) Object.defineProperty(globalThis, name, descriptor)
}
for (const name of ['Event', 'CustomEvent', 'KeyboardEvent', 'MouseEvent', 'FocusEvent', 'AbortSignal', 'AbortController']) {
  globals[name] = (dom.window as unknown as Record<string, unknown>)[name]
}

class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return [] }
}

globals.ResizeObserver = NoopObserver
globals.IntersectionObserver = NoopObserver
dom.window.ResizeObserver = NoopObserver as unknown as typeof ResizeObserver
dom.window.IntersectionObserver = NoopObserver as unknown as typeof IntersectionObserver
dom.window.matchMedia = ((query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
  dispatchEvent() { return false },
})) as typeof dom.window.matchMedia
globals.matchMedia = dom.window.matchMedia
dom.window.HTMLCanvasElement.prototype.getContext = (() => null) as typeof dom.window.HTMLCanvasElement.prototype.getContext
dom.window.Element.prototype.getAnimations = (() => []) as typeof dom.window.Element.prototype.getAnimations
dom.window.Element.prototype.scrollIntoView = () => {}

const errors: unknown[] = []
process.on('uncaughtException', (error) => { errors.push(error) })
process.on('unhandledRejection', (error) => { errors.push(error) })
const originalError = console.error
console.error = (...args: unknown[]) => {
  const message = String(args[0] ?? '')
  if (!message.includes('WebGL2 is not available') && !message.includes('Liquid glass renderer unavailable')) errors.push(args)
  originalError(...args)
}

async function main() {
  const React = await import('react')
  const { createRoot } = await import('react-dom/client')
const { StudioHost, StudioButton, NewSessionButton, StudioSettingsSection } = await import('../src/client/studio')
const { SlashMenu } = await import('../src/client/slash-menu')
const { ComposerButtonSkins } = await import('../src/client/composer-button-skins')
const { PluginPageTabsGlass } = await import('../src/client/plugin-page-tabs-glass')
const { ActionDropdowns } = await import('../src/client/action-dropdowns')
const { ComposerGlassCard } = await import('../src/client/composer-glass-card')
const { ModelMenu } = await import('../src/client/model-menu')
const { PermissionMenu } = await import('../src/client/permission-menu')
const { ContextMenuGlass } = await import('../src/client/context-menu-glass')
const { SettingsSwitchSkins } = await import('../src/client/settings-switch-skins')
  const { LiveGlass } = await import('../src/client/live-glass')
  const { openGlassStudio, updateGlassSettings, getGlassSettings, getGlassStudioOpen } = await import('../src/client/settings')

  const t = ((key: keyof typeof zh, values?: Record<string, string | number>) => {
    let message: string = zh[key] ?? en[key] ?? key
    if (values !== undefined) {
      for (const [name, value] of Object.entries(values)) message = message.replace(`{${name}}`, String(value))
    }
    return message
  }) as Translate

  const props: StudioHostProps = {
    t,
    useTheme: (selector) => selector({ preference: 'dark', active: { colorScheme: 'dark' } }),
    setThemePreference: (id) => { console.write(`theme: ${id}\n`) },
  }

  console.log('settings', JSON.stringify(getGlassSettings()))
  openGlassStudio()
  const root = createRoot(dom.window.document.getElementById('root') as HTMLElement)
  root.render(React.createElement(StudioHost, props))

  await new Promise((resolve) => setTimeout(resolve, 500))
  const text = dom.window.document.body.textContent ?? ''
  console.log('rendered text chars', text.length)
  console.log('text:', text.slice(0, 1200))
  console.log('has surface dialog', text.includes('表面'), text.includes('Liquid Glass'))
  console.log('tabpanels', dom.window.document.querySelectorAll('[role="tabpanel"]').length)
  console.log('dialog', dom.window.document.querySelectorAll('[role="dialog"]').length)
  const tabs = [...dom.window.document.querySelectorAll<HTMLElement>('[role="tab"]')]
  const themeTab = tabs.find((element) => element.textContent?.trim() === '主题')
  console.log('found theme tab', themeTab !== undefined)
  themeTab?.click()
  await new Promise((resolve) => setTimeout(resolve, 50))
  const visiblePanel = dom.window.document.querySelector<HTMLElement>('[role="tabpanel"]:not([hidden])')
  console.log('theme panel visible', visiblePanel?.textContent?.includes('界面主题') === true)

  const surfaceTab = [...dom.window.document.querySelectorAll<HTMLElement>('[role="tab"]')]
    .find((element) => element.textContent?.trim() === '表面')
  surfaceTab?.click()
  await new Promise((resolve) => setTimeout(resolve, 50))
  const options = [...dom.window.document.querySelectorAll<HTMLElement>('[role="radio"]')]
  const liquid = options.find((element) => element.textContent?.trim() === '清透')
  console.log('found liquid option', liquid !== undefined, options.length)
  liquid?.click()
  await new Promise((resolve) => setTimeout(resolve, 80))
  console.log('surface after click', getGlassSettings().surface)
  if (getGlassSettings().surface !== 'liquid' || getGlassSettings().blur !== 0)
    errors.push(new Error('Liquid inherited a frosted blur'))

  const done = [...dom.window.document.querySelectorAll<HTMLButtonElement>('button')]
    .find((element) => element.textContent?.trim() === '完成')
  console.log('found done', done !== undefined)
  done?.click()
  await new Promise((resolve) => setTimeout(resolve, 100))
  console.log('studio open after done', getGlassStudioOpen())
  console.log('errors', errors.length)
  if (errors.length > 0) {
    for (const error of errors.slice(0, 5)) console.log('ERR', error)
  }
  root.unmount()
  await new Promise((resolve) => setTimeout(resolve, 50))

  const triggerRoot = createRoot(dom.window.document.getElementById('root') as HTMLElement)
  triggerRoot.render(React.createElement(StudioButton, { t, wide: false }))
  await new Promise((resolve) => setTimeout(resolve, 60))
  const trigger = dom.window.document.querySelector<HTMLButtonElement>('button[aria-label="打开液态玻璃外观"]')
  console.log('found trigger', trigger !== null)
  trigger?.click()
  await new Promise((resolve) => setTimeout(resolve, 80))
  console.log('studio opened by trigger', getGlassStudioOpen())

  let started = 0
  triggerRoot.render(React.createElement(NewSessionButton, {
    t,
    wide: true,
    startSession: () => { started++ },
    children: React.createElement('span', null, 'fallback'),
  }))
  await new Promise((resolve) => setTimeout(resolve, 50))
  const newSession = dom.window.document.querySelector<HTMLButtonElement>('button.lg-new-session-button')
  console.log('new session glass button', newSession !== null)
  newSession?.click()
  console.log('new session callback', started)
  const menuState = {
    open: true,
    highlight: { source: 'commands', index: 1 },
    groups: [{
      source: 'commands',
      status: 'ready' as const,
      items: [
        { name: 'compact', label: '压缩', description: '压缩以上对话内容' },
        { name: 'export', label: '下载日志', description: '将当前会话内容导出为 ZIP' },
      ],
    }],
  }
  let picked = ''
  const emptyHeaders = new Map()
  const slashComposer = dom.window.document.createElement('div')
  slashComposer.setAttribute('data-composer-card', '')
  const slashEditor = dom.window.document.createElement('div')
  slashEditor.setAttribute('contenteditable', 'true')
  slashEditor.setAttribute('data-composer-input', '')
  slashComposer.appendChild(slashEditor)
  dom.window.document.body.appendChild(slashComposer)
  slashEditor.focus()
  triggerRoot.render(React.createElement(SlashMenu, {
    menu: { subscribe: () => () => {}, getSnapshot: () => menuState },
    headers: { subscribe: () => () => {}, getSnapshot: () => emptyHeaders },
    onPick: (source, index, action) => {
      picked = `${source}:${index}:${action ?? 'pick'}`
      slashEditor.innerHTML = '<p><span data-composer-command="export" contenteditable="false">/export</span><br></p>'
      document.getSelection()?.collapse(slashEditor.firstChild, 0)
    },
    onHover: () => {},
    onCrumb: () => {},
    onDismiss: () => {},
    t: (key: string) => ({ commands: '指令', 'suggestions.aria': '建议' }[key] ?? key),
  }))
  await new Promise((resolve) => setTimeout(resolve, 60))
  const commandMenu = dom.window.document.querySelector('.lg-command-menu')
  const commandOption = dom.window.document.getElementById('dsh-lg-slash-option-commands-1')
  console.log('slash glass menu', commandMenu !== null, commandOption?.textContent?.includes('下载日志'))
  console.log('slash focus restored', dom.window.document.activeElement === slashEditor, commandMenu !== null)
  commandOption?.click()
  await new Promise((resolve) => setTimeout(resolve, 60))
  const caret = document.getSelection()
  if (picked !== 'commands:1:pick' || caret?.anchorNode !== slashEditor.firstChild ||
      caret?.anchorOffset !== 1 || !caret.isCollapsed || document.activeElement !== slashEditor) {
    errors.push(new Error('command selection did not leave a caret after the chip'))
  }
  console.log('slash pick', picked, caret?.anchorOffset)
  if (errors.length > 0) console.log('errors after menu', errors.slice(0, 3).join('\n'))
  slashComposer.remove()
  const sourceCard = dom.window.document.createElement('div')
  sourceCard.setAttribute('data-composer-card', '')
  const sourceTools = dom.window.document.createElement('div')
  sourceTools.className = 'smoke_tools'
  sourceTools.getBoundingClientRect = () => ({
    left: 50, top: 150, right: 350, bottom: 190, width: 300, height: 40, x: 50, y: 150,
    toJSON: () => ({}),
  }) as DOMRect
  const sourceButton = dom.window.document.createElement('button')
  sourceButton.innerHTML = '<span>+</span>'
  sourceTools.appendChild(sourceButton)
  sourceCard.appendChild(sourceTools)
  dom.window.document.body.appendChild(sourceCard)
  let sourceClicks = 0
  sourceButton.addEventListener('click', () => { sourceClicks++ })
  sourceButton.getBoundingClientRect = () => ({
    left: 100, top: 200, right: 132, bottom: 232, width: 32, height: 32, x: 100, y: 200,
    toJSON: () => ({}),
  }) as DOMRect
  // A browser queues a first size report on every new subscription.
  // Recreating observers from a measurement would cause a frame loop.
  let subscriptions = 0
  class InitialSizeObserver extends NoopObserver {
    constructor(private readonly notify: () => void) { super() }
    observe() { subscriptions++; queueMicrotask(() => this.notify()) }
  }
  globals.ResizeObserver = InitialSizeObserver
  triggerRoot.render(React.createElement(ComposerButtonSkins, { surface: 'hybrid', tint: 0.55 }))
  await new Promise((resolve) => setTimeout(resolve, 80))
  if (subscriptions !== 2) errors.push(new Error('composer buttons resubscribed while idle: ' + subscriptions))
  subscriptions = 0
  const skinButton = dom.window.document.querySelector<HTMLButtonElement>('.lg-glass-skin-button')
  console.log('composer skin applied', skinButton !== null, sourceButton.style.opacity, sourceButton.style.pointerEvents)
  skinButton?.click()
  console.log('composer skin forwards click', sourceClicks)

  // Another plugin's toolbar button is rendered inside display:contents slot
  // wrappers. Its glass skin must anchor to the real toolbar row instead.
  const pluginSlot = document.createElement('div')
  pluginSlot.setAttribute('data-slot-item', '')
  pluginSlot.style.display = 'contents'
  const pluginButton = document.createElement('button')
  pluginButton.setAttribute('aria-label', '第三方插件动作')
  pluginButton.innerHTML = '<span>plugin</span>'
  let pluginClicks = 0
  pluginButton.addEventListener('click', () => { pluginClicks++ })
  pluginButton.getBoundingClientRect = () => ({
    left: 170, top: 160, right: 196, bottom: 186, width: 26, height: 26, x: 170, y: 160,
    toJSON: () => ({}),
  }) as DOMRect
  pluginSlot.appendChild(pluginButton)
  sourceTools.appendChild(pluginSlot)
  window.dispatchEvent(new Event('resize'))
  await new Promise((resolve) => setTimeout(resolve, 120))
  const pluginSkin = document.querySelector<HTMLButtonElement>('.lg-glass-skin-slot button[aria-label="第三方插件动作"]')
  const pluginSkinSlot = pluginSkin?.closest<HTMLElement>('.lg-glass-skin-slot') ?? null
  const pluginSkinOk = pluginSkin !== null
    && pluginSkinSlot?.parentElement === sourceTools
    && pluginSlot.querySelector('.lg-glass-skin-slot') === null
    && pluginSlot.style.position === ''
    && pluginSkinSlot.style.left === '120px'
    && pluginSkinSlot.style.top === '10px'
  console.log('composer skin follows plugin toolbar buttons', pluginSkinOk, pluginSkinSlot?.style.left, pluginSkinSlot?.style.top)
  pluginSkin?.click()
  if (!pluginSkinOk || pluginClicks !== 1) errors.push(new Error('plugin toolbar button skin lost its containing block'))
  subscriptions = 0
  sourceCard.remove()

  const glassComposer = document.createElement('div')
  glassComposer.setAttribute('data-composer-card', '')
  glassComposer.getBoundingClientRect = () => ({
    left: 100, top: 300, right: 900, bottom: 420, width: 800, height: 120, x: 100, y: 300,
    toJSON: () => ({}),
  }) as DOMRect
  document.body.appendChild(glassComposer)
  triggerRoot.render(React.createElement(ComposerGlassCard, { surface: 'hybrid', tint: 0.55, blur: 10 }))
  await new Promise((resolve) => setTimeout(resolve, 100))
  if (subscriptions !== 0) errors.push(new Error('composer backing should follow CSS layout without a resize subscription'))
  globals.ResizeObserver = NoopObserver
  const backing = glassComposer.querySelector<HTMLElement>(':scope > .lg-composer-glass[data-glass-fit]')
  const composerGlassVisible = backing !== null && parseFloat(backing.style.inset) === 0 && !backing.style.height && !backing.style.width
  const composerGlassIsolated = glassComposer.hasAttribute('data-glass-skip')
    && glassComposer.hasAttribute('data-lg-glass-backed')
  for (const [surface, blur, expected] of [
    ['hybrid', 10, 'hybrid'], ['liquid', 0, 'clear'], ['liquid', 3, 'liquid'],
    ['frosted', 16, 'frosted'], ['hybrid', 10, 'hybrid'],
  ] as const) {
    triggerRoot.render(React.createElement(ComposerGlassCard, { surface, tint: 0.55, blur }))
    await new Promise(resolve => setTimeout(resolve, 40))
    if (!backing?.isConnected || backing.dataset.composerSurface !== expected
        || backing.hasAttribute('data-glass-fit') === (expected === 'clear'))
      errors.push(new Error('composer changed host or used the wrong face: ' + expected))
  }
  const composerModal = document.createElement('div')
  composerModal.setAttribute('role', 'dialog')
  composerModal.setAttribute('aria-modal', 'true')
  document.body.appendChild(composerModal)
  await new Promise((resolve) => setTimeout(resolve, 100))
  const composerParkedInModal = document.querySelector('.lg-composer-glass') === null
    && !glassComposer.hasAttribute('data-glass-skip')
    && !glassComposer.hasAttribute('data-lg-glass-backed')
  composerModal.remove()
  await new Promise((resolve) => setTimeout(resolve, 100))
  const composerResumed = document.querySelector('.lg-composer-glass') !== null
    && glassComposer.hasAttribute('data-glass-skip')
    && glassComposer.hasAttribute('data-lg-glass-backed')
  console.log('composer keeps official liquid glass', composerGlassVisible, composerGlassIsolated)
  console.log('composer parks under modals and resumes afterwards', composerParkedInModal, composerResumed)
  if (!composerGlassVisible || !composerGlassIsolated) errors.push(new Error('composer did not keep isolated GlassCard backing'))
  if (!composerParkedInModal || !composerResumed) errors.push(new Error('composer glass was not parked and restored around a modal'))
  triggerRoot.render(null)
  await new Promise((resolve) => setTimeout(resolve, 50))
  glassComposer.remove()

  // The plugin page keeps its native tablist for state and header geometry;
  // one official GlassTabs control replaces the old per-tab GlassButtons.
  const tabsHost = document.createElement('div')
  tabsHost.setAttribute('data-plugin-header-part', 'tabs')
  tabsHost.className = 'smoke_pageTabs'
  tabsHost.getBoundingClientRect = () => ({
    left: 280, top: 96, right: 1240, bottom: 154, width: 960, height: 58, x: 280, y: 96,
    toJSON: () => ({}),
  }) as DOMRect
  const tabList = document.createElement('div')
  tabList.setAttribute('role', 'tablist')
  tabList.setAttribute('aria-label', '插件视图')
  tabList.getBoundingClientRect = () => ({
    left: 300, top: 120, right: 540, bottom: 154, width: 240, height: 34, x: 300, y: 120,
    toJSON: () => ({}),
  }) as DOMRect
  const nativeTabButtons: HTMLButtonElement[] = []
  for (const [index, [id, label]] of [['smoke-tab-installed', '已安装'], ['smoke-tab-market', '插件市场'], ['smoke-tab-connectors', '连接器']].entries()) {
    const button = document.createElement('button')
    button.setAttribute('role', 'tab')
    button.setAttribute('aria-selected', String(index === 0))
    button.id = id
    button.textContent = label
    nativeTabButtons.push(button)
    tabList.appendChild(button)
  }
  const tabClicks: string[] = []
  tabList.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null
    const picked = target?.closest<HTMLButtonElement>('[role="tab"]') ?? null
    if (picked === null || !tabList.contains(picked)) return
    tabClicks.push(picked.id)
    for (const tab of nativeTabButtons) tab.setAttribute('aria-selected', String(tab === picked))
  })
  tabsHost.appendChild(tabList)
  document.body.appendChild(tabsHost)
  triggerRoot.render(React.createElement(PluginPageTabsGlass, { surface: 'hybrid' }))
  await new Promise((resolve) => setTimeout(resolve, 120))
  const glassOptions = () => [...tabsHost.querySelectorAll<HTMLElement>('.lg-plugin-tabs-control [role="radio"]')]
  const glassTabsLayer = tabsHost.querySelector<HTMLElement>('.lg-plugin-tabs')
  const initialGlassOptions = glassOptions()
  const glassTabsMounted = tabsHost.querySelector('.lg-plugin-tabs-control') !== null
    && initialGlassOptions.length === 3
    && initialGlassOptions[0]?.textContent?.trim() === '已安装'
    && initialGlassOptions[0]?.getAttribute('aria-checked') === 'true'
    && tabList.style.visibility === 'hidden'
    && tabsHost.style.position === 'relative'
    && glassTabsLayer?.parentElement === tabsHost
    && glassTabsLayer.style.left === '20px'
    && glassTabsLayer.style.top === '24px'
    && glassTabsLayer.style.width === '240px'
  console.log('plugin page tabs use one official GlassTabs control', glassTabsMounted, initialGlassOptions.map(option => option.textContent?.trim()).join(' / '))
  if (!glassTabsMounted) errors.push(new Error('plugin page tabs did not mount as official GlassTabs'))
  initialGlassOptions[1]?.click()
  await new Promise((resolve) => setTimeout(resolve, 100))
  const glassTabsSwitched = tabClicks.includes('smoke-tab-market')
    && nativeTabButtons[1]?.getAttribute('aria-selected') === 'true'
    && glassOptions()[1]?.getAttribute('aria-checked') === 'true'
  console.log('glass tab pick drives the native tab state', glassTabsSwitched, tabClicks.join(','))
  if (!glassTabsSwitched) errors.push(new Error('GlassTabs pick did not reach native plugin tab state'))
  nativeTabButtons[2]?.click()
  await new Promise((resolve) => setTimeout(resolve, 100))
  const glassTabsFollowed = nativeTabButtons[2]?.getAttribute('aria-selected') === 'true'
    && glassOptions()[2]?.getAttribute('aria-checked') === 'true'
  console.log('glass tab selection follows native changes', glassTabsFollowed)
  if (!glassTabsFollowed) errors.push(new Error('GlassTabs did not mirror native plugin tab selection'))
  triggerRoot.render(null)
  await new Promise((resolve) => setTimeout(resolve, 50))
  const glassTabsReleased = tabsHost.querySelector('.lg-plugin-tabs') === null
    && tabList.style.visibility === ''
    && tabList.style.getPropertyValue('pointer-events') === ''
    && tabsHost.style.position === ''
  console.log('plugin tabs layer releases native tabs on unmount', glassTabsReleased)
  if (!glassTabsReleased) errors.push(new Error('plugin tabs layer left native tabs hidden'))
  tabsHost.remove()

  triggerRoot.render(React.createElement(ActionDropdowns, {
    settings: { surface: 'liquid', tint: 55, blur: 10, accent: 'aurora', customAccent: '#0064ff' },
  }))
  const view = document.createElement('button')
  Object.defineProperty(view, 'offsetWidth', { value: 28 })
  let selected = ''
  const viewProps = {
    anchor: {}, open: false, onClose() {},
    items: [{ type: 'label', id: 'group', text: 'Group' }, { id: 'flat', label: 'Flat' },
      { type: 'separator', id: 'sep' }, { id: 'updated', label: 'Updated' }],
    selectedIds: ['flat', 'updated'], onSelect(id: string) { selected = id },
  }
  Object.assign(view, { __reactFiber$fixture: { return: { memoizedProps: viewProps } } })
  document.body.append(view)
  await new Promise(resolve => setTimeout(resolve, 80))
  view.click()
  await new Promise(resolve => setTimeout(resolve, 150))
  const actions = document.querySelectorAll<HTMLElement>('.lg-action-dropdown [role="menuitem"]')
  const marked = Array.from(actions).filter(el => el.getAttribute('aria-current') === 'true')
  actions[0]?.click()
  await new Promise(resolve => setTimeout(resolve, 100))
  console.log('official action dropdown', actions.length, marked.length, selected)
  if (actions.length !== 2 || marked.length !== 2 || selected !== 'flat') errors.push(new Error('action dropdown'))
  triggerRoot.render(null)
  await new Promise(resolve => setTimeout(resolve, 80))
  if (view.hasAttribute('aria-expanded')) errors.push(new Error('dropdown trigger cleanup'))
  view.remove()

  const { WorkspaceDropdown } = await import('../src/client/workspace-dropdown')
  const rowHost = document.createElement('div')
  rowHost.className = 'test_heroWorkspaceRow'
  const chip = document.createElement('button')
  chip.className = 'test_workspace'
  chip.setAttribute('aria-haspopup', 'menu')
  chip.textContent = 'work'
  Object.defineProperty(chip, 'offsetWidth', { value: 88 })
  rowHost.append(chip)
  document.body.append(rowHost)
  Object.assign(rowHost, { __reactFiber$fixture: { child: { memoizedProps: {
    anchorRef: { current: chip }, items: [{ id: 'work', label: 'work' }], onSelect() {},
  } } } })
  triggerRoot.render(React.createElement(WorkspaceDropdown, { surface: 'hybrid' }))
  await new Promise(resolve => setTimeout(resolve, 80))
  const dropdown = rowHost.querySelector('.lg-workspace-anchor button[aria-haspopup="menu"]')
  triggerRoot.render(null)
  await new Promise(resolve => setTimeout(resolve, 80))
  if (!dropdown || chip.hasAttribute('data-lg-workspace-source') || rowHost.querySelector('.lg-workspace-anchor')) {
    errors.push(new Error('workspace dropdown mount and release'))
  }
  rowHost.remove()

  const { AccountMenuSkins } = await import('../src/client/account-menu-skins')
  const footer = document.createElement('div')
  const account = document.createElement('button')
  account.setAttribute('data-signed-out', 'false')
  account.setAttribute('aria-haspopup', 'menu')
  Object.assign(account, { __reactFiber$fixture: { memoizedProps: {
    t: (key: string) => key, openSettings() {}, contactUs() {},
  } } })
  account.getBoundingClientRect = () => new DOMRect(10, 800, footer.hidden ? 0 : 260, footer.hidden ? 0 : 44)
  footer.append(account)
  document.body.append(footer)
  triggerRoot.render(React.createElement(AccountMenuSkins, { surface: 'liquid' }))
  for (const hidden of [false, true, false]) {
    footer.hidden = hidden
    window.dispatchEvent(new Event('resize'))
    await new Promise(resolve => setTimeout(resolve, 100))
    const overlays = document.querySelectorAll('.lg-account-menu-anchor')
    if (hidden ? overlays.length !== 0 : overlays.length !== 1 || overlays[0]?.parentElement !== footer)
      errors.push(new Error('account overlay escaped its sidebar or survived collapse'))
  }
  triggerRoot.render(null)
  await new Promise(resolve => setTimeout(resolve, 50))
  footer.remove()

  const modelState = {
    current: { provider: 'provider', model: 'model', reasoningEffort: 'high' },
    status: 'ready' as const,
    error: null,
    groups: [{
      id: 'provider',
      name: 'Provider',
      models: [{
        id: 'model',
        name: 'DeepSeek-V4.1-Flash',
        reasoning: { efforts: [{ id: 'high', name: 'High' }] },
      }],
    }],
  }
  triggerRoot.render(React.createElement(ModelMenu, {
    directory: {
      store: { subscribe: () => () => {}, getSnapshot: () => modelState },
      load: async () => {},
      select: async () => {},
    },
  }))
  await new Promise((resolve) => setTimeout(resolve, 60))
  const modelTrigger = dom.window.document.querySelector<HTMLButtonElement>('.lg-model-trigger')
  console.log('model glass menu trigger', modelTrigger !== null, modelTrigger?.textContent?.includes('DeepSeek-V4.1-Flash'))

  const permissionState = { currentValue: 'workspace-write' }
  const permissionWrites: string[] = []
  const permissionMenu = React.createElement(PermissionMenu, {
    sessionId: 'smoke',
    useProjection: (key: string) => key === 'permissions' ? permissionState : undefined,
    remote: {
      catalog: async () => ({
        ok: true as const,
        value: {
          options: [
            { value: 'read-only', name: 'Read Only' },
            { value: 'workspace-write', name: 'Workspace Write' },
            { value: 'danger-full-access', name: 'Full access' },
            { value: 'auto', name: 'Auto review' },
          ],
        },
      }),
      set: async (request: { sessionId: string; preset: string }) => {
        permissionWrites.push(request.preset)
        return { ok: true as const }
      },
    },
  })
  triggerRoot.render(React.createElement(LiveGlass, { children: permissionMenu }))
  await new Promise((resolve) => setTimeout(resolve, 120))
  const permissionTrigger = dom.window.document.querySelector<HTMLButtonElement>('.lg-permission-trigger')
  console.log('permission glass menu trigger', permissionTrigger !== null, permissionTrigger?.textContent?.includes('工作区内修改'))
  permissionTrigger?.click()
  await new Promise((resolve) => setTimeout(resolve, 250))
  const permissionItems = [...dom.window.document.querySelectorAll<HTMLElement>('[role="menuitemradio"]')]
  if (!permissionTrigger?.querySelector('[data-native="PermissionIconWorkspaceWriteMedium"]') ||
      !permissionItems.every((row, i) => row.querySelector('[data-native="PermissionIcon' +
        ['ReadOnly', 'WorkspaceWrite', 'FullAccess', 'AutoReview'][i] + 'Regular"]'))) {
    errors.push(new Error('permission glyph mapping failed'))
  }
  const autoItem = permissionItems.find((element) => element.textContent?.includes('自动审查'))
  console.log('permission glass menu opens', permissionItems.length, autoItem !== undefined)
  const pane = document.querySelector<HTMLElement>('.lg-permission-menu canvas[data-panel-surface]')
  for (const [surface, blur] of [['frosted', '16'], ['hybrid', '10'], ['liquid', '0']] as const) {
    updateGlassSettings({ surface })
    await new Promise(resolve => setTimeout(resolve, 60))
    if (!pane?.isConnected || pane.dataset.panelSurface !== surface || pane.dataset.panelBlur !== blur)
      errors.push(new Error('open permission popup lost its material: ' + surface))
  }
  console.log('open popup follows surface', pane?.dataset.panelSurface, pane?.dataset.panelBlur)
  autoItem?.click()
  await new Promise((resolve) => setTimeout(resolve, 300))
  const riskDialog = dom.window.document.querySelector<HTMLElement>('[role="dialog"]')
  const riskActions = [...(riskDialog?.querySelectorAll<HTMLButtonElement>('[data-slot="dialog-close"]') ?? [])]
  const riskConfirm = riskActions.find((element) => element.textContent?.includes('启用自动审查'))
  const riskFooter = riskActions[0]?.parentElement
  const riskDialogOk = riskActions.length === 2
    && riskDialog?.querySelector('[role="toolbar"]') === null
    && riskFooter?.className.includes('*:grow') === true
    && riskFooter?.className.includes('*:basis-[calc(50%-5px)]') === true
    && riskActions.every((element) => element.className.includes('h-12'))
    && riskConfirm?.className.includes('bg-[#0088ff]') === true
    && riskConfirm?.className.includes('text-white') === true
  console.log(
    'risk dialog footer actions',
    riskDialogOk,
    riskActions.length,
  )
  if (!riskDialogOk) errors.push(new Error('risk confirmation does not use the shared equal-width footer with a solid primary action'))
  riskActions.find((element) => element.textContent?.includes('取消'))?.click()
  await new Promise((resolve) => setTimeout(resolve, 200))
  const riskCancelled = dom.window.document.querySelector('[role="dialog"]') === null && permissionWrites.length === 0
  console.log('risk dialog cancels without a preset write', riskCancelled)
  if (!riskCancelled) errors.push(new Error('risk confirmation cancel did not close cleanly'))

  const nativeMenu = document.createElement('div')
  nativeMenu.setAttribute('data-menu-material', '')
  nativeMenu.innerHTML = '<button type="button" role="menuitem"><span class="smoke_itemIcon"><svg data-native-icon=""></svg></span><span class="smoke_itemLabel">在应用中打开</span></button>'
  document.body.appendChild(nativeMenu)
  let menuActive: { kind: string } | null = { kind: 'session' }
  const menuListeners = new Set<() => void>()
  const setMenuActive = (next: { kind: string } | null): void => {
    menuActive = next
    for (const listener of menuListeners) listener()
  }
  const appIconSrc = 'data:image/gif;base64,R0lGODlhAQABAAAAACw='
  const contextActions = [
    { id: 'openWith', label: '在应用中打开', icon: { key: 'open-in-app.application' }, children: [
      { id: 'app:cursor', label: 'Cursor', icon: { key: 'open-in-app.application', src: appIconSrc } },
    ] },
  ]
  const contextMenus = {
    active: {
      subscribe: (listener: () => void) => {
        menuListeners.add(listener)
        return () => { menuListeners.delete(listener) }
      },
      getSnapshot: () => menuActive,
    },
    resolve: () => ({
      source: { subscribe: () => () => {}, getSnapshot: () => contextActions },
      select: () => {},
      dispose: () => {},
    }),
    close: () => { setMenuActive(null) },
  }
  triggerRoot.render(React.createElement(ContextMenuGlass, { contextMenus }))
  await new Promise((resolve) => setTimeout(resolve, 500))
  const openWith = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')]
    .find((element) => !nativeMenu.contains(element) && element.textContent?.includes('在应用中打开'))
  const triggerIcon = openWith?.querySelector('[data-native-icon]') !== null
  console.log('context submenu trigger keeps its icon', triggerIcon, openWith?.getAttribute('aria-haspopup'))
  if (triggerIcon !== true) errors.push(new Error('context submenu trigger lost its icon'))
  openWith?.click()
  await new Promise((resolve) => setTimeout(resolve, 300))
  const appItem = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')]
    .find((element) => !nativeMenu.contains(element) && element.textContent?.includes('Cursor'))
  const appImg = appItem?.querySelector<HTMLImageElement>('.lg-context-icon img')
  const submenuIcon = appImg?.getAttribute('src') === appIconSrc && appImg.width === 14 && appImg.height === 14
  console.log('context submenu app icon image', submenuIcon, appImg?.getAttribute('src'))
  if (!submenuIcon) errors.push(new Error('context submenu application icon missing'))
  setMenuActive(null)
  await new Promise((resolve) => setTimeout(resolve, 200))
  const pickedImages: string[] = []
  const imageActions = [
    { id: 'copyImage', label: '复制图片' },
    { id: 'reveal', label: '在文件夹中显示', disabled: true },
  ]
  contextMenus.resolve = () => ({
    source: { subscribe: () => () => {}, getSnapshot: () => imageActions },
    select: (id: string) => { pickedImages.push(id) },
    dispose: () => {},
  })
  setMenuActive({ kind: 'image' })
  await new Promise(resolve => setTimeout(resolve, 300))
  const imageMenu = document.querySelector('.lg-context-menu[data-lg-kind=image][data-glass-popup]')
  const imageRows = imageMenu?.querySelectorAll<HTMLElement>('[role=menuitem]')
  imageRows?.[1]?.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
  imageRows?.[0]?.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
  console.log('image glass context menu', imageRows?.length, pickedImages)
  if (imageRows?.length !== 2 || pickedImages.join() !== 'copyImage') errors.push(new Error('image menu did not dispatch exactly one enabled action'))
  nativeMenu.remove()

  const settingsModal = dom.window.document.createElement('div')
  settingsModal.setAttribute('data-shortcut-modal', 'settings')
  const switchParent = dom.window.document.createElement('div')
  const switchSource = dom.window.document.createElement('button')
  switchSource.setAttribute('role', 'switch')
  switchSource.setAttribute('aria-checked', 'true')
  switchSource.setAttribute('aria-label', 'Test switch')
  switchSource.getBoundingClientRect = () => ({
    left: 300, top: 200, right: 350, bottom: 227, width: 50, height: 27, x: 300, y: 200,
    toJSON: () => ({}),
  }) as DOMRect
  switchParent.appendChild(switchSource)
  settingsModal.appendChild(switchParent)
  dom.window.document.body.appendChild(settingsModal)
  triggerRoot.render(React.createElement(SettingsSwitchSkins, { theme: 'light', color: '#4b8cff' }))
  await new Promise((resolve) => setTimeout(resolve, 80))
  console.log('settings switch skin', dom.window.document.querySelector('.lg-switch-skin-slot [role="switch"]') !== null, switchSource.style.opacity)
  console.log('settings switch markup', dom.window.document.querySelector('.lg-switch-skin-slot')?.outerHTML.slice(0, 500))
  settingsModal.remove()

  triggerRoot.unmount()
  await new Promise((resolve) => setTimeout(resolve, 50))

  const inlineRoot = createRoot(dom.window.document.getElementById('root') as HTMLElement)
  inlineRoot.render(React.createElement(StudioSettingsSection, props))
  await new Promise((resolve) => setTimeout(resolve, 120))
  const inlinePage = dom.window.document.querySelector<HTMLElement>('.lg-settings-page')
  const inlineText = inlinePage?.textContent ?? ''
  const inlineLayout = inlinePage !== null
    && inlineText.includes('外观')
    && inlineText.includes('主题')
    && inlineText.includes('关于')
    && inlinePage.querySelector('[role="tablist"]') === null
    && inlinePage.querySelectorAll('.lg-settings-card').length === 3
  console.log('inline settings uses stacked settings groups', inlineLayout)
  if (!inlineLayout) errors.push(new Error('inline settings did not use the stacked settings layout'))
  inlineRoot.unmount()
  await new Promise((resolve) => setTimeout(resolve, 50))

  const { installModalGlassRefresh } = await import('../src/client/glass-refresh')
  const refreshedHost = document.createElement('div')
  refreshedHost.setAttribute('data-glass-host', '')
  let refreshCount = 0
  refreshedHost.addEventListener('glass-measure', () => { refreshCount += 1 })
  document.body.appendChild(refreshedHost)
  const smokeDialog = document.createElement('div')
  smokeDialog.setAttribute('role', 'dialog')
  smokeDialog.setAttribute('aria-modal', 'true')
  document.body.appendChild(smokeDialog)
  const stopModalRefresh = installModalGlassRefresh()
  await new Promise((resolve) => setTimeout(resolve, 60))
  const whileOpen = refreshCount
  smokeDialog.remove()
  await new Promise((resolve) => setTimeout(resolve, 150))
  const modalRefresh = whileOpen === 0 && refreshCount === 1
  console.log('glass hosts refresh after the last modal closes', modalRefresh, whileOpen, refreshCount)
  if (!modalRefresh) errors.push(new Error('glass hosts were not refreshed after a modal closed'))
  stopModalRefresh()
  refreshedHost.remove()

  const { SettingsSelectSkins } = await import('../src/client/settings-select-skins')
  const selectHost = document.createElement('div')
  document.body.appendChild(selectHost)
  const selectPanel = document.createElement('div')
  selectPanel.setAttribute('data-shortcut-modal', 'settings')
  const selection = document.createElement('button')
  selection.className = 'smoke_selector'
  selection.textContent = 'A'
  let selectionTop = 100
  selection.getBoundingClientRect = () => ({
    x: 100, y: selectionTop, top: selectionTop, left: 100, right: 220, bottom: selectionTop + 36,
    width: 120, height: 36, toJSON: () => ({}),
  })
  ;(selection as unknown as Record<string, unknown>)['__reactFiber$smoke'] = {
    memoizedProps: {
      options: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }],
      value: 'a',
      onSelect: () => {},
    },
  }
  selectPanel.appendChild(selection)
  document.body.appendChild(selectPanel)
  const selectRoot = createRoot(selectHost)
  selectRoot.render(React.createElement(SettingsSelectSkins, { surface: 'hybrid' }))
  await new Promise((resolve) => setTimeout(resolve, 120))
  const positioned = document.querySelector<HTMLElement>('.lg-settings-select-slot')
  const selectStyleOk = positioned !== null
    && positioned.style.width === '120px'
    && positioned.style.top === '102px'
    && positioned.style.left === '100px'
    && positioned.parentElement === selectPanel
  const selectAnchored = selectPanel.style.position === 'relative'
  selection.remove()
  await new Promise((resolve) => setTimeout(resolve, 120))
  const selectLeaves = document.querySelector('.lg-settings-select-slot') === null
  const selectRestored = selectPanel.style.position === ''
  const selectLayout = selectStyleOk && selectAnchored && selectLeaves && selectRestored
  console.log('settings select skin is in-place and leaves with its section', selectLayout, selectStyleOk, selectAnchored, selectLeaves, selectRestored)
  if (!selectLayout) errors.push(new Error('settings select skin was not in place or did not clean up'))
  selectRoot.unmount()
  selectHost.remove()
  selectPanel.remove()

  const switchHost = document.createElement('div')
  document.body.appendChild(switchHost)
  const switchPanel = document.createElement('div')
  switchPanel.setAttribute('data-shortcut-modal', 'settings')
  const toggle = document.createElement('button')
  toggle.setAttribute('role', 'switch')
  toggle.setAttribute('aria-checked', 'false')
  let toggleTop = 200
  toggle.getBoundingClientRect = () => ({
    x: 300, y: toggleTop, top: toggleTop, left: 300, right: 344, bottom: toggleTop + 24,
    width: 44, height: 24, toJSON: () => ({}),
  })
  switchPanel.appendChild(toggle)
  document.body.appendChild(switchPanel)
  const switchRoot = createRoot(switchHost)
  switchRoot.render(React.createElement(SettingsSwitchSkins, { theme: 'light', color: '#0064ff' }))
  await new Promise((resolve) => setTimeout(resolve, 120))
  const switchSlot = document.querySelector<HTMLElement>('.lg-switch-skin-slot')
  const switchPlaced = switchSlot !== null
    && switchSlot.style.top === '200px'
    && switchSlot.style.left === '300px'
    && switchSlot.parentElement === switchPanel
  const switchAnchored = switchPanel.style.position === 'relative'
  toggle.remove()
  await new Promise((resolve) => setTimeout(resolve, 120))
  const switchLeaves = document.querySelector('.lg-switch-skin-slot') === null
  const switchRestored = switchPanel.style.position === ''
  const switchLayout = switchPlaced && switchAnchored && switchLeaves && switchRestored
  console.log('settings switch skin is in-place and leaves with its section', switchLayout, switchPlaced, switchAnchored, switchLeaves, switchRestored)
  if (!switchLayout) errors.push(new Error('settings switch skin was not in place or did not clean up'))
  switchRoot.unmount()
  switchHost.remove()
  switchPanel.remove()

  const { apply } = await import('../src/client/index')
  const disposers: Array<() => void> = []
  const registrations: string[] = []
  apply({
    effect: (handler) => {
      const dispose = handler()
      if (typeof dispose === 'function') disposers.push(dispose)
    },
    get: () => undefined,
    inject: () => {},
    locale: {
      register: () => () => {},
      bind: () => t,
    },
    slots: {
      inject: (_name, register) => { register() },
      register: (options) => {
        registrations.push(String(options.name))
        return () => {}
      },
    },
    theme: { setTheme: () => {} },
  })
  await new Promise((resolve) => setTimeout(resolve, 30))
  console.log('apply registered slots', registrations.join(','))
  const heroSlotRemoved = !registrations.includes('conversation.hero.brand.mark')
  console.log('hero brand mark slot removed', heroSlotRemoved)
  if (!heroSlotRemoved) errors.push(new Error('hero brand mark slot is still registered'))
  console.log('style tags', dom.window.document.querySelectorAll('style[data-dsh-liquid-glass]').length)
  const installedCss = dom.window.document.querySelector('style[data-dsh-liquid-glass="base"]')?.textContent ?? ''
  const captionRule = installedCss.includes("[data-glass-skip][role='presentation']")
    && installedCss.includes('inset-block-start: var(--dsh-frame-chrome-top, 0px)')
  console.log('glass dialog backdrop leaves the Windows caption strip clear', captionRule)
  if (!captionRule) errors.push(new Error('glass dialog backdrop covers the Windows caption strip'))
  const statsDialogSkin = installedCss.includes("body > div[role='dialog'][style*='position-anchor']")
    && !installedCss.includes('[data-dockkit-float], [data-quote-popover], [data-session-stats-details]')
    && !/\[data-session-stats-details\]\s*\{[^}]*background-color:/.test(installedCss)
  console.log('stats dialog skins the portaled panel instead of framing its details list', statsDialogSkin)
  if (!statsDialogSkin) errors.push(new Error('stats dialog frame lands on its inner details list'))
  const sidebarHeaderActions = !installedCss.includes('[data-sidebar-workspace-header]')
  const dockMask = installedCss.match(/\[data-composer-seat\]:has\(\[data-composer-dock\]\)::after\s*\{([^}]+)\}/)?.[1] ?? ''
  const dockProtected = installedCss.includes('anchor-name: --lg-dock')
    && dockMask.includes('position-anchor: --lg-dock') && dockMask.includes('anchor(top,')
    && dockMask.includes('pointer-events: none') && dockMask.includes('var(--dsw-alias-bg-base) 48px')
  console.log('sticky composer shields stats while scrolling', dockProtected)
  if (!dockProtected) errors.push(new Error('transcript can overlap the composer dock'))
  const composerSeatFlat = /\[data-composer-seat\]\s*\{[^}]*background:\s*none !important;/.test(installedCss)
  console.log('workspace header actions stay native flat buttons; composer seat has no fade', sidebarHeaderActions, composerSeatFlat)
  if (!sidebarHeaderActions) errors.push(new Error('workspace header action buttons still receive the glass bevel'))
  if (!composerSeatFlat) errors.push(new Error('composer seat still paints its native background fade'))
  const solidSettings = /\[data-shortcut-modal='settings'\]\s*\{[^}]*background-color:\s*var\(--dsw-alias-bg-layer-2\) !important;[^}]*backdrop-filter:\s*none !important;/.test(installedCss)
    && !installedCss.includes('.lg-settings-glass')
    && !installedCss.includes('.lg-dock-glass')
    && !installedCss.includes('.lg-session-panel-glass')
  const composerGlass = /\[data-composer-card\]\[data-lg-glass-backed\]\s*\{[^}]*background:\s*transparent !important;/.test(installedCss)
  const presetLayer = /\.lg-preset-menu-anchor\s*\{[^}]*z-index:\s*900;/.test(installedCss)
  const presetGeometry = /\.lg-preset-menu-trigger\s*\{[^}]*padding:\s*0 0\.5rem !important;[^}]*border-width:\s*0 !important;/.test(installedCss)
    && /\.lg-preset-trigger-content\s*\{[^}]*gap:\s*0\.25rem;/.test(installedCss)
    && /\.lg-preset-trigger-content > svg:last-child\s*\{[^}]*inline-size:\s*0\.875rem !important;/.test(installedCss)
  console.log('settings stays a solid CSS card without page-snapshot backplates', solidSettings)
  console.log('composer keeps the official liquid glass backing', composerGlass)
  console.log('agent preset portal stays below modals and fits its trigger', presetLayer, presetGeometry)
  if (!solidSettings) errors.push(new Error('Settings or another large surface still uses a page-snapshot GlassCard'))
  if (!composerGlass) errors.push(new Error('Composer is missing its official liquid glass backing'))
  if (!presetLayer || !presetGeometry) errors.push(new Error('Agent preset trigger layer or geometry regressed'))
  updateGlassSettings({ surface: 'liquid', blur: 2 })
  updateGlassSettings({ surface: 'frosted' })
  const frost = getGlassSettings().blur
  updateGlassSettings({ surface: 'hybrid' })
  const hybrid = getGlassSettings().blur
  updateGlassSettings({ surface: 'liquid' })
  const rootStyle = document.documentElement.style
  console.log('independent surface blur', frost, hybrid, getGlassSettings().blur)
  if (frost !== 16 || hybrid !== 10 || getGlassSettings().blur !== 2
      || rootStyle.getPropertyValue('--dsh-lg-blur') !== '2px')
    errors.push(new Error('surface blur settings out of sync'))
  if (installedCss.includes('blur(22px)') || !installedCss.includes('overflow-clip-margin: 0;'))
    errors.push(new Error('fixed menu blur or composer overscan'))
  updateGlassSettings({ accent: 'custom', customAccent: '#336699' })
  await new Promise((resolve) => setTimeout(resolve, 20))
  console.log(
    'accent variables',
    dom.window.document.documentElement.style.getPropertyValue('--dsh-lg-accent'),
    dom.window.document.documentElement.style.getPropertyValue('--tab-bar-accent'),
  )
  updateGlassSettings({ accent: 'aurora', customAccent: '#7aa2ff' })
  for (const dispose of disposers) dispose()
  console.log('cleaned styles', dom.window.document.querySelectorAll('style[data-dsh-liquid-glass]').length)
  console.log('cleaned accent variable', dom.window.document.documentElement.style.getPropertyValue('--dsh-lg-accent') === '')
  if (errors.length > 0) console.log('errors at end', errors.slice(0, 3))
  process.exit(errors.length > 0 ? 1 : 0)
}

void main()
