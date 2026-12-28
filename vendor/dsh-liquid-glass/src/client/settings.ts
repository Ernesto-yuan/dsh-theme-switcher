import { useSyncExternalStore } from 'react'

export const GLASS_SURFACES = ['hybrid', 'liquid', 'frosted'] as const
export type GlassSurfaceKind = (typeof GLASS_SURFACES)[number]

export const GLASS_ACCENTS = ['aurora', 'ocean', 'dusk', 'graphite', 'pearl'] as const
export type GlassAccentId = (typeof GLASS_ACCENTS)[number] | 'custom'
export type GlassPresetId = (typeof GLASS_ACCENTS)[number]

export type GlassSettings = {
  surface: GlassSurfaceKind
  accent: GlassAccentId
  customAccent: string
  /** Tint cover in percent, shared by the official controls in the studio. */
  tint: number
  /** Frost in CSS pixels, shared by the official controls in the studio. */
  blur: number
  blurBySurface?: Partial<Record<GlassSurfaceKind, number>>
}

export const GLASS_ACCENT_CORES: Record<GlassPresetId, string> = {
  aurora: '#0064ff',
  ocean: '#23b9cf',
  dusk: '#b17cff',
  graphite: '#8fa0b6',
  pearl: '#7eabfb',
}

const PRESET_SURFACE: Record<GlassPresetId, GlassSurfaceKind> = {
  aurora: 'hybrid',
  ocean: 'liquid',
  dusk: 'frosted',
  graphite: 'hybrid',
  pearl: 'liquid',
}

const PRESET_NUMBERS: Record<GlassPresetId, Pick<GlassSettings, 'tint' | 'blur'>> = {
  aurora: { tint: 55, blur: 10 },
  ocean: { tint: 48, blur: 0 },
  dusk: { tint: 68, blur: 16 },
  graphite: { tint: 44, blur: 10 },
  pearl: { tint: 60, blur: 0 },
}

export const DEFAULT_GLASS_SETTINGS: GlassSettings = {
  surface: PRESET_SURFACE.aurora,
  accent: 'aurora',
  customAccent: '#0064ff',
  ...PRESET_NUMBERS.aurora,
}

export const GLASS_PRESETS = GLASS_ACCENTS.map((id) => ({
  id,
  surface: PRESET_SURFACE[id],
  ...PRESET_NUMBERS[id],
}))

export const HEX_COLOR_PATTERN = '^#[0-9a-fA-F]{6}$'
const HEX_COLOR = new RegExp(HEX_COLOR_PATTERN)
const STORAGE_KEY = 'dsh.liquid-glass.settings.v2'

const clampInteger = (value: unknown, minimum: number, maximum: number, fallback: number): number => {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback
  return Math.min(maximum, Math.max(minimum, Math.round(value)))
}

export const normalizeHexColor = (value: string): string | null => {
  const candidate = value.trim()
  if (!HEX_COLOR.test(candidate)) return null
  return candidate.toLowerCase()
}

const DEFAULT_BLUR = { hybrid: 10, liquid: 0, frosted: 16 } as const

const normalizeSettings = (value: unknown): GlassSettings => {
  if (typeof value !== 'object' || value === null) return DEFAULT_GLASS_SETTINGS
  const raw = value as Record<string, unknown>
  const accent = typeof raw.accent === 'string'
    && (GLASS_ACCENTS.includes(raw.accent as GlassPresetId) || raw.accent === 'custom')
    ? raw.accent as GlassAccentId
    : 'aurora'
  const customAccent = typeof raw.customAccent === 'string' && normalizeHexColor(raw.customAccent) !== null
    ? normalizeHexColor(raw.customAccent) as string
    : DEFAULT_GLASS_SETTINGS.customAccent
  const surface = GLASS_SURFACES.includes(raw.surface as GlassSurfaceKind)
    ? raw.surface as GlassSurfaceKind : 'hybrid'
  const saved = raw.blurBySurface as GlassSettings['blurBySurface']
  const blurBySurface = { ...DEFAULT_BLUR } as Record<GlassSurfaceKind, number>
  for (const mode of GLASS_SURFACES) {
    blurBySurface[mode] = clampInteger(saved?.[mode], 0, 20, DEFAULT_BLUR[mode])
  }
  // Legacy settings shared a single blur. Don't import the frosted value into Liquid.
  if (surface !== 'liquid' || saved) {
    blurBySurface[surface] = clampInteger(raw.blur, 0, 20, blurBySurface[surface])
  } else {
    blurBySurface.hybrid = clampInteger(raw.blur, 0, 20, DEFAULT_BLUR.hybrid)
  }
  return {
    surface, blurBySurface,
    accent: accent === 'custom'
      && (typeof raw.customAccent !== 'string' || normalizeHexColor(raw.customAccent) === null)
      ? 'aurora'
      : accent,
    customAccent,
    tint: clampInteger(raw.tint, 25, 85, DEFAULT_GLASS_SETTINGS.tint),
    blur: blurBySurface[surface],
  }
}

const readStoredSettings = (): GlassSettings => {
  if (typeof localStorage === 'undefined') return DEFAULT_GLASS_SETTINGS
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw === null ? DEFAULT_GLASS_SETTINGS : normalizeSettings(JSON.parse(raw))
  } catch {
    return DEFAULT_GLASS_SETTINGS
  }
}

let currentSettings: GlassSettings | null = null
const settingsListeners = new Set<() => void>()

export const getGlassSettings = (): GlassSettings => {
  currentSettings ??= readStoredSettings()
  return currentSettings
}

export const subscribeGlassSettings = (listener: () => void): (() => void) => {
  settingsListeners.add(listener)
  return () => { settingsListeners.delete(listener) }
}

const publishSettings = (next: GlassSettings): void => {
  if (currentSettings !== null && JSON.stringify(next) === JSON.stringify(currentSettings)) return
  currentSettings = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // The live controls still change when storage is unavailable.
  }
  for (const listener of settingsListeners) listener()
}

export const updateGlassSettings = (patch: Partial<GlassSettings>): void => {
  const current = getGlassSettings()
  const surface = patch.surface ?? current.surface
  const blurBySurface = { ...DEFAULT_BLUR, ...current.blurBySurface, ...patch.blurBySurface }
  const blur = patch.blur ?? blurBySurface[surface]
  publishSettings(normalizeSettings({ ...current, ...patch, blur, blurBySurface }))
}

export const applyGlassPreset = (id: GlassPresetId): void => {
  const preset = GLASS_PRESETS.find((candidate) => candidate.id === id)
  if (preset === undefined) return
  updateGlassSettings({
    accent: preset.id,
    surface: preset.surface,
    tint: preset.tint,
    blur: preset.blur,
  })
}

export const resetGlassSettings = (): void => {
  publishSettings({ ...DEFAULT_GLASS_SETTINGS })
}

export const getAccentHex = (settings: GlassSettings): string => {
  if (settings.accent === 'custom') {
    return normalizeHexColor(settings.customAccent) ?? GLASS_ACCENT_CORES.aurora
  }
  return GLASS_ACCENT_CORES[settings.accent]
}

const relativeLuminance = (hex: string): number => {
  const normalized = normalizeHexColor(hex) ?? GLASS_ACCENT_CORES.aurora
  const channels = [
    Number.parseInt(normalized.slice(1, 3), 16),
    Number.parseInt(normalized.slice(3, 5), 16),
    Number.parseInt(normalized.slice(5, 7), 16),
  ].map((channel) => {
    const value = channel / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}

/** Dark ink on the light accent palette; white only for a genuinely dark custom colour. */
export const getAccentInk = (settings: GlassSettings): string => (
  relativeLuminance(getAccentHex(settings)) > 0.179 ? '#000000' : '#ffffff'
)

const THEME_VARIABLES = [
  '--dsh-lg-accent',
  '--dsh-lg-accent-ink',
  '--dsh-lg-blur',
  '--dsh-lg-tint-mix',
  '--tab-bar-accent',
] as const
const LEGACY_VARIABLES = [
  '--dsh-lg-refract',
  '--dsh-lg-tint-level',
  '--dsh-lg-glow-level',
  '--dsh-lg-accent-rgb',
  '--dsh-lg-accent-1-rgb',
  '--dsh-lg-accent-2-rgb',
  '--dsh-lg-accent-3-rgb',
] as const
const LEGACY_CLASSES = ['dsh-lg', 'dsh-lg-motion', 'dsh-lg-grain', 'dsh-lg-solid'] as const

const removeLegacySkin = (): void => {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  for (const name of LEGACY_CLASSES) root.classList.remove(name)
  delete root.dataset.dshLgSurface
  for (const name of LEGACY_VARIABLES) root.style.removeProperty(name)
}

const syncDocumentTheme = (): void => {
  if (typeof document === 'undefined') return
  removeLegacySkin()
  const settings = getGlassSettings()
  const root = document.documentElement
  const accent = getAccentHex(settings)
  root.style.setProperty('--dsh-lg-accent', accent)
  root.style.setProperty('--dsh-lg-accent-ink', getAccentInk(settings))
  root.style.setProperty('--dsh-lg-blur', `${settings.blur}px`)
  root.style.setProperty('--dsh-lg-tint-mix', `${settings.surface === 'liquid' ? settings.tint : Math.round(48 + settings.tint * 0.55)}%`)
  root.style.setProperty('--tab-bar-accent', accent)
  root.dataset.dshLgSurface = settings.surface
}

const clearDocumentTheme = (): void => {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  for (const name of THEME_VARIABLES) root.style.removeProperty(name)
  removeLegacySkin()
}

export const installGlassTheme = (): (() => void) => {
  syncDocumentTheme()
  const unsubscribe = subscribeGlassSettings(syncDocumentTheme)
  return () => {
    unsubscribe()
    clearDocumentTheme()
  }
}

export const useGlassSettings = (): GlassSettings => useSyncExternalStore(
  subscribeGlassSettings,
  getGlassSettings,
  getGlassSettings,
)

let studioOpen = false
const studioListeners = new Set<() => void>()

const publishStudioOpen = (open: boolean): void => {
  if (studioOpen === open) return
  studioOpen = open
  for (const listener of studioListeners) listener()
}

export const openGlassStudio = (): void => publishStudioOpen(true)
export const closeGlassStudio = (): void => publishStudioOpen(false)
export const getGlassStudioOpen = (): boolean => studioOpen
export const subscribeGlassStudio = (listener: () => void): (() => void) => {
  studioListeners.add(listener)
  return () => { studioListeners.delete(listener) }
}
export const useGlassStudioOpen = (): boolean => useSyncExternalStore(
  subscribeGlassStudio,
  getGlassStudioOpen,
  getGlassStudioOpen,
)
