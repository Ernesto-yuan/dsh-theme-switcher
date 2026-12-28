import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'

import {
  GlassMenu,
  GlassMenuContent,
  GlassMenuGroup,
  GlassMenuItem,
  GlassMenuLabel,
  GlassMenuRadioGroup,
  GlassMenuRadioItem,
  GlassMenuSeparator,
  GlassMenuSub,
  GlassMenuSubContent,
  GlassMenuSubTrigger,
  GlassMenuTrigger,
} from '../../vendor/liquid-glass/glass-menu'
import { IconCheckOutlineRegular, IconDataOutlineRegular, IconChevronDownOutlineRegular } from '@deepseek-ai/dsh-client-ui-primitives/client'
import { useGlassSettings } from './settings'

type Effort = { id: string; name: string }
type Model = {
  id: string
  name: string
  reasoning?: { defaultEffort?: string; efforts: readonly Effort[] }
}
type Group = { id: string; name: string; models: readonly Model[] }
type Current = { provider: string; model: string; reasoningEffort?: string }

type DirectoryState = {
  current: Current | null
  groups: readonly Group[]
  status: 'idle' | 'loading' | 'ready' | 'selecting' | 'error'
  error: string | null
}

export type ModelDirectoryFace = {
  store: {
    subscribe: (listener: () => void) => () => void
    getSnapshot: () => DirectoryState
  }
  load: () => Promise<unknown>
  select: (selection: Current) => Promise<unknown>
}

type ModelMenuProps = {
  directory: ModelDirectoryFace
  locked?: boolean
  renderSlot?: (name: string, props: Record<string, unknown>, options?: { entryKey?: string }) => ReactNode
  sessionId?: string
  useProjection?: (key: string) => unknown
  setTeamMode?: (sessionId: string, enabled: boolean) => Promise<unknown>
}

const keyOf = (provider: string, model: string): string => `${provider}/${model}`

export function ModelMenu({
  directory, locked = false, renderSlot, sessionId, useProjection, setTeamMode,
}: ModelMenuProps) {
  const state = useSyncExternalStore(
    listener => directory.store.subscribe(listener),
    () => directory.store.getSnapshot(),
  )
  const settings = useGlassSettings()
  const teamMode = (useProjection?.('agentTeam') ?? undefined) as { enabled?: boolean } | undefined
  const [error, setError] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [pane, setPane] = useState<{ key: string; title: string } | null>(null)
  const [teamPending, setTeamPending] = useState(false)

  useEffect(() => {
    if (state.status === 'idle' || (state.status === 'ready' && state.groups.length === 0)) {
      void directory.load().catch(() => {})
    }
  }, [directory, state.status, state.groups.length])

  let currentGroup: Group | undefined
  let currentModel: Model | undefined
  if (state.current !== null) {
    currentGroup = state.groups.find(group => group.id === state.current?.provider)
    currentModel = currentGroup?.models.find(model => model.id === state.current?.model)
  }
  const currentLabel = currentModel?.name ?? state.current?.model ?? '选择模型'
  const reasoning = currentModel?.reasoning
  const effectiveEffort = state.current?.reasoningEffort ?? reasoning?.defaultEffort
  const effortLabel = reasoning === undefined
    ? undefined
    : effectiveEffort === undefined
      ? '默认'
      : reasoning.efforts.find(level => level.id === effectiveEffort)?.name ?? effectiveEffort
  const effortChoices: Array<{ id: string; label: string; effort: string | undefined }> = reasoning === undefined
    ? []
    : [
      ...reasoning.defaultEffort === undefined
        ? [{ id: '__default__', label: '默认', effort: undefined }]
        : [],
      ...reasoning.efforts.map(level => ({ id: level.id, label: level.name, effort: level.id })),
    ]

  const chooseModel = (id: string): void => {
    setError(null)
    const [provider, ...rest] = id.split('/')
    const modelId = rest.join('/')
    const group = state.groups.find(candidate => candidate.id === provider)
    const model = group?.models.find(candidate => candidate.id === modelId)
    if (group === undefined || model === undefined) return
    const selection: Current = {
      provider: group.id,
      model: model.id,
      ...(model.reasoning?.defaultEffort === undefined ? {} : { reasoningEffort: model.reasoning.defaultEffort }),
    }
    void directory.select(selection).catch((reason: unknown) => {
      setError(reason instanceof Error ? reason.message : String(reason))
    })
  }

  const chooseEffort = (id: string): void => {
    if (state.current === null) return
    setError(null)
    const choice = effortChoices.find(candidate => candidate.id === id)
    if (choice === undefined) return
    const selection: Current = {
      provider: state.current.provider,
      model: state.current.model,
      ...(choice.effort === undefined ? {} : { reasoningEffort: choice.effort }),
    }
    void directory.select(selection).catch((reason: unknown) => {
      setError(reason instanceof Error ? reason.message : String(reason))
    })
  }

  const chooseTeamMode = (enabled: boolean): void => {
    if (sessionId === undefined || setTeamMode === undefined) return
    setError(null)
    setTeamPending(true)
    void setTeamMode(sessionId, enabled).then((response: unknown) => {
      const result = response as { ok?: boolean; error?: { message?: string } } | null | undefined
      if (result !== undefined && result !== null && result.ok === false) {
        setError(result.error?.message ?? '无法保存智能体团队协作设置')
      }
    }, (reason: unknown) => {
      setError(reason instanceof Error ? reason.message : String(reason))
    }).finally(() => { setTeamPending(false) })
  }

  const controls = {
    locked: locked || state.status === 'selecting',
    dismiss: () => { setOpen(false) },
    reportFailure: (message: string) => { setError(message) },
    openPane: (next: { key: string; title: string }) => {
      setError(null)
      setPane(next)
    },
  }

  return (
    <span className="lg-model-seat">
      <GlassMenu
        tempo="quick"
        surface={settings.surface}
        open={open}
        onOpenChange={(next: boolean) => {
          setOpen(next)
          if (next) {
            setPane(null)
            setError(null)
          }
        }}
      >
        <GlassMenuTrigger
          className="lg-model-trigger"
          aria-label={`模型: ${currentLabel}${effortLabel === undefined ? '' : `, 推理等级: ${effortLabel}`}`}
        >
          <IconDataOutlineRegular size={16} />
          <span className="lg-model-trigger-label">{currentLabel}</span>
          {effortLabel !== undefined && <span className="lg-model-trigger-effort">{effortLabel}</span>}
          <IconChevronDownOutlineRegular className="lg-native-chevron" />
        </GlassMenuTrigger>
        <GlassMenuContent className="lg-model-menu" align="end" sideOffset={10}>
          {error !== null && pane === null && (
            <div className="lg-model-error" role="alert">{error}</div>
          )}
          {pane !== null ? (
            <>
              <GlassMenuItem onSelect={() => { setPane(null) }}>← 返回</GlassMenuItem>
              <GlassMenuSeparator />
              <div className="lg-model-pane-title">{pane.title}</div>
              {pane.key === 'agent-team'
                ? (
                    <div className="lg-model-team-pane">
                      <GlassMenuRadioGroup
                        value={teamMode?.enabled === true ? 'on' : 'off'}
                        onValueChange={(value: string) => { chooseTeamMode(value === 'on') }}
                      >
                        <GlassMenuRadioItem value="on" disabled={teamPending}>开启</GlassMenuRadioItem>
                        <GlassMenuRadioItem value="off" disabled={teamPending}>关闭</GlassMenuRadioItem>
                      </GlassMenuRadioGroup>
                      <p className="lg-model-team-help">
                        通过共享任务板协调多个智能体的分工与进度。
                      </p>
                    </div>
                  )
                : renderSlot?.('conversation.input.model.pane', controls, { entryKey: pane.key })}
            </>
          ) : state.groups.length === 0 ? (
            <div className="lg-model-empty">
              {state.status === 'loading' ? '模型加载中…' : state.error ?? '暂无可用模型'}
            </div>
          ) : (
            <>
              <GlassMenuSub>
                <GlassMenuSubTrigger>
                  模型
                  <span className="lg-model-sub-value">{currentLabel}</span>
                </GlassMenuSubTrigger>
                <GlassMenuSubContent className="lg-model-submenu" align="end">
                  <GlassMenuGroup>
                    <GlassMenuRadioGroup
                      value={state.current === null ? '' : keyOf(state.current.provider, state.current.model)}
                      onValueChange={chooseModel}
                    >
                      {state.groups.flatMap(group => [
                        <GlassMenuLabel key={`group:${group.id}`}>{group.name}</GlassMenuLabel>,
                        ...group.models.map(model => (
                          <GlassMenuRadioItem indicator={<IconCheckOutlineRegular size={16} />} key={`${group.id}/${model.id}`} value={keyOf(group.id, model.id)}>
                            {model.name}
                          </GlassMenuRadioItem>
                        )),
                      ])}
                    </GlassMenuRadioGroup>
                  </GlassMenuGroup>
                </GlassMenuSubContent>
              </GlassMenuSub>
              {reasoning !== undefined && (
                <GlassMenuSub>
                  <GlassMenuSubTrigger>
                    推理等级
                    <span className="lg-model-sub-value">{effortLabel}</span>
                  </GlassMenuSubTrigger>
                  <GlassMenuSubContent className="lg-model-submenu" align="end">
                    <GlassMenuRadioGroup
                      value={effectiveEffort ?? '__default__'}
                      onValueChange={chooseEffort}
                    >
                      {effortChoices.map(choice => (
                        <GlassMenuRadioItem indicator={<IconCheckOutlineRegular size={16} />} key={choice.id} value={choice.id}>
                          {choice.label}
                        </GlassMenuRadioItem>
                      ))}
                    </GlassMenuRadioGroup>
                  </GlassMenuSubContent>
                </GlassMenuSub>
              )}
              {renderSlot?.('conversation.input.model.options', {
                ...controls,
                openPane: controls.openPane,
              })}
              {teamMode !== undefined && (teamMode.enabled === true || teamMode.enabled === false)
                ? (
                    <GlassMenuItem
                      disabled={teamPending}
                      onSelect={() => { chooseTeamMode(!teamMode.enabled) }}
                    >
                      智能体团队协作
                      <span className="lg-model-sub-value">{teamMode.enabled ? '开启' : '关闭'}</span>
                    </GlassMenuItem>
                  )
                : null}
            </>
          )}
        </GlassMenuContent>
      </GlassMenu>
    </span>
  )
}
