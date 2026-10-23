/** This file only validates M0 types. It does not run or render a table. */
import type { GridItem, TableOptions, TileVisual, ThemeDefinition, LayoutStrategy, CollectionDefinition } from '../src/index.js';
import chemistrySampleJson from './chemistry-sample.json' with { type: 'json' };
import { portfolioItems, portfolioCategories } from './portfolio-data.js';

/** Your current portfolio: preserve explicit symbols and 12/page. */
export const portfolioOptions = {
  items: portfolioItems,
  categories: portfolioCategories,
  layout: 'auto-grid',
  layoutOptions: {
    columns: 4, rows: 3, overflow: 'paginate',
    columnGapPx: 7, rowGapPx: 7,
    breakpoints: [
      { minWidthPx: 0, columns: 2, rows: 6 },
      { minWidthPx: 680, columns: 4, rows: 3 },
    ],
  },
  theme: 'classic-minimal',
  tile: { minSizePx: 96, maxSizePx: 96, gapPx: 7, aspectRatio: 1, symbolStrategy: 'first-two' },
  browser: {
    searchable: true,
    categoryFilter: true,
    pagination: 'pages',
    pageSize: 12,
    allowFullscreen: true,
    showFeaturedPreview: true,
    showMediaGallery: true,
  },
  initialSelectedId: '@blcklab/sekai64',
} satisfies TableOptions<(typeof portfolioItems)[number]>;

/** Both omitted data and explicit [] yield an empty collection. */
export const emptyByDefault = {} satisfies TableOptions;

/** An optional JSON dataset is passed explicitly; never injected by the library. */
export const chemistryIllustration = {
  ...chemistrySampleJson,
  schemaVersion: 1,
  layout: 'positioned',
  layoutOptions: { ...chemistrySampleJson.layoutOptions, overflow: 'error' as const },
} satisfies CollectionDefinition;
export const chemistryOptions = chemistryIllustration satisfies TableOptions;

/** Explicit [] also means empty state; never replaced by chemistry. */
export const intentionallyEmpty = {
  items: [] as readonly GridItem[],
  layout: 'auto-grid',
} satisfies TableOptions;

/** Tiles are reusable beyond BLCKLAB; the core doesn't know the image subject. */
export const lunaArtwork = {
  accent: '#A293F0',
  material: 'glass',
  fallback: 'symbol',
  appearance: 'artwork',
  layers: [
    { kind: 'shape', shape: 'circle', color: '#C9BEFC', opacity: 0.15, scale: 1.1, zIndex: 0 },
    { kind: 'image', src: '/assets/luna.png', decorative: true, fit: 'contain', anchor: 'center', scale: 0.85, zIndex: 1 },
    { kind: 'symbol', opacity: 0.85, anchor: 'bottom-left', scale: 0.4, zIndex: 2 },
  ],
} satisfies TileVisual;

export const userTheme = {
  id: 'my-glass',
  extends: 'premium-glass',
  light: {
    background: '#F6F8FC',
    surface: 'rgba(255,255,255,0.34)',
    text: '#141827',
    accent: '#8A70EC',
    glass: { blurPx: 18, saturation: 1.2, tintOpacity: 0.28, borderOpacity: 0.5 },
  },
  dark: {
    surface: 'rgba(255,255,255,0.06)',
    text: '#F6F8FF',
    glass: { blurPx: 18, tintOpacity: 0.12 },
  },
} satisfies ThemeDefinition;

/** Custom named layouts are pluggable, not hardcoded core branches. */
export const namedLayout: LayoutStrategy = {
  id: 'album-shelf',
  calculate({ items }) {
    return {
      placements: Object.fromEntries(items.map((item, i) => [item.id, { row: Math.floor(i / 6) + 1, column: i % 6 + 1 }])),
      columnCount: 6,
      rowCount: Math.ceil(items.length / 6),
    };
  },
};

/** All geometry is declarative. M1/M2 implement these contracts. */
export const dynamicAutoGrid = {
  items: portfolioItems,
  layout: 'auto-grid',
  layoutOptions: {
    columns: 'auto',
    rows: 'auto',
    minColumns: 1,
    maxColumns: 8,
    columnGapPx: 8,
    rowGapPx: 8,
    breakpoints: [
      { minWidthPx: 0, columns: 2 },
      { minWidthPx: 640, columns: 4 },
      { minWidthPx: 1100, columns: 6 },
    ],
  },
} satisfies TableOptions<(typeof portfolioItems)[number]>;

/** Exactly 4 by 3 visible slots, with excess items placed on further pages. */
export const fixedFourByThree = {
  items: portfolioItems,
  layout: 'auto-grid',
  layoutOptions: {
    columns: 4,
    rows: 3,
    flow: 'row',
    overflow: 'paginate',
    columnGapPx: 7,
    rowGapPx: 7,
  },
  browser: { pagination: 'pages', pageSize: 12 },
} satisfies TableOptions<(typeof portfolioItems)[number]>;

/** Custom aspect/area spans are independent of chemistry positions. */
export const customItemWithSpan = {
  id: 'featured-album',
  label: 'Featured album',
  span: { columnSpan: 2, rowSpan: 2 },
} satisfies GridItem;

/** Runtime updates will be: controller.updateOptions({ layoutOptions: { columns: 5, rows: 3 } }). */
