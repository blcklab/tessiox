# Collection browser

Use `createTessiox` to add search, filters, pagination, and a featured preview to a grid.

```js
const browser = createTessiox('#catalogue', {
  items: [
    { id: 'luna', label: 'Luna', categoryIds: ['graphics'], tags: ['moon'] },
  ],
  categories: [{ id: 'graphics', label: 'Graphics' }],
  browser: {
    searchable: true,
    categoryFilter: true,
    tagFilter: true,
    sortable: true,
    pagination: 'pages',
    pageSize: 12,
    showFeaturedPreview: true,
  },
  onEvent(event) {
    if (event.type === 'select') console.log(event.id);
  },
});
```

## Control selection and search

Use `browser.controller.setSelectedId('luna')` to select a tile, or `browser.controller.setQuery({ text: 'luna' })` to search. The query also accepts `categoryIds`, `categoryMatch`, `tagIds`, `orderBy`, and `direction`. Hover and keyboard focus can update the preview while preserving the current selection.

`controller.subscribe(listener)` listens for state changes and returns a function you can call to unsubscribe. The grid supports arrow keys, Home, End, Page Up, and Page Down.

Use `pagination: 'pages'` for large collections. The `virtual` option is reserved for future support.

## Customize the preview

Pass `renderPreview(item)` to return a DOM node for the featured area. Use `showMediaGallery: true` to display the item's media. If your app already has its own controls and preview, mount the grid with `createTessioxTiles`.
