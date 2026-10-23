# Collections and data

An item only needs an `id` and `label`. The ID must be unique and stable so selection survives sorting and data updates. `symbol`, `description`, `categoryIds`, `tags`, images and metadata are all optional.

```ts
const items = [
  {
    id: 'album-001', label: 'Midnight Sky', categoryIds: ['ambient'],
    tags: ['instrumental'], description: 'A quiet late-night record.',
    metadata: { year: 2026 },
  },
];
```

## Portable JSON collection

Store a whole collection in a JSON file using the versioned document format:

```json
{
  "schemaVersion": 1,
  "id": "albums",
  "label": "Favorite albums",
  "layout": "auto-grid",
  "layoutOptions": { "columns": 4, "rows": "auto" },
  "categories": [{ "id": "ambient", "label": "Ambient" }],
  "items": [{ "id": "album-001", "label": "Midnight Sky", "categoryIds": ["ambient"] }]
}
```

```ts
const collection = await fetch('/albums.json').then(response => response.json());
const grid = createTessiox('#app', collection); // import createTessiox from @blcklab/tessiox/dom
```

No items means an empty state. `items: []` also means an intentional empty state. Nothing is silently replaced with chemistry or sample software.

## Runtime data

Update local data with `grid.setItems(nextItems)`. For server-backed collections, pass a `source` with `id` and `load(query, signal)`; it returns `{items, total?, hasMore?}`. Avoid providing both `items` and `source`. Tessiox passes an abort signal to the source and ignores obsolete requests. For programmatic state, use `grid.controller.setQuery(...)`, `setSelectedId(...)` or `refresh()`.

For portable collection documents use the packaged [JSON Schema](../schema/collection.v1.schema.json) in the source repository, or import `@blcklab/tessiox/schema/collection.v1.json` from npm.
