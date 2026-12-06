<p align="center">
 <img
  src="https://cdn.jsdelivr.net/gh/blcklab/tessiox@master/docs/logo.png"
  alt="Tessiox logo"
  width="110"
/>
</p>

# Tessiox

<p align="left">
  <img src="https://img.shields.io/npm/v/@blcklab/tessiox?style=flat-square" alt="npm version" />
  <img src="https://img.shields.io/npm/dm/@blcklab/tessiox?style=flat-square" alt="downloads" />
  <img src="https://github.com/blcklab/tessiox/actions/workflows/ci.yml/badge.svg?style=flat-square" alt="tests" />
  <img src="https://img.shields.io/github/license/blcklab/tessiox?style=flat-square" alt="license" />
</p>

Tessiox turns your data into periodic-table-style tiles. Use it for a single tile, a responsive grid, or a browsable collection with search, filters, and previews. It works with plain JavaScript and TypeScript.

## Quick start

```sh
npm install @blcklab/tessiox
```

Add a place for the grid in your HTML.

```html
<div id="projects"></div>
```

Then render it from your app.

```js
import { createTessioxTiles } from '@blcklab/tessiox/dom';
import '@blcklab/tessiox/style.css';

createTessioxTiles('#projects', {
  items: [
    { id: 'luna', label: 'Luna', symbol: 'Lu' },
    { id: 'sekai', label: 'Sekai64', symbol: 'Sk' },
  ],
  layoutOptions: { columns: 2 },
});
```

## Learn more

- [Getting started](https://github.com/blcklab/tessiox/blob/master/docs/getting-started.md) covers single tiles, the collection browser, and updating a grid.
- [Documentation](https://github.com/blcklab/tessiox/blob/master/docs/README.md) covers data, responsive layouts, styling, animated artwork, and the chemistry preset.
- [API reference](https://github.com/blcklab/tessiox/blob/master/docs/api.md) lists package imports and controller methods.

## Try it locally

In a checkout of the repo, run `npm ci` and `npm run demo`. The demo uses Node.js 20+ and Python 3. Open [the local demo](http://localhost:4173/demo/).

[MIT License](https://github.com/blcklab/tessiox/blob/master/LICENSE)
