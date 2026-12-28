'use client';

import * as React from 'react';
import { apply as applyLiquidGlass } from './liquid-glass/src/client/index';
import { StudioSettingsSection } from './liquid-glass/src/client/studio';
import { NS as LIQUID_NS } from './liquid-glass/src/client/locales';
import { apply as applyTheme, themeBridge } from './theme-plugin.js';

type ThemeLike = { setTheme: (id: string) => void };
type LocaleLike = { bind: (namespace: string) => unknown };

/**
 * One unified personalization plugin: the Liquid Glass plugin's controls,
 * menus, skins and surfaces plus the palette/background theme switcher.
 * Liquid Glass keeps every registration except its standalone settings tab;
 * its StudioSettingsSection is mounted inside our personalization page.
 */
export function apply(ctx: any): void {
  applyLiquidGlass(ctx, { settingsSection: false });
  const theme = ctx.get('theme') as ThemeLike | undefined;
  const locale = ctx.get('locale') as LocaleLike | undefined;
  if (theme !== undefined && locale !== undefined) {
    const liquidT = locale.bind(LIQUID_NS) as (key: string) => string;
    themeBridge.extraSettings = (_translate: unknown, useTheme: unknown) => React.createElement(StudioSettingsSection, {
      t: liquidT,
      useTheme: useTheme as any,
      setThemePreference: (id: string) => { theme.setTheme(id); },
    });
  }
  applyTheme(ctx);
}

export const inject = ['slots', 'locale', 'theme', 'uiWorkspace'];
