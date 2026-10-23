# Rows, columns and layouts

Tessiox supports automatic grids and explicitly positioned grids. No special chemistry layout code is required.

## Fixed counts

```ts
layout: 'auto-grid',
layoutOptions: {
  columns: 4, rows: 3,
  columnGapPx: 8, rowGapPx: 8,
  overflow: 'paginate',
},
browser: { pagination: 'pages', pageSize: 12 },
```

`columns` and `rows` can be positive integers or `'auto'`. The overflow options are `extend` (default), `paginate` and `error`; items should not silently disappear. Configure pagination when using fixed small grids with larger collections.

## Responsive container widths

```ts
layoutOptions: {
  columns: 'auto', rows: 'auto',
  breakpoints: [
    { minWidthPx: 0, columns: 2 },
    { minWidthPx: 700, columns: 4 },
    { minWidthPx: 1100, columns: 6 },
  ],
},
```

Breakpoints follow the tile container width, not just the viewport. `minColumns` and `maxColumns` also help constrain automatic sizing. Individual auto-grid items may request `span: { columnSpan: 2, rowSpan: 1 }`.

## Explicit positions

```ts
layout: 'positioned',
layoutOptions: { columns: 18, rows: 9, overflow: 'error' },
items: [{ id: 'hydrogen', label: 'Hydrogen', symbol: 'H', position: { row: 1, column: 1 } }],
```

Positions are one-based. Leave gaps by omitting those positions. Wide grids may scroll horizontally rather than shrinking symbols into unreadable tiles. Your application may register a custom layout strategy with the headless controller when the built-ins are not enough.
