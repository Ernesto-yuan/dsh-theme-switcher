import { useMemo, type ReactNode } from 'react'
import { GlassSurfaceProvider } from '../../vendor/liquid-glass'
import { PanelGlassContext } from '../../vendor/liquid-glass/glass-surface'
import { useGlassSettings } from './settings'

// Harness mounts composer slots in independent React trees. Portals keep this context.
export function LiveGlass({ children }: { children: ReactNode }) {
  const { surface, tint, blur } = useGlassSettings()
  const panel = useMemo(() => ({
    surface, blur,
    // Without diffusion the menu needs a little more tint over dense chat text.
    tint: surface === 'liquid' ? 0.62 + tint * 0.003 : tint / 100,
  }), [surface, tint, blur])
  return (
    <GlassSurfaceProvider surface={surface}>
      <PanelGlassContext.Provider value={panel}>{children}</PanelGlassContext.Provider>
    </GlassSurfaceProvider>
  )
}
