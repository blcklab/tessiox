import type { GridItem, GridPosition, LayoutContext, LayoutOptions, LayoutResult, LayoutStrategy, Viewport } from '../contracts.js';
import { finiteNonnegative, invariant, positiveInt, ElementGridError } from './errors.js';
import { validateLayoutOptions } from './validate.js';

type Counts = { columns: number; rows: number | null; overflow: NonNullable<LayoutOptions['overflow']>; flow: 'row' | 'column' };

type Packed<T extends GridItem> = { items: T[]; result: LayoutResult; remaining: number };

export function resolveCounts(context: LayoutContext): Counts {
  const o = validateLayoutOptions(context.layoutOptions);
  finiteNonnegative(context.availableWidth, 'availableWidth');
  if (context.availableHeight !== undefined) finiteNonnegative(context.availableHeight, 'availableHeight');
  invariant(Number.isFinite(context.minimumTileWidth) && context.minimumTileWidth > 0, 'INVALID_TILE', 'minimumTileWidth must be positive');
  finiteNonnegative(context.gap, 'gap');
  const matching = o?.breakpoints?.filter(b => b.minWidthPx <= context.availableWidth).at(-1);
  const columns = matching?.columns ?? o?.columns ?? 'auto';
  const rows = matching?.rows ?? o?.rows ?? 'auto';
  const gap = o?.columnGapPx ?? context.gap;
  const autoColumns = Math.max(1, Math.floor((context.availableWidth + gap) / (context.minimumTileWidth + gap)));
  const ncols = columns === 'auto' ? Math.min(o?.maxColumns ?? Infinity, Math.max(o?.minColumns ?? 1, autoColumns)) : columns;
  positiveInt(ncols, 'resolved columns');
  if (o?.minColumns !== undefined) invariant(ncols >= o.minColumns, 'INVALID_LAYOUT', 'Resolved columns below minColumns');
  if (o?.maxColumns !== undefined) invariant(ncols <= o.maxColumns, 'INVALID_LAYOUT', 'Resolved columns above maxColumns');
  if (rows !== 'auto') positiveInt(rows, 'resolved rows');
  return { columns: ncols, rows: rows === 'auto' ? null : rows, overflow: o?.overflow ?? 'extend', flow: o?.flow ?? 'row' };
}

/** Pure row-major/column-major ordered packer. Returns a prefix; never mutates input. */
function pack<T extends GridItem>(items: readonly T[], columns: number, rows: number | null, flow: 'row' | 'column', maxItems = Infinity): Packed<T> {
  const placements: Record<string, GridPosition> = Object.create(null) as Record<string, GridPosition>;
  const occupied = new Set<string>();
  const page: T[] = [];
  let position = 0;
  let usedRows = 0;
  const maxRows = rows ?? Infinity;
  // Column-major needs a finite cycling row count. With auto rows, choose enough rows
  // for content area, and re-run with more if spans fragment that candidate grid.
  const effectiveRows = flow === 'column' ? (rows ?? Math.max(1, Math.ceil(items.reduce((n, it) => n + (it.span?.rowSpan ?? 1) * (it.span?.columnSpan ?? 1), 0) / columns))) : rows;
  const cell = (r: number, c: number): string => `${r}:${c}`;
  for (const item of items) {
    if (page.length >= maxItems) break;
    const rspan = item.span?.rowSpan ?? 1;
    const cspan = item.span?.columnSpan ?? 1;
    positiveInt(rspan, `${item.id}.rowSpan`);
    positiveInt(cspan, `${item.id}.columnSpan`);
    invariant(cspan <= columns, 'ITEM_TOO_WIDE', `${item.id} spans ${cspan} columns, but only ${columns} exist`);
    if (rows !== null) invariant(rspan <= rows, 'ITEM_TOO_TALL', `${item.id} spans ${rspan} rows, but only ${rows} exist`);
    let placed = false;
    // Advance monotonically: stable order, predictable non-dense placement.
    const maxProbes = flow === 'column' && effectiveRows !== null ? (effectiveRows * columns) : Infinity;
    while (position < maxProbes) {
      const r = flow === 'row' ? Math.floor(position / columns) : position % (effectiveRows ?? 1);
      const c = flow === 'row' ? position % columns : Math.floor(position / (effectiveRows ?? 1));
      if (r + rspan > maxRows || c + cspan > columns) {
        if (rows !== null && r + rspan > rows) break;
        position++;
        continue;
      }
      let fits = true;
      for (let dr = 0; dr < rspan && fits; dr++) {
        for (let dc = 0; dc < cspan; dc++) if (occupied.has(cell(r + dr, c + dc))) { fits = false; break; }
      }
      if (fits) {
        for (let dr = 0; dr < rspan; dr++) for (let dc = 0; dc < cspan; dc++) occupied.add(cell(r + dr, c + dc));
        placements[item.id] = { row: r + 1, column: c + 1, rowSpan: rspan, columnSpan: cspan };
        page.push(item);
        usedRows = Math.max(usedRows, r + rspan);
        position++;
        placed = true;
        break;
      }
      position++;
    }
    if (!placed) break;
  }
  return {
    items: page,
    result: { placements, columnCount: columns, rowCount: Math.max(rows ?? 0, usedRows) },
    remaining: items.length - page.length,
  };
}

function packFlexible<T extends GridItem>(items: readonly T[], counts: Counts, maxItems = Infinity): Packed<T> {
  if (counts.flow === 'row') return pack(items, counts.columns, counts.rows, counts.flow, maxItems);
  if (counts.rows !== null) return pack(items, counts.columns, counts.rows, counts.flow, maxItems);
  // Search smallest row budget that fits the requested prefix in column-major order.
  const prefix = items.slice(0, maxItems);
  const sum = prefix.reduce((n, i) => n + (i.span?.rowSpan ?? 1) * (i.span?.columnSpan ?? 1), 0);
  let rows = Math.max(1, Math.ceil(sum / counts.columns), ...prefix.map(i => i.span?.rowSpan ?? 1));
  while (true) {
    const result = pack(items, counts.columns, rows, 'column', maxItems);
    if (result.items.length === prefix.length) return result;
    rows++;
    invariant(rows < sum + prefix.length + 2, 'INVALID_LAYOUT', 'Unable to place items in column flow');
  }
}

/** Throws on collision, gaps are preserved as intentional grid holes. */
export function positionedLayout<T extends GridItem>(context: LayoutContext<T>): LayoutResult {
  const o = validateLayoutOptions(context.layoutOptions);
  invariant(o?.overflow !== 'paginate', 'INVALID_LAYOUT', 'Positioned layout does not support automatic pagination');
  const positions = context.items.map(item => {
    invariant(item.position !== undefined, 'MISSING_POSITION', `Item ${item.id} requires position`);
    const p = item.position;
    positiveInt(p.row, `${item.id}.row`);
    positiveInt(p.column, `${item.id}.column`);
    const rspan = p.rowSpan ?? 1, cspan = p.columnSpan ?? 1;
    positiveInt(rspan, `${item.id}.rowSpan`);
    positiveInt(cspan, `${item.id}.columnSpan`);
    return { item, p, rspan, cspan };
  });
  const maxCol = Math.max(1, ...positions.map(({p,cspan}) => p.column + cspan - 1));
  const maxRow = Math.max(0, ...positions.map(({p,rspan}) => p.row + rspan - 1));
  const counts = resolveCounts(context);
  const columns = (o?.columns === 'auto' || o?.columns === undefined) && !o?.breakpoints?.some(b => b.minWidthPx <= context.availableWidth && b.columns !== undefined)
    ? maxCol : counts.columns;
  const rows = counts.rows ?? maxRow;
  const placed: Record<string, GridPosition> = Object.create(null) as Record<string, GridPosition>;
  const filled = new Set<string>();
  for (const {item,p,rspan,cspan} of positions) {
    invariant(p.column + cspan - 1 <= columns && p.row + rspan - 1 <= rows, 'OUT_OF_BOUNDS', `${item.id} exceeds positioned grid bounds`);
    for (let r = p.row; r < p.row + rspan; r++) for (let c = p.column; c < p.column + cspan; c++) {
      const key = `${r}:${c}`;
      invariant(!filled.has(key), 'LAYOUT_COLLISION', `${item.id} collides at row ${r}, column ${c}`);
      filled.add(key);
    }
    placed[item.id] = { ...p };
  }
  return { placements: placed, columnCount: columns, rowCount: rows };
}

export const autoGridStrategy: LayoutStrategy = {
  id: 'auto-grid',
  calculate(context) {
    const counts = resolveCounts(context);
    // The direct strategy preserves all items for extend; paging requires paginateAutoGrid.
    if (counts.rows !== null && counts.overflow === 'error') {
      const filled = pack(context.items, counts.columns, counts.rows, counts.flow);
      invariant(!filled.remaining, 'GRID_OVERFLOW', 'Items exceed fixed grid capacity');
      return filled.result;
    }
    if (counts.rows !== null && counts.overflow === 'paginate') {
      throw new ElementGridError('PAGINATION_REQUIRED', 'Use paginateAutoGrid to calculate a page of a bounded grid');
    }
    return packFlexible(context.items, { ...counts, rows: null }).result;
  },
};
export const positionedStrategy: LayoutStrategy = { id: 'positioned', calculate: positionedLayout };

/** Computes every page deterministically. Supports item spans and page-size limits. */
export function paginateAutoGrid<T extends GridItem>(context: LayoutContext<T>, page: number, pageSize: number | null, pagination: boolean): {
  readonly pageItems: readonly T[];
  readonly layout: LayoutResult;
  readonly pageCount: number;
  readonly currentPage: number;
} {
  const counts = resolveCounts(context);
  const bounded = counts.rows !== null && counts.overflow === 'paginate';
  invariant(!bounded || pagination, 'PAGINATION_REQUIRED', 'overflow=paginate requires browser.pagination=pages');
  if (counts.overflow === 'error' && counts.rows !== null) {
    const p = pack(context.items, counts.columns, counts.rows, counts.flow);
    invariant(p.remaining === 0, 'GRID_OVERFLOW', 'Items exceed fixed grid capacity');
  }
  if (!pagination && !bounded) {
    const single = packFlexible(context.items, { ...counts, rows: counts.overflow === 'extend' ? null : counts.rows });
    const result = { ...single.result, rowCount: Math.max(counts.rows ?? 0, single.result.rowCount) };
    return { pageItems: single.items, layout: result, pageCount: context.items.length ? 1 : 0, currentPage: 0 };
  }
  const pages: Packed<T>[] = [];
  let rest = context.items;
  if (!rest.length) return { pageItems: [], layout: { placements: {}, columnCount: counts.columns, rowCount: counts.rows ?? 0 }, pageCount: 0, currentPage: 0 };
  while (rest.length) {
    const packed = packFlexible(rest, { ...counts, rows: bounded ? counts.rows : null }, pageSize ?? Infinity);
    if (!bounded && counts.rows !== null) packed.result = { ...packed.result, rowCount: Math.max(counts.rows, packed.result.rowCount) };
    invariant(packed.items.length > 0, 'GRID_OVERFLOW', `First remaining item cannot fit in page grid`);
    pages.push(packed);
    rest = rest.slice(packed.items.length);
  }
  const currentPage = Math.min(page, pages.length - 1);
  const found = pages[currentPage]!;
  return { pageItems: found.items, layout: found.result, pageCount: pages.length, currentPage };
}

export function contextFromViewport<T extends GridItem>(items: readonly T[], viewport: Viewport, opts?: LayoutOptions, tileWidth = 96, gap = 8): LayoutContext<T> {
  finiteNonnegative(viewport.width, 'viewport.width');
  const context: LayoutContext<T> = {
    items,
    availableWidth: viewport.width,
    minimumTileWidth: viewport.minTileWidth ?? tileWidth,
    gap: viewport.gap ?? gap,
    ...(viewport.height !== undefined ? { availableHeight: viewport.height } : {}),
    ...(opts !== undefined ? { layoutOptions: opts } : {}),
  };
  return context;
}
