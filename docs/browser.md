# Browsing and interaction

Use `createTessiox` for a complete catalogue UI, or `createTessioxTiles` when your own app owns the controls and featured preview.

```ts
const browser = createTessiox('#catalog', {
  items,
  categories: [{ id: 'graphics', label: 'Graphics' }],
  browser: {
    searchable: true,
    categoryFilter: true,
    categoryMode: 'multiple',
    tagFilter: true,
    sortable: true,
    pagination: 'pages',
    pageSize: 12,
    showFeaturedPreview: true,
    showMediaGallery: true,
  },
  onEvent(event) {
    if (event.type === 'select') console.log(event.id);
  },
});
```

## Selecting and filtering

`browser.controller.setSelectedId('my-item')` selects by stable ID. Use `browser.controller.setQuery({text: 'moon'})` to filter programmatically, or `{categoryIds: ['graphics'], categoryMatch: 'any'}` to filter by category. Tag filtering accepts `tagIds`, and the controller also supports sorting through query state.

`previewId` is transient (hover/focus) and distinct from committed `selectedId`. The library emits `select`, `preview`, `query`, `data`, `status`, `config`, `catalog`, and `error` events. Subscribe with `controller.subscribe(listener)` and call the returned unsubscribe function when finished.

The browser provides arrow/Home/End/Page Up/Page Down navigation. Test keyboard focus and touch interaction when integrating your own surrounding controls.

## Your own preview

Pass `renderPreview(item)` to return a DOM `Node` for the featured area; pass `renderTile(item)` for a custom tile body. These callbacks belong to the Vanilla renderer, not portable JSON. Or use tiles-only mode and build every part of your preview yourself. No Vue adapter is needed.

**Performance:** `pagination: 'virtual'` is reserved in the public type, but full DOM virtualization is not yet implemented. Use paginated collections for very large catalogues.
