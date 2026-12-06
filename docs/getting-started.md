# Getting started

Follow the [README quick start](../README.md#quick-start) to install Tessiox and render a grid with `createTessioxTiles`. Import `@blcklab/tessiox/style.css` once in your app to use the built-in styles.

## Pick what to render

`createTessioxTile` renders one tile. `createTessiox` adds a collection browser with optional search, filters, and previews. Give each call its own mount element in your HTML.

```js
import { createTessioxTile, createTessiox } from '@blcklab/tessiox/dom';

createTessioxTile('#identity', { id: 'luna', label: 'Luna', symbol: 'Lu' });

const browser = createTessiox('#catalogue', {
  title: 'My projects',
  items: [{ id: 'anyo', label: 'Anyo', symbol: 'An' }],
  browser: { searchable: true, pagination: 'pages', pageSize: 12 },
});
```

## Update a grid

Call `setItems(items)` to replace the data. Use `setTheme(theme)` or `setColorMode(mode)` to update the appearance. Call `destroy()` when your app removes the widget.

```js
browser.setItems([{ id: 'luna', label: 'Luna', symbol: 'Lu' }]);
```

For custom images and fonts, serve the assets from your app and reference them in your [tile styles](tiles-and-styling.md).
