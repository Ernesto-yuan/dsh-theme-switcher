window.__ModuleLoader__.load({
  id: 'dsh-theme-switcher',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    /** Locale namespace of this feature's copy. */
    const NAMESPACE = 'theme-switcher';
    /** Browser-local storage key holding the selected palette id. */
    const STORAGE_KEY = 'dsh.theme-switcher.selection';
    /** Identity of the token-override layer this plugin stacks on the active theme. */
    const LAYER_SOURCE = '@local/dsh-theme-switcher';
    /** Settings-section id (also the place this page lives in the nav). */
    const SECTION_ID = 'themes';
    /** Main-panel key and sidebar row id of the pinned personalization page. */
    const PANEL_ID = 'personalization';

    /**
     * Short token name → alias CSS custom property. Every palette below is a
     * complete light/dark pair over this set, which is the token directory the
     * harness exposes to theme override layers.
     */
    const TOKEN_VARS = {
      bg: '--dsw-alias-bg-base',
      layer1: '--dsw-alias-bg-layer-1',
      layer2: '--dsw-alias-bg-layer-2',
      overlay: '--dsw-alias-bg-overlay',
      border1: '--dsw-alias-border-l1',
      border2: '--dsw-alias-border-l2',
      brand: '--dsw-alias-brand-primary',
      label1: '--dsw-alias-label-primary',
      label2: '--dsw-alias-label-secondary',
      error: '--dsw-alias-state-error-primary',
      idle: '--dsw-alias-state-idle-primary',
      success: '--dsw-alias-state-success-primary',
      warn: '--dsw-alias-state-warn-primary',
      sidebar: '--dsw-specific-sidebar-fill',
    };

    /** Every token name of the layer, in declaration order. */
    const TOKEN_KEYS = Object.keys(TOKEN_VARS);

    /**
     * Color palettes offered by this page. Each theme carries a full light and
     * dark palette so the palette keeps working while the user's Appearance
     * setting stays on Light, Dark, or System.
     */
    const THEMES = [
      {
        id: 'nord',
        name: 'theme.nord.name',
        description: 'theme.nord.desc',
        light: {
          bg: '#eceff4', layer1: '#ffffff', layer2: '#e5e9f0', overlay: '#ffffff',
          border1: '#dde3ec', border2: '#c8d1de', brand: '#5e81ac',
          label1: '#2e3440', label2: '#5c6b80', error: '#bf616a', idle: '#5c6b80',
          success: '#4e8a63', warn: '#b0761f', sidebar: '#e5e9f0',
        },
        dark: {
          bg: '#2e3440', layer1: '#3b4252', layer2: '#434c5e', overlay: '#3b4252',
          border1: '#4a5466', border2: '#5b6a80', brand: '#88c0d0',
          label1: '#eceff4', label2: '#b8c5d6', error: '#bf616a', idle: '#b8c5d6',
          success: '#a3be8c', warn: '#ebcb8b', sidebar: '#292e39',
        },
      },
      {
        id: 'solarized',
        name: 'theme.solarized.name',
        description: 'theme.solarized.desc',
        light: {
          bg: '#fdf6e3', layer1: '#fffbf2', layer2: '#eee8d5', overlay: '#fffbf2',
          border1: '#e3dcc6', border2: '#d3cab0', brand: '#268bd2',
          label1: '#073642', label2: '#586e75', error: '#dc322f', idle: '#586e75',
          success: '#6f9412', warn: '#a8871a', sidebar: '#eee8d5',
        },
        dark: {
          bg: '#002b36', layer1: '#073642', layer2: '#0b3d4b', overlay: '#073642',
          border1: '#15505c', border2: '#1f6470', brand: '#2aa198',
          label1: '#eee8d5', label2: '#93a1a1', error: '#dc322f', idle: '#93a1a1',
          success: '#859900', warn: '#b58900', sidebar: '#00242e',
        },
      },
      {
        id: 'sakura',
        name: 'theme.sakura.name',
        description: 'theme.sakura.desc',
        light: {
          bg: '#fdf5f4', layer1: '#ffffff', layer2: '#f7e8e7', overlay: '#ffffff',
          border1: '#efdcdb', border2: '#e2c9c8', brand: '#c25470',
          label1: '#3f2230', label2: '#7a5563', error: '#c0392b', idle: '#7a5563',
          success: '#4f8a5b', warn: '#b07a1f', sidebar: '#f7e8e7',
        },
        dark: {
          bg: '#241a20', layer1: '#2f222a', layer2: '#3a2a34', overlay: '#2f222a',
          border1: '#4a3541', border2: '#5c4351', brand: '#f2a5b8',
          label1: '#f6e9ee', label2: '#c3a8b3', error: '#f2716b', idle: '#c3a8b3',
          success: '#8fd0a0', warn: '#f0c274', sidebar: '#1e151a',
        },
      },
      {
        id: 'lavender',
        name: 'theme.lavender.name',
        description: 'theme.lavender.desc',
        light: {
          bg: '#f7f5fd', layer1: '#ffffff', layer2: '#efebfa', overlay: '#ffffff',
          border1: '#e4dcf5', border2: '#d4c8ec', brand: '#7c5cd6',
          label1: '#2a2340', label2: '#645b80', error: '#b8434f', idle: '#645b80',
          success: '#3f8459', warn: '#a87a1a', sidebar: '#efebfa',
        },
        dark: {
          bg: '#17131f', layer1: '#211b2c', layer2: '#2a2237', overlay: '#211b2c',
          border1: '#3a3050', border2: '#4b3f66', brand: '#b9a3f2',
          label1: '#f0ebfb', label2: '#b6add0', error: '#f08a92', idle: '#b6add0',
          success: '#86d3a4', warn: '#efc37e', sidebar: '#120f1a',
        },
      },
      {
        id: 'forest',
        name: 'theme.forest.name',
        description: 'theme.forest.desc',
        light: {
          bg: '#f3f8f1', layer1: '#ffffff', layer2: '#e7f0e3', overlay: '#ffffff',
          border1: '#dbe6d5', border2: '#c7d8bf', brand: '#35784a',
          label1: '#1b2a20', label2: '#516354', error: '#b3423a', idle: '#516354',
          success: '#2f7d4a', warn: '#a8721c', sidebar: '#e7f0e3',
        },
        dark: {
          bg: '#141f18', layer1: '#1d2b22', layer2: '#26362c', overlay: '#1d2b22',
          border1: '#33473a', border2: '#43594b', brand: '#7cc596',
          label1: '#e6f1e9', label2: '#b3c7b9', error: '#e07a6f', idle: '#b3c7b9',
          success: '#7cc596', warn: '#e2b872', sidebar: '#101a13',
        },
      },
      {
        id: 'graphite',
        name: 'theme.graphite.name',
        description: 'theme.graphite.desc',
        light: {
          bg: '#ffffff', layer1: '#f7f7f8', layer2: '#efeff1', overlay: '#ffffff',
          border1: '#e4e4e7', border2: '#d0d0d5', brand: '#1f2937',
          label1: '#0b0f16', label2: '#4b5563', error: '#c62828', idle: '#6b7280',
          success: '#16794a', warn: '#9a5b00', sidebar: '#f2f2f4',
        },
        dark: {
          bg: '#0b0b0d', layer1: '#141417', layer2: '#1d1d21', overlay: '#141417',
          border1: '#2a2a30', border2: '#3b3b43', brand: '#e5e7eb',
          label1: '#f4f4f5', label2: '#a1a1aa', error: '#f87171', idle: '#a1a1aa',
          success: '#4ade80', warn: '#fbbf24', sidebar: '#0f0f12',
        },
      },
      {
        id: 'ocean',
        name: 'theme.ocean.name',
        description: 'theme.ocean.desc',
        light: {
          bg: '#f1f7fc', layer1: '#ffffff', layer2: '#e6eff8', overlay: '#ffffff',
          border1: '#d8e5f1', border2: '#c2d5e7', brand: '#1f6feb',
          label1: '#0e2233', label2: '#47627c', error: '#c53030', idle: '#47627c',
          success: '#157f5a', warn: '#9a6a10', sidebar: '#e6eff8',
        },
        dark: {
          bg: '#08192a', layer1: '#0f2740', layer2: '#153350', overlay: '#0f2740',
          border1: '#1e415f', border2: '#2b577a', brand: '#4da3ff',
          label1: '#e4f0fb', label2: '#a3bed4', error: '#ff7b72', idle: '#a3bed4',
          success: '#3ddc97', warn: '#ffc857', sidebar: '#061320',
        },
      },
      {
        id: 'midnight',
        name: 'theme.midnight.name',
        description: 'theme.midnight.desc',
        light: {
          bg: '#f2f5fb', layer1: '#ffffff', layer2: '#e8eef8', overlay: '#ffffff',
          border1: '#dbe4f2', border2: '#c4d3e8', brand: '#2b5fd9',
          label1: '#101828', label2: '#4b5c76', error: '#c02b3a', idle: '#5b6b83',
          success: '#0f7a52', warn: '#96610a', sidebar: '#eef2fa',
        },
        dark: {
          bg: '#0a0f18', layer1: '#121a26', layer2: '#1a2534', overlay: '#121a26',
          border1: '#24334a', border2: '#33465f', brand: '#6ea8ff',
          label1: '#e8f0fb', label2: '#a5b8d0', error: '#ff7a85', idle: '#a5b8d0',
          success: '#4fd6a4', warn: '#ffc857', sidebar: '#070b12',
        },
      },
      {
        id: 'sunset',
        name: 'theme.sunset.name',
        description: 'theme.sunset.desc',
        light: {
          bg: '#fff6ef', layer1: '#ffffff', layer2: '#fdeadf', overlay: '#ffffff',
          border1: '#f6ddcc', border2: '#ecc7b0', brand: '#cf5626',
          label1: '#33201a', label2: '#7a5a4a', error: '#c0392b', idle: '#7a5a4a',
          success: '#2f7d4a', warn: '#a8760f', sidebar: '#fdeadf',
        },
        dark: {
          bg: '#1c1210', layer1: '#281916', layer2: '#34201b', overlay: '#281916',
          border1: '#45291f', border2: '#5a382a', brand: '#ff9d6b',
          label1: '#fbece2', label2: '#c9a996', error: '#ff8a7a', idle: '#c9a996',
          success: '#6fce9b', warn: '#ffcc7a', sidebar: '#150d0b',
        },
      },
      {
        id: 'coffee',
        name: 'theme.coffee.name',
        description: 'theme.coffee.desc',
        light: {
          bg: '#f6f1ea', layer1: '#fffdfa', layer2: '#ece2d6', overlay: '#fffdfa',
          border1: '#e0d3c2', border2: '#cdbba5', brand: '#7a5230',
          label1: '#2b1f15', label2: '#6b5745', error: '#b3402f', idle: '#6b5745',
          success: '#3f7a48', warn: '#a06f14', sidebar: '#ece2d6',
        },
        dark: {
          bg: '#17120e', layer1: '#211913', layer2: '#2b211a', overlay: '#211913',
          border1: '#3b2e24', border2: '#4f3f31', brand: '#d3a173',
          label1: '#f3e8dc', label2: '#bfa993', error: '#e0806f', idle: '#bfa993',
          success: '#86c79a', warn: '#e0b877', sidebar: '#110d0a',
        },
      },
      {
        id: 'celadon',
        name: 'theme.celadon.name',
        description: 'theme.celadon.desc',
        light: {
          bg: '#f0f8f7', layer1: '#ffffff', layer2: '#e2f1ef', overlay: '#ffffff',
          border1: '#d2e6e3', border2: '#b9d6d2', brand: '#0f7a72',
          label1: '#0d2523', label2: '#496b67', error: '#b3402f', idle: '#496b67',
          success: '#0f7a52', warn: '#97690f', sidebar: '#e2f1ef',
        },
        dark: {
          bg: '#081715', layer1: '#0f2422', layer2: '#16302d', overlay: '#0f2422',
          border1: '#213f3b', border2: '#2e544e', brand: '#4fd1c5',
          label1: '#e2f6f3', label2: '#a3c7c2', error: '#f07a70', idle: '#a3c7c2',
          success: '#58d6a2', warn: '#f0c274', sidebar: '#051110',
        },
      },
      {
        id: 'ruby',
        name: 'theme.ruby.name',
        description: 'theme.ruby.desc',
        light: {
          bg: '#fbf3f3', layer1: '#ffffff', layer2: '#f6e6e6', overlay: '#ffffff',
          border1: '#eed6d6', border2: '#e0c0c0', brand: '#a8223a',
          label1: '#2d1418', label2: '#74565b', error: '#c0392b', idle: '#74565b',
          success: '#2f7d4a', warn: '#a06f14', sidebar: '#f6e6e6',
        },
        dark: {
          bg: '#180d10', layer1: '#221317', layer2: '#2d1a1f', overlay: '#221317',
          border1: '#40232a', border2: '#552f38', brand: '#f2708c',
          label1: '#fbe9ed', label2: '#cba7b0', error: '#ff7a7a', idle: '#cba7b0',
          success: '#6fce9b', warn: '#f0c274', sidebar: '#120a0c',
        },
      },
      {
        id: 'sky',
        name: 'theme.sky.name',
        description: 'theme.sky.desc',
        light: {
          bg: '#f4faff', layer1: '#ffffff', layer2: '#e8f4fe', overlay: '#ffffff',
          border1: '#d9ebfa', border2: '#c2ddf3', brand: '#0b7fd4',
          label1: '#0b1f2e', label2: '#4d6478', error: '#bf3a3a', idle: '#4d6478',
          success: '#0f7a52', warn: '#96610a', sidebar: '#e8f4fe',
        },
        dark: {
          bg: '#0c1a24', layer1: '#132430', layer2: '#1a2f3e', overlay: '#132430',
          border1: '#25404f', border2: '#325366', brand: '#5cc8ff',
          label1: '#e6f3fc', label2: '#a8c2d3', error: '#ff8080', idle: '#a8c2d3',
          success: '#4fd6a4', warn: '#ffc857', sidebar: '#08131a',
        },
      },
      {
        id: 'aurora',
        name: 'theme.aurora.name',
        description: 'theme.aurora.desc',
        light: {
          bg: '#f5f7fd', layer1: '#ffffff', layer2: '#eaedf9', overlay: '#ffffff',
          border1: '#dde2f2', border2: '#c8cfe8', brand: '#6b4fd8',
          label1: '#141233', label2: '#565a7c', error: '#c0392b', idle: '#565a7c',
          success: '#157a6a', warn: '#96610a', sidebar: '#eaedf9',
        },
        dark: {
          bg: '#0b0a1c', layer1: '#14122a', layer2: '#1c1938', overlay: '#14122a',
          border1: '#2a2652', border2: '#3a346b', brand: '#7ce7d0',
          label1: '#eae6fb', label2: '#b0a9d6', error: '#ff7a8a', idle: '#b0a9d6',
          success: '#7ce7b0', warn: '#ffd07a', sidebar: '#080714',
        },
      },
      {
        id: 'dune',
        name: 'theme.dune.name',
        description: 'theme.dune.desc',
        light: {
          bg: '#faf5ea', layer1: '#fffdf6', layer2: '#f2e9d6', overlay: '#fffdf6',
          border1: '#e8dcc2', border2: '#d6c49f', brand: '#a8701f',
          label1: '#2b2417', label2: '#6d6148', error: '#b3402f', idle: '#6d6148',
          success: '#3f7a48', warn: '#b8480f', sidebar: '#f2e9d6',
        },
        dark: {
          bg: '#1a1610', layer1: '#241f16', layer2: '#2f281c', overlay: '#241f16',
          border1: '#453a27', border2: '#5a4b33', brand: '#e3b877',
          label1: '#f6eddc', label2: '#c7b699', error: '#e0806f', idle: '#c7b699',
          success: '#86c79a', warn: '#e8a05a', sidebar: '#14110c',
        },
      },
      {
        id: 'strawberry',
        name: 'theme.strawberry.name',
        description: 'theme.strawberry.desc',
        gradient: {
          light: 'radial-gradient(ellipse at 16% 20%, rgba(255, 205, 222, 0.85) 0%, rgba(255, 205, 222, 0) 58%), radial-gradient(ellipse at 84% 12%, rgba(255, 232, 205, 0.8) 0%, rgba(255, 232, 205, 0) 55%), radial-gradient(ellipse at 68% 86%, rgba(255, 224, 238, 0.85) 0%, rgba(255, 224, 238, 0) 60%), linear-gradient(160deg, #fff9fb 0%, #fff4f7 100%)',
          dark: 'radial-gradient(ellipse at 16% 20%, rgba(72, 38, 52, 0.9) 0%, rgba(72, 38, 52, 0) 58%), radial-gradient(ellipse at 84% 12%, rgba(66, 42, 38, 0.8) 0%, rgba(66, 42, 38, 0) 55%), radial-gradient(ellipse at 68% 86%, rgba(58, 32, 46, 0.85) 0%, rgba(58, 32, 46, 0) 60%), linear-gradient(160deg, #221820 0%, #1c141a 100%)',
        },
        light: {
          bg: 'rgba(255, 250, 252, 0.55)', layer1: 'rgba(255, 255, 255, 0.88)',
          layer2: 'rgba(255, 240, 247, 0.9)', overlay: 'rgba(255, 255, 255, 0.95)',
          border1: '#f7d5e2', border2: '#efbfd3', brand: '#d94f7d',
          label1: '#3a1f2b', label2: '#7b5563', error: '#c0392b', idle: '#7b5563',
          success: '#3f8a5f', warn: '#b0751f', sidebar: 'rgba(255, 236, 245, 0.75)',
        },
        dark: {
          bg: 'rgba(34, 22, 30, 0.55)', layer1: 'rgba(46, 30, 40, 0.9)',
          layer2: 'rgba(56, 37, 49, 0.9)', overlay: 'rgba(40, 26, 35, 0.95)',
          border1: '#4a2c3a', border2: '#5d3849', brand: '#f7a8c4',
          label1: '#fbe9f0', label2: '#c9a9b6', error: '#ff8898', idle: '#c9a9b6',
          success: '#8fd0a5', warn: '#f0c274', sidebar: 'rgba(40, 26, 34, 0.75)',
        },
      },
      {
        id: 'mint',
        name: 'theme.mint.name',
        description: 'theme.mint.desc',
        gradient: {
          light: 'radial-gradient(ellipse at 20% 16%, rgba(200, 246, 236, 0.85) 0%, rgba(200, 246, 236, 0) 58%), radial-gradient(ellipse at 82% 26%, rgba(205, 235, 255, 0.8) 0%, rgba(205, 235, 255, 0) 56%), radial-gradient(ellipse at 54% 88%, rgba(214, 248, 232, 0.85) 0%, rgba(214, 248, 232, 0) 60%), linear-gradient(155deg, #f7fdfb 0%, #f2fbfd 100%)',
          dark: 'radial-gradient(ellipse at 20% 16%, rgba(30, 66, 60, 0.9) 0%, rgba(30, 66, 60, 0) 58%), radial-gradient(ellipse at 82% 26%, rgba(28, 54, 74, 0.8) 0%, rgba(28, 54, 74, 0) 56%), radial-gradient(ellipse at 54% 88%, rgba(24, 54, 46, 0.85) 0%, rgba(24, 54, 46, 0) 60%), linear-gradient(155deg, #121f1c 0%, #0f1a20 100%)',
        },
        light: {
          bg: 'rgba(250, 255, 253, 0.55)', layer1: 'rgba(255, 255, 255, 0.88)',
          layer2: 'rgba(232, 250, 246, 0.9)', overlay: 'rgba(255, 255, 255, 0.95)',
          border1: '#cfeee6', border2: '#b4dfd6', brand: '#1f8f7a',
          label1: '#12302b', label2: '#4d6b65', error: '#bf4a45', idle: '#4d6b65',
          success: '#2f8f5f', warn: '#a87d1a', sidebar: 'rgba(226, 248, 244, 0.75)',
        },
        dark: {
          bg: 'rgba(16, 32, 29, 0.55)', layer1: 'rgba(24, 44, 40, 0.9)',
          layer2: 'rgba(31, 54, 49, 0.9)', overlay: 'rgba(20, 38, 35, 0.95)',
          border1: '#2b534b', border2: '#38695f', brand: '#6ee0c6',
          label1: '#e3f7f2', label2: '#a9c9c2', error: '#ff8f88', idle: '#a9c9c2',
          success: '#6fd6a4', warn: '#f2cc7e', sidebar: 'rgba(18, 36, 32, 0.75)',
        },
      },
      {
        id: 'taro',
        name: 'theme.taro.name',
        description: 'theme.taro.desc',
        gradient: {
          light: 'radial-gradient(ellipse at 14% 24%, rgba(224, 210, 255, 0.85) 0%, rgba(224, 210, 255, 0) 58%), radial-gradient(ellipse at 86% 20%, rgba(214, 222, 255, 0.8) 0%, rgba(214, 222, 255, 0) 56%), radial-gradient(ellipse at 62% 86%, rgba(250, 216, 244, 0.85) 0%, rgba(250, 216, 244, 0) 60%), linear-gradient(150deg, #faf7ff 0%, #f6f4ff 100%)',
          dark: 'radial-gradient(ellipse at 14% 24%, rgba(58, 44, 88, 0.9) 0%, rgba(58, 44, 88, 0) 58%), radial-gradient(ellipse at 86% 20%, rgba(40, 44, 92, 0.8) 0%, rgba(40, 44, 92, 0) 56%), radial-gradient(ellipse at 62% 86%, rgba(62, 38, 66, 0.85) 0%, rgba(62, 38, 66, 0) 60%), linear-gradient(150deg, #1b1626 0%, #141220 100%)',
        },
        light: {
          bg: 'rgba(252, 250, 255, 0.55)', layer1: 'rgba(255, 255, 255, 0.88)',
          layer2: 'rgba(243, 238, 255, 0.9)', overlay: 'rgba(255, 255, 255, 0.95)',
          border1: '#e0d7f7', border2: '#cdc0ec', brand: '#7a5bd6',
          label1: '#241a3a', label2: '#5f557a', error: '#bf4a63', idle: '#5f557a',
          success: '#3f8a6a', warn: '#a87a1a', sidebar: 'rgba(240, 234, 255, 0.75)',
        },
        dark: {
          bg: 'rgba(26, 22, 36, 0.55)', layer1: 'rgba(35, 30, 50, 0.9)',
          layer2: 'rgba(45, 38, 63, 0.9)', overlay: 'rgba(32, 27, 45, 0.95)',
          border1: '#3d3358', border2: '#50436f', brand: '#c0a6ff',
          label1: '#efe9ff', label2: '#b6aad6', error: '#ff8fa3', idle: '#b6aad6',
          success: '#86d3a8', warn: '#eec37e', sidebar: 'rgba(28, 24, 40, 0.75)',
        },
      },
      {
        id: 'lemon',
        name: 'theme.lemon.name',
        description: 'theme.lemon.desc',
        gradient: {
          light: 'radial-gradient(ellipse at 18% 20%, rgba(255, 246, 190, 0.85) 0%, rgba(255, 246, 190, 0) 58%), radial-gradient(ellipse at 84% 30%, rgba(214, 250, 214, 0.8) 0%, rgba(214, 250, 214, 0) 56%), radial-gradient(ellipse at 58% 88%, rgba(206, 244, 252, 0.85) 0%, rgba(206, 244, 252, 0) 60%), linear-gradient(150deg, #fffdf2 0%, #fbfdf3 100%)',
          dark: 'radial-gradient(ellipse at 18% 20%, rgba(70, 64, 30, 0.9) 0%, rgba(70, 64, 30, 0) 58%), radial-gradient(ellipse at 84% 30%, rgba(36, 66, 44, 0.8) 0%, rgba(36, 66, 44, 0) 56%), radial-gradient(ellipse at 58% 88%, rgba(28, 56, 66, 0.85) 0%, rgba(28, 56, 66, 0) 60%), linear-gradient(150deg, #1e1d10 0%, #16201a 100%)',
        },
        light: {
          bg: 'rgba(255, 255, 250, 0.55)', layer1: 'rgba(255, 255, 255, 0.88)',
          layer2: 'rgba(250, 252, 231, 0.9)', overlay: 'rgba(255, 255, 255, 0.95)',
          border1: '#efe9c2', border2: '#ded69e', brand: '#b58a0a',
          label1: '#2b2812', label2: '#6b6540', error: '#bf4a3a', idle: '#6b6540',
          success: '#3f8a4f', warn: '#b57b0f', sidebar: 'rgba(250, 252, 235, 0.75)',
        },
        dark: {
          bg: 'rgba(30, 29, 18, 0.55)', layer1: 'rgba(42, 41, 26, 0.9)',
          layer2: 'rgba(53, 51, 33, 0.9)', overlay: 'rgba(38, 37, 23, 0.95)',
          border1: '#4d4a2b', border2: '#635f38', brand: '#f2d268',
          label1: '#faf6dd', label2: '#c9c29b', error: '#ff8f7a', idle: '#c9c29b',
          success: '#86d0a0', warn: '#f0c274', sidebar: 'rgba(34, 33, 21, 0.75)',
        },
      },
      {
        id: 'rainbow',
        name: 'theme.rainbow.name',
        description: 'theme.rainbow.desc',
        gradient: {
          light: 'radial-gradient(ellipse at 12% 18%, rgba(255, 205, 216, 0.8) 0%, rgba(255, 205, 216, 0) 52%), radial-gradient(ellipse at 46% 8%, rgba(255, 236, 190, 0.75) 0%, rgba(255, 236, 190, 0) 50%), radial-gradient(ellipse at 88% 22%, rgba(196, 240, 200, 0.78) 0%, rgba(196, 240, 200, 0) 52%), radial-gradient(ellipse at 26% 78%, rgba(190, 228, 255, 0.8) 0%, rgba(190, 228, 255, 0) 54%), radial-gradient(ellipse at 74% 88%, rgba(214, 198, 255, 0.8) 0%, rgba(214, 198, 255, 0) 54%), linear-gradient(140deg, #fffafd 0%, #f8fbff 100%)',
          dark: 'radial-gradient(ellipse at 12% 18%, rgba(74, 40, 52, 0.85) 0%, rgba(74, 40, 52, 0) 52%), radial-gradient(ellipse at 46% 8%, rgba(72, 60, 32, 0.75) 0%, rgba(72, 60, 32, 0) 50%), radial-gradient(ellipse at 88% 22%, rgba(34, 62, 46, 0.8) 0%, rgba(34, 62, 46, 0) 52%), radial-gradient(ellipse at 26% 78%, rgba(28, 50, 74, 0.8) 0%, rgba(28, 50, 74, 0) 54%), radial-gradient(ellipse at 74% 88%, rgba(44, 36, 74, 0.8) 0%, rgba(44, 36, 74, 0) 54%), linear-gradient(140deg, #1a1420 0%, #10141c 100%)',
        },
        light: {
          bg: 'rgba(255, 255, 255, 0.58)', layer1: 'rgba(255, 255, 255, 0.88)',
          layer2: 'rgba(246, 245, 255, 0.9)', overlay: 'rgba(255, 255, 255, 0.95)',
          border1: '#e2dcef', border2: '#cdc5e0', brand: '#6a5ad4',
          label1: '#221d33', label2: '#5d5878', error: '#bf4a55', idle: '#5d5878',
          success: '#3f8a62', warn: '#a87a1a', sidebar: 'rgba(246, 244, 255, 0.75)',
        },
        dark: {
          bg: 'rgba(24, 21, 30, 0.58)', layer1: 'rgba(33, 29, 42, 0.9)',
          layer2: 'rgba(43, 38, 54, 0.9)', overlay: 'rgba(30, 26, 38, 0.95)',
          border1: '#3a3350', border2: '#4c4468', brand: '#b3a6ff',
          label1: '#f1ecfb', label2: '#b9b2d4', error: '#ff8a9a', idle: '#b9b2d4',
          success: '#86d3a8', warn: '#f0c274', sidebar: 'rgba(27, 23, 35, 0.75)',
        },
      },
    ];

    /**
     * Neutral swatch pair for the "default" card: it depicts the harness's own
     * light and dark palettes, which is what removing the layer restores.
     */
    const HOST_PREVIEW = {
      light: { bg: '#ffffff', sidebar: '#f5f5f6', label1: '#1f2328', label2: '#6b7280', brand: '#3b82f6' },
      dark: { bg: '#151517', sidebar: '#232325', label1: '#ececee', label2: '#9aa0a6', brand: '#60a5fa' },
    };

    /** The palette tokens shown, in order, by one built-in theme's details view. */
    const THEME_TOKEN_ORDER = ['bg', 'layer1', 'layer2', 'overlay', 'border1', 'border2', 'brand', 'label1', 'label2', 'error', 'idle', 'success', 'warn', 'sidebar'];

    /** Visible color values inside one CSS gradient string, unique and ordered. */
    function gradientColorTokens(css) {
      const out = [];
      const re = /rgba?\([^)]*\)|#[0-9a-f]{3,8}/gi;
      let match;
      while ((match = re.exec(css)) !== null) {
        const token = match[0];
        if (/^rgba?\([^)]*,\s*0(?:\.0+)?\s*\)$/i.test(token)) continue;
        const key = token.toLowerCase();
        if (!out.some((item) => item.toLowerCase() === key)) out.push(token);
      }
      return out;
    }

    const ZH = {
      'section.title': '个性化',
      'nav.title': '个性化',
      'section.lead': '选择一套配色，立即应用到整个界面；也可以打开高级材质，让菜单和弹窗变成磨砂玻璃。选择会保存在当前浏览器中。',
      'section.note': '配色只调整界面颜色，“外观”中的浅色 / 深色设置仍然生效：每套主题都提供浅色与深色两种配色。带渐变的五套会给页面底层铺渐变，面板变成半透明，让渐变透出来。',
      'section.error': '无法应用设置：',
      'themes.label': '配色主题',
      'themes.details': '详情',
      'themes.hideDetails': '收起详情',
      'theme.details.light': '浅色',
      'theme.details.dark': '深色',
      'theme.details.gradient': '渐变颜色',
      'token.bg': '页面底色',
      'token.layer1': '卡片底色',
      'token.layer2': '次级表面',
      'token.overlay': '浮层表面',
      'token.border1': '边框（浅）',
      'token.border2': '边框（深）',
      'token.brand': '品牌色',
      'token.label1': '主文字',
      'token.label2': '次文字',
      'token.error': '错误色',
      'token.idle': '空闲色',
      'token.success': '成功色',
      'token.warn': '警告色',
      'token.sidebar': '侧栏底色',
      'glass.title': '高级材质',
      'glass.desc': '半透明面板配背景模糊，菜单、弹窗和提示气泡呈现毛玻璃质感。',
      'glass.liquidHint': '检测到液态玻璃插件时，高级材质自动让位，避免双重模糊。',
      'glass.on': '已开启',
      'background.title': '背景图片',
      'background.desc': '选一张本地图片当页面背景，按长边最高 3840 像素、JPEG 质量 92% 保存，存在 IndexedDB 里，不占 localStorage。卡片和侧栏会自动变成半透明，让背景透出来。',
      'background.pick': '选择图片',
      'background.clear': '清除背景',
      'background.busy': '处理中…',
      'background.on': '已启用',
      'background.blend': '叠加渐变',
      'background.blendHint': '把当前配色的渐变压在背景上，两个功能可以同时用；关掉只显示背景。',
      'background.customLabel': '自定义背景',
      'background.autoName': '自定义',
      'background.customSaved': '我的背景',
      'background.customEmpty': '还没有保存的背景，选好颜色或渐变后点【保存并应用】',
      'background.name': '名称',
      'background.nameHint': '给它起个名字，例如 奶油黄',
      'background.save': '保存并应用',
      'background.delete': '删除',
      'background.rename': '重命名',
      'background.apply': '应用',
      'background.solid': '纯色',
      'background.customGradient': '渐变',
      'background.gradientFrom': '渐变起始色',
      'background.gradientTo': '渐变结束色',
      'background.gradientAngle': '渐变角度',
      'background.gradientStop': '渐变颜色',
      'background.stopAdd': '添加一种颜色',
      'background.stopRemove': '删除这个颜色',
      'background.gradientSpread': '颜色扩散方向',
      'background.gradientBlobHint': '拖动圆点调整这个颜色的扩散位置，可任意摆放',
      'background.gradientRandom': '随机扩散',
      'background.gradientReset': '恢复默认',
      'background.failed': '这张图片读不了，换一张试试',
      'option.default.name': '默认',
      'option.default.desc': '跟随“外观”中的浅色 / 深色 / 跟随系统',
      'state.applied': '已应用',
      'theme.nord.name': '北境',
      'theme.nord.desc': '冷调蓝灰，低饱和度',
      'theme.solarized.name': '日光',
      'theme.solarized.desc': '经典暖色终端配色',
      'theme.sakura.name': '樱花',
      'theme.sakura.desc': '柔和粉色，带梅子紫调',
      'theme.lavender.name': '薰衣草',
      'theme.lavender.desc': '柔和的紫罗兰与丁香色',
      'theme.forest.name': '森林',
      'theme.forest.desc': '自然的深绿与苔色',
      'theme.graphite.name': '石墨',
      'theme.graphite.desc': '中性黑白，高对比',
      'theme.ocean.name': '深海',
      'theme.ocean.desc': '冷静的深蓝层次',
      'theme.midnight.name': '午夜',
      'theme.midnight.desc': '深蓝夜色，冷光点缀',
      'theme.sunset.name': '日落',
      'theme.sunset.desc': '暖橙与珊瑚，余晖色调',
      'theme.coffee.name': '咖啡',
      'theme.coffee.desc': '暖棕与焦糖，柔和耐看',
      'theme.celadon.name': '青瓷',
      'theme.celadon.desc': '青绿釉色，清透素雅',
      'theme.ruby.name': '红玉',
      'theme.ruby.desc': '深红点缀，稳重浓烈',
      'theme.sky.name': '晴空',
      'theme.sky.desc': '清透的天空蓝',
      'theme.aurora.name': '极光',
      'theme.aurora.desc': '紫罗兰夜色中的青绿流光',
      'theme.dune.name': '沙丘',
      'theme.dune.desc': '暖沙与陶土色',
      'theme.strawberry.name': '草莓牛奶',
      'theme.strawberry.desc': '粉色渐变，甜甜的草莓奶',
      'theme.mint.name': '薄荷苏打',
      'theme.mint.desc': '薄荷绿过渡到天空蓝',
      'theme.taro.name': '香芋奶盖',
      'theme.taro.desc': '香芋紫渐变，柔和不刺眼',
      'theme.lemon.name': '柠檬气泡',
      'theme.lemon.desc': '柠檬黄渐变到薄荷绿',
      'theme.rainbow.name': '彩虹',
      'theme.rainbow.desc': '整页七彩渐变，白底更通透',
    };

    const EN = {
      'section.title': 'Personalization',
      'nav.title': 'Personalization',
      'section.lead': 'Pick a palette to recolor the whole interface, or turn on advanced material to give menus and dialogs a frosted-glass look. Your choice is saved in this browser.',
      'section.note': 'A palette only changes colors. The Light / Dark setting under Appearance still applies: every palette ships both a light and a dark variant. The five gradient palettes also paint a gradient behind the page and make panels translucent so it shows through.',
      'section.error': 'Could not apply the setting:',
      'themes.label': 'Palette',
      'themes.details': 'Details',
      'themes.hideDetails': 'Hide details',
      'theme.details.light': 'Light',
      'theme.details.dark': 'Dark',
      'theme.details.gradient': 'Gradient colors',
      'token.bg': 'Page base',
      'token.layer1': 'Card surface',
      'token.layer2': 'Secondary surface',
      'token.overlay': 'Overlay surface',
      'token.border1': 'Border (light)',
      'token.border2': 'Border (strong)',
      'token.brand': 'Brand',
      'token.label1': 'Primary text',
      'token.label2': 'Secondary text',
      'token.error': 'Error',
      'token.idle': 'Idle',
      'token.success': 'Success',
      'token.warn': 'Warning',
      'token.sidebar': 'Sidebar fill',
      'glass.title': 'Advanced material',
      'glass.desc': 'Translucent surfaces with backdrop blur give menus, dialogs, and tooltips a frosted-glass finish.',
      'glass.liquidHint': 'When the Liquid Glass plugin is active, advanced material steps aside to avoid double blur.',
      'glass.on': 'On',
      'background.title': 'Background image',
      'background.desc': 'Pick a local image as the page background; it is kept up to 3840 px on the long edge at JPEG quality 92 and stored in IndexedDB instead of localStorage. Cards and the sidebar turn translucent so the backdrop shows through.',
      'background.pick': 'Choose image',
      'background.clear': 'Remove',
      'background.busy': 'Processing…',
      'background.on': 'On',
      'background.blend': 'Overlay the gradient',
      'background.blendHint': 'Blend the active gradient palette over the background. Turn it off to show the background alone.',
      'background.customLabel': 'Custom background',
      'background.autoName': 'Custom',
      'background.customSaved': 'My backgrounds',
      'background.customEmpty': 'Nothing saved yet — pick a color or gradient, then press Save and apply',
      'background.name': 'Name',
      'background.nameHint': 'Name it, e.g. Butter yellow',
      'background.save': 'Save and apply',
      'background.delete': 'Delete',
      'background.rename': 'Rename',
      'background.apply': 'Apply',
      'background.solid': 'Solid color',
      'background.customGradient': 'Gradient',
      'background.gradientFrom': 'Gradient start',
      'background.gradientTo': 'Gradient end',
      'background.gradientAngle': 'Angle',
      'background.gradientStop': 'Gradient color',
      'background.stopAdd': 'Add a color',
      'background.stopRemove': 'Remove this color',
      'background.gradientSpread': 'Color spread',
      'background.gradientBlobHint': 'Drag a dot to move that color anywhere',
      'background.gradientRandom': 'Random spread',
      'background.gradientReset': 'Reset',
      'background.failed': 'That image could not be read; try another one',
      'option.default.name': 'Default',
      'option.default.desc': 'Follows Light / Dark / System under Appearance',
      'state.applied': 'Applied',
      'theme.nord.name': 'Nord',
      'theme.nord.desc': 'Cool blue-grey, low saturation',
      'theme.solarized.name': 'Solarized',
      'theme.solarized.desc': 'The classic warm terminal palette',
      'theme.sakura.name': 'Sakura',
      'theme.sakura.desc': 'Soft pink with plum undertones',
      'theme.lavender.name': 'Lavender',
      'theme.lavender.desc': 'Soft violet and lilac',
      'theme.forest.name': 'Forest',
      'theme.forest.desc': 'Natural greens and moss',
      'theme.graphite.name': 'Graphite',
      'theme.graphite.desc': 'Neutral black and white, high contrast',
      'theme.ocean.name': 'Ocean',
      'theme.ocean.desc': 'Calm layers of deep blue',
      'theme.midnight.name': 'Midnight',
      'theme.midnight.desc': 'Deep navy with cool highlights',
      'theme.sunset.name': 'Sunset',
      'theme.sunset.desc': 'Warm orange and coral afterglow',
      'theme.coffee.name': 'Coffee',
      'theme.coffee.desc': 'Warm brown and caramel',
      'theme.celadon.name': 'Celadon',
      'theme.celadon.desc': 'Glazed teal, calm and clear',
      'theme.ruby.name': 'Ruby',
      'theme.ruby.desc': 'Deep crimson accents, bold and steady',
      'theme.sky.name': 'Sky',
      'theme.sky.desc': 'Clear, airy azure',
      'theme.aurora.name': 'Aurora',
      'theme.aurora.desc': 'Teal shimmer over violet night',
      'theme.dune.name': 'Dune',
      'theme.dune.desc': 'Warm sand and clay',
      'theme.strawberry.name': 'Strawberry Milk',
      'theme.strawberry.desc': 'Pastel pink gradient, milk-sweet',
      'theme.mint.name': 'Mint Soda',
      'theme.mint.desc': 'Mint fading into sky blue',
      'theme.taro.name': 'Taro Cream',
      'theme.taro.desc': 'Taro purple with a soft gradient',
      'theme.lemon.name': 'Lemon Fizz',
      'theme.lemon.desc': 'Lemon yellow into mint green',
      'theme.rainbow.name': 'Rainbow',
      'theme.rainbow.desc': 'A full-page spectrum gradient',
    };

    const CSS = `
.dsh-theme-switcher-page { display: flex; flex-direction: column; gap: 16px; padding: 8px 0 16px; }
.dsh-theme-switcher-panel { box-sizing: border-box; height: 100%; overflow-y: auto; padding: 28px 32px 48px; }
.dsh-theme-switcher-panel-inner { max-width: 960px; margin: 0 auto; }
.dsh-theme-switcher-panel-title { margin: 0 0 6px; font-size: 20px; font-weight: 600; line-height: 28px; color: var(--dsw-alias-label-primary); }
.dsh-theme-switcher-header { display: flex; flex-direction: column; gap: 6px; }
.dsh-theme-switcher-title { margin: 0; font-size: 16px; font-weight: 500; line-height: 24px; color: var(--dsw-alias-label-primary); }
.dsh-theme-switcher-lead { margin: 0; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary); }
.dsh-theme-switcher-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(148px, 1fr)); gap: 10px; }
.dsh-theme-switcher-card-wrap { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.dsh-theme-switcher-card { box-sizing: border-box; display: flex; flex-direction: column; gap: 8px; padding: 8px; border-radius: var(--dsw-radius-md); border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; text-align: left; cursor: pointer; transition: border-color .15s, box-shadow .15s; }
.dsh-theme-switcher-card-wrap > .dsh-theme-switcher-card { flex: 1; width: 100%; }
.dsh-theme-switcher-card:hover { border-color: var(--dsw-alias-border-l2); }
.dsh-theme-switcher-card[aria-pressed="true"] { border-color: var(--dsw-alias-brand-primary); box-shadow: inset 0 0 0 1px var(--dsw-alias-brand-primary); }
.dsh-theme-switcher-card:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.dsh-theme-switcher-details-btn { align-self: flex-start; padding: 0; border: none; background: transparent; color: var(--dsw-alias-brand-primary); font: inherit; font-size: 11px; line-height: 16px; cursor: pointer; }
.dsh-theme-switcher-details-btn:hover { text-decoration: underline; }
.dsh-theme-switcher-details-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; border-radius: 4px; }
.dsh-theme-switcher-details { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 10px 18px; padding: 12px 14px; border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-lg); background: var(--dsw-alias-bg-layer-1); }
.dsh-theme-switcher-details-col { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.dsh-theme-switcher-details-title { margin: 0; font-size: 12px; font-weight: 600; line-height: 18px; color: var(--dsw-alias-label-primary); }
.dsh-theme-switcher-swatch-row { display: flex; align-items: center; gap: 8px; min-width: 0; font-size: 11px; line-height: 16px; }
.dsh-theme-switcher-swatch { flex: none; width: 16px; height: 16px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 4px; }
.dsh-theme-switcher-swatch-label { flex: none; width: 74px; color: var(--dsw-alias-label-secondary); }
.dsh-theme-switcher-swatch-value { min-width: 0; overflow-wrap: anywhere; color: var(--dsw-alias-label-primary); font-family: var(--dsw-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace); font-size: 11px; line-height: 16px; }
.dsh-theme-switcher-gradient-values { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; }
.dsh-theme-switcher-gradient-chip { display: inline-flex; align-items: center; gap: 4px; font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-secondary); }
.dsh-theme-switcher-gradient-dot { flex: none; width: 12px; height: 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 50%; }
.dsh-theme-switcher-preview { display: flex; height: 68px; border-radius: calc(var(--dsw-radius-md) - 5px); overflow: hidden; border: 1px solid var(--dsw-alias-border-l1); }
.dsh-theme-switcher-pane { display: flex; flex: 1 1 0; min-width: 0; }
.dsh-theme-switcher-pane-side { display: block; width: 24%; height: 100%; }
.dsh-theme-switcher-pane-body { display: flex; flex: 1; flex-direction: column; justify-content: center; gap: 4px; padding: 8px 7px; min-width: 0; }
.dsh-theme-switcher-line { display: block; height: 4px; border-radius: 2px; }
.dsh-theme-switcher-dot { display: block; width: 11px; height: 11px; margin-top: 2px; border-radius: 50%; }
.dsh-theme-switcher-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.dsh-theme-switcher-name-row { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.dsh-theme-switcher-name { font-size: 13px; font-weight: 600; line-height: 18px; }
.dsh-theme-switcher-check { flex: none; font-size: 11px; line-height: 16px; color: var(--dsw-alias-brand-primary); }
.dsh-theme-switcher-desc { font-size: 12px; line-height: 17px; color: var(--dsw-alias-label-secondary); }
.dsh-theme-switcher-note { margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.dsh-theme-switcher-error { margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-state-error-primary); }
.dsh-theme-switcher-glass { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 14px 16px; border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-lg); background: var(--dsw-alias-bg-layer-1); }
.dsh-theme-switcher-glass-text { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.dsh-theme-switcher-glass-title { display: flex; align-items: center; gap: 8px; font-size: 14px; line-height: 20px; color: var(--dsw-alias-label-primary); }
.dsh-theme-switcher-glass-desc { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.dsh-theme-switcher-glass-badge { display: inline-flex; align-items: center; height: 18px; padding: 0 6px; border-radius: 999px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); color: var(--dsw-alias-brand-primary); font-size: 11px; line-height: 18px; }
.dsh-theme-switcher-switch { box-sizing: border-box; position: relative; flex: none; width: 42px; height: 24px; padding: 0; border: none; border-radius: 999px; background: var(--dsw-alias-border-l2); cursor: pointer; transition: background .18s; }
.dsh-theme-switcher-switch[aria-checked="true"] { background: var(--dsw-alias-brand-primary); }
.dsh-theme-switcher-switch:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.dsh-theme-switcher-knob { position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; box-shadow: 0 1px 2px rgba(0,0,0,.25); transition: transform .18s; }
.dsh-theme-switcher-switch[aria-checked="true"] .dsh-theme-switcher-knob { transform: translateX(18px); }
.dsh-theme-switcher-label { margin: 2px 0 0; font-size: 12px; font-weight: 600; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.dsh-theme-switcher-bg-side { display: flex; flex: none; align-items: center; gap: 10px; }
.dsh-theme-switcher-bg-thumb { width: 56px; height: 40px; border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-sm); object-fit: cover; }
.dsh-theme-switcher-bg-actions { display: flex; align-items: center; gap: 8px; }
.dsh-theme-switcher-bg-btn { box-sizing: border-box; height: 28px; padding: 0 12px; border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; cursor: pointer; }
.dsh-theme-switcher-bg-btn:hover:not(:disabled) { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }
.dsh-theme-switcher-bg-btn:disabled { opacity: .55; cursor: default; }
.dsh-theme-switcher-blend { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 12px 16px; border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-lg); background: var(--dsw-alias-bg-layer-1); }
.dsh-theme-switcher-blend-text { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.dsh-theme-switcher-blend-title { font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-primary); }
.dsh-theme-switcher-blend-hint { font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.dsh-theme-switcher-custom { display: flex; flex-direction: column; gap: 8px; padding: 12px 14px; border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-lg); background: var(--dsw-alias-bg-layer-1); }
.dsh-theme-switcher-custom-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.dsh-theme-switcher-custom-name { flex: none; width: 84px; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.dsh-theme-switcher-custom-text { box-sizing: border-box; flex: 1; min-width: 160px; height: 28px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; }
.dsh-theme-switcher-custom-text:focus { outline: none; border-color: var(--dsw-alias-brand-primary); }
.dsh-theme-switcher-color { flex: none; width: 40px; height: 28px; padding: 2px; border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-base); cursor: pointer; }
.dsh-theme-switcher-angle { box-sizing: border-box; flex: none; width: 64px; height: 28px; padding: 0 6px; border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; }
.dsh-theme-switcher-stop { display: inline-flex; align-items: center; gap: 2px; }
.dsh-theme-switcher-stop-add, .dsh-theme-switcher-stop-remove { box-sizing: border-box; height: 28px; padding: 0; border: 1px dashed var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; line-height: 1; cursor: pointer; }
.dsh-theme-switcher-stop-add { width: 24px; font-size: 14px; }
.dsh-theme-switcher-stop-remove { width: 18px; border-style: solid; font-size: 13px; }
.dsh-theme-switcher-stop-add:hover:not(:disabled), .dsh-theme-switcher-stop-remove:hover { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }
.dsh-theme-switcher-stop-add:disabled { opacity: .4; cursor: default; }
.dsh-theme-switcher-blob-row { display: flex; align-items: flex-start; gap: 8px; }
.dsh-theme-switcher-blob-editor { position: relative; flex: 1; min-width: 180px; height: 120px; border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-md); background-size: cover; touch-action: none; overflow: hidden; }
.dsh-theme-switcher-blob-dot { position: absolute; width: 18px; height: 18px; margin: -9px 0 0 -9px; box-sizing: border-box; border: 2px solid #fff; border-radius: 50%; box-shadow: 0 1px 4px rgba(0, 0, 0, .35); cursor: grab; touch-action: none; }
.dsh-theme-switcher-blob-dot:active { cursor: grabbing; }
.dsh-theme-switcher-blob-actions { display: flex; flex-direction: column; gap: 6px; flex: none; }
.dsh-theme-switcher-blob-hint { flex-basis: 100%; font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-secondary); }
.dsh-theme-switcher-custom-list { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 10px 8px; min-height: 28px; }
.dsh-theme-switcher-custom-empty { font-size: 12px; line-height: 20px; color: var(--dsw-alias-label-secondary); }
.dsh-theme-switcher-saved { display: flex; flex-direction: column; gap: 4px; width: 78px; }
.dsh-theme-switcher-saved-apply { box-sizing: border-box; width: 78px; height: 54px; padding: 0; overflow: hidden; border: 1px solid var(--dsw-alias-border-l1); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-base); cursor: pointer; }
.dsh-theme-switcher-saved-apply:hover { border-color: var(--dsw-alias-brand-primary); }
.dsh-theme-switcher-saved-active .dsh-theme-switcher-saved-apply { border-color: var(--dsw-alias-brand-primary); box-shadow: inset 0 0 0 2px var(--dsw-alias-brand-primary); }
.dsh-theme-switcher-saved-preview { display: flex; width: 100%; height: 100%; }
.dsh-theme-switcher-saved-image { display: block; width: 100%; height: 100%; background-position: center; background-size: cover; }
.dsh-theme-switcher-saved-side { width: 32%; }
.dsh-theme-switcher-saved-body { display: flex; flex: 1; flex-direction: column; justify-content: center; gap: 4px; padding: 0 6px; background: var(--dsw-alias-bg-base); }
.dsh-theme-switcher-saved-line { height: 3px; border-radius: 2px; background: var(--dsw-alias-label-primary); opacity: .42; }
.dsh-theme-switcher-saved-dot { width: 6px; height: 6px; border-radius: 50%; }
.dsh-theme-switcher-saved-caption { display: flex; align-items: center; gap: 2px; min-width: 0; }
.dsh-theme-switcher-saved-name { flex: 1; min-width: 0; overflow: hidden; font-size: 11px; line-height: 14px; color: var(--dsw-alias-label-secondary); text-overflow: ellipsis; white-space: nowrap; cursor: text; }
.dsh-theme-switcher-saved-rename { box-sizing: border-box; flex: 1; min-width: 0; height: 16px; padding: 0 2px; border: 1px solid var(--dsw-alias-brand-primary); border-radius: 3px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); font: inherit; font-size: 11px; line-height: 14px; }
.dsh-theme-switcher-saved-rename:focus { outline: none; }
.dsh-theme-switcher-saved-rename-btn { flex: none; padding: 0 1px; border: none; background: transparent; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1; cursor: pointer; }
.dsh-theme-switcher-saved-rename-btn:hover { color: var(--dsw-alias-brand-primary); }
.dsh-theme-switcher-saved-active .dsh-theme-switcher-saved-name { color: var(--dsw-alias-brand-primary); }
.dsh-theme-switcher-custom-delete { flex: none; padding: 0 1px; border: none; background: transparent; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 1; cursor: pointer; }
.dsh-theme-switcher-custom-delete:hover { color: var(--dsw-alias-state-error-primary); }
`;

    /** Storage key of the advanced-material switch. */
    const GLASS_STORAGE_KEY = 'dsh.theme-switcher.glass';
    /** Theme-layer identity for the material tokens. */
    const GLASS_SOURCE = '@local/dsh-theme-switcher:material';

    /**
     * Tokens the host already routes into its material surfaces: the dialog mask
     * blur and the menu material filter.
     */
    const GLASS_TOKENS = {
      '--dsw-mask-blur': { light: 'blur(18px)', dark: 'blur(18px)' },
      '--dsw-menu-backdrop-filter': { light: 'blur(44px) saturate(190%)', dark: 'blur(44px) saturate(190%)' },
    };

    /**
     * Material stylesheet. It only targets documented host surfaces — dialog,
     * menu, listbox, tooltip roles and the menu-material hook — and tints them
     * with the active theme's own overlay color, so it composes with any palette.
     */
    const GLASS_CSS = `
:root { --dsh-glass-blur: 26px; }
[data-menu-material],
[role="menu"],
[role="listbox"],
[role="tooltip"] {
  -webkit-backdrop-filter: blur(var(--dsh-glass-blur)) saturate(165%);
  backdrop-filter: blur(var(--dsh-glass-blur)) saturate(165%);
}
[role="dialog"][aria-modal="true"],
[role="menu"],
[role="listbox"] {
  background-color: color-mix(in srgb, var(--dsw-alias-bg-overlay) 94%, transparent);
}
/* The host's own menu surface is already labelled translucent, so push it
   further: a menu over content is the surface where the blur is visible. */
[data-menu-material] {
  background-color: color-mix(in srgb, var(--dsw-alias-bg-overlay) 94%, transparent) !important;
}
[data-composer-card] {
  background-color: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 94%, transparent);
  -webkit-backdrop-filter: blur(22px) saturate(160%);
  backdrop-filter: blur(22px) saturate(160%);
}
/* The sidebar's "new session" button gets the same frost as the composer
   card, but only in the expanded sidebar: the collapsed rail wants its
   transparent icon button back. The class name is hashed per build, so it is
   matched by its stable local suffix. */
div[class*="_root"]:not([class*="_collapsed"]) div[class*="_newSessionRow"] > button[class*="_newSession"] {
  background-color: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 62%, transparent) !important;
  -webkit-backdrop-filter: blur(22px) saturate(160%) !important;
  backdrop-filter: blur(22px) saturate(160%) !important;
  border-color: color-mix(in srgb, var(--dsw-alias-border-l2) 65%, transparent) !important;
}
div[class*="_root"]:not([class*="_collapsed"]) div[class*="_newSessionRow"] > button[class*="_newSession"]:hover {
  background-color: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 80%, transparent) !important;
}
`;

    /**
     * Surface colors used while a background image is active: the page itself
     * goes nearly transparent so the photo shows, while cards stay readable.
     */
    const IMAGE_SURFACES = {
      light: {
        bg: 'rgba(255, 255, 255, 0.18)',
        layer1: 'rgb(255, 255, 255)',
        layer2: 'rgb(255, 255, 255)',
        overlay: 'rgb(255, 255, 255)',
        sidebar: 'rgba(255, 255, 255, 0.72)',
      },
      dark: {
        bg: 'rgba(18, 18, 22, 0.18)',
        layer1: 'rgb(28, 28, 33)',
        layer2: 'rgb(34, 34, 40)',
        overlay: 'rgb(30, 30, 35)',
        sidebar: 'rgba(24, 24, 29, 0.72)',
      },
    };

    /**
     * Build the `{ light, dark }` token map one theme contributes to an
     * override layer. A bare string value is rejected by the theme service, so
     * every token is paired explicitly.
     * @param theme - one palette entry.
     * @param imageBackdrop - whether a background image is painted behind the UI.
     * @returns token name → color-scheme pair.
     */
    /**
     * How much of a gradient palette's own surface color stays over the page
     * gradient. The page and the sidebar have to let the gradient through or
     * the whole palette reads as one flat pastel; cards keep more paint so
     * text stays comfortable.
     */
    const GRADIENT_ALPHA = { bg: 0.14, layer1: 1, layer2: 1, sidebar: 0.3, overlay: 1 };

    /** Rewrite the alpha channel of a hex or `rgb()`/`rgba()` color. */
    function withAlpha(color, alpha) {
      const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color);
      if (hex !== null) {
        const digits = hex[1].length === 3
          ? hex[1].split('').map((part) => part + part).join('')
          : hex[1];
        const r = parseInt(digits.slice(0, 2), 16);
        const g = parseInt(digits.slice(2, 4), 16);
        const b = parseInt(digits.slice(4, 6), 16);
        return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + alpha + ')';
      }
      const match = /^rgba?\(([^)]+)\)$/i.exec(color);
      if (match === null) return color;
      const parts = match[1].split(',').map((part) => part.trim());
      if (parts.length < 3) return color;
      return 'rgba(' + parts.slice(0, 3).join(', ') + ', ' + alpha + ')';
    }

    /**
     * How much of a palette's own surface color stays over a picture backdrop.
     */
    const IMAGE_ALPHA = { bg: 0.12, layer1: 1, layer2: 1, overlay: 1, sidebar: 0.45 };

    function buildLayer(theme, imageBackdrop) {
      const tokens = {};
      const gradient = imageBackdrop !== true && theme.gradient !== undefined;
      const photo = imageBackdrop === true;
      for (const key of TOKEN_KEYS) {
        const alpha = gradient ? GRADIENT_ALPHA[key] : photo ? IMAGE_ALPHA[key] : undefined;
        tokens[TOKEN_VARS[key]] = {
          light: alpha === undefined ? theme.light[key] : withAlpha(theme.light[key], alpha),
          dark: alpha === undefined ? theme.dark[key] : withAlpha(theme.dark[key], alpha),
        };
      }
      return tokens;
    }

    /**
     * Surfaces that paint themselves with the page base color while sitting
     * above scrolled content: sticky headers and fixed dialogs. Under a
     * translucent page base they must repeat the page backdrop itself, not a
     * flat color, or they read as a white band or let scrolled text bleed
     * through. The `--dts-sticky-*` variables come from the backdrop sheets.
     */
    const STICKY_SURFACES = [
      '[data-dsh-market-root]',
      '[data-dsh-market-root] [class*="_stickyHead"]',
      '[data-dsh-market-root] [class*="_head"]',
      '[data-dsh-market-root] [class*="_cats"]',
      '[class*="_pageBar"][data-natural]::before',
      '[class*="_memoryWorkspace"]',
      '[data-lock-page-header] [class*="pageHeader"]',
      '[class*="_onboardingOverlay"]',
      '[data-shortcut-modal="platform"]',
      '.grillans_pop',
    ];

    /** The repeated page backdrop, shared by every sticky surface rule. */
    const STICKY_BACKDROP_PROPS = [
      '  background-color: var(--dts-sticky-color) !important;',
      '  background-image: linear-gradient(var(--dsw-alias-bg-base), var(--dsw-alias-bg-base)), var(--dts-sticky-image) !important;',
      '  background-size: auto, var(--dts-sticky-size, cover) !important;',
      '  background-position: center center, center center !important;',
      '  background-repeat: no-repeat, var(--dts-sticky-repeat, no-repeat) !important;',
      '  background-attachment: fixed, fixed !important;',
    ];

    /**
     * @returns the CSS text pinning the sticky surfaces to the page backdrop.
     */
    function stickySurfaceCss() {
      return [
        STICKY_SURFACES.join(',\n') + ' {',
        ...STICKY_BACKDROP_PROPS,
        '}',
        '[data-dsh-market-root] {',
        '  --dshm-sticky-bg: var(--dts-sticky-color) !important;',
        '  --dshm-stuck-bg: var(--dts-sticky-color) !important;',
        '}',
        '[data-trajectory-scroll] th {',
        '  background-color: var(--dsw-alias-bg-layer-1) !important;',
        '}',
        // 记忆系统页自带一套 --mn-* 变量：页底取 --dsw-alias-bg-overlay（渐变主题里是不透明色），
        // 输入框与卡片取 module-platform、强调色取 state-business-primary，都不在主题覆盖表里，
        // 整页因此仍画成白底。这里把它的三层映射回主题自己的 token。
        '[data-dsh-plugin="dsh-mnemon"] {',
        '  --mn-surface: var(--dsw-alias-bg-base) !important;',
        '  --mn-fill: var(--dsw-alias-bg-layer-2) !important;',
        '  --mn-accent: var(--dsw-alias-brand-primary) !important;',
        '}',
        // 记忆系统里吸顶头之下叠了容器和画布的多层页底色，吸顶头要照抄同样的层数，
        // 和下面页面内容的颜色才对得上。
        '[data-dsh-plugin="dsh-mnemon"] [class*="_memoryWorkspace"],',
        '[data-dsh-plugin="dsh-mnemon"] [data-lock-page-header] [class*="pageHeader"] {',
        '  background-image: linear-gradient(var(--dsw-alias-bg-base), var(--dsw-alias-bg-base)), linear-gradient(var(--dsw-alias-bg-base), var(--dsw-alias-bg-base)), linear-gradient(var(--dsw-alias-bg-base), var(--dsw-alias-bg-base)), linear-gradient(var(--dsw-alias-bg-base), var(--dsw-alias-bg-base)), var(--dts-sticky-image) !important;',
        '  background-size: auto, auto, auto, auto, var(--dts-sticky-size, cover) !important;',
        '  background-position: center center, center center, center center, center center, center center !important;',
        '  background-repeat: no-repeat, no-repeat, no-repeat, no-repeat, var(--dts-sticky-repeat, no-repeat) !important;',
        '  background-attachment: fixed, fixed, fixed, fixed, fixed !important;',
        '}',
        // Generic fallback for any other plugin's sticky surface: the scan
        // marks sticky elements whose own background is translucent and sets
        // --dts-adaptive-alpha to the accumulated translucency they sit on.
        '[data-dts-adaptive-sticky="1"] {',
        '  background-color: var(--dts-sticky-color) !important;',
        '  background-image: linear-gradient(rgb(from var(--dsw-alias-bg-base) r g b / var(--dts-adaptive-alpha, 0.14)), rgb(from var(--dsw-alias-bg-base) r g b / var(--dts-adaptive-alpha, 0.14))), var(--dts-sticky-image) !important;',
        '  background-size: auto, var(--dts-sticky-size, cover) !important;',
        '  background-position: center center, center center !important;',
        '  background-repeat: no-repeat, var(--dts-sticky-repeat, no-repeat) !important;',
        '  background-attachment: fixed, fixed !important;',
        '}',
        // When an opaque ancestor (a code block, a panel) is underneath, the
        // surface sits on that color instead of the page backdrop.
        '[data-dts-adaptive-sticky="solid"] {',
        '  background-color: var(--dts-adaptive-base, var(--dts-sticky-color)) !important;',
        '  background-image: linear-gradient(rgb(from var(--dsw-alias-bg-base) r g b / var(--dts-adaptive-alpha, 0.14)), rgb(from var(--dsw-alias-bg-base) r g b / var(--dts-adaptive-alpha, 0.14))) !important;',
        '  background-size: auto !important;',
        '  background-position: center center !important;',
        '  background-repeat: no-repeat !important;',
        '}',
        '',
      ].join('\n');
    }

    /**
     * Stylesheet that paints a gradient palette's page backdrop. Tokens stay
     * plain colors so every surface keeps working; only the body background
     * becomes a gradient, and the palette's translucent panels let it show.
     * @param definition - palette entry carrying `gradient`.
     * @returns the CSS text.
     */
    function gradientCss(definition) {
      return [
        'body {',
        '  background-image: ' + definition.gradient.light + ' !important;',
        '  background-attachment: fixed !important;',
        '  background-size: cover !important;',
        '  background-repeat: no-repeat !important;',
        '  --dts-sticky-image: ' + definition.gradient.light + ';',
        '  --dts-sticky-size: cover;',
        '  --dts-sticky-repeat: no-repeat;',
        '  --dts-sticky-color: ' + withAlpha(definition.light.bg, 1) + ';',
        '}',
        'body[data-ds-dark-theme] {',
        '  background-image: ' + definition.gradient.dark + ' !important;',
        '  --dts-sticky-image: ' + definition.gradient.dark + ';',
        '  --dts-sticky-color: ' + withAlpha(definition.dark.bg, 1) + ';',
        '}',
        stickySurfaceCss(),
        '',
      ].join('\n');
    }

    /** Browser-local key holding the chosen background image as a data URL. */
    const BACKGROUND_STORAGE_KEY = 'dsh.theme-switcher.background';
    /** Browser-local key for "blend the gradient palette over the backdrop". */
    const BLEND_STORAGE_KEY = 'dsh.theme-switcher.blend';
    /** Browser-local key holding the user's own saved backdrops. */
    const CUSTOMS_STORAGE_KEY = 'dsh.theme-switcher.custom-backdrops';
    /** Window event raised after any appearance change, so both surfaces refresh. */
    const CHANGED_EVENT = 'dsh-theme-switcher:changed';
    /** Upper bound on saved custom backdrops. */
    const CUSTOMS_MAX = 12;
    /** Longest side of the stored background, in pixels. */
    const BACKGROUND_MAX_EDGE = 3840;
    /** JPEG quality used when re-encoding a picked picture. */
    const BACKGROUND_QUALITY = 0.92;
    /** Refuse fallback data URLs past this length: localStorage holds ~5 MB. */
    const BACKGROUND_MAX_CHARS = 2600000;
    /** IndexedDB database holding full-size background pictures. */
    const IMAGE_DB_NAME = 'dsh-theme-switcher';
    /** IndexedDB schema version of that database. */
    const IMAGE_DB_VERSION = 1;
    /** Object store holding `imageId → Blob`. */
    const IMAGE_STORE = 'images';
    /** Object URLs of every stored picture, keyed by imageId. */
    const imageUrls = new Map();

    /** Open (and if needed create) the picture database. */
    function openImageDb() {
      return new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined' || indexedDB === null) {
          reject(new Error('indexedDB unavailable'));
          return;
        }
        const request = indexedDB.open(IMAGE_DB_NAME, IMAGE_DB_VERSION);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains(IMAGE_STORE)) db.createObjectStore(IMAGE_STORE);
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error('the picture database could not be opened'));
      });
    }

    /** Put one blob into the picture store. */
    function putStoredImage(db, imageId, blob) {
      return new Promise((resolve, reject) => {
        const tx = db.transaction(IMAGE_STORE, 'readwrite');
        tx.objectStore(IMAGE_STORE).put(blob, imageId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error || new Error('the picture could not be stored'));
      });
    }

    /** Read every stored picture into object URLs. Never rejects. */
    async function loadStoredImages() {
      let db = null;
      try {
        db = await openImageDb();
      } catch (error) {
        return;
      }
      try {
        await new Promise((resolve) => {
          const tx = db.transaction(IMAGE_STORE, 'readonly');
          const request = tx.objectStore(IMAGE_STORE).openCursor();
          request.onsuccess = () => {
            const cursor = request.result;
            if (cursor === null || cursor === undefined) {
              resolve();
              return;
            }
            const imageId = String(cursor.key);
            if (!imageUrls.has(imageId) && cursor.value instanceof Blob) {
              imageUrls.set(imageId, URL.createObjectURL(cursor.value));
            }
            cursor.continue();
          };
          request.onerror = () => resolve();
        });
      } finally {
        try {
          db.close();
        } catch (error) {
          /* Closing a failed database is best-effort. */
        }
      }
    }

    /** Remove one stored picture; best-effort, never rejects. */
    async function deleteStoredImage(imageId) {
      imageUrls.delete(imageId);
      let db = null;
      try {
        db = await openImageDb();
      } catch (error) {
        return;
      }
      try {
        await new Promise((resolve) => {
          const tx = db.transaction(IMAGE_STORE, 'readwrite');
          tx.objectStore(IMAGE_STORE).delete(imageId);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        });
      } finally {
        try {
          db.close();
        } catch (error) {
          /* Best-effort close. */
        }
      }
    }

    /** Encode a blob as a data URL, for hosts without IndexedDB. */
    function blobToDataUrl(blob) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error || new Error('the picture could not be read'));
        reader.readAsDataURL(blob);
      });
    }

    /**
     * Persist one picture: IndexedDB first, so full resolution fits; a data URL
     * in localStorage only as a fallback for hosts without IndexedDB.
     */
    async function storeImage(blob) {
      const imageId = 'img-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36);
      try {
        const db = await openImageDb();
        try {
          await putStoredImage(db, imageId, blob);
        } finally {
          db.close();
        }
        imageUrls.set(imageId, URL.createObjectURL(blob));
        return { kind: 'image', imageId, mode: 'cover' };
      } catch (error) {
        const dataUrl = await blobToDataUrl(blob);
        if (dataUrl.length > BACKGROUND_MAX_CHARS) throw new Error('the image is too large after encoding');
        return { kind: 'image', url: dataUrl, mode: 'cover' };
      }
    }

    /** Whether a value is a `#rrggbb` color. */
    function isHexColor(value) {
      return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
    }

    /** Cheap structural check of one saved backdrop spec, no canvas work. */
    function isValidSpec(spec) {
      if (spec === null || typeof spec !== 'object') return false;
      if (spec.kind === 'color') return isHexColor(spec.color);
      if (spec.kind === 'gradient') return gradientStops(spec) !== null;
      if (spec.kind === 'image') return typeof spec.imageId === 'string' || (typeof spec.url === 'string' && spec.url.indexOf('data:image/') === 0);
      return false;
    }

    /**
     * Opacity of the palette gradient when it sits over a picture as a filter.
     * The palette keeps its own colours and per-layer alphas; only this whole
     * layer's opacity changes, so the scheme itself stays the same.
     */
    const PALETTE_OVERLAY_OPACITY = 0.5;

    /**
     * Stylesheet painting a custom gradient backdrop.
     * @param backdrop - normalized gradient backdrop.
     * @param base - opaque light/dark base colors for the sticky surfaces.
     * @returns the CSS text.
     */
    function customGradientCss(backdrop, base) {
      const colors = Array.isArray(backdrop.colors) && backdrop.colors.length >= GRADIENT_MIN_STOPS
        ? backdrop.colors
        : [backdrop.from, backdrop.to];
      const angle = typeof backdrop.angle === 'number' ? backdrop.angle : 135;
      const image = gradientCssValue(colors, angle, backdrop.blobs);
      return [
        'body {',
        '  background-image: ' + image + ' !important;',
        '  background-size: cover !important;',
        '  background-attachment: fixed !important;',
        '  background-repeat: no-repeat !important;',
        '  --dts-sticky-image: ' + image + ';',
        '  --dts-sticky-size: cover;',
        '  --dts-sticky-repeat: no-repeat;',
        '  --dts-sticky-color: ' + base.light + ';',
        '}',
        'body[data-ds-dark-theme] {',
        '  --dts-sticky-color: ' + base.dark + ';',
        '}',
        stickySurfaceCss(),
        '',
      ].join('\n');
    }

    /**
     * Stylesheet painting a solid backdrop color.
     * @param backdrop - normalized color backdrop.
     * @returns the CSS text.
     */
    function solidCss(backdrop) {
      return [
        'body {',
        '  background-image: none !important;',
        '  background-color: ' + backdrop.color + ' !important;',
        '  --dts-sticky-image: none;',
        '  --dts-sticky-size: cover;',
        '  --dts-sticky-repeat: no-repeat;',
        '  --dts-sticky-color: ' + backdrop.color + ';',
        '}',
        stickySurfaceCss(),
        '',
      ].join('\n');
    }

    /**
     * Stylesheet painting the chosen backdrop behind the whole window.
     * @param background - normalized backdrop.
     * @param gradient - optional gradient palette to blend over the backdrop;
     *   null keeps the backdrop alone.
     * @param base - opaque light/dark base colors for the sticky surfaces.
     * @returns the CSS text.
     */
    function backgroundCss(background, gradient, base) {
      if (background.kind === 'color') return solidCss(background);
      if (background.kind === 'gradient') return customGradientCss(background, base);
      const tile = background.mode === 'tile';
      const image = 'url("' + background.url + '")';
      const imageSize = tile ? '512px auto' : 'cover';
      const imageRepeat = tile ? 'repeat' : 'no-repeat';
      const imageAttach = tile ? 'scroll' : 'fixed';
      if (gradient === null || gradient === undefined) {
        return [
          'body {',
          '  background-image: ' + image + ' !important;',
          '  background-size: ' + imageSize + ' !important;',
          '  background-position: center center !important;',
          '  background-repeat: ' + imageRepeat + ' !important;',
          '  background-attachment: ' + imageAttach + ' !important;',
          '  --dts-sticky-image: ' + image + ';',
          '  --dts-sticky-size: ' + imageSize + ';',
          '  --dts-sticky-repeat: ' + imageRepeat + ';',
          '  --dts-sticky-color: ' + base.light + ';',
          '}',
          'body[data-ds-dark-theme] {',
          '  --dts-sticky-color: ' + base.dark + ';',
          '}',
          stickySurfaceCss(),
          '',
        ].join('\n');
      }
      // Both at once: the picture stays the page background, and the palette's
      // own gradient sits on top as a fixed, semi-transparent filter layer in
      // its own element, so no host pseudo-element or layer list is touched.
      // The palette colours keep their original values and alphas; only the
      // whole layer's opacity changes.
      return [
        'body {',
        '  background-image: ' + image + ' !important;',
        '  background-size: ' + imageSize + ' !important;',
        '  background-position: center center !important;',
        '  background-repeat: ' + imageRepeat + ' !important;',
        '  background-attachment: ' + imageAttach + ' !important;',
        '  --dts-sticky-image: ' + image + ';',
        '  --dts-sticky-size: ' + imageSize + ';',
        '  --dts-sticky-repeat: ' + imageRepeat + ';',
        '  --dts-sticky-color: ' + base.light + ';',
        '}',
        '[data-theme-switcher-filter] {',
        '  position: fixed !important;',
        '  inset: 0 !important;',
        '  z-index: -1 !important;',
        '  pointer-events: none !important;',
        '  background-image: ' + gradient.light + ' !important;',
        '  opacity: ' + PALETTE_OVERLAY_OPACITY + ' !important;',
        '}',
        'body[data-ds-dark-theme] [data-theme-switcher-filter] {',
        '  background-image: ' + gradient.dark + ' !important;',
        '}',
        'body[data-ds-dark-theme] {',
        '  --dts-sticky-color: ' + base.dark + ';',
        '}',
        stickySurfaceCss(),
        '',
      ].join('\n');
    }

    /** Largest number of stops a custom gradient may carry. */
    const GRADIENT_MAX_STOPS = 5;
    /** Smallest number of stops a custom gradient needs. */
    const GRADIENT_MIN_STOPS = 2;

    /** Normalize one gradient color's spread point: `{ x, y }` in percent. */
    function normalizeBlobPoint(blob) {
      if (blob === null || typeof blob !== 'object') return null;
      if (typeof blob.x !== 'number' || !Number.isFinite(blob.x)) return null;
      if (typeof blob.y !== 'number' || !Number.isFinite(blob.y)) return null;
      const clamp = (value) => Math.round(Math.min(100, Math.max(0, value)) * 10) / 10;
      return { x: clamp(blob.x), y: clamp(blob.y) };
    }

    /** Normalize a gradient spec into 2–5 colors, an angle and optional blob points. */
    function gradientStops(value) {
      const raw = Array.isArray(value.colors)
        ? value.colors
        : isHexColor(value.from) && isHexColor(value.to) ? [value.from, value.to] : [];
      const colors = raw.filter(isHexColor).slice(0, GRADIENT_MAX_STOPS);
      if (colors.length < GRADIENT_MIN_STOPS) return null;
      const angle = typeof value.angle === 'number' && Number.isFinite(value.angle) ? value.angle : 135;
      let blobs = null;
      if (Array.isArray(value.blobs)) {
        blobs = colors.map((color, index) => {
          const point = normalizeBlobPoint(value.blobs[index]);
          if (point !== null) return point;
          const anchor = rotateAnchor(GRADIENT_ANCHORS[index % GRADIENT_ANCHORS.length], angle);
          return { x: anchor[0], y: anchor[1] };
        });
      }
      return { colors, angle, blobs };
    }

    /** Anchor spots for the soft color blobs, before the angle rotates them. */
    const GRADIENT_ANCHORS = [[16, 20], [84, 14], [72, 84], [26, 78], [50, 50]];

    /** Rotate one percentage anchor around the centre by `angle` degrees. */
    function rotateAnchor(anchor, angle) {
      const radians = ((angle - 135) * Math.PI) / 180;
      const dx = anchor[0] - 50;
      const dy = anchor[1] - 50;
      const cos = Math.cos(radians);
      const sin = Math.sin(radians);
      return [
        Math.round((50 + dx * cos - dy * sin) * 10) / 10,
        Math.round((50 + dx * sin + dy * cos) * 10) / 10,
      ];
    }

    /** The rotated default anchors for one gradient's colors. */
    function defaultGradientBlobs(colors, angle) {
      const safeAngle = typeof angle === 'number' && Number.isFinite(angle) ? angle : 135;
      return colors.map((color, index) => {
        const anchor = rotateAnchor(GRADIENT_ANCHORS[index % GRADIENT_ANCHORS.length], safeAngle);
        return { x: anchor[0], y: anchor[1] };
      });
    }

    /**
     * Soft, irregular backdrop for a custom gradient: one translucent radial
     * blob per color, over a faint linear base. A blob sits at the color's own
     * normalized point when it has one, else at the rotated default anchor.
     */
    function gradientCssValue(colors, angle, blobs) {
      const safeAngle = typeof angle === 'number' && Number.isFinite(angle) ? angle : 135;
      const step = colors.length > 1 ? 100 / (colors.length - 1) : 100;
      const baseStops = colors
        .map((color, index) => withAlpha(color, 0.55) + ' ' + Math.round(index * step) + '%')
        .join(', ');
      const base = 'linear-gradient(' + safeAngle + 'deg, ' + baseStops + ')';
      if (colors.length < 2) return base;
      const layers = colors.map((color, index) => {
        const own = Array.isArray(blobs) ? normalizeBlobPoint(blobs[index]) : null;
        const anchor = own !== null
          ? [own.x, own.y]
          : rotateAnchor(GRADIENT_ANCHORS[index % GRADIENT_ANCHORS.length], safeAngle);
        return 'radial-gradient(ellipse at ' + anchor[0] + '% ' + anchor[1] + '%, '
          + withAlpha(color, 0.82) + ' 0%, ' + withAlpha(color, 0) + ' 62%)';
      });
      return layers.concat([base]).join(', ');
    }

    /**
     * Normalize anything the page or storage hands back into a backdrop.
     * Kinds: `image` (a data URL or stored image), `color` (solid) and
     * `gradient` (2–5 stops, optional manual blob points). Legacy saves — a
     * bare data URL or a two-stop gradient with `from`/`to` — still load.
     * @param value - stored or freshly picked value.
     * @returns the normalized backdrop, or null.
     */
    function normalizeBackground(value) {
      if (typeof value === 'string' && value.indexOf('data:image/') === 0) {
        return { kind: 'image', url: value, mode: 'cover' };
      }
      if (value === null || typeof value !== 'object') return null;
      if (value.kind === 'color' && isHexColor(value.color)) {
        return { kind: 'color', color: value.color, url: null, mode: 'color' };
      }
      if (value.kind === 'gradient') {
        const stops = gradientStops(value);
        if (stops !== null) {
          return {
            kind: 'gradient',
            colors: stops.colors,
            from: stops.colors[0],
            to: stops.colors[stops.colors.length - 1],
            angle: stops.angle,
            blobs: stops.blobs,
            url: null,
            mode: 'gradient',
          };
        }
      }
      if (value.kind === 'image' && typeof value.imageId === 'string') {
        const url = imageUrls.get(value.imageId);
        if (typeof url !== 'string' || url === '') return null;
        return { kind: 'image', imageId: value.imageId, url, mode: value.mode === 'tile' ? 'tile' : 'cover' };
      }
      if (typeof value.url === 'string' && value.url.indexOf('data:image/') === 0) {
        return { kind: 'image', url: value.url, mode: value.mode === 'tile' ? 'tile' : 'cover' };
      }
      return null;
    }

    /** Decode a picked file into a bitmap, whichever API the browser offers. */
    async function decodeImage(file) {
      if (typeof createImageBitmap === 'function') return createImageBitmap(file);
      const url = URL.createObjectURL(file);
      try {
        return await new Promise((resolve, reject) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.onerror = () => reject(new Error('the image could not be decoded'));
          image.src = url;
        });
      } finally {
        URL.revokeObjectURL(url);
      }
    }

    /** Downscale a picked file into a JPEG blob at the storage resolution. */
    async function imageBlob(file) {
      const decoded = await decodeImage(file);
      const width = decoded.width || decoded.naturalWidth;
      const height = decoded.height || decoded.naturalHeight;
      if (!width || !height) throw new Error('the image has no usable size');
      const scale = Math.min(1, BACKGROUND_MAX_EDGE / Math.max(width, height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      const context = canvas.getContext('2d');
      if (context === null || context === undefined) throw new Error('canvas 2d context unavailable');
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(decoded, 0, 0, canvas.width, canvas.height);
      if (typeof decoded.close === 'function') decoded.close();
      if (typeof canvas.toBlob !== 'function') throw new Error('the image could not be encoded');
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', BACKGROUND_QUALITY));
      if (blob === null || blob === undefined) throw new Error('the image could not be encoded');
      return blob;
    }

    /**
     * Render the two-pane palette thumbnail of one card.
     * @param palettes - light and dark swatch sets.
     * @returns the preview element.
     */
    function previewElement(palettes) {
      const sideStyle = (swatch) => (typeof swatch.gradient === 'string'
        ? { backgroundImage: swatch.gradient, backgroundSize: 'cover' }
        : { background: swatch.sidebar });
      const pane = (swatch, key) => h('span', { key, className: 'dsh-theme-switcher-pane' },
        h('span', { className: 'dsh-theme-switcher-pane-side', style: sideStyle(swatch) }),
        h('span', { className: 'dsh-theme-switcher-pane-body' },
          h('span', { className: 'dsh-theme-switcher-line', style: { width: '72%', background: swatch.label1, opacity: 0.78 } }),
          h('span', { className: 'dsh-theme-switcher-line', style: { width: '46%', background: swatch.label2, opacity: 0.7 } }),
          h('span', { className: 'dsh-theme-switcher-dot', style: { background: swatch.brand } })));
      return h('span', { className: 'dsh-theme-switcher-preview', 'aria-hidden': 'true' },
        pane(palettes.light, 'light'),
        pane(palettes.dark, 'dark'));
    }

    /**
     * Theme page: one card per palette plus the default (no layer) card.
     * Selection is applied through the injected `selectTheme`, so the page holds
     * no theme state of its own beyond the last result.
     * @param props - composed slot props, including the injected writer.
     * @returns the settings page element tree.
     */
    function ThemeSection(props) {
      const translate = typeof props.t === 'function' ? props.t : props.translate;
      const t = (key) => (typeof translate === 'function' ? translate(key) : key);
      const readSelection = () => {
        try {
          return typeof props.getSelectedThemeId === 'function' ? props.getSelectedThemeId() : null;
        } catch (error) {
          return null;
        }
      };
      const [selected, setSelected] = React.useState(readSelection);
      const [failure, setFailure] = React.useState(null);
      const [glass, setGlass] = React.useState(() => {
        try {
          return typeof props.getGlass === 'function' ? props.getGlass() : false;
        } catch (error) {
          return false;
        }
      });
      const [, bumpRevision] = React.useReducer((revision) => revision + 1, 0);
      const [background, setBackground] = React.useState(() => {
        try {
          return typeof props.getBackgroundImage === 'function' ? props.getBackgroundImage() : null;
        } catch (error) {
          return null;
        }
      });
      const [imageBusy, setImageBusy] = React.useState(false);
      const [blend, setBlendState] = React.useState(() => {
        try {
          return typeof props.getBlend === 'function' ? props.getBlend() : false;
        } catch (error) {
          return false;
        }
      });
      const fileRef = React.useRef(null);
      const [customs, setCustoms] = React.useState(() => {
        try {
          return typeof props.getCustoms === 'function' ? props.getCustoms() : [];
        } catch (error) {
          return [];
        }
      });
      const [activeCustom, setActiveCustom] = React.useState(null);
      const [editingId, setEditingId] = React.useState(null);
      const [editingName, setEditingName] = React.useState('');
      const [customName, setCustomName] = React.useState('');
      const [detailsId, setDetailsId] = React.useState(null);
      const [draggingBlob, setDraggingBlob] = React.useState(null);
      const blobEditorRef = React.useRef(null);
      const [solidColor, setSolidColor] = React.useState(() => (background !== null && background.kind === 'color' ? background.color : '#f3e8ff'));
      const [gradientColors, setGradientColors] = React.useState(() => {
        if (background !== null && background.kind === 'gradient') return background.colors.slice();
        return ['#ffd6e7', '#cfe8ff'];
      });
      const [gradientAngle, setGradientAngle] = React.useState(() => (background !== null && background.kind === 'gradient' ? String(background.angle) : '135'));
      const [gradientBlobs, setGradientBlobs] = React.useState(() => {
        if (background !== null && background.kind === 'gradient' && Array.isArray(background.blobs)) {
          return background.blobs.map((point) => ({ x: point.x, y: point.y }));
        }
        return null;
      });

      React.useEffect(() => {
        if (typeof props.subscribeLocale !== 'function') return undefined;
        const unsubscribe = props.subscribeLocale(() => bumpRevision());
        return typeof unsubscribe === 'function' ? unsubscribe : undefined;
      }, []);

      // The settings page and the pinned panel can be open at the same time;
      // whoever changes the appearance raises this event so the other surface
      // re-reads the shared state instead of showing stale controls.
      React.useEffect(() => {
        const onChange = () => {
          try {
            setSelected(readSelection());
            setGlass(props.getGlass());
            const applied = props.getBackgroundImage();
            setBackground(applied);
            syncInputs(applied);
            setBlendState(props.getBlend());
            const list = props.getCustoms();
            setCustoms(list);
            const key = backdropKey(applied);
            const match = key === null ? undefined : list.find((item) => backdropKey(item.spec) === key);
            setActiveCustom(match === undefined ? null : match.id);
          } catch (error) {
            /* A surface without the writers stays read-only. */
          }
        };
        window.addEventListener(CHANGED_EVENT, onChange);
        return () => window.removeEventListener(CHANGED_EVENT, onChange);
      }, []);

      const choose = (id) => {
        try {
          props.selectTheme(id);
          setSelected(readSelection());
          setFailure(null);
        } catch (error) {
          setFailure(error && error.message ? error.message : String(error));
        }
      };

      const toggleGlass = () => {
        const next = !glass;
        try {
          props.setGlass(next);
          setGlass(next);
          setFailure(null);
        } catch (error) {
          setFailure(error && error.message ? error.message : String(error));
        }
      };

      const pickImage = () => {
        if (fileRef.current !== null && fileRef.current !== undefined) fileRef.current.click();
      };

      const applyPicked = async (event) => {
        const input = event.target;
        const file = input.files && input.files[0] ? input.files[0] : null;
        input.value = '';
        if (file === null) return;
        setImageBusy(true);
        try {
          const blob = await imageBlob(file);
          const spec = await storeImage(blob);
          saveCustom(spec);
        } catch (error) {
          setFailure(t('background.failed'));
        } finally {
          setImageBusy(false);
        }
      };

      const clearImage = () => {
        try {
          props.setBackgroundImage(null);
          setBackground(null);
          setActiveCustom(null);
          setFailure(null);
        } catch (error) {
          setFailure(error && error.message ? error.message : String(error));
        }
      };

      const toggleBlend = () => {
        const next = !blend;
        try {
          props.setBlend(next);
          setBlendState(next);
          setFailure(null);
        } catch (error) {
          setFailure(error && error.message ? error.message : String(error));
        }
      };

      /** Persist one backdrop under the current name, then apply it. */
      const saveCustom = (spec) => {
        try {
          const list = props.addCustom(customName, spec);
          setCustoms(list);
          const applied = props.getBackgroundImage();
          setBackground(applied);
          syncInputs(applied);
          setActiveCustom(list.length === 0 ? null : list[list.length - 1].id);
          setCustomName('');
          setFailure(null);
        } catch (error) {
          setFailure(t('background.failed'));
        }
      };

      /** Copy an applied backdrop back into the editor controls. */
      const syncInputs = (backdrop) => {
        if (backdrop === null || backdrop === undefined) return;
        if (backdrop.kind === 'color') setSolidColor(backdrop.color);
        else if (backdrop.kind === 'gradient') {
          setGradientColors(backdrop.colors.slice());
          setGradientAngle(String(backdrop.angle));
          setGradientBlobs(Array.isArray(backdrop.blobs) ? backdrop.blobs.map((point) => ({ x: point.x, y: point.y })) : null);
        }
      };

      const applySolidColor = () => {
        saveCustom({ kind: 'color', color: solidColor });
      };

      const applyCustomGradient = () => {
        const angle = Number(gradientAngle);
        saveCustom({
          kind: 'gradient',
          colors: gradientColors.slice(0, GRADIENT_MAX_STOPS),
          angle: Number.isFinite(angle) ? angle : 135,
          ...(gradientBlobs === null ? {} : { blobs: gradientBlobs.slice(0, gradientColors.length) }),
        });
      };

      const addGradientStop = () => {
        setGradientBlobs(null);
        setGradientColors((current) => (current.length >= GRADIENT_MAX_STOPS
          ? current
          : current.concat([current[current.length - 1] || '#ffffff'])));
      };

      const removeGradientStop = (index) => {
        setGradientBlobs(null);
        setGradientColors((current) => (current.length <= GRADIENT_MIN_STOPS
          ? current
          : current.filter((color, position) => position !== index)));
      };

      const setGradientStop = (index, color) => {
        setGradientColors((current) => current.map((value, position) => (position === index ? color : value)));
      };

      const effectiveBlobs = () => {
        const defaults = defaultGradientBlobs(gradientColors, Number(gradientAngle));
        if (Array.isArray(gradientBlobs)) {
          return gradientColors.map((color, index) => {
            const point = gradientBlobs[index];
            return point === undefined ? defaults[index] : point;
          });
        }
        return defaults;
      };

      const setBlobPoint = (index, x, y) => {
        const next = effectiveBlobs();
        next[index] = { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
        setGradientBlobs(next);
      };

      const onBlobPointerMove = (event) => {
        if (draggingBlob === null) return;
        const editor = blobEditorRef.current;
        if (editor === null || editor === undefined) return;
        const rect = editor.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const x = Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100));
        const y = Math.min(100, Math.max(0, ((event.clientY - rect.top) / rect.height) * 100));
        setBlobPoint(draggingBlob, x, y);
      };

      const randomizeBlobs = () => {
        setGradientBlobs(gradientColors.map(() => ({
          x: Math.round((8 + Math.random() * 84) * 10) / 10,
          y: Math.round((8 + Math.random() * 84) * 10) / 10,
        })));
      };

      const applySaved = (item) => {
        try {
          props.setBackgroundImage(item.spec);
          const applied = props.getBackgroundImage();
          setBackground(applied);
          syncInputs(applied);
          setActiveCustom(item.id);
          setFailure(null);
        } catch (error) {
          setFailure(error && error.message ? error.message : String(error));
        }
      };

      const deleteSaved = (id) => {
        try {
          const list = props.removeCustom(id);
          setCustoms(list);
          setBackground(props.getBackgroundImage());
          if (activeCustom === id) setActiveCustom(null);
          setFailure(null);
        } catch (error) {
          setFailure(error && error.message ? error.message : String(error));
        }
      };

      const startRename = (item) => {
        setEditingId(item.id);
        setEditingName(item.name);
      };

      const cancelRename = () => {
        setEditingId(null);
        setEditingName('');
      };

      const commitRename = () => {
        if (editingId === null) return;
        const id = editingId;
        setEditingId(null);
        try {
          const list = props.renameCustom(id, editingName);
          setCustoms(list);
          setFailure(null);
        } catch (error) {
          setFailure(error && error.message ? error.message : String(error));
        }
        setEditingName('');
      };

      /** Whether a saved backdrop is a picture, previewed as a plain thumbnail. */
      const isPictureBackdrop = (spec) => {
        const backdrop = normalizeBackground(spec);
        if (backdrop === null) return false;
        return backdrop.kind === 'image';
      };

      /** Comparable identity of one backdrop, used to find the active chip. */
      const backdropKey = (value) => {
        const backdrop = normalizeBackground(value);
        if (backdrop === null) return null;
        return JSON.stringify({
          kind: backdrop.kind,
          color: backdrop.color,
          colors: backdrop.colors,
          angle: backdrop.angle,
          blobs: backdrop.blobs || null,
          imageId: backdrop.imageId || null,
          url: backdrop.kind === 'image' && !backdrop.imageId ? backdrop.url : null,
        });
      };

      /** Inline style that draws one saved backdrop as the preview's side strip. */
      const previewStyle = (spec) => {
        const backdrop = normalizeBackground(spec);
        if (backdrop === null) return {};
        if (backdrop.kind === 'color') return { background: backdrop.color };
        if (backdrop.kind === 'gradient') {
          return { backgroundImage: gradientCssValue(backdrop.colors, backdrop.angle, backdrop.blobs), backgroundSize: 'cover' };
        }
        return { backgroundImage: 'url("' + backdrop.url + '")', backgroundSize: 'cover', backgroundPosition: 'center' };
      };

      /** Accent dot color for one saved backdrop. */
      const previewDot = (spec) => {
        const backdrop = normalizeBackground(spec);
        if (backdrop === null) return 'var(--dsw-alias-brand-primary)';
        if (backdrop.kind === 'color') return backdrop.color;
        if (backdrop.kind === 'gradient') return backdrop.colors[backdrop.colors.length - 1];
        return 'var(--dsw-alias-brand-primary)';
      };

      const detailsPanel = (theme) => {
        const column = (mode, label) => h('div', { key: mode, className: 'dsh-theme-switcher-details-col' },
          h('p', { className: 'dsh-theme-switcher-details-title' }, label),
          THEME_TOKEN_ORDER.map((key) => h('div', { key, className: 'dsh-theme-switcher-swatch-row' },
            h('span', { className: 'dsh-theme-switcher-swatch', style: { background: theme[mode][key] } }),
            h('span', { className: 'dsh-theme-switcher-swatch-label' }, t('token.' + key)),
            h('code', { className: 'dsh-theme-switcher-swatch-value' }, String(theme[mode][key])))),
          theme.gradient === undefined ? null : h('p', { className: 'dsh-theme-switcher-details-title' }, t('theme.details.gradient')),
          theme.gradient === undefined ? null : h('div', { className: 'dsh-theme-switcher-gradient-values' },
            gradientColorTokens(theme.gradient[mode]).map((color, index) => h('span', { key: mode + '-' + index, className: 'dsh-theme-switcher-gradient-chip' },
              h('span', { className: 'dsh-theme-switcher-gradient-dot', style: { background: color } }),
              color))));
        return h('div', { key: 'details-' + theme.id, className: 'dsh-theme-switcher-details' },
          column('light', t('theme.details.light')),
          column('dark', t('theme.details.dark')));
      };

      const card = (id, title, description, palettes, definition) => {
        const active = selected === id;
        const open = detailsId === id;
        return h('div', { key: id === null ? 'default' : id, className: 'dsh-theme-switcher-card-wrap' },
          h('button', {
            type: 'button',
            className: 'dsh-theme-switcher-card',
            'aria-pressed': active,
            onClick: () => choose(id),
          },
          previewElement(palettes),
          h('span', { className: 'dsh-theme-switcher-text' },
            h('span', { className: 'dsh-theme-switcher-name-row' },
              h('span', { className: 'dsh-theme-switcher-name' }, title),
              active ? h('span', { className: 'dsh-theme-switcher-check', 'aria-hidden': 'true' }, '✓') : null),
            h('span', { className: 'dsh-theme-switcher-desc' }, description))),
          definition === undefined ? null : h('button', {
            type: 'button',
            className: 'dsh-theme-switcher-details-btn',
            'aria-expanded': open ? 'true' : 'false',
            onClick: () => setDetailsId(open ? null : id),
          }, open ? t('themes.hideDetails') : t('themes.details')));
      };

      const cards = [card(null, t('option.default.name'), t('option.default.desc'), HOST_PREVIEW)];
      for (const theme of THEMES) {
        const palettes = theme.gradient === undefined
          ? theme
          : {
            light: { ...theme.light, gradient: theme.gradient.light },
            dark: { ...theme.dark, gradient: theme.gradient.dark },
          };
        cards.push(card(theme.id, t(theme.name), t(theme.description), palettes, theme));
        if (detailsId === theme.id) cards.push(detailsPanel(theme));
      }

      return h('div', { className: 'dsh-theme-switcher-page' },
        h('style', null, CSS),
        props.hideHeader === true ? null : h('div', { className: 'dsh-theme-switcher-header' },
          h('h2', { className: 'dsh-theme-switcher-title' }, t('section.title')),
          h('p', { className: 'dsh-theme-switcher-lead' }, t('section.lead'))),
        h('div', { className: 'dsh-theme-switcher-glass' },
          h('div', { className: 'dsh-theme-switcher-glass-text' },
            h('div', { className: 'dsh-theme-switcher-glass-title' },
              t('glass.title'),
              glass ? h('span', { className: 'dsh-theme-switcher-glass-badge' }, t('glass.on')) : null),
            h('div', { className: 'dsh-theme-switcher-glass-desc' }, t('glass.desc')),
            h('div', { className: 'dsh-theme-switcher-glass-desc' }, t('glass.liquidHint'))),
          h('button', {
            type: 'button',
            role: 'switch',
            'aria-checked': glass ? 'true' : 'false',
            'aria-label': t('glass.title'),
            className: 'dsh-theme-switcher-switch',
            onClick: toggleGlass,
          }, h('span', { className: 'dsh-theme-switcher-knob' }))),
        h('div', { className: 'dsh-theme-switcher-glass' },
          h('div', { className: 'dsh-theme-switcher-glass-text' },
            h('div', { className: 'dsh-theme-switcher-glass-title' },
              t('background.title'),
              background === null ? null : h('span', { className: 'dsh-theme-switcher-glass-badge' }, t('background.on'))),
            h('div', { className: 'dsh-theme-switcher-glass-desc' }, t('background.desc'))),
          h('div', { className: 'dsh-theme-switcher-bg-side' },
            background === null || background.url === null || background.url === undefined ? null : h('img', { className: 'dsh-theme-switcher-bg-thumb', src: background.url, alt: '' }),
            h('div', { className: 'dsh-theme-switcher-bg-actions' },
              h('button', {
                type: 'button',
                className: 'dsh-theme-switcher-bg-btn',
                disabled: imageBusy === true,
                onClick: pickImage,
              }, imageBusy === true ? t('background.busy') : t('background.pick')),
              background === null ? null : h('button', {
                type: 'button',
                className: 'dsh-theme-switcher-bg-btn',
                onClick: clearImage,
              }, t('background.clear'))),
            h('input', {
              ref: fileRef,
              type: 'file',
              accept: 'image/*',
              style: { display: 'none' },
              onChange: (event) => { void applyPicked(event); },
            }))),
        h('div', { className: 'dsh-theme-switcher-blend' },
          h('div', { className: 'dsh-theme-switcher-blend-text' },
            h('div', { className: 'dsh-theme-switcher-blend-title' }, t('background.blend')),
            h('div', { className: 'dsh-theme-switcher-blend-hint' }, t('background.blendHint'))),
          h('button', {
            type: 'button',
            role: 'switch',
            'aria-checked': blend ? 'true' : 'false',
            'aria-label': t('background.blend'),
            className: 'dsh-theme-switcher-switch',
            onClick: toggleBlend,
          }, h('span', { className: 'dsh-theme-switcher-knob' }))),
        h('p', { className: 'dsh-theme-switcher-label' }, t('background.customSaved')),
        h('div', { className: 'dsh-theme-switcher-custom-list', role: 'group', 'aria-label': t('background.customSaved') },
          customs.length === 0
            ? h('span', { className: 'dsh-theme-switcher-custom-empty' }, t('background.customEmpty'))
            : customs.map((item) => h('div', {
              key: item.id,
              className: 'dsh-theme-switcher-saved' + (activeCustom === item.id ? ' dsh-theme-switcher-saved-active' : ''),
            },
            h('button', {
              type: 'button',
              className: 'dsh-theme-switcher-saved-apply',
              title: item.name,
              'aria-label': item.name,
              'aria-pressed': activeCustom === item.id ? 'true' : 'false',
              onClick: () => applySaved(item),
            },
            isPictureBackdrop(item.spec)
              ? h('span', { className: 'dsh-theme-switcher-saved-image', style: previewStyle(item.spec) })
              : h('span', { className: 'dsh-theme-switcher-saved-preview' },
                h('span', { className: 'dsh-theme-switcher-saved-side', style: previewStyle(item.spec) }),
                h('span', { className: 'dsh-theme-switcher-saved-body' },
                  h('span', { className: 'dsh-theme-switcher-saved-line', style: { width: '68%' } }),
                  h('span', { className: 'dsh-theme-switcher-saved-line', style: { width: '42%' } }),
                  h('span', { className: 'dsh-theme-switcher-saved-dot', style: { background: previewDot(item.spec) } })))),
            h('div', { className: 'dsh-theme-switcher-saved-caption' },
              editingId === item.id
                ? h('input', {
                  type: 'text',
                  className: 'dsh-theme-switcher-saved-rename',
                  value: editingName,
                  maxLength: 40,
                  'aria-label': t('background.rename'),
                  onChange: (event) => setEditingName(event.target.value),
                  onKeyDown: (event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault();
                      commitRename();
                    } else if (event.key === 'Escape') {
                      event.preventDefault();
                      cancelRename();
                    }
                  },
                  onBlur: () => commitRename(),
                })
                : h('span', { className: 'dsh-theme-switcher-saved-name', title: item.name, onClick: () => startRename(item) }, item.name),
              h('button', {
                type: 'button',
                className: 'dsh-theme-switcher-saved-rename-btn',
                title: t('background.rename'),
                'aria-label': t('background.rename') + ' ' + item.name,
                onClick: () => startRename(item),
              }, '✎'),
              h('button', {
                type: 'button',
                className: 'dsh-theme-switcher-custom-delete',
                title: t('background.delete'),
                'aria-label': t('background.delete') + ' ' + item.name,
                onClick: () => deleteSaved(item.id),
              }, '×'))))),
        h('p', { className: 'dsh-theme-switcher-label' }, t('background.customLabel')),
        h('div', { className: 'dsh-theme-switcher-custom' },
          h('div', { className: 'dsh-theme-switcher-custom-row' },
            h('span', { className: 'dsh-theme-switcher-custom-name' }, t('background.name')),
            h('input', {
              type: 'text',
              className: 'dsh-theme-switcher-custom-text',
              value: customName,
              maxLength: 40,
              placeholder: t('background.nameHint'),
              onChange: (event) => setCustomName(event.target.value),
            })),
          h('div', { className: 'dsh-theme-switcher-custom-row' },
            h('span', { className: 'dsh-theme-switcher-custom-name' }, t('background.solid')),
            h('input', {
              type: 'color',
              className: 'dsh-theme-switcher-color',
              'aria-label': t('background.solid'),
              value: solidColor,
              onChange: (event) => setSolidColor(event.target.value),
            }),
            h('button', { type: 'button', className: 'dsh-theme-switcher-bg-btn', onClick: applySolidColor }, t('background.save'))),
          h('div', { className: 'dsh-theme-switcher-custom-row' },
            h('span', { className: 'dsh-theme-switcher-custom-name' }, t('background.customGradient')),
            gradientColors.map((color, index) => h('span', { key: 'stop-' + index, className: 'dsh-theme-switcher-stop' },
              h('input', {
                type: 'color',
                className: 'dsh-theme-switcher-color',
                'aria-label': t('background.gradientStop') + ' ' + (index + 1),
                value: color,
                onChange: (event) => setGradientStop(index, event.target.value),
              }),
              gradientColors.length > GRADIENT_MIN_STOPS
                ? h('button', {
                  type: 'button',
                  className: 'dsh-theme-switcher-stop-remove',
                  title: t('background.stopRemove'),
                  'aria-label': t('background.stopRemove') + ' ' + (index + 1),
                  onClick: () => removeGradientStop(index),
                }, '−')
                : null)),
            h('button', {
              type: 'button',
              className: 'dsh-theme-switcher-stop-add',
              title: t('background.stopAdd'),
              'aria-label': t('background.stopAdd'),
              disabled: gradientColors.length >= GRADIENT_MAX_STOPS,
              onClick: addGradientStop,
            }, '+'),
            h('input', {
              type: 'number',
              className: 'dsh-theme-switcher-angle',
              'aria-label': t('background.gradientAngle'),
              min: 0,
              max: 360,
              value: gradientAngle,
              onChange: (event) => setGradientAngle(event.target.value),
            }),
            h('button', { type: 'button', className: 'dsh-theme-switcher-bg-btn', onClick: applyCustomGradient }, t('background.save'))),
          h('div', { className: 'dsh-theme-switcher-blob-row' },
            h('span', { className: 'dsh-theme-switcher-custom-name' }, t('background.gradientSpread')),
            h('div', {
              ref: blobEditorRef,
              className: 'dsh-theme-switcher-blob-editor',
              style: { backgroundImage: gradientCssValue(gradientColors, Number(gradientAngle) || 135, effectiveBlobs()) },
              onPointerMove: onBlobPointerMove,
              onPointerUp: () => setDraggingBlob(null),
              onPointerCancel: () => setDraggingBlob(null),
              onPointerLeave: (event) => { if (draggingBlob !== null && event.buttons === 0) setDraggingBlob(null); },
            },
            effectiveBlobs().map((point, index) => h('span', {
              key: 'blob-' + index,
              className: 'dsh-theme-switcher-blob-dot',
              title: t('background.gradientBlobHint') + ' ' + (index + 1),
              style: { left: point.x + '%', top: point.y + '%', background: gradientColors[index] },
              onPointerDown: (event) => {
                event.preventDefault();
                setDraggingBlob(index);
                const host = blobEditorRef.current;
                if (host !== null && host !== undefined && typeof host.setPointerCapture === 'function') {
                  try {
                    host.setPointerCapture(event.pointerId);
                  } catch (error) {
                    /* Capture is optional; pointermove on the editor still works. */
                  }
                }
              },
            }))),
            h('div', { className: 'dsh-theme-switcher-blob-actions' },
              h('button', { type: 'button', className: 'dsh-theme-switcher-bg-btn', onClick: randomizeBlobs }, t('background.gradientRandom')),
              h('button', { type: 'button', className: 'dsh-theme-switcher-bg-btn', onClick: () => setGradientBlobs(null) }, t('background.gradientReset'))),
            h('span', { className: 'dsh-theme-switcher-blob-hint' }, t('background.gradientBlobHint')))),
        h('p', { className: 'dsh-theme-switcher-label' }, t('themes.label')),
        h('div', { className: 'dsh-theme-switcher-grid', role: 'group', 'aria-label': t('themes.label') }, cards),
        failure === null ? null : h('p', { className: 'dsh-theme-switcher-error', role: 'alert' },
          t('section.error') + ' ' + failure),
        h('p', { className: 'dsh-theme-switcher-note' }, t('section.note')));
    }

    /** Sidebar glyph: a painter's palette. */
    function PaletteIcon(props) {
      const size = typeof props.size === 'number' && props.size > 0 ? props.size : 16;
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        fill: 'none',
        'aria-hidden': 'true',
        style: { display: 'block' },
      },
      h('path', {
        d: 'M8 1.9a6.1 6.1 0 1 0 0 12.2c.82 0 1.34-.55 1.34-1.22 0-.38-.15-.69-.36-.94-.19-.23-.31-.48-.31-.77 0-.63.54-1.15 1.19-1.15h1.05a3.72 3.72 0 0 0 3.72-3.72C14.63 3.7 11.62 1.9 8 1.9Z',
        stroke: 'currentColor',
        strokeWidth: 1.15,
        strokeLinejoin: 'round',
      }),
      h('circle', { cx: 5.2, cy: 5.6, r: 0.92, fill: 'currentColor' }),
      h('circle', { cx: 8, cy: 4.2, r: 0.92, fill: 'currentColor' }),
      h('circle', { cx: 10.8, cy: 5.8, r: 0.92, fill: 'currentColor' }));
    }

    /** Personalization as its own sidebar panel, beside the settings page. */
    function PersonalizationPage(props) {
      const translate = typeof props.translate === 'function' ? props.translate : (key) => key;
      return h('div', { className: 'dsh-theme-switcher-panel' },
        h('div', { className: 'dsh-theme-switcher-panel-inner' },
          h('h1', { className: 'dsh-theme-switcher-panel-title' }, translate('nav.title')),
          h(ThemeSection, { ...props, hideHeader: true })));
    }

    /**
     * Client plugin body: publish the palettes as a token-override layer over
     * the active theme and register the settings page that switches them.
     * @param ctx - Client cordis context.
     */
    function apply(ctx) {
      const theme = ctx.get('theme');
      const locale = ctx.get('locale');
      const slots = ctx.get('slots');
      if (theme === undefined || locale === undefined || slots === undefined) return;

      const translate = locale.bind(NAMESPACE);
      ctx.effect(() => locale.register(NAMESPACE, { zh: ZH, en: EN }), 'theme-switcher: dictionaries');

      let selected = null;
      let layerDispose = null;
      let gradientDispose = null;
      let background = null;
      let backgroundDispose = null;
      let blendEnabled = false;
      let customs = [];
      let glassEnabled = false;
      let glassDispose = null;
      let brandGuard = null;

      const clearGradient = () => {
        if (gradientDispose === null) return;
        const dispose = gradientDispose;
        gradientDispose = null;
        try {
          dispose();
        } catch (error) {
          console.error('theme-switcher: the gradient layer could not be removed', error);
        }
      };

      /** Tell every mounted surface that the shared appearance changed. */
      const notifyChanged = () => {
        try {
          window.dispatchEvent(new CustomEvent(CHANGED_EVENT));
        } catch (error) {
          /* Non-browser test hosts have no event target. */
        }
      };

      const applyGradient = (definition) => {
        const style = document.createElement('style');
        style.setAttribute('data-theme-switcher-gradient', '');
        style.textContent = gradientCss(definition);
        document.head.appendChild(style);
        gradientDispose = () => style.remove();
      };

      const clearBrandGuard = () => {
        if (brandGuard === null) return;
        brandGuard.remove();
        brandGuard = null;
      };

      /**
       * The Liquid Glass plugin writes `--dsw-alias-brand-primary` on `body`
       * with `!important`. Our palette layers are inline body variables, so
       * that rule would silently replace the palette's brand color whenever
       * both plugins are on. This higher-specificity layer keeps the palette's
       * brand while leaving the glass plugin's own accent variables alone.
       */
      const applyBrandGuard = (definition) => {
        clearBrandGuard();
        if (definition === null || definition === undefined) return;
        const style = document.createElement('style');
        style.setAttribute('data-theme-switcher-brand', '');
        style.textContent = 'html body { --dsw-alias-brand-primary: ' + definition.light.brand + ' !important; }\n'
          + 'html body[data-ds-dark-theme] { --dsw-alias-brand-primary: ' + definition.dark.brand + ' !important; }';
        document.head.appendChild(style);
        brandGuard = style;
      };

      /** Whether the Liquid Glass plugin currently owns the glass surfaces. */
      const liquidGlassActive = () => {
        if (typeof document === 'undefined') return false;
        try {
          return document.documentElement.hasAttribute('data-dsh-lg-surface')
            || document.querySelector('style[data-dsh-liquid-glass]') !== null;
        } catch (error) {
          return false;
        }
      };

      const readStoredGlass = () => {
        try {
          return window.localStorage.getItem(GLASS_STORAGE_KEY) === '1';
        } catch (error) {
          return false;
        }
      };

      const writeStoredGlass = (enabled) => {
        try {
          if (enabled) window.localStorage.setItem(GLASS_STORAGE_KEY, '1');
          else window.localStorage.removeItem(GLASS_STORAGE_KEY);
        } catch (error) {
          /* Storage unavailable: the material still applies for this page. */
        }
      };

      const clearGlass = () => {
        if (glassDispose === null) return;
        const dispose = glassDispose;
        glassDispose = null;
        try {
          dispose();
        } catch (error) {
          console.error('theme-switcher: the material layer could not be removed', error);
        }
      };

      /**
       * Paint (or retract) our own advanced material. While Liquid Glass is
       * active its WebGL/CSS glass owns the same menus, dialogs and composer,
       * so ours steps aside instead of stacking a second blur on top.
       */
      const applyGlassMaterial = () => {
        clearGlass();
        if (glassEnabled && !liquidGlassActive()) {
          const style = document.createElement('style');
          style.setAttribute('data-theme-switcher-material', '');
          style.textContent = GLASS_CSS;
          document.head.appendChild(style);
          const disposeTokens = theme.overrideTokens(GLASS_SOURCE, GLASS_TOKENS);
          glassDispose = () => {
            style.remove();
            disposeTokens();
          };
        }
      };

      const setGlass = (enabled) => {
        glassEnabled = enabled === true;
        applyGlassMaterial();
        writeStoredGlass(glassEnabled);
        notifyChanged();
      };

      const readStoredSelection = () => {
        try {
          const stored = window.localStorage.getItem(STORAGE_KEY);
          if (typeof stored !== 'string' || stored === '') return null;
          return THEMES.some((entry) => entry.id === stored) ? stored : null;
        } catch (error) {
          return null;
        }
      };

      const writeStoredSelection = (id) => {
        try {
          if (id === null) window.localStorage.removeItem(STORAGE_KEY);
          else window.localStorage.setItem(STORAGE_KEY, id);
        } catch (error) {
          /* Storage unavailable: the selection still applies for this page. */
        }
      };

      const clearLayer = () => {
        if (layerDispose === null) return;
        const dispose = layerDispose;
        layerDispose = null;
        try {
          dispose();
        } catch (error) {
          console.error('theme-switcher: the theme layer could not be removed', error);
        }
      };

      const clearBackgroundStyle = () => {
        if (backgroundDispose === null) return;
        const dispose = backgroundDispose;
        backgroundDispose = null;
        try {
          dispose();
        } catch (error) {
          console.error('theme-switcher: the background image layer could not be removed', error);
        }
      };

      const applyBackgroundStyle = (backdrop, gradient, base) => {
        const style = document.createElement('style');
        style.setAttribute('data-theme-switcher-background', '');
        style.textContent = backgroundCss(backdrop, gradient, base);
        document.head.appendChild(style);
        let overlay = null;
        if (gradient !== null && gradient !== undefined) {
          overlay = document.createElement('div');
          overlay.setAttribute('data-theme-switcher-filter', '');
          overlay.setAttribute('aria-hidden', 'true');
          document.body.appendChild(overlay);
        }
        backgroundDispose = () => {
          style.remove();
          if (overlay !== null) overlay.remove();
        };
      };

      const readStoredBlend = () => {
        try {
          return window.localStorage.getItem(BLEND_STORAGE_KEY) === '1';
        } catch (error) {
          return false;
        }
      };

      const writeStoredBlend = (enabled) => {
        try {
          if (enabled) window.localStorage.setItem(BLEND_STORAGE_KEY, '1');
          else window.localStorage.removeItem(BLEND_STORAGE_KEY);
        } catch (error) {
          /* Storage unavailable: the choice still applies for this page. */
        }
      };

      const readStoredBackground = () => {
        try {
          const stored = window.localStorage.getItem(BACKGROUND_STORAGE_KEY);
          if (typeof stored !== 'string' || stored === '') return null;
          if (stored.indexOf('data:image/') === 0) return normalizeBackground(stored);
          try {
            return normalizeBackground(JSON.parse(stored));
          } catch (error) {
            return null;
          }
        } catch (error) {
          return null;
        }
      };

      const writeStoredBackground = (background) => {
        try {
          if (background === null) {
            window.localStorage.removeItem(BACKGROUND_STORAGE_KEY);
            return;
          }
          const stored = background.kind === 'color'
            ? { kind: 'color', color: background.color }
            : background.kind === 'gradient'
              ? {
                kind: 'gradient',
                colors: background.colors,
                angle: background.angle,
                ...(Array.isArray(background.blobs) ? { blobs: background.blobs } : {}),
              }
              : background.imageId
                ? { kind: 'image', imageId: background.imageId, mode: background.mode }
                : { kind: 'image', url: background.url, mode: background.mode };
          window.localStorage.setItem(BACKGROUND_STORAGE_KEY, JSON.stringify(stored));
        } catch (error) {
          /* Quota or private mode: the image still applies for this page. */
        }
      };

      // ---- adaptive sticky surfaces --------------------------------------
      // A translucent page base only breaks sticky headers: the content
      // scrolling under them shows through. Rather than naming every plugin,
      // scan sticky elements whose computed background is translucent and
      // repaint them with the same page backdrop stack their ancestors show.
      const adaptiveTracked = new Set();
      const adaptiveOwn = new WeakMap();
      const adaptivePending = new Set();
      let adaptiveTimer = 0;

      const alphaOfColor = (value) => {
        if (typeof value !== 'string') return 1;
        const text = value.trim();
        if (text === '' || text === 'transparent') return 0;
        const match = /^rgba?\(([^)]+)\)$/i.exec(text);
        if (match === null) return 1;
        const parts = match[1].split(/[\s,/]+/).filter((part) => part !== '');
        if (parts.length < 4) return 1;
        const alpha = Number.parseFloat(parts[3]);
        return Number.isFinite(alpha) ? Math.min(1, Math.max(0, alpha)) : 1;
      };

      /** Largest alpha carried by a color inside a computed background-image. */
      const alphaOfImage = (value) => {
        if (typeof value !== 'string' || value === 'none' || value === '') return 0;
        let alpha = 0;
        const re = /rgba?\(([^)]+)\)/g;
        let match;
        while ((match = re.exec(value)) !== null) {
          const parts = match[1].split(/[\s,/]+/).filter((part) => part !== '');
          const one = parts.length >= 4 ? Number.parseFloat(parts[3]) : 1;
          if (Number.isFinite(one)) alpha = Math.max(alpha, Math.min(1, Math.max(0, one)));
        }
        return alpha;
      };

      /**
       * Walk up from the surface: product of the translucent layers it sits on,
       * plus the nearest opaque ancestor background (the surface then sits on
       * that color, not on the page backdrop).
       * @param element - the sticky surface.
       * @returns `{ rest, opaque }`.
       */
      const adaptiveContext = (element) => {
        let rest = 1;
        let opaque = null;
        let node = element.parentElement;
        while (node !== null && node !== document.documentElement) {
          const backgroundColor = window.getComputedStyle(node).backgroundColor;
          const alpha = alphaOfColor(backgroundColor);
          if (alpha >= 0.99) {
            opaque = backgroundColor;
            break;
          }
          if (alpha > 0 && alpha < 1) rest *= 1 - alpha;
          node = node.parentElement;
        }
        return { rest, opaque };
      };

      const inspectAdaptiveSticky = (element) => {
        if (!(element instanceof Element)) return;
        // The composer seat is sticky only to pin the input card at the floor;
        // its fade already blends with the page, so leave it to the host.
        if (element.matches('[class*="_composerSeat"]')) return;
        // Surfaces already painted or managed by the Liquid Glass plugin keep
        // their own glass; repainting them here would stack two backdrops.
        if (element.closest('[data-glass-host],[data-glass-skip],[data-dsh-liquid-glass],[data-lg-glass-backed],.lg-ui') !== null) return;
        const style = window.getComputedStyle(element);
        if (style.position !== 'sticky') return;
        if (typeof style.backdropFilter === 'string' && style.backdropFilter !== '' && style.backdropFilter !== 'none') return;
        let own = adaptiveOwn.get(element);
        if (own === undefined) {
          own = Math.max(alphaOfColor(style.backgroundColor), alphaOfImage(style.backgroundImage));
          if (!(own > 0 && own < 1)) return;
          adaptiveOwn.set(element, own);
        }
        const context = adaptiveContext(element);
        const veil = 1 - (1 - own) * context.rest;
        const rounded = String(Math.round(veil * 1000) / 1000);
        const mode = context.opaque === null ? '1' : 'solid';
        if (element.getAttribute('data-dts-adaptive-sticky') !== mode) {
          element.setAttribute('data-dts-adaptive-sticky', mode);
          adaptiveTracked.add(element);
        }
        if (element.style.getPropertyValue('--dts-adaptive-alpha') !== rounded) {
          element.style.setProperty('--dts-adaptive-alpha', rounded);
        }
        if (context.opaque === null) {
          element.style.removeProperty('--dts-adaptive-base');
        } else if (element.style.getPropertyValue('--dts-adaptive-base') !== context.opaque) {
          element.style.setProperty('--dts-adaptive-base', context.opaque);
        }
      };

      const flushAdaptive = () => {
        adaptiveTimer = 0;
        let count = 0;
        for (const element of adaptivePending) {
          adaptivePending.delete(element);
          if (element.isConnected) inspectAdaptiveSticky(element);
          if (++count >= 200) break;
        }
        if (adaptivePending.size > 0) adaptiveTimer = window.setTimeout(flushAdaptive, 0);
      };

      const queueAdaptive = (root) => {
        if (typeof Element === 'undefined' || root === null || root === undefined) return;
        if (liquidGlassActive()) return;
        if (root instanceof Element) {
          adaptivePending.add(root);
          for (const child of root.querySelectorAll('*')) adaptivePending.add(child);
        }
        if (adaptiveTimer === 0) adaptiveTimer = window.setTimeout(flushAdaptive, 200);
      };

      const refreshAdaptive = () => {
        if (typeof document === 'undefined' || document.body === null) return;
        if (liquidGlassActive()) {
          clearAdaptiveMarks();
          return;
        }
        for (const element of adaptiveTracked) {
          if (element.isConnected) inspectAdaptiveSticky(element);
        }
        queueAdaptive(document.body);
      };

      /** Forget every adaptive sticky mark, handing those surfaces back to Liquid Glass. */
      const clearAdaptiveMarks = () => {
        for (const element of adaptiveTracked) {
          element.removeAttribute('data-dts-adaptive-sticky');
          element.style.removeProperty('--dts-adaptive-alpha');
          element.style.removeProperty('--dts-adaptive-base');
        }
        adaptiveTracked.clear();
        adaptivePending.clear();
      };

      /** Recompute every layer from the current selection plus the backdrop. */
      const paint = () => {
        clearLayer();
        clearGradient();
        clearBackgroundStyle();
        const definition = selected === null ? null : THEMES.find((entry) => entry.id === selected);
        applyBrandGuard(definition);
        if (definition !== null && definition !== undefined) {
          layerDispose = theme.overrideTokens(LAYER_SOURCE, buildLayer(definition, background !== null));
        } else if (background !== null) {
          const tokens = {};
          for (const key of Object.keys(IMAGE_SURFACES.light)) {
            tokens[TOKEN_VARS[key]] = { light: IMAGE_SURFACES.light[key], dark: IMAGE_SURFACES.dark[key] };
          }
          layerDispose = theme.overrideTokens(LAYER_SOURCE, tokens);
        }
        // Only a picture backdrop has something for the palette gradient
        // to blend with; a solid color or a custom gradient stands alone.
        const blendable = background !== null && background.kind !== 'color' && background.kind !== 'gradient';
        const gradient = definition !== null && definition !== undefined
          && definition.gradient !== undefined && blendEnabled === true && blendable
          ? definition.gradient
          : null;
        const base = definition !== null && definition !== undefined
          ? { light: withAlpha(definition.light.bg, 1), dark: withAlpha(definition.dark.bg, 1) }
          : { light: 'rgb(255, 255, 255)', dark: 'rgb(18, 18, 22)' };
        if (background !== null) applyBackgroundStyle(background, gradient, base);
        else if (definition !== null && definition !== undefined && definition.gradient !== undefined) applyGradient(definition);
        refreshAdaptive();
      };

      const selectTheme = (id) => {
        const next = id === null || id === undefined ? null : String(id);
        if (next !== null && !THEMES.some((entry) => entry.id === next)) {
          throw new Error('theme "' + next + '" is not available');
        }
        selected = next;
        writeStoredSelection(next);
        paint();
        notifyChanged();
      };

      const setBackgroundImage = (value) => {
        const next = normalizeBackground(value);
        background = next;
        writeStoredBackground(next);
        paint();
        notifyChanged();
      };

      const setBlend = (enabled) => {
        const next = enabled === true;
        blendEnabled = next;
        writeStoredBlend(next);
        paint();
        notifyChanged();
      };

      const readCustoms = () => {
        try {
          const raw = window.localStorage.getItem(CUSTOMS_STORAGE_KEY);
          if (typeof raw !== 'string' || raw === '') return [];
          const parsed = JSON.parse(raw);
          if (!Array.isArray(parsed)) return [];
          return parsed
            .filter((item) => item !== null && typeof item === 'object'
              && typeof item.id === 'string' && typeof item.name === 'string'
              && isValidSpec(item.spec))
            .slice(-CUSTOMS_MAX);
        } catch (error) {
          return [];
        }
      };

      const writeCustoms = (list) => {
        try {
          window.localStorage.setItem(CUSTOMS_STORAGE_KEY, JSON.stringify(list));
        } catch (error) {
          /* Quota or private mode: the list still works for this page. */
        }
      };

      const backgroundKey = (value) => {
        const normalized = normalizeBackground(value);
        if (normalized === null) return null;
        return JSON.stringify({
          kind: normalized.kind,
          url: normalized.kind === 'image' && normalized.imageId ? null : normalized.url,
          imageId: normalized.imageId || null,
          mode: normalized.mode,
          color: normalized.color,
          from: normalized.from,
          to: normalized.to,
          angle: normalized.angle,
          blobs: normalized.blobs || null,
        });
      };

      const addCustom = (name, spec) => {
        const normalized = normalizeBackground(spec);
        if (normalized === null) throw new Error('the backdrop could not be built');
        const label = typeof name === 'string' && name.trim() !== ''
          ? name.trim().slice(0, 40)
          : translate('background.autoName') + ' ' + (customs.length + 1);
        const entry = {
          id: 'custom-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1000).toString(36),
          name: label,
          spec,
        };
        customs = customs.concat([entry]).slice(-CUSTOMS_MAX);
        writeCustoms(customs);
        setBackgroundImage(spec);
        return customs;
      };

      const removeCustom = (id) => {
        const target = customs.find((item) => item.id === id);
        customs = customs.filter((item) => item.id !== id);
        writeCustoms(customs);
        if (target !== undefined && target.spec !== null && typeof target.spec === 'object'
          && target.spec.kind === 'image' && typeof target.spec.imageId === 'string') {
          void deleteStoredImage(target.spec.imageId);
        }
        if (target !== undefined && backgroundKey(target.spec) === backgroundKey(background)) {
          setBackgroundImage(null);
        } else {
          notifyChanged();
        }
        return customs;
      };

      /** Rename one saved backdrop; an empty name keeps the old one. */
      const renameCustom = (id, name) => {
        const label = typeof name === 'string' ? name.trim().slice(0, 40) : '';
        if (label === '') return customs;
        customs = customs.map((item) => (item.id === id ? { ...item, name: label } : item));
        writeCustoms(customs);
        notifyChanged();
        return customs;
      };

      ctx.effect(() => {
        let cancelled = false;
        const restore = async () => {
          // Pictures live in IndexedDB, so the saved appearance can only be
          // rebuilt once their object URLs exist.
          await loadStoredImages();
          if (cancelled) return;
          customs = readCustoms();
          if (readStoredBlend()) blendEnabled = true;
          const storedImage = readStoredBackground();
          if (storedImage !== null) background = storedImage;
          const stored = readStoredSelection();
          if (stored !== null) {
            try {
              selectTheme(stored);
            } catch (error) {
              console.error('theme-switcher: the saved theme could not be restored', error);
            }
          } else if (background !== null) {
            paint();
          }
          if (readStoredGlass()) {
            try {
              setGlass(true);
            } catch (error) {
              console.error('theme-switcher: the saved material could not be restored', error);
            }
          }
          notifyChanged();
        };
        void restore();
        return () => {
          cancelled = true;
          clearLayer();
          clearGradient();
          clearBackgroundStyle();
          clearGlass();
          clearBrandGuard();
        };
      }, 'theme-switcher: saved appearance');

      ctx.effect(() => {
        if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return undefined;
        const observer = new MutationObserver((records) => {
          for (const record of records) {
            for (const node of record.addedNodes) {
              if (node.nodeType === 1) queueAdaptive(node);
            }
          }
        });
        observer.observe(document.body, { childList: true, subtree: true });
        queueAdaptive(document.body);
        return () => {
          observer.disconnect();
          adaptivePending.clear();
          if (adaptiveTimer !== 0) {
            window.clearTimeout(adaptiveTimer);
            adaptiveTimer = 0;
          }
        };
      }, 'theme-switcher: adaptive sticky surfaces');

      // Liquid Glass is a separate plugin and can be enabled or disabled at
      // runtime. Watch its document marker and its injected style so our own
      // advanced material follows that state without a page reload.
      ctx.effect(() => {
        if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return undefined;
        let timer = 0;
        const schedule = () => {
          if (timer !== 0) return;
          timer = window.setTimeout(() => {
            timer = 0;
            applyGlassMaterial();
            if (liquidGlassActive()) clearAdaptiveMarks();
            else refreshAdaptive();
          }, 60);
        };
        const head = new MutationObserver(schedule);
        head.observe(document.head, { childList: true });
        const root = new MutationObserver(schedule);
        root.observe(document.documentElement, { attributes: true, attributeFilter: ['data-dsh-lg-surface'] });
        return () => {
          head.disconnect();
          root.disconnect();
          if (timer !== 0) {
            window.clearTimeout(timer);
            timer = 0;
          }
        };
      }, 'theme-switcher: liquid-glass compatibility');

      /** Faces every surface of this feature reads: settings page and pinned panel. */
      const faces = () => ({
        translate,
        selectTheme,
        setGlass,
        setBackgroundImage,
        subscribeLocale: (listener) => locale.subscribe(listener),
        getSelectedThemeId: () => selected,
        getGlass: () => glassEnabled,
        getBackgroundImage: () => background,
        getBlend: () => blendEnabled,
        setBlend,
        getCustoms: () => customs,
        addCustom,
        removeCustom,
        renameCustom,
        storeImage,
      });

      slots.inject('settings.section', () => slots.register({
        name: 'settings.section',
        id: SECTION_ID,
        order: 5,
        label: () => translate('section.title'),
        locale: NAMESPACE,
        inject: faces,
      }, ThemeSection));

      slots.inject('main', () => slots.register({
        name: 'main',
        key: PANEL_ID,
        locale: NAMESPACE,
        inject: faces,
      }, PersonalizationPage));

      slots.inject('sidebar.panellist', () => slots.register({
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: 5,
        label: () => translate('nav.title'),
        locale: NAMESPACE,
      }, PaletteIcon));
    }

    return { inject: ['slots', 'theme', 'locale'], apply };
  },
});
