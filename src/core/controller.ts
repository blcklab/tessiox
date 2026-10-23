import type {
  Category, DataSource, GridController, GridItem, GridMode, GridView, ItemId, LayoutStrategy,
  QueryState, ResolvedTheme, TableEvent, TableOptions, TableState, ThemeDefinition, ThemeSelection, Viewport,
} from '../contracts.js';
import { countCategories, countTags, filterItems } from './query.js';
import { generateSymbol } from './symbols.js';
import { contextFromViewport, paginateAutoGrid, positionedLayout } from './layout.js';
import { resolveTheme } from './theme.js';
import { ElementGridError, invariant, positiveInt } from './errors.js';
import { validateCategories, validateItems, validateLayoutOptions, validateQuery, validateTileAppearance } from './validate.js';

type Listener<T extends GridItem> = (state: Readonly<TableState>, event: TableEvent<T>) => void;
const INITIAL_QUERY: QueryState = { text: '', categoryIds: [], categoryMatch: 'any', tagIds: [], page: 0, pageSize: 12 };

/** All methods are DOM-free and have deterministic synchronous local-data semantics. */
export class HeadlessGridController<T extends GridItem = GridItem> implements GridController<T> {
  private options: TableOptions<T>;
  private items: readonly T[] = [];
  private categories: readonly Category[] = [];
  private state: TableState;
  private listeners = new Set<Listener<T>>();
  private layouts = new Map<string, LayoutStrategy<T>>();
  private themes = new Map<string, ThemeDefinition>();
  private symbols = new Map<string, (label: string, locale?: string) => string>();
  private source: DataSource<T> | null = null;
  private unsubscribeSource: (() => void) | null = null;
  private abort: AbortController | null = null;
  private revision = 0;
  private total: number | undefined;
  private hasMore: boolean | undefined;
  private destroyed = false;

  constructor(options: TableOptions<T> = {}) {
    invariant(options.items === undefined || options.source === undefined, 'CONFLICTING_DATA', 'items and source are mutually exclusive');
    this.options = { ...options };
    this.categories = validateCategories(options.categories ?? []);
    validateLayoutOptions(options.layoutOptions);
    if (options.tile) validateTileAppearance(options.tile);
    const query = validateQuery({ ...INITIAL_QUERY, pageSize: options.browser?.pageSize ?? 12, ...options.initialQuery });
    this.items = validateItems(options.items ?? []);
    this.state = {
      selectedId: null, previewId: null, resolvedPreviewId: null, query,
      activeCategoryId: options.initialCategoryId ?? null, catalogOpen: false,
      status: options.source ? 'idle' : this.items.length ? 'ready' : 'empty', error: null,
    };
    if (options.initialCategoryId) {
      this.state = { ...this.state, query: { ...query, categoryIds: [options.initialCategoryId], page: 0 } };
    }
    if (options.initialSelectedId && this.items.some(item => item.id === options.initialSelectedId)) {
      this.state = { ...this.state, selectedId: options.initialSelectedId, resolvedPreviewId: options.initialSelectedId };
    } else {
      this.reconcileSelection(false);
    }
    if (options.source) {
      this.source = options.source;
      this.items = [];
      this.connectSource(options.source);
      // Loads explicitly on refresh(), or via setSource(); no fire-and-forget in constructor.
    }
  }

  private ensureAlive(): void {
    invariant(!this.destroyed, 'DESTROYED', 'Grid controller was destroyed');
  }

  private emit(event: TableEvent<T>): void {
    const snapshot = this.getState();
    this.options.onEvent?.(event);
    for (const listener of [...this.listeners]) listener(snapshot, event);
  }

  private updateState(patch: Partial<TableState>): void {
    const next = { ...this.state, ...patch };
    next.resolvedPreviewId = next.previewId ?? next.selectedId;
    this.state = next;
  }

  private emitStatus(status: TableState['status'], error: string | null = null): void {
    this.updateState({ status, error });
    this.emit({ type: 'status', status });
  }

  private reconcileSelection(notify = true): void {
    const ids = new Set(this.items.map(item => item.id));
    let next = this.state.selectedId;
    if (next && !ids.has(next) && !this.source) next = null;
    if (next === null && this.options.selectionFallback === 'first-visible') {
      const first = filterItems(this.items, this.state.query, this.options.locale).find(item => !item.disabled);
      next = first?.id ?? null;
    }
    const prev = this.state.selectedId;
    const preview = this.state.previewId && ids.has(this.state.previewId) ? this.state.previewId : null;
    this.updateState({ selectedId: next, previewId: preview });
    if (notify && prev !== next) this.emit({ type: 'select', id: next, item: this.items.find(item => item.id === next) ?? null, source: 'programmatic' });
  }

  getState(): Readonly<TableState> {
    return { ...this.state, query: { ...this.state.query, categoryIds: [...this.state.query.categoryIds], tagIds: [...(this.state.query.tagIds ?? [])] } };
  }
  getItems(): readonly T[] { return [...this.items]; }
  getCategories(): readonly Category[] { return [...this.categories]; }
  getResolvedSymbol(item: T): string {
    const explicit = item.symbol;
    if (explicit !== undefined) return explicit;
    const strategy = item.visual?.symbolStrategy ?? this.options.tile?.symbolStrategy ?? 'first-two';
    const registered = this.symbols.get(strategy);
    if (registered) {
      const generated = registered(item.label, this.options.locale);
      invariant(typeof generated === 'string', 'INVALID_SYMBOL', `Symbol strategy ${strategy} must return a string`);
      return generated;
    }
    return generateSymbol(item.label, strategy, this.options.locale);
  }
  resolveTheme(mode: 'light' | 'dark' = this.options.theme === 'dark-premium' ? 'dark' : 'light'): ResolvedTheme {
    this.ensureAlive();
    return resolveTheme(this.options.theme ?? 'classic-minimal', mode, this.themes);
  }

  getView(viewport: Viewport): GridView<T> {
    this.ensureAlive();
    const context = contextFromViewport(this.items, viewport, this.options.layoutOptions, this.options.tile?.minSizePx ?? 96, this.options.tile?.gapPx ?? 8);
    const source = !!this.source;
    const filtered = source ? this.items : filterItems(this.items, this.state.query, this.options.locale);
    // Category counts reflect the full local dataset, not just currently visible cells.
    const categoryCounts = countCategories(source ? this.items : filterItems(this.items, { ...this.state.query, categoryIds: [] }, this.options.locale));
    const tagCounts = countTags(source ? this.items : filterItems(this.items, { ...this.state.query, tagIds: [] }, this.options.locale));
    const layout = this.options.layout ?? 'auto-grid';
    const pagination = this.options.browser?.pagination === 'pages';
    if (layout === 'positioned') {
      const c = { ...context, items: filtered };
      const result = positionedLayout(c);
      return {
        items: [...filtered], layout: result, page: 0, pageCount: filtered.length ? 1 : 0,
        totalItems: source ? this.total ?? null : this.items.length,
        filteredItems: source ? this.total ?? null : filtered.length,
        hasMore: source ? this.hasMore ?? false : false, categoryCounts, tagCounts,
      };
    }
    if (layout === 'auto-grid') {
      if (source) {
        const r = paginateAutoGrid({ ...context, items: filtered }, 0, null, this.options.layoutOptions?.overflow === 'paginate');
        invariant(r.pageCount <= 1, 'GRID_OVERFLOW', 'Source page contains more items than fit in configured grid');
        // Source query/page are already applied by the provider. No local double pagination.
        return {
          items: [...filtered], layout: r.layout, page: this.state.query.page,
          pageCount: this.total === undefined ? null : Math.ceil(this.total / this.state.query.pageSize),
          totalItems: this.total ?? null, filteredItems: this.total ?? null,
          hasMore: this.hasMore ?? (filtered.length >= this.state.query.pageSize), categoryCounts, tagCounts,
        };
      }
      const r = paginateAutoGrid({ ...context, items: filtered }, this.state.query.page, pagination ? this.state.query.pageSize : null, pagination);
      return {
        items: r.pageItems, layout: r.layout, page: r.currentPage, pageCount: r.pageCount,
        totalItems: this.items.length, filteredItems: filtered.length,
        hasMore: r.currentPage + 1 < r.pageCount, categoryCounts, tagCounts,
      };
    }
    const plugin = this.layouts.get(layout);
    if (!plugin) throw new ElementGridError('UNKNOWN_LAYOUT', `Unregistered layout: ${layout}`);
    const result = plugin.calculate({ ...context, items: filtered });
    validateCustomResult(filtered, result);
    return {
      items: [...filtered], layout: result, page: 0, pageCount: filtered.length ? 1 : 0,
      totalItems: source ? this.total ?? null : this.items.length,
      filteredItems: source ? this.total ?? null : filtered.length,
      hasMore: source ? this.hasMore ?? false : false, categoryCounts, tagCounts,
    };
  }

  private disconnectSource(): void {
    this.revision++;
    this.abort?.abort();
    this.abort = null;
    this.unsubscribeSource?.();
    this.unsubscribeSource = null;
    this.source = null;
    this.total = undefined;
    this.hasMore = undefined;
  }
  private connectSource(source: DataSource<T>): void {
    invariant(typeof source.id === 'string' && !!source.id && typeof source.load === 'function', 'INVALID_SOURCE', 'Data source requires id and load()');
    if (source.subscribe) this.unsubscribeSource = source.subscribe(() => { void this.refresh(); });
  }

  setItems(items: readonly T[]): void {
    this.ensureAlive();
    const copy = validateItems(items); // validate first; do not destroy source on invalid input
    this.disconnectSource();
    this.items = copy;
    const { source: _oldSource, ...otherOptions } = this.options;
    this.options = { ...otherOptions, items: copy };
    this.emitStatus(copy.length ? 'ready' : 'empty');
    this.reconcileSelection();
    this.emit({ type: 'data', items: [...copy], total: copy.length });
  }

  async setSource(source: DataSource<T> | null): Promise<void> {
    this.ensureAlive();
    this.disconnectSource();
    this.items = [];
    const { items: _oldItems, source: _oldSource, ...otherOptions } = this.options;
    this.options = { ...otherOptions, ...(source ? { source } : {}) };
    this.source = source;
    this.reconcileSelection();
    if (!source) {
      this.emitStatus('empty');
      this.emit({ type: 'data', items: [], total: 0 });
      return;
    }
    this.connectSource(source);
    await this.refresh();
  }

  async refresh(): Promise<void> {
    this.ensureAlive();
    if (!this.source) return;
    const source = this.source;
    this.abort?.abort();
    const revision = ++this.revision;
    const controller = new AbortController();
    this.abort = controller;
    this.emitStatus('loading');
    try {
      const result = await source.load(this.getState().query, controller.signal);
      if (revision !== this.revision || this.destroyed || controller.signal.aborted) return;
      const next = validateItems(result.items);
      if (result.total !== undefined) {
        invariant(Number.isSafeInteger(result.total) && result.total >= 0, 'INVALID_TOTAL', 'Source total must be nonnegative integer');
      }
      this.items = next;
      this.total = result.total;
      this.hasMore = result.hasMore;
      this.reconcileSelection();
      this.emitStatus(next.length ? 'ready' : 'empty');
      this.emit({ type: 'data', items: [...next], ...(this.total !== undefined ? { total: this.total } : {}) });
    } catch (error) {
      if (revision !== this.revision || controller.signal.aborted || this.destroyed) return;
      const message = error instanceof Error ? error.message : String(error);
      this.emitStatus('error', message);
      this.emit({ type: 'error', code: error instanceof ElementGridError ? error.code : 'SOURCE_LOAD_FAILED', message });
    }
  }

  setSelectedId(id: ItemId | null): void { this.select(id, 'programmatic'); }
  /** Optional richer input-source method for platform adapters. */
  select(id: ItemId | null, source: 'pointer' | 'keyboard' | 'programmatic'): void {
    this.ensureAlive();
    if (id !== null) {
      const item = this.items.find(it => it.id === id);
      invariant(item || this.source, 'UNKNOWN_ITEM', `Unknown item ID: ${id}`);
      invariant(!item?.disabled, 'DISABLED_ITEM', `Cannot select disabled item ${id}`);
    }
    if (this.state.selectedId === id) return;
    this.updateState({ selectedId: id });
    this.emit({ type: 'select', id, item: this.items.find(it => it.id === id) ?? null, source });
  }
  setPreviewId(id: ItemId | null): void {
    this.ensureAlive();
    if (id !== null) invariant(this.items.some(item => item.id === id), 'UNKNOWN_ITEM', `Unknown preview ID: ${id}`);
    if (this.state.previewId === id) return;
    this.updateState({ previewId: id });
    this.emit({ type: 'preview', id, item: this.items.find(it => it.id === id) ?? null });
  }
  setQuery(query: Partial<QueryState>): void {
    this.ensureAlive();
    const next = validateQuery({ ...this.state.query, ...query });
    const filtersChanged = next.text !== this.state.query.text || next.categoryIds.join('\u0000') !== this.state.query.categoryIds.join('\u0000') || next.categoryMatch !== this.state.query.categoryMatch || (next.tagIds ?? []).join('\u0000') !== (this.state.query.tagIds ?? []).join('\u0000') || next.orderBy !== this.state.query.orderBy || next.direction !== this.state.query.direction || next.pageSize !== this.state.query.pageSize;
    const adjusted = { ...next, page: filtersChanged && query.page === undefined ? 0 : next.page };
    this.updateState({ query: adjusted, activeCategoryId: adjusted.categoryIds.length === 1 ? adjusted.categoryIds[0]! : null });
    this.reconcileSelection();
    this.emit({ type: 'query', query: adjusted });
    if (this.source) void this.refresh();
  }
  toggleCategory(id: string): void {
    this.ensureAlive();
    const old = this.state.query.categoryIds;
    this.setQuery({ categoryIds: old.includes(id) ? old.filter(c => c !== id) : [...old, id], page: 0 });
  }
  setTags(tags: readonly string[]): void {
    this.ensureAlive();
    this.setQuery({ tagIds: [...new Set(tags)], page: 0 });
  }
  toggleTag(tag: string): void {
    this.ensureAlive();
    const old = this.state.query.tagIds ?? [];
    this.setTags(old.includes(tag) ? old.filter(t => t !== tag) : [...old, tag]);
  }
  clearFilters(): void {
    this.ensureAlive();
    this.setQuery({ text: '', categoryIds: [], tagIds: [], page: 0 });
  }
  setCategory(id: string | null): void {
    this.ensureAlive();
    this.setQuery({ categoryIds: id ? [id] : [], page: 0 });
  }
  setCatalogOpen(open: boolean): void {
    this.ensureAlive();
    if (open === this.state.catalogOpen) return;
    this.updateState({ catalogOpen: open });
    this.emit({ type: 'catalog', open });
  }
  updateOptions(patch: Partial<Omit<TableOptions<T>, 'items' | 'source' | 'onEvent'>>): void {
    this.ensureAlive();
    const combined = {
      ...this.options, ...patch,
      layoutOptions: { ...this.options.layoutOptions, ...patch.layoutOptions },
      browser: { ...this.options.browser, ...patch.browser },
      tile: { ...this.options.tile, ...patch.tile },
    };
    validateLayoutOptions(combined.layoutOptions);
    if (combined.tile) validateTileAppearance(combined.tile);
    const newCats = patch.categories ? validateCategories(patch.categories) : this.categories;
    this.options = combined;
    this.categories = newCats;
    if (patch.browser?.categoryMode === 'single' && this.state.query.categoryIds.length > 1) this.setCategory(this.state.query.categoryIds[0]!);
    if (patch.browser?.pageSize !== undefined && patch.browser.pageSize !== this.state.query.pageSize) this.setQuery({ pageSize: patch.browser.pageSize });
    if (patch.initialCategoryId !== undefined) this.setCategory(patch.initialCategoryId);
    if (patch.theme !== undefined) this.emit({ type: 'config', reason: 'theme' });
    if (patch.layout !== undefined || patch.layoutOptions !== undefined) this.emit({ type: 'config', reason: 'layout' });
    if (patch.categories !== undefined) this.emit({ type: 'config', reason: 'categories' });
    this.emit({ type: 'config', reason: 'options' });
  }
  setTheme(theme: ThemeSelection): void { this.updateOptions({ theme }); }
  setLayout(layout: GridMode): void { this.updateOptions({ layout }); }
  registerLayout(strategy: LayoutStrategy<T>): () => void {
    this.ensureAlive();
    invariant(!!strategy.id && !!strategy.calculate, 'INVALID_LAYOUT', 'Layout requires id and calculate');
    invariant(strategy.id !== 'auto-grid' && strategy.id !== 'positioned' && !this.layouts.has(strategy.id), 'DUPLICATE_LAYOUT', `Layout ${strategy.id} already exists`);
    this.layouts.set(strategy.id, strategy);
    this.emit({ type: 'config', reason: 'layout' });
    return () => { if (this.layouts.get(strategy.id) === strategy) { this.layouts.delete(strategy.id); this.emit({ type: 'config', reason: 'layout' }); } };
  }
  registerSymbolStrategy(id: string, resolver: (label: string, locale?: string) => string): () => void {
    this.ensureAlive();
    invariant(!!id.trim() && typeof resolver === 'function', 'INVALID_SYMBOL', 'Symbol strategy needs an ID and resolver');
    invariant(!['first-two', 'smart-two', 'initials', 'none'].includes(id) && !this.symbols.has(id), 'DUPLICATE_SYMBOL', `Symbol strategy ${id} already exists`);
    this.symbols.set(id, resolver);
    this.emit({ type: 'config', reason: 'options' });
    return () => { if (this.symbols.get(id) === resolver) { this.symbols.delete(id); this.emit({ type: 'config', reason: 'options' }); } };
  }
  registerTheme(theme: ThemeDefinition): () => void {
    this.ensureAlive();
    invariant(!!theme.id && !!theme.light, 'INVALID_THEME', 'Theme requires id and light tokens');
    invariant(!this.themes.has(theme.id), 'DUPLICATE_THEME', `Theme ${theme.id} already registered`);
    this.themes.set(theme.id, theme);
    this.emit({ type: 'config', reason: 'theme' });
    return () => { if (this.themes.get(theme.id) === theme) { this.themes.delete(theme.id); this.emit({ type: 'config', reason: 'theme' }); } };
  }
  subscribe(listener: Listener<T>): () => void {
    this.ensureAlive();
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  destroy(): void {
    if (this.destroyed) return;
    this.disconnectSource();
    this.listeners.clear();
    this.layouts.clear();
    this.themes.clear();
    this.symbols.clear();
    this.destroyed = true;
  }
}

function validateCustomResult<T extends GridItem>(items: readonly T[], result: ReturnType<LayoutStrategy<T>['calculate']>): void {
  positiveInt(result.columnCount, 'layout.columnCount');
  invariant(Number.isSafeInteger(result.rowCount) && result.rowCount >= 0, 'INVALID_LAYOUT_RESULT', 'layout.rowCount must be nonnegative integer');
  const known = new Set(items.map(item => item.id));
  invariant(Object.keys(result.placements).length === known.size, 'INVALID_LAYOUT_RESULT', 'Custom layout must position every visible item');
  for (const [id, p] of Object.entries(result.placements)) {
    invariant(known.has(id), 'INVALID_LAYOUT_RESULT', `Unknown placement ${id}`);
    positiveInt(p.row, `${id}.row`);
    positiveInt(p.column, `${id}.column`);
    invariant(p.row + (p.rowSpan ?? 1) - 1 <= result.rowCount && p.column + (p.columnSpan ?? 1) - 1 <= result.columnCount, 'INVALID_LAYOUT_RESULT', `${id} outside layout bounds`);
  }
}

export function createGridController<T extends GridItem = GridItem>(options: TableOptions<T> = {}): HeadlessGridController<T> {
  return new HeadlessGridController(options);
}
