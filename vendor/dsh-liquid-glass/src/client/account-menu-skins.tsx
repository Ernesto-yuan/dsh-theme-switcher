import { useEffect, useRef, useState, type ReactNode, type SyntheticEvent } from 'react'
import { createPortal } from 'react-dom'

import {
  GlassMenu,
  GlassMenuContent,
  GlassMenuItem,
  GlassMenuTrigger,
} from '../../vendor/liquid-glass/glass-menu'
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from '../../vendor/liquid-glass/glass-dialog'
import { CloseIcon, InfoIcon, SlidersIcon } from './icons'

type AccountOwner = {
  t?: (key: string) => unknown
  openSettings?: () => void
  contactUs?: () => void
  start?: () => Promise<unknown>
  settingsShortcut?: unknown
  signOut?: () => Promise<void>
  hasRunningAccountTasks?: () => Promise<boolean>
}

type AccountMenuItem = {
  readonly id?: unknown
  readonly icon?: ReactNode
}

type AccountSkin = {
  anchor: HTMLElement
  width: number
  height: number
  signedIn: boolean
  owner: AccountOwner
  trigger: HTMLButtonElement
  html: string
  menuItems: readonly AccountMenuItem[] | undefined
  ariaLabel: string
  settingsLabel: string
  contactLabel: string
  signOutLabel: string
  signInLabel: string
}

const ACCOUNT_TRIGGER = 'button[aria-haspopup="menu"][data-signed-out]'

function readOwner(trigger: HTMLButtonElement): AccountOwner | null {
  const fiberKey = Object.getOwnPropertyNames(trigger).find(key => key.startsWith('__reactFiber$'))
  if (fiberKey === undefined) return null
  let fiber = (trigger as unknown as Record<string, unknown>)[fiberKey] as {
    return?: unknown
    memoizedProps?: Record<string, unknown>
  } | null
  for (let depth = 0; depth < 24 && fiber !== null && fiber !== undefined; depth += 1) {
    const props = fiber.memoizedProps
    if (props !== null && props !== undefined
      && typeof props.openSettings === 'function'
      && typeof props.contactUs === 'function'
      && typeof props.t === 'function') {
      return props as AccountOwner
    }
    fiber = fiber.return as typeof fiber
  }
  return null
}

function readMenuItems(trigger: HTMLButtonElement): readonly AccountMenuItem[] | undefined {
  const fiberKey = Object.getOwnPropertyNames(trigger).find(key => key.startsWith('__reactFiber$'))
  if (fiberKey === undefined) return undefined
  let fiber = (trigger as unknown as Record<string, unknown>)[fiberKey] as {
    return?: unknown
    memoizedProps?: Record<string, unknown>
  } | null
  for (let depth = 0; depth < 40 && fiber !== null && fiber !== undefined; depth += 1) {
    const props = fiber.memoizedProps
    const items = props?.items
    if (Array.isArray(items)
      && items.some(item => item !== null && typeof item === 'object' && (item as { id?: unknown }).id === 'settings')
      && items.some(item => item !== null && typeof item === 'object' && (item as { id?: unknown }).id === 'contact')) {
      return items as readonly AccountMenuItem[]
    }
    fiber = fiber.return as typeof fiber
  }
  return undefined
}

function text(owner: AccountOwner, key: string, fallback: string): string {
  try {
    const value = owner.t?.(key)
    return typeof value === 'string' && value.length > 0 ? value : fallback
  } catch {
    return fallback
  }
}

function LogoutGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" strokeWidth={1.5}>
      <path d="M5.5 1.5H3C2.17 1.5 1.5 2.17 1.5 3V13C1.5 13.83 2.17 14.5 3 14.5H5.5M5 8H14.5M10.5 4L14.5 8L10.5 12" stroke="currentColor" strokeLinejoin="round" />
    </svg>
  )
}

function SignInGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" strokeWidth={1.5}>
      <circle cx="8" cy="5.2" r="2.6" stroke="currentColor" />
      <path d="M2.8 13.3c.5-2.4 2.5-3.8 5.2-3.8s4.7 1.4 5.2 3.8" stroke="currentColor" strokeLinecap="round" />
    </svg>
  )
}

export function AccountMenuSkins({ surface }: {
  surface: 'hybrid' | 'liquid' | 'frosted'
}) {
  const [skin, setSkin] = useState<AccountSkin | null>(null)
  const [open, setOpen] = useState(false)
  const [signOutDialog, setSignOutDialog] = useState<{
    owner: AccountOwner
    running: boolean | 'unknown'
    busy: boolean
    failed: boolean
  } | null>(null)
  const bypassRef = useRef(false)

  useEffect(() => {
    let raf = 0
    let observed: HTMLButtonElement | null = null
    const resize = new ResizeObserver(() => schedule())
    const measure = (): void => {
      raf = 0
      const trigger = document.querySelector<HTMLButtonElement>(ACCOUNT_TRIGGER)
      if (observed !== trigger) {
        resize.disconnect()
        observed = trigger
        if (trigger) resize.observe(trigger)
      }
      const anchor = trigger?.parentElement
      const rect = trigger?.getBoundingClientRect()
      const owner = trigger && readOwner(trigger)
      if (!trigger || !anchor || !owner || !rect || !rect.width || !rect.height
          || trigger.closest('[hidden], [inert]') || getComputedStyle(trigger).visibility === 'hidden') {
        setSkin(null)
        setOpen(false)
        return
      }
      const signedIn = trigger.getAttribute('data-signed-out') !== 'true'
      const menuItems = readMenuItems(trigger)
      const next: AccountSkin = {
        anchor,
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        signedIn,
        owner,
        trigger,
        html: trigger.innerHTML,
        menuItems,
        ariaLabel: trigger.getAttribute('aria-label') ?? text(owner, 'menu', '账号菜单'),
        settingsLabel: text(owner, 'settings', '设置'),
        contactLabel: text(owner, 'contactUs', '意见反馈'),
        signOutLabel: text(owner, 'signOut', '退出登录'),
        signInLabel: text(owner, 'signIn', '登录'),
      }
      setSkin(previous => previous !== null
        && previous.anchor === next.anchor
        && previous.width === next.width
        && previous.height === next.height
        && previous.signedIn === next.signedIn
        && previous.owner === next.owner
        && previous.trigger === next.trigger
        && previous.html === next.html
        && previous.menuItems === next.menuItems
        ? previous
        : next)
    }

    const schedule = (): void => {
      if (raf === 0) raf = requestAnimationFrame(measure)
    }

    // The account trigger owns the original Menu; intercept its click before
    // React sees it and present the same actions in a real GlassMenu instead.
    const onClick = (event: MouseEvent): void => {
      if (bypassRef.current) return
      const target = event.target
      if (!(target instanceof Node)) return
      const trigger = target instanceof Element
        ? target.closest<HTMLButtonElement>(ACCOUNT_TRIGGER)
        : target.parentElement?.closest<HTMLButtonElement>(ACCOUNT_TRIGGER) ?? null
      if (trigger === null || !trigger.parentElement?.querySelector(':scope > .lg-account-menu-anchor')) return
      event.preventDefault()
      event.stopImmediatePropagation()
      setOpen(current => !current)
    }

    document.addEventListener('click', onClick, true)
    schedule()
    window.addEventListener('resize', schedule)
    const layout = new MutationObserver(schedule)
    layout.observe(document.body, { subtree: true, attributes: true,
      attributeFilter: ['data-sidebar-collapsed', 'data-sidebar-drawer', 'data-signed-out', 'inert', 'hidden'] })
    // Fallback for trigger replacement and avatar updates outside the layout lifecycle.
    const poll = window.setInterval(schedule, 800)
    return () => {
      if (raf !== 0) cancelAnimationFrame(raf)
      document.removeEventListener('click', onClick, true)
      window.clearInterval(poll)
      window.removeEventListener('resize', schedule)
      resize.disconnect()
      layout.disconnect()
    }
  }, [])

  const run = (action: (owner: AccountOwner) => void): void => {
    if (skin === null) return
    setOpen(false)
    action(skin.owner)
  }

  const requestSignOut = (owner: AccountOwner): void => {
    if (typeof owner.hasRunningAccountTasks !== 'function' || typeof owner.signOut !== 'function') {
      // Older hosts: replay their menu entry so the built-in confirmation still works.
      if (skin === null) return
      const label = skin.signOutLabel
      bypassRef.current = true
      skin.trigger.click()
      window.setTimeout(() => {
        const material = document.querySelector('[data-menu-material]')
        const item = material === null ? null : Array.from(material.querySelectorAll<HTMLElement>('button[role="menuitem"], [role="menuitem"]'))
          .find(element => (element.textContent ?? '').trim() === label) ?? null
        item?.click()
        bypassRef.current = false
      }, 50)
      return
    }
    const check = owner.hasRunningAccountTasks
    const openDialog = (running: boolean | 'unknown'): void => {
      setSignOutDialog({ owner, running, busy: false, failed: false })
    }
    void Promise.resolve().then(() => check()).then(
      value => openDialog(value === true),
      () => openDialog('unknown'),
    )
  }

  const dismissSignOut = (): void => {
    setSignOutDialog(current => current === null || current.busy ? current : null)
  }

  const confirmSignOut = async (): Promise<void> => {
    const current = signOutDialog
    if (current === null || current.busy || current.owner.signOut === undefined) return
    setSignOutDialog({ ...current, busy: true, failed: false })
    try {
      await current.owner.signOut()
      setSignOutDialog(null)
    } catch (error) {
      setSignOutDialog(state => state === null ? null : { ...state, busy: false, failed: true })
      throw error
    }
  }

  /**
   * The trigger's HTML is painted through dangerouslySetInnerHTML, so React's
   * onError from the original <img> does not come with it. Retry a failed
   * avatar a couple of times instead of leaving the browser's broken icon.
   */
  const retryAvatar = (event: SyntheticEvent<HTMLSpanElement>): void => {
    const target = event.target
    if (!(target instanceof HTMLImageElement)) return
    const attempts = Number(target.dataset.lgAvatarRetry ?? '0')
    if (attempts >= 2) return
    const src = target.getAttribute('src')
    if (src === null) return
    target.dataset.lgAvatarRetry = String(attempts + 1)
    window.setTimeout(() => {
      if (!target.isConnected) return
      target.removeAttribute('src')
      window.requestAnimationFrame(() => { target.setAttribute('src', src) })
    }, 350)
  }

  const choose = (id: 'settings' | 'contact' | 'signin' | 'signout'): void => {
    if (skin === null) return
    if (id === 'settings') {
      run(owner => { owner.openSettings?.() })
      return
    }
    if (id === 'contact') {
      run(owner => { owner.contactUs?.() })
      return
    }
    if (id === 'signin') {
      run(owner => { void owner.start?.().catch(() => undefined) })
      return
    }
    setOpen(false)
    requestSignOut(skin.owner)
  }

  if (skin === null) return null
  const signOutDescription = signOutDialog === null ? '' : text(
    signOutDialog.owner,
    signOutDialog.running === 'unknown'
      ? 'signOutUnknownDescription'
      : signOutDialog.running ? 'signOutRunningDescription' : 'signOutDescription',
    signOutDialog.running === 'unknown'
      ? '暂时无法确认任务状态。退出登录可能会中断使用此账号的任务，是否继续？'
      : signOutDialog.running
        ? '当前有进程正在执行中，点击“退出登录”，将会打断进程，是否即刻退出登录？'
        : '退出登录不会丢失任何数据，你仍可以登录此账号。',
  )
  const menuIcon = (id: 'settings' | 'contact' | 'signout' | 'signin', fallback: ReactNode): ReactNode =>
    skin.menuItems?.find(item => item.id === id)?.icon ?? fallback
  return createPortal((
    <div
      className="lg-account-menu-anchor"
      style={{ height: skin.height }}
    >
      <GlassMenu
        open={open}
        onOpenChange={(next: boolean) => { setOpen(next) }}
        tempo="quick"
        surface={surface}
      >
        <GlassMenuTrigger
          className={`lg-account-menu-trigger${skin.width < 80 ? ' lg-account-menu-trigger-compact' : ''}`}
          aria-label={skin.ariaLabel}
        >
          <span
            className="lg-account-trigger-content"
            dangerouslySetInnerHTML={{ __html: skin.html }}
            onErrorCapture={retryAvatar}
          />
        </GlassMenuTrigger>
        <GlassMenuContent className="lg-account-menu" side="top" align="start" sideOffset={8}>
          <GlassMenuItem onSelect={() => { choose('settings') }}>
            {menuIcon('settings', <SlidersIcon width={16} height={16} />)}
            <span>{skin.settingsLabel}</span>
          </GlassMenuItem>
          <GlassMenuItem onSelect={() => { choose('contact') }}>
            {menuIcon('contact', <InfoIcon width={16} height={16} />)}
            <span>{skin.contactLabel}</span>
          </GlassMenuItem>
          {skin.signedIn
            ? (
                <GlassMenuItem onSelect={() => { choose('signout') }}>
                  {menuIcon('signout', <LogoutGlyph />)}
                  <span>{skin.signOutLabel}</span>
                </GlassMenuItem>
              )
            : (
                <GlassMenuItem onSelect={() => { choose('signin') }}>
                  {menuIcon('signin', <SignInGlyph />)}
                  <span>{skin.signInLabel}</span>
                </GlassMenuItem>
              )}
        </GlassMenuContent>
      </GlassMenu>
      {signOutDialog !== null && (
        <GlassDialog
          open
          onOpenChange={(next: boolean) => { if (!next) dismissSignOut() }}
        >
          <GlassDialogContent className="lg-signout-dialog">
            <div className="lg-signout-head">
              <GlassDialogTitle>{skin.signOutLabel}</GlassDialogTitle>
              <GlassDialogClose
                aria-label={text(signOutDialog.owner, 'close', '关闭')}
                className="lg-signout-close"
              >
                <CloseIcon />
              </GlassDialogClose>
            </div>
            <GlassDialogDescription>{signOutDescription}</GlassDialogDescription>
            {signOutDialog.failed && (
              <p className="lg-signout-error" role="alert">
                {text(signOutDialog.owner, 'failed', '操作未完成，请重试。')}
              </p>
            )}
            <GlassDialogFooter>
              <GlassDialogClose disabled={signOutDialog.busy}>
                {text(signOutDialog.owner, 'cancel', '取消')}
              </GlassDialogClose>
              <GlassDialogClose
                variant="solid"
                action={confirmSignOut}
                disabled={signOutDialog.busy}
              >
                {skin.signOutLabel}
              </GlassDialogClose>
            </GlassDialogFooter>
          </GlassDialogContent>
        </GlassDialog>
      )}
    </div>
  ), skin.anchor)
}
