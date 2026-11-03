import type { Category, GridItem, LayoutOptions, QueryState, TileOptions, TileVisual, TileImage } from '../contracts.js';
import { finiteNonnegative, invariant, positiveInt } from './errors.js';

export function validateItems<T extends GridItem>(items: readonly T[]): readonly T[] {
  invariant(Array.isArray(items), 'INVALID_ITEMS', 'items must be an array');
  const ids = new Set<string>();
  for (const item of items) {
    invariant(!!item && typeof item === 'object', 'INVALID_ITEM', 'Every item must be an object');
    invariant(typeof item.id === 'string' && !!item.id.trim(), 'INVALID_ITEM_ID', 'Item ID must be a nonempty string');
    invariant(!ids.has(item.id), 'DUPLICATE_ID', `Duplicate item ID: ${item.id}`);
    invariant(typeof item.label === 'string', 'INVALID_LABEL', `Item ${item.id} requires a string label`);
    ids.add(item.id);
    if (item.visual) validateTileAppearance(item.visual, `${item.id}.visual`);
    if (item.position) {
      positiveInt(item.position.row, `${item.id}.position.row`);
      positiveInt(item.position.column, `${item.id}.position.column`);
      if (item.position.rowSpan !== undefined) positiveInt(item.position.rowSpan, `${item.id}.position.rowSpan`);
      if (item.position.columnSpan !== undefined) positiveInt(item.position.columnSpan, `${item.id}.position.columnSpan`);
    }
    if (item.span?.rowSpan !== undefined) positiveInt(item.span.rowSpan, `${item.id}.span.rowSpan`);
    if (item.span?.columnSpan !== undefined) positiveInt(item.span.columnSpan, `${item.id}.span.columnSpan`);
  }
  return [...items];
}

export function validateCategories(categories: readonly Category[]): readonly Category[] {
  const seen = new Set<string>();
  for (const c of categories) {
    invariant(typeof c.id === 'string' && !!c.id.trim(), 'INVALID_CATEGORY', 'Category IDs must be nonempty strings');
    invariant(!seen.has(c.id), 'DUPLICATE_CATEGORY', `Duplicate category ${c.id}`);
    seen.add(c.id);
  }
  return [...categories];
}

export function validateLayoutOptions(o: LayoutOptions = {}): LayoutOptions {
  for (const key of ['columns', 'rows'] as const) {
    if (o[key] !== undefined && o[key] !== 'auto') positiveInt(o[key], key);
  }
  if (o.minColumns !== undefined) positiveInt(o.minColumns, 'minColumns');
  if (o.maxColumns !== undefined) positiveInt(o.maxColumns, 'maxColumns');
  if (o.minColumns !== undefined && o.maxColumns !== undefined) {
    invariant(o.minColumns <= o.maxColumns, 'INVALID_LAYOUT', 'minColumns exceeds maxColumns');
  }
  if (o.columnGapPx !== undefined) finiteNonnegative(o.columnGapPx, 'columnGapPx');
  if (o.rowGapPx !== undefined) finiteNonnegative(o.rowGapPx, 'rowGapPx');
  if (o.columns !== 'auto' && o.columns !== undefined) {
    if (o.minColumns !== undefined) invariant(o.columns >= o.minColumns, 'INVALID_LAYOUT', 'columns below minColumns');
    if (o.maxColumns !== undefined) invariant(o.columns <= o.maxColumns, 'INVALID_LAYOUT', 'columns above maxColumns');
  }
  let last = -1;
  for (const bp of o.breakpoints ?? []) {
    finiteNonnegative(bp.minWidthPx, 'breakpoint minWidthPx');
    invariant(bp.minWidthPx > last, 'INVALID_BREAKPOINT', 'Breakpoints must be sorted ascending with unique widths');
    last = bp.minWidthPx;
    for (const k of ['columns', 'rows'] as const) {
      if (bp[k] !== undefined && bp[k] !== 'auto') positiveInt(bp[k], `breakpoint.${k}`);
    }
  }
  return o;
}

export function validateQuery(q: QueryState): QueryState {
  positiveInt(q.pageSize, 'pageSize');
  invariant(Number.isSafeInteger(q.page) && q.page >= 0, 'INVALID_PAGE', 'page must be a nonnegative integer');
  invariant(typeof q.text === 'string', 'INVALID_QUERY', 'text must be a string');
  invariant(Array.isArray(q.categoryIds) && q.categoryIds.every(id => typeof id === 'string'), 'INVALID_QUERY', 'categoryIds must be a string array');
  invariant(q.categoryMatch === undefined || q.categoryMatch === 'any' || q.categoryMatch === 'all', 'INVALID_QUERY', 'categoryMatch must be any or all');
  invariant(q.tagIds === undefined || (Array.isArray(q.tagIds) && q.tagIds.every(id => typeof id === 'string')), 'INVALID_QUERY', 'tagIds must be a string array');
  return q;
}

/** Checks declared dimensions before they are translated to DOM/CSS values. */
export function validateTileAppearance(value: TileVisual | TileOptions, path = 'tile'): void {
  if (value.split?.ratio) {
    invariant(value.split.ratio.length === 2 && value.split.ratio.every(n => Number.isFinite(n) && n > 0),
      'INVALID_TILE_SPLIT', `${path}.split.ratio must be two positive finite values`);
  }
  const validateImage = (image: TileImage | undefined, name: string): void => {
    if (!image) return;
    invariant(typeof image.src === 'string' && image.src.length > 0, 'INVALID_TILE_IMAGE', `${path}.${name}.src must be nonempty`);
    if (image.opacity !== undefined) invariant(Number.isFinite(image.opacity) && image.opacity >= 0 && image.opacity <= 1,
      'INVALID_TILE_IMAGE', `${path}.${name}.opacity must be between 0 and 1`);
    if (image.scale !== undefined) invariant(Number.isFinite(image.scale) && image.scale > 0,
      'INVALID_TILE_IMAGE', `${path}.${name}.scale must be positive`);
    if (image.rotationDeg !== undefined) invariant(Number.isFinite(image.rotationDeg),
      'INVALID_TILE_IMAGE', `${path}.${name}.rotationDeg must be finite`);
  };
  if (value.glass) {
    for (const key of ['blurPx','saturation','tintOpacity','highlightOpacity','borderOpacity','shadowStrength'] as const) {
      const v = value.glass[key];
      if (v === undefined) continue;
      invariant(Number.isFinite(v) && v >= 0, 'INVALID_TILE_GLASS', `${path}.glass.${key} must be nonnegative and finite`);
      if (['tintOpacity','highlightOpacity','borderOpacity','shadowStrength'].includes(key))
        invariant(v <= 1, 'INVALID_TILE_GLASS', `${path}.glass.${key} must be at most 1`);
    }
  }
  if (value.badge) {
    const badge = value.badge;
    invariant(badge.text === undefined || typeof badge.text === 'string', 'INVALID_TILE_BADGE', `${path}.badge.text must be a string`);
    invariant(badge.visible === undefined || typeof badge.visible === 'boolean', 'INVALID_TILE_BADGE', `${path}.badge.visible must be boolean`);
    if (badge.position !== undefined) invariant(
      ['top-right', 'top-left', 'bottom-right', 'bottom-left'].includes(badge.position),
      'INVALID_TILE_BADGE', `${path}.badge.position is not supported`);
    if (badge.variant !== undefined) invariant(
      ['soft', 'solid', 'outline', 'plain'].includes(badge.variant),
      'INVALID_TILE_BADGE', `${path}.badge.variant is not supported`);
    if (badge.opacity !== undefined) invariant(Number.isFinite(badge.opacity) && badge.opacity >= 0 && badge.opacity <= 1,
      'INVALID_TILE_BADGE', `${path}.badge.opacity must be between 0 and 1`);
  }
  validateImage(value.backgroundImage, 'backgroundImage');
  validateImage(value.foregroundImage, 'foregroundImage');
}
