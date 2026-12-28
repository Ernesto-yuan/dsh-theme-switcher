import tailwindCss from '../../build/tailwind.css'
import { en, NS, zh, type Translate } from './locales'
import { installGlassTheme } from './settings'
import { ContextMenuGlass, type ContextMenusFace } from './context-menu-glass'
import { ModelMenu, type ModelDirectoryFace } from './model-menu'
import { SlashMenu, type SlashMenuProps } from './slash-menu'
import { PermissionMenu, type PermissionMenuProps } from './permission-menu'
import {
  StudioHost,
  StudioSettingsSection,
  NewSessionButton,
  type NewSessionSlotProps,
  type StudioSlotProps,
} from './studio'
import { LiveGlass } from './live-glass'
import studioCss from './studio.css'
import surfacesCss from './surfaces.css'

export const inject = ['slots', 'locale', 'theme', 'uiWorkspace']

type Disposer = () => void

type ClientContext = {
  effect: (handler: () => Disposer | void, label?: string) => void
  get: (name: string) => unknown
  inject: (services: string[], callback: (scope: ClientContext) => void) => void
  locale: {
    register: (namespace: string, dictionaries: Record<string, unknown>) => Disposer
    bind: (namespace: string) => Translate
  }
  slots: {
    inject: (name: string, register: () => unknown) => void
    register: (options: Record<string, unknown>, component: (props: unknown) => unknown) => unknown
  }
  theme: {
    setTheme: (id: string) => void
  }
}

const STYLE_ATTRIBUTE = 'data-dsh-liquid-glass'

const installStyles = (): Disposer => {
  for (const existing of document.querySelectorAll(`style[${STYLE_ATTRIBUTE}]`)) existing.remove()
  for (const existing of document.querySelectorAll(`link[${STYLE_ATTRIBUTE}]`)) existing.remove()
  const base = document.createElement('style')
  base.setAttribute(STYLE_ATTRIBUTE, 'base')
  base.textContent = `${tailwindCss}\n${studioCss}\n${surfacesCss}`
  document.head.append(base)
  const fonts = document.createElement('link')
  fonts.rel = 'stylesheet'
  fonts.href = 'https://fonts.googleapis.com/css2?family=Cal+Sans&family=Geist:wght@300;400;500;600&family=Geist+Mono:wght@400;500&display=swap'
  fonts.setAttribute(STYLE_ATTRIBUTE, 'fonts')
  document.head.append(fonts)
  return () => { base.remove(); fonts.remove() }
}

/**
 * The browser half of the Liquid Glass bundle. The Harness palette and page
 * background stay stock; the official kit is used for the entry controls and
 * the studio rendered over the live page.
 */
export function apply(ctx: ClientContext, options: { settingsSection?: boolean } = {}): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'liquid-glass: locale')
  ctx.effect(installStyles, 'liquid-glass: styles')
  ctx.effect(installGlassTheme, 'liquid-glass: document theme')

  const t = ctx.locale.bind(NS)
  let setTeamMode: ((sessionId: string, enabled: boolean) => Promise<unknown>) | undefined
  ctx.inject(['remote', 'remote.agentTeams'], (scope) => {
    const teams = scope.get('remote.agentTeams') as {
      setEnabled: (sessionId: string, enabled: boolean) => Promise<unknown>
    } | undefined
    if (teams !== undefined) setTeamMode = (sessionId, enabled) => teams.setEnabled(sessionId, enabled)
  })
  const uiWorkspace = ctx.get('uiWorkspace') as {
    startSession: (workspaceId?: string) => void
  } | undefined
  const slashT = (key: string): string => {
    try {
      return (ctx.locale.bind('slash.menu') as unknown as (value: string) => string)(key)
    } catch {
      // The slash menu falls back to raw keys if its locale is not registered.
      return key
    }
  }

  ctx.slots.inject('sidebar.session.action', () => ctx.slots.register({
    name: 'sidebar.session.action',
    id: 'liquid-glass-new-session',
    order: 20,
    locale: NS,
  }, (props: unknown) => {
    const slotProps = props as NewSessionSlotProps
    return (
      <NewSessionButton
        {...slotProps}
        startSession={uiWorkspace === undefined ? undefined : () => { uiWorkspace.startSession() }}
      />
    )
  }))

  ctx.slots.inject('shell.overlay', () => ctx.slots.register({
    name: 'shell.overlay',
    id: 'liquid-glass-studio',
    order: 60,
    locale: NS,
    label: () => t('title'),
  }, (props: unknown) => (
    <StudioHost
      {...(props as StudioSlotProps)}
      setThemePreference={(id) => { ctx.theme.setTheme(id) }}
    />
  )))

  if (options.settingsSection !== false) {
    ctx.slots.inject('settings.section', () => ctx.slots.register({
      name: 'settings.section',
      id: 'liquid-glass',
      order: 50,
      locale: NS,
      label: () => t('trigger'),
    }, (props: unknown) => (
      <StudioSettingsSection
        {...(props as StudioSlotProps)}
        setThemePreference={(id) => { ctx.theme.setTheme(id) }}
      />
    )))
  }

  ctx.inject(['contextMenus'], (scope) => {
    const contextMenus = scope.get('contextMenus') as ContextMenusFace
    ctx.slots.inject('shell.overlay', () => ctx.slots.register({
      name: 'shell.overlay',
      id: 'liquid-glass-context-menu',
      order: 70,
    }, () => <ContextMenuGlass contextMenus={contextMenus} />))
  })

  // The slash solver lives in its own plugin scope; resolve those services
  // lazily, as the built-in input-trigger plugin does itself.
  ctx.inject(['slots', 'inputTriggers', 'sessions'], (scope) => {
    const sessions = scope.get('sessions') as {
      scope: (sessionId: string) => unknown
    } | undefined
    const inputTriggers = scope.get('inputTriggers') as {
      sessionOf: (actx: unknown) => {
        menu: SlashMenuProps['menu']
        headers: SlashMenuProps['headers']
        pick: (source: string, index: number, action?: 'pick' | 'drill') => void
        pickCrumb: (source: string, index: number) => void
        hover: (source: string, index: number) => void
        dismiss: () => void
      }
    } | undefined
    if (sessions === undefined || inputTriggers === undefined) return
    scope.slots.inject('conversation.input.overlay', () => scope.slots.register({
      name: 'conversation.input.overlay',
      id: 'slash-menu',
      order: 0,
      // The shipped layer is priority 0; a lower rank is the cell shadowing winner.
      priority: -1,
      inject: (sessionId: unknown) => {
        const actx = sessions.scope(String(sessionId))
        if (actx === undefined) throw new Error('liquid-glass: session scope missing')
        const controller = inputTriggers.sessionOf(actx)
        return {
          menu: controller.menu,
          headers: controller.headers,
          onPick: (source: string, index: number, action?: 'pick' | 'drill') => {
            controller.pick(source, index, action)
          },
          onCrumb: (source: string, index: number) => { controller.pickCrumb(source, index) },
          onHover: (source: string, index: number) => { controller.hover(source, index) },
          onDismiss: () => { controller.dismiss() },
        }
      },
    }, (props: unknown) => (
      <LiveGlass><SlashMenu {...(props as SlashMenuProps)} t={slashT} /></LiveGlass>
    )))
  })

  ctx.inject(['slots', 'remote.permissionPresets'], (scope) => {
    const permission = scope.get('remote.permissionPresets') as
      PermissionMenuProps['remote'] | undefined
    if (permission === undefined) return
    scope.slots.inject('conversation.input.permission', () => scope.slots.register({
      name: 'conversation.input.permission',
      priority: -1,
      inject: (sessionId: unknown) => ({
        sessionId: String(sessionId),
        remote: permission,
      }),
    }, (props: unknown) => (
      <LiveGlass><PermissionMenu {...(props as PermissionMenuProps)} /></LiveGlass>
    )))
  })

  ctx.inject(['slots', 'modelDirectories'], (scope) => {
    const models = scope.get('modelDirectories') as {
      directoryFor: (sessionId: string) => ModelDirectoryFace
    } | undefined
    if (models === undefined) return
    scope.slots.inject('conversation.input.model', () => scope.slots.register({
      name: 'conversation.input.model',
      priority: -1,
      inject: (sessionId: unknown) => ({
        directory: models.directoryFor(String(sessionId)),
        sessionId: String(sessionId),
      }),
    }, (props: unknown) => (
      <LiveGlass><ModelMenu {...(props as { directory: ModelDirectoryFace })} setTeamMode={setTeamMode} /></LiveGlass>
    )))
  })
}
