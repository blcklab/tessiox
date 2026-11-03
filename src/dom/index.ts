/** M2 Vanilla DOM adapter. No DOM code is imported by the headless root entry. */
import type {
  BrowserOptions, GridController, GridItem, GridPosition, GridView, ImageLayer, ItemId,
  TableOptions, ThemeSelection, ThemeTokens, TileVisual, TileOptions, TileImage, TileText, TileSplit, VisualLayer, TileTypography, TileTextStyle, TileBadge, AnimationOptions,
} from '../contracts.js';
import { createGridController, type HeadlessGridController } from '../core/controller.js';
import { GifPlayer, isGifAsset, normalizedSpeed } from './gif-player.js';

export type ColorMode = 'auto' | 'light' | 'dark';
export interface ElementGridDOMOptions<T extends GridItem = GridItem> extends TableOptions<T> {
  /** Plain visible heading, independent of the data's domain. */
  readonly title?: string;
  readonly colorMode?: ColorMode;
  /** Optional animated GIF controls and prefers-reduced-motion handling. */
  readonly animation?: AnimationOptions;
  readonly className?: string;
  readonly emptyMessage?: string;
  readonly showToolbar?: boolean;
  /** Only tile cells (no internal heading, toolbar, pager or featured panel). */
  readonly display?: 'browser' | 'tiles';
  /** Stack preview under grid or create a featured preview beside the table. */
  readonly presentation?: 'stacked' | 'split';
  /** App-provided safe DOM content for a featured item (never serialized into JSON). */
  readonly renderPreview?: (item: T) => Node | null;
  /** App-provided safe DOM content inside a tile, instead of the standard visual layers. */
  readonly renderTile?: (item: T) => Node | null;
  /** Optional icon provider: prevents coupling to an icon package. */
  readonly renderIcon?: (name: string) => Node | null;
}
export interface ElementGridDOM<T extends GridItem = GridItem> {
  readonly element: HTMLElement;
  readonly controller: GridController<T>;
  setItems(items: readonly T[]): void;
  setTheme(theme: ThemeSelection): void;
  setColorMode(mode: ColorMode): void;
  setAnimationPlayback(mode: 'auto' | 'play' | 'pause'): void;
  setAnimationSpeed(speed: number): void;
  updateOptions(patch: Partial<Omit<ElementGridDOMOptions<T>, 'items' | 'source' | 'onEvent'>>): void;
  refresh(): void;
  destroy(): void;
}

type E = HTMLElement;
const css = (element: HTMLElement, name: string, value: string) => element.style.setProperty(name, value);
const div = (name: string): HTMLDivElement => { const e = document.createElement('div'); e.className = name; return e; };
const text = (name: string, content: string): HTMLSpanElement => { const e = document.createElement('span'); e.className = name; e.textContent = content; return e; };
const button = (name: string, label: string): HTMLButtonElement => { const e = document.createElement('button'); e.type = 'button'; e.className = name; e.textContent = label; return e; };
const safeColor = (input?: string): string | null => input && typeof CSS !== 'undefined' && CSS.supports('color', input) ? input : null;
const safeFont = (input?: string): string | null => input && typeof CSS !== 'undefined' && CSS.supports('font-family', input) ? input : null;
const safeCSS = (name: string, value?: string): string | null => value && typeof CSS !== 'undefined' && CSS.supports(name, value) ? value : null;
/** Whitelist concrete text declarations instead of injecting arbitrary style objects. */
function styleText(node: E, style?: TileTextStyle): void {
  if (!style) return;
  if (style.visible === false) node.hidden = true;
  if (style.opacity !== undefined && Number.isFinite(style.opacity)) node.style.opacity = String(Math.max(0, Math.min(1, style.opacity)));
  if (style.fontFamily) { const value = safeFont(style.fontFamily); if (value) node.style.fontFamily = value; }
  for (const [cssName, value] of [
    ['font-size', style.fontSize], ['letter-spacing', style.letterSpacing],
    ['line-height', style.lineHeight === undefined ? undefined : String(style.lineHeight)],
    ['font-weight', style.fontWeight === undefined ? undefined : String(style.fontWeight)],
  ] as const) { const safe = safeCSS(cssName, value); if (safe) node.style.setProperty(cssName, safe); }
  if (style.fontStyle) node.style.fontStyle = style.fontStyle;
  if (style.textTransform) node.style.textTransform = style.textTransform;
  if (style.textAlign) node.style.textAlign = style.textAlign;
  if (style.color) { const color = safeColor(style.color); if (color) node.style.color = color; }
  const gradient = style.gradientText;
  if (gradient) {
    const from = safeColor(gradient.from), to = safeColor(gradient.to);
    const angle = gradient.angleDeg === undefined ? 90 : Math.max(-360, Math.min(360, gradient.angleDeg));
    if (from && to && Number.isFinite(angle)) {
      node.style.backgroundImage = `linear-gradient(${angle}deg, ${from}, ${to})`;
      node.style.backgroundClip = 'text';
      node.style.setProperty('-webkit-background-clip', 'text');
      node.style.color = 'transparent';
    }
  }
}
/** Merge by text role and then by property: partial per-item styles never erase theme defaults. */
function mergeTypography(base?: TileTypography, override?: TileTypography): TileTypography {
  return {
    symbol: { ...base?.symbol, ...override?.symbol },
    title: { ...base?.title, ...override?.title },
    subtitle: { ...base?.subtitle, ...override?.subtitle },
    meta: { ...base?.meta, ...override?.meta },
  };
}

const safeURL = (input: string, image = false): string | null => {
  try {
    const url = new URL(input, document.baseURI);
    if (url.protocol === 'http:' || url.protocol === 'https:' || (image && url.protocol === 'blob:')) return url.href;
    if (image && url.protocol === 'data:' && /^data:image\/(png|jpeg|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i.test(input)) return input;
  } catch { /* invalid URLs are not inserted in the DOM */ }
  return null;
};
function setColor(element: E, name: string, value: string | undefined): void {
  const safe = safeColor(value); if (safe) css(element, name, safe); else element.style.removeProperty(name);
}
function toTextNumber(value: string | number | undefined): string { return value === undefined ? '' : String(value); }
function isNode(value: unknown): value is Node { return typeof Node !== 'undefined' && value instanceof Node; }

function updateVariables(el: E, tokens: ThemeTokens, opts: Pick<ElementGridDOMOptions, 'theme'>, mode: 'light' | 'dark'): void {
  el.dataset.mode = mode;
  const colors: [string, string | undefined][] = [
    ['text', tokens.text], ['muted', tokens.textMuted], ['surface', tokens.surface],
    ['background', tokens.background], ['border', tokens.border], ['accent', tokens.accent],
  ];
  for (const [name, val] of colors) setColor(el, '--eg-' + name, val);
  const font = safeFont(tokens.fontFamily); if (font) css(el, '--eg-font', font);
  css(el, '--eg-radius', `${Math.max(0, tokens.radiusPx ?? 12)}px`);
  css(el, '--eg-gap', `${Math.max(0, tokens.gapPx ?? 8)}px`);
  css(el, '--eg-duration', `${Math.max(0, tokens.motionMs ?? 180)}ms`);
  const glass = tokens.glass;
  css(el, '--eg-blur', `${Math.max(0, glass?.blurPx ?? 0)}px`);
  css(el, '--eg-saturation', `${Math.max(0, glass?.saturation ?? 1)}`);
  css(el, '--eg-shadow', `${Math.max(0, glass?.shadowStrength ?? 0)}`);
  css(el, '--eg-highlight', `${Math.max(0, glass?.highlightOpacity ?? 0)}`);
  el.dataset.theme = typeof opts.theme === 'string' ? opts.theme : opts.theme?.id ?? 'classic-minimal';
  el.dataset.glass = glass ? 'true' : 'false';
}

/** DOM widget that owns only its own subtree, event handlers and observers. */
export class VanillaElementGrid<T extends GridItem = GridItem> implements ElementGridDOM<T> {
  readonly element: HTMLElement;
  readonly controller: HeadlessGridController<T>;
  private opts: ElementGridDOMOptions<T>;
  private header = div('eg-header');
  private main = div('eg-main');
  private browserArea = div('eg-browser');
  private toolbar = div('eg-toolbar');
  private search = document.createElement('input');
  private categoriesEl = div('eg-categories');
  private tagsEl = div('eg-tags-filter');
  private tagsToggle = button('eg-tag-toggle', 'Tags');
  private tagsExpanded = false;
  private sortEl = document.createElement('select');
  private matchEl = document.createElement('select');
  private clearEl = button('eg-clear', 'Clear filters');
  private summaryEl = div('eg-summary');
  private gallerySelection = new Map<ItemId, string>();
  private gridWrap = div('eg-scroll');
  private gridEl = div('eg-grid');
  private pagerEl = div('eg-pager');
  private previewEl = div('eg-preview');
  private statusEl = div('eg-status');
  private titleEl = document.createElement('h2');
  private tiles = new Map<ItemId, { outer: HTMLDivElement; control: HTMLButtonElement; signature: string }>();
  private mode: ColorMode;
  private host: E;
  private off: () => void;
  private resize?: ResizeObserver;
  private media?: MediaQueryList;
  private handleSystemMode = () => this.refresh();
  private motionPreference?: MediaQueryList;
  private handleMotionChange = () => this.syncAnimations();
  private tileAnimations = new Map<ItemId, { player: GifPlayer; config: AnimationOptions | undefined }[]>();
  private previewAnimations: { player: GifPlayer; config: AnimationOptions | undefined }[] = [];
  private activeTileId: ItemId | null = null;
  private renderingPreview = false;
  private localPlayback = new Map<ItemId, 'play' | 'pause'>();
  private width = 720;
  private disposed = false;
  private fullscreenToggle = button('eg-action eg-expand', 'Expand collection');

  constructor(target: string | HTMLElement, options: ElementGridDOMOptions<T> = {}) {
    if (typeof document === 'undefined') throw new Error('Tessiox DOM renderer requires a browser document.');
    const host = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
    if (!host) throw new Error(`Tessiox mount target not found: ${String(target)}`);
    this.host = host;
    this.opts = { ...options };
    this.mode = options.colorMode ?? 'auto';
    this.controller = createGridController<T>({ ...options, selectionFallback: options.selectionFallback ?? 'first-visible' });
    this.element = document.createElement('section');
    this.element.className = ['eg', options.className ?? ''].filter(Boolean).join(' ');
    this.element.dataset.display = options.display ?? 'browser';
    this.element.setAttribute('aria-label', options.title ?? 'Visual collection');
    this.titleEl.className = 'eg-title';
    this.statusEl.setAttribute('role', 'status');
    this.statusEl.setAttribute('aria-live', 'polite');
    this.statusEl.classList.add('eg-sr');
    this.gridEl.setAttribute('role', 'list');
    this.gridEl.setAttribute('aria-label', 'Collection items');
    this.gridWrap.append(this.gridEl);
    this.search.type = 'search';
    this.search.className = 'eg-search';
    this.search.placeholder = 'Search collection…';
    this.search.setAttribute('aria-label', 'Search collection');
    this.search.addEventListener('input', () => this.controller.setQuery({ text: this.search.value }));
    this.sortEl.className = 'eg-sort';
    this.sortEl.setAttribute('aria-label', 'Sort collection');
    for (const [value, label] of [
      ['', 'Original order'], ['label:asc', 'Name A–Z'], ['label:desc', 'Name Z–A'],
      ['number:asc', 'Number ascending'], ['number:desc', 'Number descending'], ['category:asc', 'Category A–Z'],
    ] as const) {
      const option = document.createElement('option'); option.value = value; option.textContent = label; this.sortEl.append(option);
    }
    this.sortEl.addEventListener('change', () => {
      const [orderBy, direction] = this.sortEl.value.split(':');
      this.controller.setQuery({ orderBy: orderBy ?? '', direction: direction === 'desc' ? 'desc' : 'asc' });
    });
    this.matchEl.className = 'eg-match';
    this.matchEl.setAttribute('aria-label', 'Category matching');
    for (const [value, label] of [['any', 'Any category'], ['all', 'All categories']] as const) {
      const option = document.createElement('option'); option.value = value; option.textContent = label; this.matchEl.append(option);
    }
    this.matchEl.addEventListener('change', () => this.controller.setQuery({ categoryMatch: this.matchEl.value === 'all' ? 'all' : 'any' }));
    this.tagsToggle.setAttribute('aria-expanded', 'false');
    this.tagsToggle.addEventListener('click', () => { this.tagsExpanded = !this.tagsExpanded; this.refresh(); this.tagsToggle.focus(); });
    this.clearEl.addEventListener('click', () => { this.controller.clearFilters(); this.search.focus(); });
    this.summaryEl.setAttribute('role', 'status');
    this.summaryEl.setAttribute('aria-live', 'polite');
    this.toolbar.append(this.search, this.sortEl, this.categoriesEl, this.matchEl, this.tagsToggle, this.tagsEl, this.clearEl, this.summaryEl);
    this.fullscreenToggle.addEventListener('click', () => this.controller.setCatalogOpen(!this.controller.getState().catalogOpen));
    this.browserArea.append(this.gridWrap, this.pagerEl);
    this.main.append(this.browserArea, this.previewEl);
    this.element.append(this.header, this.toolbar, this.main, this.statusEl);
    host.append(this.element);
    this.off = this.controller.subscribe((_state, event) => {
      if (event.type === 'preview' || event.type === 'select') this.renderSelection();
      else if (event.type === 'catalog') this.applyCatalogMode();
      else this.refresh();
    });
    this.element.addEventListener('keydown', event => {
      if (event.key === 'Escape' && this.controller.getState().catalogOpen) {
        event.preventDefault(); this.controller.setCatalogOpen(false); this.fullscreenToggle.focus();
      }
    });
    if (typeof ResizeObserver !== 'undefined') {
      this.resize = new ResizeObserver(() => {
        const next = this.measure();
        if (Math.abs(this.width - next) > 1) { this.width = next; this.refresh(); }
      });
      this.resize.observe(this.element);
    }
    if (typeof matchMedia === 'function') {
      this.media = matchMedia('(prefers-color-scheme: dark)');
      this.media.addEventListener?.('change', this.handleSystemMode);
      this.motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
      this.motionPreference.addEventListener?.('change', this.handleMotionChange);
    }
    document.addEventListener('visibilitychange', this.handleMotionChange);
    this.width = this.measure();
    this.refresh();
    if (options.source) void this.controller.refresh();
  }

  /** Expansion is a view mode, not a permanent mutation of the user's data/config. */
  private applyCatalogMode(): void {
    const open = this.controller.getState().catalogOpen;
    this.controller.updateOptions({
      browser: { ...this.opts.browser, pagination: open ? 'none' : this.opts.browser?.pagination ?? 'none' },
      layoutOptions: {
        columns: 'auto', rows: 'auto', overflow: 'extend', ...this.opts.layoutOptions,
        ...(open ? { rows: 'auto' as const, overflow: 'extend' as const } : {}),
      },
    });
    if (open) this.gridWrap.scrollLeft = 0;
  }
  private measure(): number {
    return Math.max(1, Math.floor(this.element.getBoundingClientRect().width || this.host.getBoundingClientRect().width || 720));
  }
  private appearance(): 'light' | 'dark' {
    if (this.mode !== 'auto') return this.mode;
    if (this.opts.theme === 'dark-premium') return 'dark';
    return this.media?.matches ? 'dark' : 'light';
  }
  private theme(): void {
    const mode = this.appearance();
    const resolved = this.controller.resolveTheme(mode);
    updateVariables(this.element, resolved.tokens, this.opts, mode);
  }
  private renderHeader(): void {
    this.header.replaceChildren();
    this.titleEl.textContent = this.opts.title ?? 'Collection';
    this.header.append(this.titleEl);
    if (this.opts.browser?.allowFullscreen) {
      this.fullscreenToggle.textContent = this.controller.getState().catalogOpen ? 'Collapse collection' : 'Expand collection';
      this.fullscreenToggle.setAttribute('aria-expanded', String(this.controller.getState().catalogOpen));
      this.header.append(this.fullscreenToggle);
    }
    this.element.classList.toggle('eg-expanded', this.controller.getState().catalogOpen);
    this.element.dataset.presentation = this.opts.presentation ?? 'stacked';
    this.element.dataset.display = this.opts.display ?? 'browser';
  }
  private renderToolbar(view: GridView<T>): void {
    const browser = this.opts.browser;
    const hasFilters = browser?.searchable === true || browser?.categoryFilter === true || browser?.tagFilter === true || browser?.sortable === true;
    this.toolbar.hidden = this.opts.showToolbar === false || !hasFilters;
    this.search.hidden = browser?.searchable !== true;
    this.sortEl.hidden = browser?.sortable !== true;
    this.categoriesEl.hidden = browser?.categoryFilter !== true;
    this.tagsToggle.hidden = browser?.tagFilter !== true;
    this.tagsEl.hidden = browser?.tagFilter !== true || !this.tagsExpanded;
    this.tagsToggle.setAttribute('aria-expanded', String(this.tagsExpanded));
    this.matchEl.hidden = browser?.categoryFilter !== true || browser?.categoryMode !== 'multiple';
    const query = this.controller.getState().query;
    if (this.search.value !== query.text) this.search.value = query.text;
    this.sortEl.value = query.orderBy ? `${query.orderBy}:${query.direction ?? 'asc'}` : '';
    this.matchEl.value = query.categoryMatch ?? 'any';
    this.categoriesEl.replaceChildren();
    if (browser?.categoryFilter === true) {
      const all = button('eg-chip', 'All');
      all.setAttribute('aria-pressed', String(query.categoryIds.length === 0));
      all.addEventListener('click', () => this.controller.setCategory(null));
      this.categoriesEl.append(all);
      for (const category of this.controller.getCategories()) {
        const count = view.categoryCounts[category.id] ?? 0;
        if (count === 0 && !query.categoryIds.includes(category.id)) continue;
        const chip = button('eg-chip', `${category.label} · ${count}`);
        chip.setAttribute('aria-pressed', String(query.categoryIds.includes(category.id)));
        chip.addEventListener('click', () => {
          if (browser?.categoryMode === 'multiple') this.controller.toggleCategory(category.id);
          else this.controller.setCategory(query.categoryIds.includes(category.id) ? null : category.id);
        });
        if (safeColor(category.accent)) css(chip, '--eg-chip-accent', category.accent!);
        this.categoriesEl.append(chip);
      }
    }
    this.tagsEl.replaceChildren();
    if (browser?.tagFilter === true) {
      const currentTags = this.controller.getState().query.tagIds ?? [];
      this.tagsToggle.textContent = `Tags${currentTags.length ? ` · ${currentTags.length} selected` : ' ▾'}`;
      const tags = Object.entries(view.tagCounts).sort(([a], [b]) => a.localeCompare(b));
      for (const [tag, count] of tags) {
        const chip = button('eg-chip', `#${tag} · ${count}`);
        chip.setAttribute('aria-pressed', String((query.tagIds ?? []).includes(tag)));
        chip.addEventListener('click', () => this.controller.toggleTag(tag));
        this.tagsEl.append(chip);
      }
      for (const tag of query.tagIds ?? []) if (!view.tagCounts[tag]) {
        const chip = button('eg-chip', `#${tag} · 0`);
        chip.setAttribute('aria-pressed', 'true');
        chip.addEventListener('click', () => this.controller.toggleTag(tag));
        this.tagsEl.append(chip);
      }
    }
    const filtering = !!query.text || query.categoryIds.length > 0 || (query.tagIds?.length ?? 0) > 0;
    this.clearEl.hidden = !filtering;
    const total = view.filteredItems;
    this.summaryEl.textContent = total === null ? `${view.items.length} loaded` : `${total} ${total === 1 ? 'item' : 'items'}`;
    this.summaryEl.hidden = false;
  }
  private renderGrid(view: GridView<T>): void {
    const opts = this.opts;
    const tokens = this.controller.resolveTheme(this.appearance()).tokens;
    const gap = opts.layoutOptions?.columnGapPx ?? opts.tile?.gapPx ?? tokens.gapPx ?? 8;
    const rowGap = opts.layoutOptions?.rowGapPx ?? opts.tile?.gapPx ?? tokens.gapPx ?? 8;
    const minWidth = Math.max(32, opts.tile?.minSizePx ?? tokens.tileSizePx ?? 96);
    const maxWidth = opts.tile?.maxSizePx;
    css(this.gridEl, '--eg-tile-max', maxWidth !== undefined && maxWidth >= minWidth ? `${maxWidth}px` : '1fr');
    // Fixed large positional grids remain scrollable without crushing individual cells.
    const desiredWidth = view.layout.columnCount * minWidth + Math.max(0, view.layout.columnCount - 1) * gap;
    css(this.gridEl, '--eg-columns', String(view.layout.columnCount));
    css(this.gridEl, '--eg-column-gap', `${gap}px`);
    css(this.gridEl, '--eg-row-gap', `${rowGap}px`);
    css(this.gridEl, '--eg-tile-min', `${minWidth}px`);
    this.gridEl.style.minWidth = `${desiredWidth}px`;
    this.gridEl.style.removeProperty('display');
    const nodes: HTMLElement[] = [];
    for (const item of view.items) {
      const position = view.layout.placements[item.id];
      if (!position) continue;
      const signature = JSON.stringify([item, this.controller.getResolvedSymbol(item), this.opts.tile, this.opts.animation?.controls]);
      let record = this.tiles.get(item.id);
      if (!record || record.signature !== signature) {
        if (record) this.releaseTileAnimations(item.id);
        const outer = div('eg-cell');
        const control = button('eg-tile', '');
        outer.setAttribute('role', 'listitem');
        outer.append(control);
        control.addEventListener('click', () => { if (!this.disposed) this.controller.select(item.id, 'pointer'); });
        control.addEventListener('mouseenter', () => { if (!this.disposed && this.opts.previewOnHover !== false) this.controller.setPreviewId(item.id); });
        control.addEventListener('mouseleave', () => { if (!this.disposed && this.opts.previewOnHover !== false && this.controller.getState().previewId === item.id) this.controller.setPreviewId(null); });
        control.addEventListener('focus', () => { if (!this.disposed && this.opts.previewOnFocus !== false) this.controller.setPreviewId(item.id); });
        control.addEventListener('blur', () => { if (!this.disposed && this.opts.previewOnFocus !== false && this.controller.getState().previewId === item.id) this.controller.setPreviewId(null); });
        control.addEventListener('keydown', event => { if (!this.disposed) this.handleTileKey(event, item.id); });
        record = { outer, control, signature };
        this.populateTile(record.control, item);
        this.tiles.set(item.id, record);
        const group = this.tileAnimations.get(item.id) ?? [];
        if (group.some(({config}) => this.effectiveAnimation(config, item.id).controls)) {
          const toggle = button('eg-animation-toggle', '');
          this.updateAnimationToggle(toggle, item.id);
          toggle.addEventListener('click', () => {
            const currentlyPlaying = this.effectiveAnimation(this.tileAnimations.get(item.id)?.[0]?.config, item.id).playing;
            this.localPlayback.set(item.id, currentlyPlaying ? 'pause' : 'play');
            this.syncAnimations();
          });
          outer.append(toggle);
        }
      }
      this.placeTile(record.outer, position);
      nodes.push(record.outer);
    }
    const active = document.activeElement;
    const focusedId = [...this.tiles].find(([, record]) => record.control === active)?.[0];
    this.gridEl.replaceChildren(...nodes);
    // When replacing children, preserve keyboard focus when the same ID is visible.
    if (focusedId && active !== document.activeElement && this.tiles.has(focusedId) && nodes.includes(this.tiles.get(focusedId)!.outer)) this.tiles.get(focusedId)!.control.focus({ preventScroll: true });
    for (const [id] of this.tiles) if (!view.items.some(item => item.id === id)) { this.releaseTileAnimations(id); this.tiles.delete(id); }
    if (this.focusFirstAfterPage) {
      this.focusFirstAfterPage = false;
      const first = view.items.find(item => !item.disabled);
      if (first) this.tiles.get(first.id)?.control.focus({ preventScroll: true });
    }
    this.gridWrap.hidden = !view.items.length;
    this.element.classList.toggle('eg-is-empty', !view.items.length);
    this.renderSelection();
  }
  private placeTile(outer: HTMLElement, pos: GridPosition): void {
    outer.style.aspectRatio = String(this.opts.tile?.aspectRatio ?? 1);
    outer.style.gridColumn = `${pos.column} / span ${pos.columnSpan ?? 1}`;
    outer.style.gridRow = `${pos.row} / span ${pos.rowSpan ?? 1}`;
  }
  /** Data wins over global defaults; legacy layers remain supported. */
  private composition(item: T): {
    visual: TileVisual; variant: NonNullable<TileVisual['variant']>;
    text: TileText; typography: TileTypography; split: TileSplit; background?: TileImage; foreground?: TileImage;
  } {
    const defaults: TileOptions = this.opts.tile ?? {};
    const visual = item.visual ?? {};
    const result = {
      visual,
      variant: visual.variant ?? defaults.variant ?? 'classic',
      text: { ...defaults.text, ...visual.text },
      typography: mergeTypography(defaults.typography, visual.typography),
      split: { ...defaults.split, ...visual.split },
      ...(visual.backgroundImage ?? defaults.backgroundImage ? { background: visual.backgroundImage ?? defaults.backgroundImage } : {}),
      ...(visual.foregroundImage ?? defaults.foregroundImage ? { foreground: visual.foregroundImage ?? defaults.foregroundImage } : {}),
    };
    return result;
  }
  private effectiveAnimation(config?: AnimationOptions, id: ItemId | null = this.activeTileId): {
    playing: boolean; speed: number; controls: boolean;
  } {
    const settings = { ...this.opts.animation, ...config };
    const mode = (id && this.localPlayback.get(id)) || settings.mode || 'auto';
    return {
      playing: mode === 'play' || (mode === 'auto' && !(settings.respectReducedMotion !== false && this.motionPreference?.matches)),
      speed: normalizedSpeed(settings.speed),
      controls: !!settings.controls,
    };
  }
  private registerGif(img: HTMLImageElement, src: string, config?: AnimationOptions, hint = false): void {
    if (!isGifAsset(src, hint)) return;
    const id = this.activeTileId;
    const player = new GifPlayer(img, src);
    if (this.renderingPreview) this.previewAnimations.push({ player, config });
    else if (id !== null) {
      const group = this.tileAnimations.get(id) ?? [];
      group.push({ player, config }); this.tileAnimations.set(id, group);
    }
    const options = this.effectiveAnimation(config, id);
    player.configure(options.playing, options.speed, options.controls);
  }
  private syncAnimations(): void {
    for (const [id, group] of this.tileAnimations) {
      for (const { player, config } of group) {
        const state = this.effectiveAnimation(config, id);
        player.configure(state.playing, state.speed, state.controls);
        player.visibilityChanged();
      }
      const toggle = this.tiles.get(id)?.outer.querySelector<HTMLButtonElement>('.eg-animation-toggle');
      if (toggle) this.updateAnimationToggle(toggle, id);
    }
    for (const { player, config } of this.previewAnimations) {
      const state = this.effectiveAnimation(config, null);
      player.configure(state.playing, state.speed, state.controls);
      player.visibilityChanged();
    }
  }
  private updateAnimationToggle(toggle: HTMLButtonElement, id: ItemId): void {
    const playing = this.effectiveAnimation(this.tileAnimations.get(id)?.[0]?.config, id).playing;
    toggle.textContent = playing ? 'Ⅱ' : '▶';
    const item = this.controller.getItems().find(item => item.id === id);
    toggle.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} ${item?.label ?? id} animation`);
    toggle.title = `${playing ? 'Pause' : 'Play'} animation`;
    toggle.setAttribute('aria-pressed', String(!playing));
  }
  private releaseTileAnimations(id: ItemId): void {
    for (const { player } of this.tileAnimations.get(id) ?? []) player.destroy();
    this.tileAnimations.delete(id);
  }
  private addCompositionImage(target: E, data: TileImage, fallback?: () => void): void {
    const src = safeURL(data.src, true);
    if (!src) { fallback?.(); return; }
    const img = document.createElement('img');
    img.className = 'eg-composed-image';
    img.src = src;
    img.alt = data.alt ?? '';
    img.loading = 'lazy'; img.decoding = 'async'; img.draggable = false;
    if (data.fit && ['contain','cover','fill','none'].includes(data.fit)) img.style.objectFit = data.fit;
    if (data.opacity !== undefined && Number.isFinite(data.opacity)) img.style.opacity = String(Math.max(0, Math.min(1, data.opacity)));
    if (data.scale !== undefined && Number.isFinite(data.scale)) css(img, '--eg-image-scale', String(Math.max(0.01, data.scale)));
    if (data.rotationDeg !== undefined && Number.isFinite(data.rotationDeg)) css(img, '--eg-image-rotation', `${data.rotationDeg}deg`);
    if (data.position) img.dataset.position = data.position;
    if (data.blend && ['normal','multiply','screen','overlay','soft-light'].includes(data.blend)) img.style.mixBlendMode = data.blend;
    img.addEventListener('error', () => {
      if (!img.isConnected) return;
      img.remove(); fallback?.();
    }, { once: true });
    target.append(img);
    this.registerGif(img, src, data.animation, data.animated);
  }
  private addBadge(control: HTMLButtonElement, badge: TileBadge | undefined): void {
    if (!badge || badge.visible === false || typeof badge.text !== 'string' || !badge.text.trim()) return;
    const label = badge.text.trim();
    const node = text('eg-corner-badge', label);
    node.dataset.position = badge.position ?? 'top-right';
    node.dataset.variant = badge.variant ?? 'soft';
    node.title = label;
    control.title = `${control.title} · ${label}`;
    if (badge.opacity !== undefined && Number.isFinite(badge.opacity)) node.style.opacity = String(Math.max(0, Math.min(1, badge.opacity)));
    const accent = safeColor(badge.color);
    if (accent) css(node, '--eg-badge-accent', accent);
    const textColor = safeColor(badge.textColor);
    if (textColor) css(node, '--eg-badge-text', textColor);
    const background = safeColor(badge.backgroundColor);
    if (background) css(node, '--eg-badge-background', background);
    const border = safeColor(badge.borderColor);
    if (border) css(node, '--eg-badge-border', border);
    const family = safeFont(badge.fontFamily);
    if (family) node.style.fontFamily = family;
    for (const [key, value] of [
      ['font-size', badge.fontSize],
      ['font-weight', badge.fontWeight === undefined ? undefined : String(badge.fontWeight)],
      ['letter-spacing', badge.letterSpacing],
    ] as const) {
      const safe = safeCSS(key, value);
      if (safe) node.style.setProperty(key, safe);
    }
    control.dataset.badgePosition = node.dataset.position;
    control.append(node);
  }
  private populateTile(control: HTMLButtonElement, item: T): void {
    this.activeTileId = item.id;
    control.replaceChildren();
    control.disabled = !!item.disabled;
    control.setAttribute('aria-label', item.label);
    control.title = item.label;
    const { visual, variant, text: textOpts, typography, split, background, foreground } = this.composition(item);
    const badge = { ...this.opts.tile?.badge, ...visual.badge };
    if (badge.visible !== false && typeof badge.text === 'string' && badge.text.trim())
      control.setAttribute('aria-label', `${item.label}, ${badge.text.trim()}`);
    control.dataset.variant = variant;
    control.dataset.splitDirection = split.direction ?? 'vertical';
    control.dataset.divider = String(split.divider ?? true);
    control.dataset.appearance = visual.appearance ?? this.opts.tile?.appearance ?? 'standard';
    const accent = safeColor(visual.accent);
    if (accent) css(control, '--eg-item-accent', accent);
    const material = visual.material ?? this.opts.tile?.material;
    if (material && material !== 'inherit') control.dataset.material = material;
    const glass = { ...this.opts.tile?.glass, ...visual.glass };
    if (glass.blurPx !== undefined && Number.isFinite(glass.blurPx)) css(control, '--eg-blur', `${Math.max(0, glass.blurPx)}px`);
    if (glass.saturation !== undefined && Number.isFinite(glass.saturation)) css(control, '--eg-saturation', String(Math.max(0, glass.saturation)));
    if (glass.highlightOpacity !== undefined && Number.isFinite(glass.highlightOpacity)) css(control, '--eg-highlight', String(Math.max(0, Math.min(1, glass.highlightOpacity))));
    if (glass.shadowStrength !== undefined && Number.isFinite(glass.shadowStrength)) css(control, '--eg-shadow', String(Math.max(0, Math.min(1, glass.shadowStrength))));
    if (glass.tintOpacity !== undefined && Number.isFinite(glass.tintOpacity)) css(control, '--eg-glass-tint', `${Math.max(0, Math.min(1, glass.tintOpacity)) * 100}%`);
    if (glass.borderOpacity !== undefined && Number.isFinite(glass.borderOpacity)) css(control, '--eg-glass-border', `${Math.max(0, Math.min(1, glass.borderOpacity)) * 100}%`);
    if (safeColor(visual.background)) css(control, '--eg-item-background', visual.background!);
    const ratio = split.ratio ?? [1, 1];
    if (ratio.length === 2 && ratio.every(value => Number.isFinite(value) && value > 0)) {
      css(control, '--eg-split-a', `${ratio[0]}fr`);
      css(control, '--eg-split-b', `${ratio[1]}fr`);
    }
    if (background) {
      const backdrop = div('eg-background-art');
      this.addCompositionImage(backdrop, background);
      control.append(backdrop);
    }
    if (item.number !== undefined && textOpts.showNumber !== false) { const node = text('eg-number', toTextNumber(item.number)); styleText(node, typography.meta); control.append(node); }
    const body = div('eg-tile-body');
    if (variant === 'split') {
      const cells = ratio.length === 2 && ratio.every(value => Number.isFinite(value) && value > 0) ? ratio : [1, 1];
      const tracks = `minmax(0, ${cells[0]}fr) minmax(0, ${cells[1]}fr)`;
      if ((split.direction ?? 'vertical') === 'horizontal') body.style.gridTemplateRows = tracks;
      else body.style.gridTemplateColumns = tracks;
    }
    const artwork = div('eg-artwork');
    const resolvedSymbol = this.controller.getResolvedSymbol(item);
    const renderSymbol = () => {
      if (textOpts.showSymbol !== false) {
        const symbol = text('eg-symbol', resolvedSymbol);
        symbol.dataset.size = textOpts.symbolSize ?? 'md';
        styleText(symbol, typography.symbol); artwork.append(symbol);
      }
    };
    const custom = this.opts.renderTile?.(item);
    if (isNode(custom)) artwork.append(custom);
    else if (foreground) {
      this.addCompositionImage(artwork, foreground, () => {
        if (textOpts.showSymbol === true) return; // already has an intentional symbol overlay
        const fallback = visual.fallback ?? this.opts.tile?.imageFallback ?? 'symbol';
        if (fallback === 'symbol') renderSymbol();
        else if (fallback === 'placeholder') {
          const placeholder = text('eg-symbol', '◇');
          styleText(placeholder, typography.symbol);
          artwork.append(placeholder);
        }
      });
      if (textOpts.showSymbol === true) {
        const badge = text('eg-symbol eg-overlay-symbol', resolvedSymbol);
        styleText(badge, typography.symbol); artwork.append(badge);
      }
    } else if (visual.layers?.length) {
      for (const layer of visual.layers) this.addLayer(artwork, layer, item, typography.symbol);
    } else renderSymbol();
    const info = div('eg-tile-info');
    if (textOpts.showLabel !== false) { const node = text('eg-label', item.label); styleText(node, typography.title); info.append(node); }
    if (textOpts.subtitle) { const node = text('eg-subtitle', textOpts.subtitle); styleText(node, typography.subtitle); info.append(node); }
    if (textOpts.showCategory === true && item.categoryIds?.length) {
      const id = item.categoryIds[0]!;
      const category = this.controller.getCategories().find(c => c.id === id);
      const node = text('eg-category', category?.label ?? id); styleText(node, typography.subtitle); info.append(node);
    }
    body.append(artwork, info);
    control.append(body);
    this.addBadge(control, badge);
    if (item.categoryIds?.length) control.setAttribute('data-category', item.categoryIds[0]!);
    this.activeTileId = null;
  }
  private addLayer(artwork: E, layer: VisualLayer, item: T, symbolStyle?: TileTextStyle): void {
    const holder = div('eg-layer');
    holder.dataset.anchor = layer.anchor ?? 'center';
    if (layer.opacity !== undefined && Number.isFinite(layer.opacity)) holder.style.opacity = String(Math.min(1, Math.max(0, layer.opacity)));
    if (layer.scale !== undefined && Number.isFinite(layer.scale)) css(holder, '--eg-layer-scale', String(Math.max(0, layer.scale)));
    if (layer.rotationDeg !== undefined && Number.isFinite(layer.rotationDeg)) css(holder, '--eg-layer-rotate', `${layer.rotationDeg}deg`);
    if (layer.offset) {
      if (Number.isFinite(layer.offset.x)) css(holder, '--eg-layer-x', `${layer.offset.x * 100}%`);
      if (Number.isFinite(layer.offset.y)) css(holder, '--eg-layer-y', `${layer.offset.y * 100}%`);
    }
    if (layer.zIndex !== undefined && Number.isFinite(layer.zIndex)) holder.style.zIndex = String(Math.trunc(layer.zIndex));
    if (layer.blend && ['normal', 'multiply', 'screen', 'overlay', 'soft-light'].includes(layer.blend)) holder.style.mixBlendMode = layer.blend;
    if (layer.kind === 'symbol') {
      const symbol = text('eg-symbol', layer.text ?? this.controller.getResolvedSymbol(item));
      styleText(symbol, symbolStyle);
      holder.append(symbol);
    }
    if (layer.kind === 'image') this.addImage(holder, layer, item, symbolStyle);
    if (layer.kind === 'icon') {
      const node = this.opts.renderIcon?.(layer.name);
      if (isNode(node)) holder.append(node);
      else holder.append(text('eg-symbol', this.controller.getResolvedSymbol(item)));
    }
    if (layer.kind === 'shape') {
      const shape = div(`eg-shape eg-shape-${layer.shape}`);
      if (safeColor(layer.color)) shape.style.background = layer.color!;
      holder.append(shape);
    }
    artwork.append(holder);
  }
  private addImage(holder: E, layer: ImageLayer, item: T, symbolStyle?: TileTextStyle): void {
    const src = safeURL(layer.src, true);
    if (!src) {
      if (item.visual?.fallback !== 'hide') {
        const symbol = text('eg-symbol', this.controller.getResolvedSymbol(item));
        styleText(symbol, symbolStyle);
        holder.append(symbol);
      }
      return;
    }
    const img = document.createElement('img');
    img.className = 'eg-art-image';
    img.src = src;
    img.alt = layer.decorative !== false ? '' : (layer.alt ?? item.label);
    img.loading = 'lazy'; img.decoding = 'async';
    if (layer.fit && ['contain','cover','fill','none'].includes(layer.fit)) img.style.objectFit = layer.fit;
    img.addEventListener('error', () => {
      if (!img.isConnected) return;
      const fallback = item.visual?.fallback ?? this.opts.tile?.imageFallback ?? 'symbol';
      if (fallback === 'hide') { img.remove(); return; }
      const symbol = text('eg-symbol', fallback === 'placeholder' ? '◇' : this.controller.getResolvedSymbol(item));
      styleText(symbol, symbolStyle);
      img.replaceWith(symbol);
    }, { once: true });
    holder.append(img);
    this.registerGif(img, src, layer.animation, layer.animated);
  }
  private handleTileKey(event: KeyboardEvent, id: string): void {
    if (event.key === 'PageDown' || event.key === 'PageUp') {
      if (this.opts.browser?.pagination !== 'pages' || this.controller.getState().catalogOpen) return;
      const page = this.lastView?.page ?? 0;
      const nextPage = Math.max(0, Math.min(page + (event.key === 'PageDown' ? 1 : -1), (this.lastView?.pageCount ?? page + 2) - 1));
      if (nextPage !== page) {
        event.preventDefault();
        this.focusFirstAfterPage = true;
        this.controller.setQuery({ page: nextPage });
      }
      return;
    }
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key)) return;
    const visible = this.lastView;
    if (!visible) return;
    const placements = visible.layout.placements;
    const current = placements[id]; if (!current) return;
    const candidates = visible.items.filter(item => !item.disabled && placements[item.id]);
    if (!candidates.length) return;
    let next: T | undefined;
    if (event.key === 'Home') next = candidates[0];
    else if (event.key === 'End') next = candidates.at(-1);
    else {
      const vertical = event.key === 'ArrowUp' || event.key === 'ArrowDown';
      const sign = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1;
      const primary = vertical ? 'row' : 'column', secondary = vertical ? 'column' : 'row';
      const after = candidates.map(item => ({ item, position: placements[item.id]! }))
        .filter(({position}) => (position[primary] - current[primary]) * sign > 0)
        .sort((a,b) => Math.abs(a.position[primary] - current[primary]) - Math.abs(b.position[primary] - current[primary]) || Math.abs(a.position[secondary] - current[secondary]) - Math.abs(b.position[secondary] - current[secondary]));
      next = after[0]?.item;
    }
    if (next) { event.preventDefault(); this.tiles.get(next.id)?.control.focus(); }
  }
  private lastView?: GridView<T>;
  private focusFirstAfterPage = false;
  private renderPager(view: GridView<T>): void {
    this.pagerEl.replaceChildren();
    const pageCount = view.pageCount;
    const pagination = this.opts.browser?.pagination === 'pages' && !this.controller.getState().catalogOpen;
    this.pagerEl.hidden = !pagination || (pageCount !== null && pageCount <= 1);
    if (this.pagerEl.hidden) return;
    const prev = button('eg-pager-button', 'Previous'); prev.disabled = view.page <= 0;
    const next = button('eg-pager-button', 'Next'); next.disabled = pageCount !== null ? view.page + 1 >= pageCount : !view.hasMore;
    prev.addEventListener('click', () => this.controller.setQuery({page: Math.max(0, view.page - 1)}));
    next.addEventListener('click', () => this.controller.setQuery({page: view.page + 1}));
    const number = text('eg-page-number', pageCount === null ? `Page ${view.page+1}` : `${view.page + 1} / ${pageCount}`);
    this.pagerEl.append(prev, number, next);
  }
  private renderSelection(): void {
    for (const { player } of this.previewAnimations) player.destroy();
    this.previewAnimations = [];
    this.renderingPreview = true;
    const { selectedId, resolvedPreviewId } = this.controller.getState();
    for (const [id, record] of this.tiles) {
      record.control.classList.toggle('eg-selected', id === selectedId);
      record.control.classList.toggle('eg-previewing', id === resolvedPreviewId);
      record.control.setAttribute('aria-pressed', String(id === selectedId));
    }
    this.previewEl.hidden = this.opts.browser?.showFeaturedPreview === false;
    if (this.previewEl.hidden) { this.renderingPreview = false; return; }
    this.previewEl.replaceChildren();
    const item = this.controller.getItems().find(it => it.id === resolvedPreviewId);
    if (!item) { this.previewEl.append(text('eg-muted', 'Select an item to see its details.')); this.renderingPreview = false; return; }
    const art = div('eg-featured-symbol');
    const featuredComposition = this.composition(item);
    const bg = featuredComposition.background;
    if (bg) {
      const backdrop = div('eg-background-art');
      this.addCompositionImage(backdrop, bg);
      art.append(backdrop);
    }
    const accent = safeColor(item.visual?.accent);
    if (accent) css(art, '--eg-item-accent', accent);
    const featuredImage = featuredComposition.foreground;
    const image = item.visual?.layers?.find(layer => layer.kind === 'image');
    const renderFeaturedSymbol = () => {
      const symbol = text('eg-symbol', this.controller.getResolvedSymbol(item));
      styleText(symbol, featuredComposition.typography.symbol);
      art.append(symbol);
    };
    if (featuredImage) this.addCompositionImage(art, featuredImage, renderFeaturedSymbol);
    else if (image?.kind === 'image') this.addImage(art, image, item, featuredComposition.typography.symbol);
    else renderFeaturedSymbol();
    const body = div('eg-featured-body');
    const heading = document.createElement('h3'); heading.textContent = item.label;
    body.append(heading);
    if (item.description) body.append(text('eg-description', item.description));
    if (item.tags?.length) {
      const tags = div('eg-tags');
      for (const tag of item.tags.slice(0, 8)) tags.append(text('eg-tag', tag));
      body.append(tags);
    }
    if (item.links?.length) {
      const links = div('eg-links');
      for (const link of item.links) {
        const url = safeURL(link.href);
        if (!url) continue;
        const anchor = document.createElement('a'); anchor.className = 'eg-link'; anchor.textContent = link.label;
        anchor.href = url; if (link.external) { anchor.target = '_blank'; anchor.rel = 'noopener noreferrer'; }
        links.append(anchor);
      }
      body.append(links);
    }
    if (this.opts.browser?.showMediaGallery && item.media?.length) {
      const images = item.media.filter(medium => medium.kind === 'image' && medium.src && safeURL(medium.src, true));
      if (images.length) {
        const gallery = div('eg-gallery');
        gallery.setAttribute('aria-label', `${item.label} images`);
        const currentId = this.gallerySelection.get(item.id);
        const current = images.find(image => image.id === currentId) ?? images[0]!;
        const stage = div('eg-gallery-stage');
        const full = document.createElement('img');
        full.src = safeURL(current.src!, true)!;
        full.alt = current.alt ?? `${item.label} image`;
        full.loading = 'lazy'; full.decoding = 'async';
        stage.append(full);
        this.registerGif(full, full.src, undefined, current.animated);
        if (current.caption) stage.append(text('eg-gallery-caption', current.caption));
        gallery.append(stage);
        if (images.length > 1) {
          const thumbnails = div('eg-gallery-thumbnails');
          for (const medium of images) {
            const thumb = button('eg-gallery-thumb', '');
            thumb.setAttribute('aria-label', `View ${medium.alt ?? medium.caption ?? medium.id}`);
            thumb.setAttribute('aria-pressed', String(medium.id === current.id));
            const img = document.createElement('img');
            img.src = safeURL(medium.src!, true)!; img.alt = ''; img.loading = 'lazy';
            thumb.append(img);
            this.registerGif(img, img.src, undefined, medium.animated);
            thumb.addEventListener('click', () => { this.gallerySelection.set(item.id, medium.id); this.renderSelection(); });
            thumbnails.append(thumb);
          }
          gallery.append(thumbnails);
        }
        body.append(gallery);
      }
    }
    const content = this.opts.renderPreview?.(item);
    if (isNode(content)) body.append(content);
    this.previewEl.append(art, body);
    this.renderingPreview = false;
  }
  refresh(): void {
    if (this.disposed) return;
    try {
      this.theme(); this.renderHeader();
      const view = this.controller.getView({ width: this.width });
      this.lastView = view;
      this.renderToolbar(view);
      this.renderGrid(view);
      this.renderPager(view);
      const { status, error } = this.controller.getState();
      this.statusEl.textContent = error ?? `${view.filteredItems ?? view.items.length} items, page ${view.page + 1}${status === 'loading' ? ', loading' : ''}`;
      if (!view.items.length) {
        const empty = div('eg-empty');
        const q = this.controller.getState().query;
        const filtered = !!q.text || q.categoryIds.length > 0 || (q.tagIds?.length ?? 0) > 0;
        empty.textContent = status === 'loading' ? 'Loading collection…' : error ?? (filtered ? 'No matching items. Try clearing your filters.' : this.opts.emptyMessage ?? 'No items yet. Add a dataset to begin.');
        this.gridWrap.hidden = false;
        this.gridEl.replaceChildren(empty);
        this.gridEl.style.minWidth = '0';
      }
    } catch (error) {
      this.gridEl.replaceChildren(); this.gridWrap.hidden = false;
      this.gridEl.style.minWidth = '0'; this.gridEl.style.display = 'block';
      const message = div('eg-empty eg-error');
      message.textContent = error instanceof Error ? error.message : 'Unable to render collection';
      this.gridEl.append(message);
      this.statusEl.textContent = message.textContent;
    }
  }
  setItems(items: readonly T[]): void { this.controller.setItems(items); }
  setTheme(theme: ThemeSelection): void { this.opts = { ...this.opts, theme }; this.controller.setTheme(theme); }
  setColorMode(mode: ColorMode): void { this.mode = mode; this.refresh(); }
  setAnimationPlayback(mode: 'auto' | 'play' | 'pause'): void {
    this.localPlayback.clear();
    this.opts = { ...this.opts, animation: { ...this.opts.animation, mode } };
    this.syncAnimations();
  }
  setAnimationSpeed(speed: number): void {
    this.opts = { ...this.opts, animation: { ...this.opts.animation, speed: normalizedSpeed(speed) } };
    this.syncAnimations();
  }
  updateOptions(patch: Partial<Omit<ElementGridDOMOptions<T>, 'items'|'source'|'onEvent'>>): void {
    const nextTile = {
      ...this.opts.tile,
      ...patch.tile,
      typography: mergeTypography(this.opts.tile?.typography, patch.tile?.typography),
      badge: { ...this.opts.tile?.badge, ...patch.tile?.badge },
    };
    this.opts = {
      ...this.opts, ...patch,
      browser: { ...this.opts.browser, ...patch.browser },
      layoutOptions: { ...this.opts.layoutOptions, ...patch.layoutOptions },
      tile: nextTile,
      animation: { ...this.opts.animation, ...patch.animation },
    };
    if (patch.renderTile !== undefined || patch.renderIcon !== undefined || patch.tile !== undefined) {
      for (const id of this.tileAnimations.keys()) this.releaseTileAnimations(id);
      this.tiles.clear();
    }
    if (patch.className !== undefined) this.element.className = ['eg', patch.className].filter(Boolean).join(' ');
    if (patch.colorMode) this.mode = patch.colorMode;
    this.controller.updateOptions(patch);
    if (this.controller.getState().catalogOpen && (patch.layoutOptions || patch.browser)) this.applyCatalogMode();
    this.refresh();
    this.syncAnimations();
  }
  destroy(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.off(); this.resize?.disconnect(); this.media?.removeEventListener?.('change', this.handleSystemMode);
    this.motionPreference?.removeEventListener?.('change', this.handleMotionChange);
    document.removeEventListener('visibilitychange', this.handleMotionChange);
    for (const id of this.tileAnimations.keys()) this.releaseTileAnimations(id);
    for (const { player } of this.previewAnimations) player.destroy();
    this.previewAnimations = [];
    this.controller.destroy(); this.tiles.clear(); this.gallerySelection.clear(); this.element.remove();
  }
}

/** Mounts a data-driven Vanilla component without coupling the core to the browser. */
export function createElementGrid<T extends GridItem = GridItem>(
  target: string | HTMLElement, options: ElementGridDOMOptions<T> = {},
): VanillaElementGrid<T> { return new VanillaElementGrid(target, options); }

/** Isolated tile-grid API for user-owned layouts. No built-in hero, header or browser chrome. */
export function createElementTiles<T extends GridItem = GridItem>(
  target: string | HTMLElement, options: ElementGridDOMOptions<T> = {},
): VanillaElementGrid<T> {
  return createElementGrid(target, { ...options, display: 'tiles', showToolbar: false,
    browser: { ...options.browser, showFeaturedPreview: false, allowFullscreen: false, pagination: options.browser?.pagination ?? 'none' },
    selectionFallback: options.selectionFallback ?? 'none',
  });
}

/** Standalone data-driven identity tile; app owns everything around this tile. */
export function createElementTile<T extends GridItem = GridItem>(
  target: string | HTMLElement, item: T, options: Omit<ElementGridDOMOptions<T>, 'items' | 'source'> = {},
): VanillaElementGrid<T> {
  return createElementTiles(target, { ...options, items: [item], layoutOptions: { ...options.layoutOptions, columns: 1, rows: 1 } });
}

/** Brand-friendly aliases; same framework-free implementation and lifecycle. */
export {
  createElementGrid as createTessiox,
  createElementTiles as createTessioxTiles,
  createElementTile as createTessioxTile,
};
