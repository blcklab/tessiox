import type { SymbolStrategy } from '../contracts.js';

const graphemes = (input: string, locale?: string): string[] => {
  if (typeof Intl.Segmenter === 'function') {
    return Array.from(new Intl.Segmenter(locale, { granularity: 'grapheme' }).segment(input), x => x.segment);
  }
  return Array.from(input); // graceful fallback, all actively supported Node versions have Segmenter
};

/** Symbols are grapheme-aware. Explicit overrides are preserved verbatim. */
export function generateSymbol(label: string, strategy: SymbolStrategy = 'first-two', locale?: string): string {
  if (strategy === 'none') return '';
  const normalized = label.normalize('NFC').trim();
  if (!normalized) return '';
  if (strategy === 'first-two') {
    return graphemes(normalized, locale).slice(0, 2).join('');
  }
  if (strategy === 'smart-two') {
    // Separated words -> initials; camel/Pascal suffixes -> initial capitals;
    // otherwise preserve legible first-two typography. No English-only phonetics.
    const words = normalized.split(/[\s_-]+/u).filter(Boolean);
    if (words.length > 1) return words.slice(0, 2).map(w => graphemes(w, locale)[0] ?? '').join('');
    const capitals = normalized.match(/\p{Lu}/gu) ?? [];
    if (capitals.length >= 2) return capitals.slice(0, 2).join('');
    return graphemes(normalized, locale).slice(0, 2).join('');
  }
  if (strategy === 'initials') {
    const words = normalized.split(/\s+/u).filter(Boolean);
    if (words.length === 1) return graphemes(words[0]!, locale).slice(0, 2).join('');
    return words.slice(0, 2).map(w => graphemes(w, locale)[0] ?? '').join('');
  }
  throw new Error(`Symbol strategy "${strategy}" is not registered`);
}
