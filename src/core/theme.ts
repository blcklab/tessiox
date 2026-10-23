import type { ResolvedTheme, ThemeDefinition, ThemeSelection, ThemeTokens } from '../contracts.js';
import { ElementGridError, invariant } from './errors.js';

/** Data-only token presets. Core never injects style tags or reads system appearance. */
export const builtInThemes: readonly ThemeDefinition[] = [
  { id: 'classic-minimal', light: { fontFamily: 'system-ui, sans-serif', text: '#202432', textMuted: '#737D91', surface: '#FFFFFF', background: '#F5F7FA', border: '#DFE3EA', accent: '#856AE9', radiusPx: 12, gapPx: 8, tileSizePx: 96, motionMs: 180 }, dark: { text: '#F1F2F7', textMuted: '#A5AABC', surface: '#1D202B', background: '#12151D', border: '#353945', accent: '#AB98FA' } },
  { id: 'premium-glass', extends: 'classic-minimal', light: { surface: 'rgba(255,255,255,0.35)', border: 'rgba(255,255,255,0.52)', glass: { blurPx: 18, saturation: 1.35, tintOpacity: 0.25, highlightOpacity: 0.32, borderOpacity: 0.55, shadowStrength: 0.18 } }, dark: { surface: 'rgba(28,31,44,0.38)', border: 'rgba(255,255,255,0.13)', glass: { blurPx: 18, saturation: 1.25, tintOpacity: 0.12, highlightOpacity: 0.2, borderOpacity: 0.2, shadowStrength: 0.35 } } },
  { id: 'dark-premium', extends: 'classic-minimal', light: { background: '#0D111C', text: '#F4F5FC', textMuted: '#A1A9BE', surface: '#1C2230', border: '#333A49', accent: '#B39AFF' }, dark: { background: '#0D111C', text: '#F4F5FC', textMuted: '#A1A9BE', surface: '#1C2230', border: '#333A49', accent: '#B39AFF' } },
  { id: 'soft-aesthetic', extends: 'classic-minimal', light: { background: '#F6F1FF', text: '#493C63', textMuted: '#8877A5', surface: '#EEE6FF', border: '#DCD0F7', accent: '#9875D7', radiusPx: 16 }, dark: { background: '#201A32', text: '#F5EDFF', surface: '#342A4E', border: '#55456B', accent: '#BB9EEA' } },
];

function mergeTokens(base: ThemeTokens, overlay: ThemeTokens): ThemeTokens {
  return { ...base, ...overlay, ...(base.glass || overlay.glass ? { glass: { ...base.glass, ...overlay.glass } } : {}) };
}

export function resolveTheme(selection: ThemeSelection, mode: 'light' | 'dark', registered: ReadonlyMap<string, ThemeDefinition>): ResolvedTheme {
  const id = typeof selection === 'string' ? (selection === 'auto' ? 'classic-minimal' : selection) : selection.id;
  const resolveId = (name: string, seen: Set<string>): ThemeTokens => {
    invariant(!seen.has(name), 'THEME_CYCLE', `Theme inheritance cycle: ${name}`);
    const found = (typeof selection !== 'string' && selection.id === name ? selection : registered.get(name)) ?? builtInThemes.find(t => t.id === name);
    if (!found) throw new ElementGridError('UNKNOWN_THEME', `Unknown theme ${name}`);
    const next = new Set(seen);
    next.add(name);
    const base = found.extends ? resolveId(found.extends, next) : {};
    return mergeTokens(base, mergeTokens(found.light, mode === 'dark' ? found.dark ?? {} : {}));
  };
  return { id, mode, tokens: resolveId(id, new Set()) };
}
