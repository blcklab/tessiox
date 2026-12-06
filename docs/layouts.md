# Grid layouts

The default `auto-grid` layout places items in order. Set `columns` and `rows` to positive integers or `'auto'`. An item can span multiple cells using `span: { columnSpan: 2, rowSpan: 1 }`.

## Responsive columns

Set breakpoints using the width of the grid container.

```js
const layoutOptions = {
  breakpoints: [
    { minWidthPx: 0, columns: 2 },
    { minWidthPx: 700, columns: 4 },
    { minWidthPx: 1100, columns: 6 },
  ],
  columnGapPx: 8,
  rowGapPx: 8,
};
```

Use `minColumns` and `maxColumns` to limit automatic sizing.

## Fixed pages

```js
createTessiox('#projects', {
  items,
  layoutOptions: { columns: 4, rows: 3, overflow: 'paginate' },
  browser: { pagination: 'pages', pageSize: 12 },
});
```

By default, `overflow: 'extend'` lets the grid grow. Use `'error'` if exceeding the configured grid size should raise an error.

## Place items by hand

Use `layout: 'positioned'` and give each item a one-based row and column. Leave cells empty by omitting those positions.

```js
createTessioxTiles('#chemistry', {
  layout: 'positioned',
  layoutOptions: { columns: 18, rows: 9 },
  items: [
    { id: 'hydrogen', label: 'Hydrogen', symbol: 'H', position: { row: 1, column: 1 } },
  ],
});
```
