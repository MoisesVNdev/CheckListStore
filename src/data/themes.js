export const DEFAULT_PALETTE_ID = 'bloco';

export const COLOR_PALETTES = [
  {
    id: 'bloco',
    name: 'Bloco de Notas',
    swatch: '#facc15',
    light: {
      accent: '#facc15',
      accentHover: '#eab308',
      accentSoft: '#fef3c7',
      accentText: '#854d0e',
      onAccent: '#1c1917',
    },
    dark: {
      accent: '#facc15',
      accentHover: '#fde047',
      accentSoft: 'rgba(250, 204, 21, 0.14)',
      accentText: '#fde047',
      onAccent: '#1c1917',
    },
  },
  {
    id: 'esmeralda',
    name: 'Esmeralda Mercado',
    swatch: '#0f766e',
    light: {
      accent: '#0f766e',
      accentHover: '#115e59',
      accentSoft: '#ccfbf1',
      accentText: '#0f766e',
      onAccent: '#ffffff',
    },
    dark: {
      accent: '#2dd4bf',
      accentHover: '#14b8a6',
      accentSoft: 'rgba(45, 212, 191, 0.16)',
      accentText: '#5eead4',
      onAccent: '#042f2e',
    },
  },
  {
    id: 'oceano',
    name: 'Oceano Limpo',
    swatch: '#0284c7',
    light: {
      accent: '#0284c7',
      accentHover: '#0369a1',
      accentSoft: '#e0f2fe',
      accentText: '#0369a1',
      onAccent: '#ffffff',
    },
    dark: {
      accent: '#38bdf8',
      accentHover: '#0ea5e9',
      accentSoft: 'rgba(56, 189, 248, 0.16)',
      accentText: '#7dd3fc',
      onAccent: '#082f49',
    },
  },
  {
    id: 'terracota',
    name: 'Terracota Bistrô',
    swatch: '#c2410c',
    light: {
      accent: '#c2410c',
      accentHover: '#9a3412',
      accentSoft: '#ffedd5',
      accentText: '#c2410c',
      onAccent: '#ffffff',
    },
    dark: {
      accent: '#fb923c',
      accentHover: '#f97316',
      accentSoft: 'rgba(251, 146, 60, 0.16)',
      accentText: '#fdba74',
      onAccent: '#431407',
    },
  },
  {
    id: 'oliva',
    name: 'Oliva Natural',
    swatch: '#4d7c0f',
    light: {
      accent: '#4d7c0f',
      accentHover: '#3f6212',
      accentSoft: '#ecfccb',
      accentText: '#3f6212',
      onAccent: '#ffffff',
    },
    dark: {
      accent: '#a3e635',
      accentHover: '#84cc16',
      accentSoft: 'rgba(163, 230, 53, 0.16)',
      accentText: '#bef264',
      onAccent: '#1a2e05',
    },
  },
  {
    id: 'ameixa',
    name: 'Ameixa Moderna',
    swatch: '#7c3aed',
    light: {
      accent: '#7c3aed',
      accentHover: '#6d28d9',
      accentSoft: '#ede9fe',
      accentText: '#6d28d9',
      onAccent: '#ffffff',
    },
    dark: {
      accent: '#a78bfa',
      accentHover: '#8b5cf6',
      accentSoft: 'rgba(167, 139, 250, 0.16)',
      accentText: '#c4b5fd',
      onAccent: '#2e1065',
    },
  },
  {
    id: 'grafite',
    name: 'Grafite Neutro',
    swatch: '#334155',
    light: {
      accent: '#334155',
      accentHover: '#1e293b',
      accentSoft: '#e2e8f0',
      accentText: '#334155',
      onAccent: '#ffffff',
    },
    dark: {
      accent: '#94a3b8',
      accentHover: '#cbd5e1',
      accentSoft: 'rgba(148, 163, 184, 0.18)',
      accentText: '#cbd5e1',
      onAccent: '#0f172a',
    },
  },
];

export function applyTheme({ mode, paletteId }) {
  const palette =
    COLOR_PALETTES.find((p) => p.id === paletteId) ||
    COLOR_PALETTES.find((p) => p.id === DEFAULT_PALETTE_ID);
  const isDark = mode === 'dark';
  const tokens = isDark ? palette.dark : palette.light;
  const root = document.documentElement;

  root.setAttribute('data-theme', isDark ? 'dark' : 'light');
  root.style.setProperty('--accent', tokens.accent);
  root.style.setProperty('--accent-hover', tokens.accentHover);
  root.style.setProperty('--accent-soft', tokens.accentSoft);
  root.style.setProperty('--accent-text', tokens.accentText);
  root.style.setProperty('--on-accent', tokens.onAccent);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', isDark ? '#16140f' : '#faf8f3');
  }
}
