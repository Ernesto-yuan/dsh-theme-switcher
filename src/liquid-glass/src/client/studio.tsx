import { Field, FieldLabel } from '@ui-sdk/react/field'
import { flushSync } from 'react-dom'
import { playLatestSweep } from '../../vendor/liquid-glass/glass-sweep'
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'

import {
  GlassBadge,
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassCard,
  GlassSlideToConfirm,
  GlassTabs,
} from '../../vendor/liquid-glass'
import {
  GlassAccordion,
  GlassAccordionClose,
  GlassAccordionContent,
  GlassAccordionItem,
  GlassAccordionList,
  GlassAccordionTrigger,
} from '../../vendor/liquid-glass/glass-accordion'
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogTitle,
} from '../../vendor/liquid-glass/glass-dialog'
import {
  GlassDropdownMenu,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuSeparator,
  GlassDropdownMenuTrigger,
} from '../../vendor/liquid-glass/glass-dropdown-menu'
import { GlassInput, GlassInputError } from '../../vendor/liquid-glass/glass-input'
import {
  GlassMenu,
  GlassMenuContent,
  GlassMenuRadioGroup,
  GlassMenuRadioItem,
  GlassMenuTrigger,
} from '../../vendor/liquid-glass/glass-menu'
import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverContent,
  GlassPopoverDescription,
  GlassPopoverTitle,
  GlassPopoverTrigger,
} from '../../vendor/liquid-glass/glass-popover'
import {
  GlassSearch,
  type GlassSearchItem,
  type GlassSearchLayer,
} from '../../vendor/liquid-glass/glass-search'
import { GlassSelect } from '../../vendor/liquid-glass/glass-select'
import { GlassTabBar, GlassTabBarPanel } from '../../vendor/liquid-glass/glass-tab-bar'
import { createToaster, GlassToaster } from '../../vendor/liquid-glass/glass-toast'
import { RangeSlider } from '../../vendor/liquid-glass/controls/RangeSlider'
import { Switch } from '../../vendor/liquid-glass/controls/Switch'

import {
  ClipboardIcon,
  ChevronDownIcon,
  CloseIcon,
  CopyIcon,
  DropletIcon,
  InfoIcon,
  LayersIcon,
  MoonIcon,
  PaletteIcon,
  PlusIcon,
  SunIcon,
} from './icons'
import type { LocaleKey, Translate } from './locales'
import {
  applyGlassPreset,
  closeGlassStudio,
  getAccentHex,
  GLASS_ACCENTS,
  GLASS_PRESETS,
  GLASS_SURFACES,
  HEX_COLOR_PATTERN,
  normalizeHexColor,
  openGlassStudio,
  resetGlassSettings,
  updateGlassSettings,
  useGlassSettings,
  useGlassStudioOpen,
  type GlassPresetId,
  type GlassSettings,
  type GlassSurfaceKind,
} from './settings'
import { LiveGlass } from './live-glass'
import { ComposerButtonSkins } from './composer-button-skins'
import { WorkspaceDropdown } from './workspace-dropdown'
import { ActionDropdowns } from './action-dropdowns'
import { ComposerGlassCard } from './composer-glass-card'
import { SettingsSwitchSkins } from './settings-switch-skins'
import { SettingsSelectSkins } from './settings-select-skins'
import { AccountMenuSkins } from './account-menu-skins'
import { AgentPresetMenuSkins } from './agent-preset-menu-skins'
import { PluginAddMenuGlass } from './plugin-add-menu-glass'
import { PluginPageTabsGlass } from './plugin-page-tabs-glass'
import { installModalGlassRefresh } from './glass-refresh'

export type StudioTab = 'surface' | 'theme' | 'about'

type ThemeSnapshotLike = {
  preference: string
  active: { colorScheme: 'light' | 'dark' }
}

export type UseTheme = <T>(selector: (snapshot: ThemeSnapshotLike) => T) => T

export type StudioSlotProps = {
  t: Translate
  useTheme: UseTheme
}

export type StudioHostProps = StudioSlotProps & {
  setThemePreference: (id: string) => void
}

/** The same Liquid Glass controls rendered inline in the Settings right pane. */
export function StudioSettingsSection({ t, useTheme, setThemePreference }: StudioHostProps) {
  const settings = useGlassSettings()
  const colorScheme = useTheme((snapshot) => snapshot.active.colorScheme)
  const themePreference = useTheme((snapshot) => snapshot.preference)
  const panelProps: PanelProps = {
    t,
    useTheme,
    setThemePreference,
    settings,
    colorScheme,
    themePreference,
  }

  return (
    <LiveGlass>
      <div className="lg-settings-page lg-ui">
        <h2 className="lg-settings-page-title">{t('trigger')}</h2>
        <section className="lg-settings-group" aria-label={t('group.appearance')}>
          <h3 className="lg-settings-group-title">{t('group.appearance')}</h3>
          <div className="lg-settings-card"><SurfacePanel {...panelProps} /></div>
        </section>
        <section className="lg-settings-group" aria-label={t('tab.theme')}>
          <h3 className="lg-settings-group-title">{t('tab.theme')}</h3>
          <div className="lg-settings-card"><ThemePanel {...panelProps} /></div>
        </section>
        <section className="lg-settings-group" aria-label={t('tab.about')}>
          <h3 className="lg-settings-group-title">{t('tab.about')}</h3>
          <div className="lg-settings-card"><SettingsAboutPanel t={t} /></div>
        </section>
      </div>
    </LiveGlass>
  )
}

function SettingsAboutPanel({ t }: Pick<PanelProps, 't'>) {
  const handleReset = async () => {
    await wait(320)
    resetGlassSettings()
    toaster.success(t('toast.reset'))
  }

  return (
    <div className="lg-studio-stack">
      <div className="lg-settings-credit">
        <span className="lg-settings-credit-mark" aria-hidden="true"><DropletIcon /></span>
        <span className="lg-settings-credit-copy">
          <span className="lg-settings-credit-name">{t('about.credit')}</span>
          <span className="lg-settings-credit-meta">{t('about.creditMeta')}</span>
        </span>
      </div>
      <div className="lg-studio-row lg-settings-reset-row">
        <GlassButton size="sm" pull={false} onClick={() => { void handleReset() }}>
          {t('reset.action')}
        </GlassButton>
      </div>
    </div>
  )
}

type PanelProps = StudioHostProps & {
  settings: GlassSettings
  colorScheme: 'light' | 'dark'
  themePreference: string
}

const toaster = createToaster()
const wait = (ms: number): Promise<void> => new Promise((resolve) => { setTimeout(resolve, ms) })

const SURFACE_KEYS: Record<GlassSurfaceKind, LocaleKey> = {
  hybrid: 'surface.hybrid',
  liquid: 'surface.liquid',
  frosted: 'surface.frosted',
}

const ACCENT_KEYS: Record<GlassPresetId | 'custom', LocaleKey> = {
  aurora: 'accent.aurora',
  ocean: 'accent.ocean',
  dusk: 'accent.dusk',
  graphite: 'accent.graphite',
  pearl: 'accent.pearl',
  custom: 'accent.custom',
}

const PRESET_KEYS: Record<GlassPresetId, LocaleKey> = {
  aurora: 'preset.aurora',
  ocean: 'preset.ocean',
  dusk: 'preset.dusk',
  graphite: 'preset.graphite',
  pearl: 'preset.pearl',
}

const THEME_KEYS: Record<string, LocaleKey> = {
  light: 'theme.light',
  dark: 'theme.dark',
  system: 'theme.system',
}

const isSurfaceKind = (value: string): value is GlassSurfaceKind =>
  (GLASS_SURFACES as readonly string[]).includes(value)

const isPresetId = (value: string): value is GlassPresetId =>
  GLASS_ACCENTS.includes(value as GlassPresetId)

function SurfacePanel({ t, settings, colorScheme }: PanelProps) {
  const accent = getAccentHex(settings)
  const surfaceOptions = useMemo(() => GLASS_SURFACES.map((value) => ({
    value,
    label: t(SURFACE_KEYS[value]),
  })), [t])
  const accentOptions = useMemo(() => [
    ...GLASS_ACCENTS.map((value) => ({ value, label: t(ACCENT_KEYS[value]) })),
    { value: 'custom', label: t('accent.custom') },
  ], [t])

  const handleCustomAccent = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = new FormData(event.currentTarget).get('accent')
    const color = normalizeHexColor(typeof value === 'string' ? value : '')
    if (color === null) return
    updateGlassSettings({ accent: 'custom', customAccent: color })
    toaster.success(t('toast.customAccent'))
  }

  const handleRandomPreset = () => {
    const candidates = GLASS_PRESETS.filter((preset) => preset.id !== settings.accent)
    const next = candidates[Math.floor(Math.random() * candidates.length)]
    if (next === undefined) return
    applyGlassPreset(next.id)
    toaster.success(t('toast.random'))
  }

  const handleCopySettings = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(settings, null, 2))
      toaster.success(t('toast.copied'))
    } catch {
      toaster.error(t('toast.copyFailed'))
    }
  }

  const handlePasteSettings = async () => {
    try {
      const text = await navigator.clipboard.readText()
      const parsed: unknown = JSON.parse(text)
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        throw new Error('Invalid appearance settings')
      }
      const keys = ['surface', 'accent', 'customAccent', 'tint', 'blur']
      if (!keys.some((key) => key in parsed)) throw new Error('Invalid appearance settings')
      updateGlassSettings(parsed as Partial<GlassSettings>)
      toaster.success(t('toast.pasted'))
    } catch {
      toaster.error(t('toast.pasteFailed'))
    }
  }

  return (
    <div className="lg-studio-stack">
      <section className="lg-studio-block">
        <div className="lg-studio-block-head">
          <span className="lg-studio-label">{t('surface.label')}</span>
          <GlassPopover tempo="quick">
            <GlassPopoverTrigger className="lg-studio-help" aria-label={t('surface.help')}>
              <InfoIcon />
            </GlassPopoverTrigger>
            <GlassPopoverContent align="center">
              <GlassPopoverTitle>{t('surface.help.title')}</GlassPopoverTitle>
              <GlassPopoverDescription>{t('surface.help.body')}</GlassPopoverDescription>
              <div><GlassPopoverClose>{t('close')}</GlassPopoverClose></div>
            </GlassPopoverContent>
          </GlassPopover>
        </div>
        <GlassTabs<GlassSurfaceKind>
          aria-label={t('surface.label')}
          value={settings.surface}
          onValueChange={(surface) => { updateGlassSettings({ surface }) }}
          options={surfaceOptions}
          size="md"
          className="lg-studio-surface-tabs"
        />
      </section>

      <div className="lg-studio-range-grid">
        <RangeSlider
          label={t('tint')}
          value={settings.tint}
          min={25}
          max={85}
          step={1}
          theme={colorScheme}
          color={accent}
          size="sm"
          showValue
          onChange={(tint) => { updateGlassSettings({ tint: Math.round(tint) }) }}
        />
        <RangeSlider
          label={t('blur')}
          value={settings.blur}
          min={0}
          max={20}
          step={1}
          theme={colorScheme}
          color={accent}
          size="sm"
          showValue
          onChange={(blur) => { updateGlassSettings({ blur: Math.round(blur) }) }}
        />
      </div>

      <div className="lg-studio-select-grid">
        <GlassSelect
          label={t('accent.label')}
          value={settings.accent}
          onValueChange={(accentId) => {
            if (accentId === null) return
            updateGlassSettings({ accent: accentId as GlassPresetId | 'custom' })
          }}
          options={accentOptions}
          search={t('search.accentPlaceholder')}
          empty={t('search.empty')}
          tempo="quick"
          className="lg-studio-select"
        />
        <GlassDropdownMenu tempo="quick" surface={settings.surface}>
          <GlassDropdownMenuTrigger className="lg-studio-presets-trigger">
            <PaletteIcon />
            {t('presets')}
            <ChevronDownIcon />
          </GlassDropdownMenuTrigger>
          <GlassDropdownMenuContent align="end">
            {GLASS_PRESETS.map((preset) => (
              <GlassDropdownMenuItem key={preset.id} onSelect={() => {
                applyGlassPreset(preset.id)
                toaster.success(t('toast.preset', { name: t(PRESET_KEYS[preset.id]) }))
              }}>
                {t(PRESET_KEYS[preset.id])}
              </GlassDropdownMenuItem>
            ))}
            <GlassDropdownMenuSeparator />
            <GlassDropdownMenuItem onSelect={handleRandomPreset}>
              {t('action.random')}
            </GlassDropdownMenuItem>
          </GlassDropdownMenuContent>
        </GlassDropdownMenu>
      </div>

      {settings.accent === 'custom' && (
        <form className="lg-studio-custom-form" onSubmit={handleCustomAccent}>
          <Field name="accent" className="lg-studio-field">
            <FieldLabel className="lg-studio-field-label">{t('accent.customLabel')}</FieldLabel>
            <GlassInput
              name="accent"
              aria-label={t('accent.customLabel')}
              placeholder={t('accent.placeholder')}
              defaultValue={settings.customAccent}
              pattern={HEX_COLOR_PATTERN}
              required
              clearable={false}
              size="md"
              start={<PaletteIcon />}
              className="lg-studio-input"
            />
            <GlassInputError match="patternMismatch">{t('accent.invalid')}</GlassInputError>
          </Field>
          <GlassButton type="submit" size="md">{t('accent.apply')}</GlassButton>
        </form>
      )}

      <div className="lg-studio-actions">
        <GlassButtonGroup aria-label={t('action.group')} size="md" tempo="quick">
          <GlassButtonGroupItem onClick={() => { void handleCopySettings() }}>
            <CopyIcon />
            {t('action.copy')}
          </GlassButtonGroupItem>
          <GlassButtonGroupItem onClick={() => { void handlePasteSettings() }}>
            <ClipboardIcon />
            {t('action.paste')}
          </GlassButtonGroupItem>
        </GlassButtonGroup>
      </div>
    </div>
  )
}

function ThemePanel({ t, settings, colorScheme, themePreference, setThemePreference }: PanelProps) {
  const accent = getAccentHex(settings)
  const nextTheme = colorScheme === 'dark' ? 'light' : 'dark'
  const currentThemeKey = THEME_KEYS[colorScheme] ?? 'theme.system'

  const requested = useRef<string | null>(null)
  const panel = useRef<HTMLDivElement>(null)
  const switchTheme = (id: string, origin?: HTMLElement) => {
    const box = (origin ?? panel.current?.querySelector('.lg-studio-theme-trigger'))?.getBoundingClientRect()
    requested.current = id
    playLatestSweep({
      at: box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : { x: innerWidth / 2, y: innerHeight / 2 },
      from: 'center',
      under: null,
      tune: { gather: 120, snap: 80 },
      work: Promise.resolve(),
      change: () => {
        if (requested.current === id) requested.current = null
        flushSync(() => setThemePreference(id))
      },
    })
  }

  return (
    <div ref={panel} className="lg-studio-stack">
      <div className="lg-studio-row lg-studio-theme-row">
        <span className="lg-studio-label">{t('theme.label')}</span>
        <GlassMenu tempo="quick" surface={settings.surface}>
          <GlassMenuTrigger
            className="lg-studio-theme-trigger"
            aria-label={`${t('theme.label')}: ${t(currentThemeKey)}`}
          >
            {colorScheme === 'dark' ? <MoonIcon /> : <SunIcon />}
            {t(currentThemeKey)}
            <ChevronDownIcon />
          </GlassMenuTrigger>
          <GlassMenuContent align="end">
            <GlassMenuRadioGroup value={colorScheme} onValueChange={(id: string) => switchTheme(id)}>
              <GlassMenuRadioItem value="light">
                <SunIcon />
                {t('theme.light')}
              </GlassMenuRadioItem>
              <GlassMenuRadioItem value="dark">
                <MoonIcon />
                {t('theme.dark')}
              </GlassMenuRadioItem>
            </GlassMenuRadioGroup>
          </GlassMenuContent>
        </GlassMenu>
      </div>

      <div className="lg-studio-toggle-row">
        <Switch
          label={t('theme.system')}
          labelSide="left"
          checked={themePreference === 'system'}
          onChange={(followSystem) => {
            switchTheme(followSystem ? 'system' : colorScheme)
          }}
          theme={colorScheme}
          color={accent}
          size="md"
        />
      </div>

      <div className="lg-studio-row">
        <GlassButton
          size="md"
          tint={settings.tint / 100}
          pull={false}
          onClick={(event) => {
            const from = requested.current ?? colorScheme
            switchTheme(from === 'dark' ? 'light' : 'dark', event.currentTarget)
          }}
          className="lg-studio-theme-action"
        >
          {t(nextTheme === 'light' ? 'theme.switch.light' : 'theme.switch.dark')}
        </GlassButton>
      </div>
    </div>
  )
}

function AboutPanel({ t, settings }: PanelProps) {
  const handleReset = async () => {
    await wait(320)
    resetGlassSettings()
    toaster.success(t('toast.reset'))
  }

  return (
    <div className="lg-studio-stack">
      <GlassAccordion tempo="quick" className="lg-studio-accordion">
        <GlassAccordionList aria-label={t('tab.about')}>
          <GlassAccordionItem value="shortcuts">
            <GlassAccordionTrigger>{t('about.shortcuts')}</GlassAccordionTrigger>
            <GlassAccordionContent>{t('about.shortcuts.body')}</GlassAccordionContent>
          </GlassAccordionItem>
          <GlassAccordionItem value="fallbacks">
            <GlassAccordionTrigger>{t('about.fallbacks')}</GlassAccordionTrigger>
            <GlassAccordionContent>{t('about.fallbacks.body')}</GlassAccordionContent>
          </GlassAccordionItem>
          <GlassAccordionItem value="storage">
            <GlassAccordionTrigger>{t('about.storage')}</GlassAccordionTrigger>
            <GlassAccordionContent>{t('about.storage.body')}</GlassAccordionContent>
          </GlassAccordionItem>
        </GlassAccordionList>
        <GlassAccordionClose aria-label={t('close')} className="lg-studio-accordion-close" />
      </GlassAccordion>

      <GlassCard
        className="lg-studio-credit"
        tintAmount="default"
        tint={settings.tint / 100}
        blur={settings.blur}
      >
        <span className="lg-studio-credit-mark" aria-hidden><DropletIcon /></span>
        <span className="lg-studio-credit-text">
          <span className="lg-studio-credit-name">{t('about.credit')}</span>
          <span className="lg-studio-credit-meta">{t('about.creditMeta')}</span>
        </span>
        <GlassBadge className="lg-studio-credit-badge">{t('badge')}</GlassBadge>
      </GlassCard>

      <GlassSlideToConfirm
        size="sm"
        pendingLabel={t('reset.pending')}
        successLabel={t('reset.success')}
        errorLabel={t('reset.error')}
        resetAfter={2400}
        fillClassName="lg-studio-reset-fill"
        className="lg-studio-reset-track"
        onConfirm={handleReset}
      >
        {t('reset.slide')}
      </GlassSlideToConfirm>
    </div>
  )
}

export function StudioHost({ t, useTheme, setThemePreference }: StudioHostProps) {
  const open = useGlassStudioOpen()
  const settings = useGlassSettings()
  const colorScheme = useTheme((snapshot) => snapshot.active.colorScheme)
  const themePreference = useTheme((snapshot) => snapshot.preference)
  const [tab, setTab] = useState<StudioTab>('surface')

  useEffect(() => installModalGlassRefresh(), [])

  const tabItems = useMemo(() => [
    { value: 'surface' as const, label: t('tab.surface'), icon: <PaletteIcon /> },
    { value: 'theme' as const, label: t('tab.theme'), icon: <SunIcon /> },
    { value: 'about' as const, label: t('tab.about'), icon: <InfoIcon /> },
  ], [t])

  const searchLayers = useMemo<GlassSearchLayer[]>(() => [
    {
      value: 'surface',
      label: t('search.layer.surface'),
      icon: <LayersIcon />,
      items: GLASS_SURFACES.map((value) => ({ value, label: t(SURFACE_KEYS[value]) })),
    },
    {
      value: 'accent',
      label: t('search.layer.accent'),
      icon: <PaletteIcon />,
      items: GLASS_ACCENTS.map((value) => ({ value, label: t(ACCENT_KEYS[value]) })),
    },
  ], [t])

  const handleSearchAction = (item: GlassSearchItem, layer: GlassSearchLayer) => {
    if (layer.value === 'surface' && isSurfaceKind(item.value)) {
      updateGlassSettings({ surface: item.value })
      setTab('surface')
      toaster.success(t('toast.surface', { name: t(SURFACE_KEYS[item.value]) }))
      return
    }
    if (layer.value === 'accent' && isPresetId(item.value)) {
      updateGlassSettings({ accent: item.value })
      toaster.success(t('toast.accent', { name: t(ACCENT_KEYS[item.value]) }))
    }
  }

  const panelProps: PanelProps = {
    t,
    useTheme,
    setThemePreference,
    settings,
    colorScheme,
    themePreference,
  }

  return (
    <LiveGlass>
      <GlassDialog
        open={open}
        onOpenChange={(next: boolean) => { if (next) openGlassStudio(); else closeGlassStudio() }}
      >
        <GlassDialogContent
          className="lg-studio-dialog lg-ui"
          tint={settings.tint / 100}
          blur={settings.blur}
        >
          <div className="lg-studio-head">
            <div className="lg-studio-heading">
              <GlassDialogTitle className="lg-studio-title">{t('title')}</GlassDialogTitle>
              <GlassDialogDescription className="lg-studio-subtitle">
                {t('subtitle')}
              </GlassDialogDescription>
            </div>
            <GlassDialogClose aria-label={t('close')} className="lg-studio-close">
              <CloseIcon />
            </GlassDialogClose>
          </div>

          <GlassSearch
            label={t('search.label')}
            placeholder={t('search.placeholder')}
            empty={t('search.empty')}
            layers={searchLayers}
            onAction={handleSearchAction}
            tint={settings.tint / 100}
            blur={settings.blur}
            tempo="quick"
            className="lg-studio-search"
          />

          <div className="lg-studio-body">
            <GlassTabBar<StudioTab>
              aria-label={t('tabbar')}
              value={tab}
              onValueChange={setTab}
              items={tabItems}
              surface={settings.surface}
              tint={settings.tint / 100}
              blur={settings.blur}
              className="lg-studio-tabbar"
            >
              <div className="lg-studio-panels">
                <GlassTabBarPanel value="surface"><SurfacePanel {...panelProps} /></GlassTabBarPanel>
                <GlassTabBarPanel value="theme"><ThemePanel {...panelProps} /></GlassTabBarPanel>
                <GlassTabBarPanel value="about"><AboutPanel {...panelProps} /></GlassTabBarPanel>
              </div>
            </GlassTabBar>
          </div>

          <div className="lg-studio-foot">
            <GlassButton size="md" pull={false} onClick={closeGlassStudio}>
              {t('done')}
            </GlassButton>
          </div>
        </GlassDialogContent>
      </GlassDialog>
      <ComposerButtonSkins
        surface={settings.surface}
        tint={settings.tint / 100}
      />
      <PluginAddMenuGlass
        surface={settings.surface}
        tint={settings.tint / 100}
      />
      <PluginPageTabsGlass surface={settings.surface} />
      <WorkspaceDropdown surface={settings.surface} />
      <ActionDropdowns settings={settings} />
      <ComposerGlassCard
        surface={settings.surface}
        tint={settings.tint / 100}
        blur={settings.blur}
      />
      <SettingsSwitchSkins theme={colorScheme} color={getAccentHex(settings)} />
      <SettingsSelectSkins surface={settings.surface} />
      <AccountMenuSkins surface={settings.surface} />
      <AgentPresetMenuSkins surface={settings.surface} />
      <GlassToaster
        toaster={toaster}
        title={t('toast.title')}
        labels={{ less: t('toast.less'), clear: t('toast.clear') }}
        aria-label={t('toast.region')}
        gather
      />
    </LiveGlass>
  )
}

export type StudioButtonSlotProps = {
  t: Translate
  wide?: boolean
}

export type NewSessionSlotProps = StudioButtonSlotProps & {
  children?: ReactNode
  startSession?: () => void
}

export function NewSessionButton({ t, wide, children, startSession }: NewSessionSlotProps) {
  const settings = useGlassSettings()
  if (wide !== true || startSession === undefined) return <>{children}</>
  return (
    <span className="lg-new-session-wide">
      <LiveGlass>
        <GlassButton
          size="md"
          surface={settings.surface}
          tint={settings.tint / 100}
          icon={<PlusIcon />}
          iconPosition="start"
          pull={false}
          aria-label={t('newSession')}
          title={t('newSession')}
          className="lg-new-session-button"
          onClick={startSession}
        >
          {t('newSession')}
        </GlassButton>
      </LiveGlass>
    </span>
  )
}

export function StudioButton({ t, wide = true }: StudioButtonSlotProps) {
  const settings = useGlassSettings()
  return (
    <span className={`lg-studio-trigger ${wide ? 'lg-studio-trigger-wide' : 'lg-studio-trigger-rail'}`}>
      <LiveGlass>
        <GlassButton
          size="sm"
          surface={settings.surface}
          tint={settings.tint / 100}
          icon={<DropletIcon />}
          iconPosition="start"
          pull={false}
          aria-label={t('open')}
          title={t('open')}
          className={`lg-studio-trigger-button ${wide ? 'lg-studio-trigger-button-wide' : 'lg-studio-trigger-button-rail'}`}
          onClick={openGlassStudio}
        >
          {wide ? t('trigger') : undefined}
        </GlassButton>
      </LiveGlass>
    </span>
  )
}
