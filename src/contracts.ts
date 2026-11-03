/**
 * BLCKLAB Tessiox — framework-independent public contracts.
 * Shared by the headless engine and optional Vanilla renderer.
 * DOM, Vue and chemistry are explicitly not dependencies of the headless core.
 */

export type ItemId = string;
export type GridMode = 'auto-grid' | 'positioned' | (string & {}); // additional layouts register explicitly
export type GridCount = number | 'auto';
export type SymbolStrategy = 'first-two' | 'smart-two' | 'initials' | 'none' | (string & {});
export type Point = { readonly x: number; readonly y: number };
export type Anchor = 'center' | 'top' | 'bottom' | 'left' | 'right' |
  'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
export type ObjectFit = 'contain' | 'cover' | 'fill' | 'none';
export type VisualBlend = 'normal' | 'multiply' | 'screen' | 'overlay' | 'soft-light';

/** Order is preserved; positions are only used when a layout supports them. */
export interface GridSpan {
  readonly rowSpan?: number; // positive integer; for auto-placement layouts
  readonly columnSpan?: number; // positive integer; for auto-placement layouts
}

export interface GridPosition {
  readonly row: number; // one-based
  readonly column: number; // one-based
  readonly rowSpan?: number;
  readonly columnSpan?: number;
  readonly region?: string;
}

/** Optional GIF playback preferences. A speed of 1 uses natural timing.
 * Valid speeds are clamped to 0.25..4 by the Vanilla renderer.
 * Without controls, ordinary GIF images still use native browser rendering.
 */
export interface AnimationOptions {
  readonly mode?: 'auto' | 'play' | 'pause';
  readonly speed?: number;
  readonly controls?: boolean;
  readonly respectReducedMotion?: boolean;
}

export interface LayerBase {
  readonly id?: string;
  readonly anchor?: Anchor;
  readonly opacity?: number; // 0 .. 1; validated at runtime
  readonly scale?: number; // positive finite, validated at runtime
  readonly offset?: Point; // fractional tile-space coordinates
  readonly rotationDeg?: number;
  readonly blend?: VisualBlend;
  readonly zIndex?: number;
}

export interface ImageLayer extends LayerBase {
  readonly kind: 'image';
  readonly src: string; // relative or explicitly approved HTTPS/data asset URL
  readonly alt?: string; // required by renderer when semantically meaningful
  readonly fit?: ObjectFit;
  readonly decorative?: boolean;
  readonly animated?: boolean; // use for GIF URLs without a .gif suffix
  readonly animation?: AnimationOptions;
}

export interface SymbolLayer extends LayerBase {
  readonly kind: 'symbol';
  readonly text?: string; // omission means resolved item's generated/explicit symbol
  readonly fontWeight?: number;
}

export interface IconLayer extends LayerBase {
  readonly kind: 'icon';
  readonly name: string; // resolved by registered icon provider, not baked into core
  readonly decorative?: boolean;
}

export interface ShapeLayer extends LayerBase {
  readonly kind: 'shape';
  readonly shape: 'circle' | 'square' | 'ring' | 'pill';
  readonly color?: string;
}

export type VisualLayer = ImageLayer | SymbolLayer | IconLayer | ShapeLayer;

/** Direction names describe the dividing line: vertical = left/right zones. */
export interface TileSplit {
  readonly direction?: 'vertical' | 'horizontal';
  readonly ratio?: readonly [number, number]; // positive proportions; normalized to 100%
  readonly divider?: boolean;
}

/** Independent decorative image. Does not replace or hide the acronym. */
export interface TileImage {
  readonly src: string;
  readonly animated?: boolean;
  readonly animation?: AnimationOptions;
  readonly alt?: string;
  readonly opacity?: number;
  readonly fit?: ObjectFit;
  readonly position?: Anchor;
  readonly scale?: number;
  readonly rotationDeg?: number;
  readonly blend?: VisualBlend;
}

/** Optional presentation controls; sanitized by the browser renderer. */
export interface TileTextStyle {
  readonly visible?: boolean;
  readonly opacity?: number; // 0..1
  readonly fontFamily?: string;
  readonly fontSize?: string; // CSS length or clamp(), validated
  readonly fontWeight?: number | string;
  readonly fontStyle?: 'normal' | 'italic';
  readonly letterSpacing?: string;
  readonly lineHeight?: string | number;
  readonly textTransform?: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  readonly color?: string;
  readonly textAlign?: 'left' | 'center' | 'right';
  readonly gradientText?: { readonly from: string; readonly to: string; readonly angleDeg?: number };
}

/** Optional non-interactive corner label. Independent of the `badge` tile variant.
 * Style defaults can be supplied globally via `tile.badge` and overridden per item.
 */
export interface TileBadge {
  readonly text?: string; // e.g. NEW, BETA, DEMO, LIVE
  readonly visible?: boolean;
  readonly position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  readonly variant?: 'soft' | 'solid' | 'outline' | 'plain';
  readonly color?: string; // Accent color; defaults to the item's accent
  readonly textColor?: string; // Optional text color override (useful for solid badges)
  readonly backgroundColor?: string;
  readonly borderColor?: string;
  readonly opacity?: number; // 0..1
  readonly fontFamily?: string;
  readonly fontSize?: string; // validated CSS size
  readonly fontWeight?: number | string;
  readonly letterSpacing?: string;
}

export interface TileTypography {
  readonly symbol?: TileTextStyle;
  readonly title?: TileTextStyle;
  readonly subtitle?: TileTextStyle;
  readonly meta?: TileTextStyle;
}

export interface TileText {
  readonly showNumber?: boolean;
  readonly showSymbol?: boolean;
  readonly showLabel?: boolean;
  readonly showCategory?: boolean;
  readonly subtitle?: string;
  readonly symbolSize?: 'sm' | 'md' | 'lg';
}
export type TileVariant = 'classic' | 'split' | 'stacked' | 'symbol-only' |
  'hero' | 'badge' | 'illustrated';
export type TileMaterial = 'inherit' | 'flat' | 'soft' | 'glass' |
  'frosted' | 'outlined' | 'elevated';

export interface TileVisual {
  readonly accent?: string; // CSS color, resolved and sanitized by renderer
  readonly background?: string; // theme token name or validated CSS color
  readonly material?: TileMaterial;
  readonly glass?: GlassMaterial; // per-item overrides for optional glass tokens
  readonly symbolStrategy?: SymbolStrategy;
  readonly variant?: TileVariant;
  readonly split?: TileSplit;
  readonly typography?: TileTypography; // independent symbol, label, metadata and subtitle controls
  readonly badge?: TileBadge; // optional corner label; also accepts global tile defaults
  readonly backgroundImage?: TileImage; // subtle watermark, independent from symbol
  readonly foregroundImage?: TileImage; // art-first icon; falls back to symbol
  readonly text?: TileText;
  readonly layers?: readonly VisualLayer[];
  readonly fallback?: 'symbol' | 'placeholder' | 'hide';
  readonly appearance?: 'standard' | 'logo' | 'artwork' | (string & {});
}

export interface ItemLink {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly external?: boolean;
}

export interface ItemMedia {
  readonly id: string;
  readonly kind: 'image' | 'video' | 'custom';
  readonly src?: string;
  readonly animated?: boolean;
  readonly alt?: string;
  readonly caption?: string;
  readonly rendererId?: string; // for kind=custom; implementation provided by adapter
}

/**
 * Universal item. No software-specific or chemistry-specific fields are required.
 * Higher-level application data may live in metadata.
 */
export interface GridItem<Metadata = Record<string, unknown>> {
  readonly id: ItemId; // unique, stable, nonempty
  readonly label: string; // human-facing name
  readonly symbol?: string; // explicit override, e.g. Sekai64 => Sk
  readonly number?: number | string;
  readonly description?: string;
  readonly categoryIds?: readonly string[];
  readonly tags?: readonly string[];
  readonly position?: GridPosition;
  readonly span?: GridSpan; // for auto-grid; positioned layouts use position.rowSpan/columnSpan
  readonly visual?: TileVisual;
  readonly media?: readonly ItemMedia[];
  readonly links?: readonly ItemLink[];
  readonly disabled?: boolean;
  readonly metadata?: Metadata;
}

export interface Category {
  readonly id: string;
  readonly label: string;
  readonly accent?: string;
  readonly parentId?: string;
  readonly sortOrder?: number;
  readonly metadata?: Readonly<Record<string, unknown>>;
}

export interface QueryState {
  readonly text: string;
  readonly categoryIds: readonly string[];
  /** any = union of categories, all = intersection. */
  readonly categoryMatch?: 'any' | 'all';
  /** All selected tags must match. */
  readonly tagIds?: readonly string[];
  readonly page: number; // zero-based
  readonly pageSize: number; // positive integer
  readonly orderBy?: string;
  readonly direction?: 'asc' | 'desc';
}

export interface ItemPage<T extends GridItem = GridItem> {
  readonly items: readonly T[];
  readonly total?: number; // may be unknown in streaming/sliced sources
  readonly hasMore?: boolean;
}

/** Optional data connector. Core never calls fetch or reads global credentials. */
export interface DataSource<T extends GridItem = GridItem> {
  readonly id: string;
  load(query: QueryState, signal: AbortSignal): Promise<ItemPage<T>>;
  subscribe?(notify: (reason: 'changed' | 'invalidated') => void): () => void;
}

export interface TableState {
  readonly selectedId: ItemId | null; // committed selection
  readonly previewId: ItemId | null; // transient, e.g. hover/focus
  readonly resolvedPreviewId: ItemId | null; // previewId ?? selectedId
  readonly query: QueryState;
  readonly activeCategoryId: string | null;
  readonly catalogOpen: boolean;
  readonly status: 'idle' | 'loading' | 'ready' | 'empty' | 'error';
  readonly error: string | null;
}

/** Container-width overrides, evaluated in ascending order; last matching minWidthPx wins. */
export interface LayoutBreakpoint {
  readonly minWidthPx: number; // finite, >= 0; unique across breakpoints
  readonly columns?: GridCount;
  readonly rows?: GridCount;
}

/**
 * All grid dimensions belong to data/configuration, never to a particular dataset.
 * columns/rows omitted or 'auto' => calculate using container and content.
 * A positive integer sets the requested count; a fixed row count can overflow
 * according to 'extend' (default), 'paginate', or 'error'. No items are discarded.
 */
export interface LayoutOptions {
  readonly columns?: GridCount;
  readonly rows?: GridCount;
  readonly minColumns?: number;
  readonly maxColumns?: number;
  readonly flow?: 'row' | 'column'; // auto-grid packing order
  readonly columnGapPx?: number;
  readonly rowGapPx?: number;
  readonly overflow?: 'extend' | 'paginate' | 'error';
  readonly breakpoints?: readonly LayoutBreakpoint[];
}

export interface LayoutContext<T extends GridItem = GridItem> {
  readonly items: readonly T[];
  readonly availableWidth: number; // CSS pixels; caller supplies in headless mode
  readonly availableHeight?: number; // optional container measurement
  readonly minimumTileWidth: number;
  readonly gap: number; // fallback when row/column gaps are omitted
  readonly columns?: number;
  readonly region?: string;
  readonly layoutOptions?: LayoutOptions;
}

export interface LayoutResult {
  readonly placements: Readonly<Record<ItemId, GridPosition>>;
  readonly columnCount: number;
  readonly rowCount: number;
}

/** A layout plugin is pure and receives all inputs explicitly. */
export interface LayoutStrategy<T extends GridItem = GridItem> {
  readonly id: string;
  calculate(context: LayoutContext<T>): LayoutResult;
}

export interface GlassMaterial {
  readonly blurPx?: number; // progressive enhancement; fallback must work
  readonly saturation?: number;
  readonly tintOpacity?: number;
  readonly highlightOpacity?: number;
  readonly borderOpacity?: number;
  readonly shadowStrength?: number;
}

export interface ThemeTokens {
  readonly fontFamily?: string;
  readonly text?: string;
  readonly textMuted?: string;
  readonly surface?: string;
  readonly background?: string;
  readonly border?: string;
  readonly accent?: string;
  readonly radiusPx?: number;
  readonly gapPx?: number;
  readonly tileSizePx?: number;
  readonly glass?: GlassMaterial;
  readonly motionMs?: number;
}

export interface ThemeDefinition {
  readonly id: string;
  readonly extends?: string;
  readonly light: ThemeTokens;
  readonly dark?: ThemeTokens;
}

export type ThemeSelection = 'auto' | 'classic-minimal' | 'premium-glass' |
  'dark-premium' | 'soft-aesthetic' | (string & {}) | ThemeDefinition;

export interface BrowserOptions {
  readonly searchable?: boolean;
  readonly categoryFilter?: boolean;
  readonly categoryMode?: 'single' | 'multiple';
  readonly tagFilter?: boolean;
  readonly sortable?: boolean;
  readonly pagination?: 'none' | 'pages' | 'virtual';
  readonly pageSize?: number;
  readonly allowFullscreen?: boolean;
  readonly showFeaturedPreview?: boolean;
  readonly showMediaGallery?: boolean;
}

export interface TileOptions {
  readonly minSizePx?: number;
  readonly maxSizePx?: number;
  readonly aspectRatio?: number;
  readonly gapPx?: number;
  readonly symbolStrategy?: SymbolStrategy;
  readonly appearance?: 'standard' | 'logo' | 'artwork';
  readonly imageFallback?: 'symbol' | 'placeholder' | 'hide';
  readonly variant?: TileVariant;
  readonly material?: TileMaterial;
  readonly glass?: GlassMaterial;
  readonly split?: TileSplit;
  readonly backgroundImage?: TileImage;
  readonly foregroundImage?: TileImage;
  readonly typography?: TileTypography;
  readonly badge?: TileBadge;
  readonly text?: TileText;
}

/**
 * Portable, declarative dataset/document contract. It is intentionally JSON-safe:
 * app callbacks or registered layout functions are not stored inside JSON.
 * This is independent of the rendering engine and has no domain-specific fields.
 */
export interface CollectionDefinition<T extends GridItem = GridItem> {
  readonly schemaVersion: 1;
  readonly id: string;
  readonly label: string;
  readonly description?: string;
  readonly items: readonly T[];
  readonly categories?: readonly Category[];
  readonly layout?: GridMode;
  readonly layoutOptions?: LayoutOptions;
  readonly theme?: ThemeSelection;
  readonly tile?: TileOptions;
  readonly browser?: BrowserOptions;
  readonly animation?: AnimationOptions; // Vanilla renderer-only, ignored by the headless engine
  readonly metadata?: Readonly<Record<string, unknown>>;
}

export interface TableOptions<T extends GridItem = GridItem> {
  /** Omitted items and source => an intentional empty collection, never sample data. */
  readonly items?: readonly T[];
  /** Mutually exclusive with `items`, even if `items` is empty. */
  readonly source?: DataSource<T>;
  readonly categories?: readonly Category[];
  readonly layout?: GridMode;
  readonly layoutOptions?: LayoutOptions;
  readonly theme?: ThemeSelection;
  readonly tile?: TileOptions;
  readonly browser?: BrowserOptions;
  readonly initialSelectedId?: ItemId | null;
  readonly selectionFallback?: 'none' | 'first-visible';
  readonly previewOnHover?: boolean;
  readonly previewOnFocus?: boolean;
  readonly initialCategoryId?: string | null;
  readonly initialQuery?: Partial<QueryState>;
  readonly locale?: string;
  readonly onEvent?: (event: TableEvent<T>) => void;
}

export type TableEvent<T extends GridItem = GridItem> =
  | { readonly type: 'select'; readonly id: ItemId | null; readonly item: T | null; readonly source: 'pointer' | 'keyboard' | 'programmatic' }
  | { readonly type: 'preview'; readonly id: ItemId | null; readonly item: T | null }
  | { readonly type: 'query'; readonly query: QueryState }
  | { readonly type: 'catalog'; readonly open: boolean }
  | { readonly type: 'data'; readonly items: readonly T[]; readonly total?: number }
  | { readonly type: 'error'; readonly code: string; readonly message: string }
  | { readonly type: 'status'; readonly status: TableState['status'] }
  | { readonly type: 'config'; readonly reason: 'theme' | 'layout' | 'options' | 'categories' };

/** Pure layout computation returns one requested page of positioned or auto-flow items. */
export interface GridView<T extends GridItem = GridItem> {
  readonly items: readonly T[];
  readonly layout: LayoutResult;
  readonly page: number;
  readonly pageCount: number | null; // null for sources with unknown total
  readonly totalItems: number | null;
  readonly filteredItems: number | null;
  readonly hasMore: boolean;
  readonly categoryCounts: Readonly<Record<string, number>>;
  readonly tagCounts: Readonly<Record<string, number>>;
}

export interface Viewport {
  readonly width: number;
  readonly height?: number;
  readonly minTileWidth?: number;
  readonly gap?: number;
}

/** Resolved token object. Core intentionally does not access prefers-color-scheme. */
export interface ResolvedTheme {
  readonly id: string;
  readonly mode: 'light' | 'dark';
  readonly tokens: ThemeTokens;
}

/** Headless public controller; implementations must not depend on Vue or DOM. */
export interface GridController<T extends GridItem = GridItem> {
  getState(): Readonly<TableState>;
  getItems(): readonly T[];
  getCategories(): readonly Category[];
  getView(viewport: Viewport): GridView<T>;
  getResolvedSymbol(item: T): string;
  resolveTheme(mode?: 'light' | 'dark'): ResolvedTheme;
  refresh(): Promise<void>;
  setItems(items: readonly T[]): void;
  setSource(source: DataSource<T> | null): Promise<void>;
  setSelectedId(id: ItemId | null): void;
  updateOptions(options: Partial<Omit<TableOptions<T>, 'items' | 'source' | 'onEvent'>>): void;
  setTheme(theme: ThemeSelection): void;
  setLayout(layout: GridMode): void;
  setPreviewId(id: ItemId | null): void;
  setQuery(query: Partial<QueryState>): void;
  setCategory(id: string | null): void;
  setCatalogOpen(open: boolean): void;
  registerLayout(layout: LayoutStrategy<T>): () => void;
  registerSymbolStrategy(id: string, resolver: (label: string, locale?: string) => string): () => void;
  registerTheme(theme: ThemeDefinition): () => void;
  subscribe(listener: (state: Readonly<TableState>, event: TableEvent<T>) => void): () => void;
  destroy(): void;
}
