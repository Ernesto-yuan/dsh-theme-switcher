import { useEffect, useState } from 'react'

import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from '../../vendor/liquid-glass/glass-dialog'
import {
  GlassMenu,
  GlassMenuContent,
  GlassMenuGroup,
  GlassMenuItem,
  GlassMenuLabel,
  GlassMenuRadioGroup,
  GlassMenuRadioItem,
  GlassMenuTrigger,
} from '../../vendor/liquid-glass/glass-menu'
import * as UI from '@deepseek-ai/dsh-client-ui-primitives/client'

import { useGlassSettings } from './settings'

const shields = new Map([
  ['read-only', [UI.PermissionIconReadOnlyMedium, UI.PermissionIconReadOnlyRegular]],
  ['workspace-write', [UI.PermissionIconWorkspaceWriteMedium, UI.PermissionIconWorkspaceWriteRegular]],
  ['danger-full-access', [UI.PermissionIconFullAccessMedium, UI.PermissionIconFullAccessRegular]],
  ['auto', [UI.PermissionIconAutoReviewMedium, UI.PermissionIconAutoReviewRegular]],
])

function Shield({ value, trigger = false }: { value: string; trigger?: boolean }) {
  const Icon = shields.get(value)?.[trigger ? 0 : 1]
  return Icon ? <span className="lg-native-shield" aria-hidden><Icon /></span> : null
}

export type PermissionOption = { value: string; name: string; description?: string }
export type PermissionCatalog = { options: readonly PermissionOption[] }
export type PermissionRemote = {
  catalog: () => Promise<{ ok: true; value: PermissionCatalog } | { ok: false; error: { message: string } }>
  set: (request: { sessionId: string; preset: string }) => Promise<{ ok: true } | { ok: false; error: { message: string } }>
}

export type PermissionMenuProps = {
  sessionId: string
  remote: PermissionRemote
  useProjection: (key: string) => unknown
  locked?: boolean
}

const LABELS: Record<string, string> = {
  'read-only': '仅可查看',
  'workspace-write': '工作区内修改',
  'danger-full-access': '完全权限',
  auto: '自动审查',
}

const labelOf = (option: PermissionOption): string => LABELS[option.value] ?? option.name

export function PermissionMenu({ sessionId, remote, useProjection, locked = false }: PermissionMenuProps) {
  const settings = useGlassSettings()
  const selection = useProjection('permissions') as { currentValue: string } | undefined
  const [catalog, setCatalog] = useState<PermissionCatalog | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [confirm, setConfirm] = useState<PermissionOption | null>(null)

  const load = (): void => {
    remote.catalog().then((result) => {
      if (!result.ok) {
        setError(result.error.message)
        return
      }
      setError(null)
      setCatalog(result.value)
    }).catch((reason: unknown) => {
      setError(reason instanceof Error ? reason.message : String(reason))
    })
  }

  useEffect(() => { load() }, [])

  if (selection === undefined) return null

  const currentValue = selection.currentValue
  const current = catalog?.options.find(option => option.value === currentValue)
  const currentLabel = current === undefined ? LABELS[currentValue] ?? currentValue : labelOf(current)

  const submit = (option: PermissionOption): void => {
    setPending(true)
    remote.set({ sessionId, preset: option.value }).then((result) => {
      if (!result.ok) setError(result.error.message)
    }).catch((reason: unknown) => {
      setError(reason instanceof Error ? reason.message : String(reason))
    }).finally(() => { setPending(false) })
  }

  const choose = (value: string): void => {
    const option = catalog?.options.find(candidate => candidate.value === value)
    if (option === undefined || value === currentValue) return
    setOpen(false)
    setError(null)
    if (value === 'danger-full-access' || value === 'auto') {
      setConfirm(option)
      return
    }
    submit(option)
  }

  const confirmIsAuto = confirm?.value === 'auto'
  const confirmTitle = confirmIsAuto
    ? '确认启用自动审查（实验）？'
    : '确认启用完全权限？'
  const confirmDescription = confirmIsAuto
    ? '自动审查不使用沙箱。每次原生工具调用和 PTC 内层调用前，都会由与当前 agent 相同的模型进行审查；审查拒绝的调用由你批准或拒绝。此功能仍属实验性，可能误放行或误拒绝，并会消耗额外 token。'
    : '启用完全权限后，智能体将减少确认步骤，并且可以直接执行更多操作，包括敏感操作、文件修改或外部命令。仅建议在你信任当前任务时使用。'
  const confirmAction = confirmIsAuto ? '启用自动审查' : '启用完全权限'

  return (
    <span className="lg-permission-seat">
      <GlassMenu
        tempo="quick"
        surface={settings.surface}
        open={open}
        onOpenChange={(next: boolean) => {
          setOpen(next)
          if (next) load()
        }}
      >
        <GlassMenuTrigger
          className="lg-permission-trigger"
          disabled={locked || pending}
          aria-label={`访问模式，当前：${currentLabel}`}
        >
          <Shield value={currentValue} trigger />
          <span className="lg-permission-trigger-label">{currentLabel}</span>
          <UI.IconChevronDownOutlineRegular className="lg-native-chevron" />
        </GlassMenuTrigger>
        <GlassMenuContent className="lg-permission-menu" align="end" sideOffset={10}>
          {error !== null && <div className="lg-model-error" role="alert">{error}</div>}
          {catalog === null ? (
            <div className="lg-model-empty">{error === null ? '权限加载中…' : '权限目录不可用'}</div>
          ) : (
            <GlassMenuGroup>
              <GlassMenuLabel>访问模式</GlassMenuLabel>
              <GlassMenuRadioGroup value={currentValue} onValueChange={choose}>
                {catalog.options.map(option => (
                  <GlassMenuRadioItem
                    key={option.value}
                    indicator={<UI.IconCheckOutlineRegular size={16} />}
                    value={option.value}
                    disabled={pending}
                  >
                    <Shield value={option.value} />
                    <span className="lg-permission-option">
                      <span>{labelOf(option)}</span>
                      {option.description !== undefined && (
                        <span className="lg-permission-option-description">{option.description}</span>
                      )}
                    </span>
                  </GlassMenuRadioItem>
                ))}
              </GlassMenuRadioGroup>
            </GlassMenuGroup>
          )}
          {error !== null && (
            <>
              <GlassMenuItem onSelect={load}>重试</GlassMenuItem>
            </>
          )}
        </GlassMenuContent>
      </GlassMenu>

      <GlassDialog
        open={confirm !== null}
        onOpenChange={(next: boolean) => { if (!next) setConfirm(null) }}
      >
        <GlassDialogContent className="lg-permission-dialog">
          <GlassDialogTitle>{confirmTitle}</GlassDialogTitle>
          <GlassDialogDescription>{confirmDescription}</GlassDialogDescription>
          <GlassDialogFooter>
            <GlassDialogClose>取消</GlassDialogClose>
            <GlassDialogClose
              variant="solid"
              onClick={() => {
                const option = confirm
                setConfirm(null)
                if (option !== null) submit(option)
              }}
            >
              {confirmAction}
            </GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </span>
  )
}
