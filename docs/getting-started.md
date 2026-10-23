# Getting started

Tessiox needs a mounting element and some data. It does not choose a default dataset for you.

## Install and render

```bash
npm install @blcklab/tessiox
```

```html
<div id="tiles"></div>
```

```ts
import { createTessioxTiles } from '@blcklab/tessiox/dom';
import '@blcklab/tessiox/style.css';

const tiles = createTessioxTiles('#tiles', {
  items: [
    { id: 'luna', label: 'Luna', symbol: 'Lu' },
    { id: 'sekai', label: 'Sekai64', symbol: 'Sk' },
  ],
  layoutOptions: { columns: 2 },
});
```

`createTessioxTiles` renders **only** the tiles. Your app controls anything around them, including navigation and a custom featured panel.

## One tile, or the complete browser

```ts
import { createTessioxTile, createTessiox } from '@blcklab/tessiox/dom';

const one = createTessioxTile('#identity', { id: 'luna', label: 'Luna' });
const browser = createTessiox('#catalogue', {
  title: 'My projects',
  items: [{ id: 'anyo', label: 'Anyo', symbol: 'An' }],
  browser: { searchable: true, categoryFilter: true, pagination: 'pages', pageSize: 12 },
});
```

These functions return objects you can update with `setItems`, `setTheme`, `setColorMode`, `updateOptions`, and clean up with `destroy`.

## Where do fonts and artwork come from?

Tessiox accepts custom font families and image URLs but doesn't bundle your art or load fonts for you. Include the files and CSS in your own app; then reference them through your item data.

Continue with [tiles and styling](tiles-and-styling.md) or [layouts](layouts.md).
