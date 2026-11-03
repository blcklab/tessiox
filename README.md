# Tessiox

**Beautiful tiles. Any collection. Your design.**

Tessiox is a data-driven visual collection library for plain JavaScript and TypeScript. Use one standalone identity tile, a responsive grid of tiles, or an interactive catalogue with search, categories and previews. Bring your own data and style it your way—no framework required.

- **Framework independent:** the headless core has no DOM, Vue or React dependencies. The optional browser renderer is plain Vanilla JS.
- **Data first:** without `items` or a data source, the collection starts empty. Chemistry is an explicitly imported JSON preset, not the default.
- **Flexible design:** control columns, rows, spacing, responsive breakpoints, premium glass, artwork opacity and each text role's font.
- **Animated artwork:** optional GIF play/pause controls, 0.25×–4× frame playback, and reduced-motion support.
- **Composable:** use only the tiles inside your existing site. Tessiox does not need to own your featured panel or page layout.

## Install

```bash
npm install @blcklab/tessiox
```

The first stable release is `0.1.0`. Install it from npm once the `v0.1.0` tag has been published, or run the source locally in the meantime.

## Your first tile grid

```html
<div id="projects"></div>
```

```ts
import { createTessioxTiles } from '@blcklab/tessiox/dom';
import '@blcklab/tessiox/style.css';

const tiles = createTessioxTiles('#projects', {
  items: [
    { id: 'sekai', label: 'Sekai64', symbol: 'Sk' },
    { id: 'luna', label: 'Luna', symbol: 'Lu', visual: {
      accent: '#8a72ee',
      backgroundImage: { src: '/assets/luna.png', opacity: 0.12 },
      typography: { symbol: { fontSize: '32px', fontWeight: 800 } },
    } },
  ],
  layoutOptions: { columns: 4, rows: 'auto' },
  theme: 'premium-glass',
});

// Update without replacing the surrounding application.
tiles.setItems([{ id: 'anyo', label: 'Anyo', symbol: 'An' }]);
// Dispose when your page/component unmounts.
tiles.destroy();
```

Tessiox works with one item or many. You can also use `createTessioxTile(target, item, options)` for a single tile or `createTessiox(target, options)` for the full browser.

## More than a project grid

Use it for software, albums, characters, tools, collections, or a familiar periodic-table layout. Content goes in your item data, while themes and layouts describe the presentation.

For chemistry, import `@blcklab/tessiox/presets/chemistry` explicitly. It contains 118 elements as an optional JSON collection.

## Documentation

- [Start here](https://github.com/blcklab/tessiox/blob/master/docs/getting-started.md) — install, render and update your first collection
- [Items and JSON collections](https://github.com/blcklab/tessiox/blob/master/docs/collections.md) — portable data, categories and loading
- [Animated GIF artwork](https://github.com/blcklab/tessiox/blob/master/docs/animated-artwork.md) — controls, reduced-motion, playback speed and fallbacks
- [Tiles, artwork and fonts](https://github.com/blcklab/tessiox/blob/master/docs/tiles-and-styling.md) — opacity, image layers, split tiles, per-item overrides
- [Layouts](https://github.com/blcklab/tessiox/blob/master/docs/layouts.md) — fixed/automatic columns, responsive rules and scientific positioning
- [Collection browser](https://github.com/blcklab/tessiox/blob/master/docs/browser.md) — search, filters, previews, events and keyboard support
- [Themes](https://github.com/blcklab/tessiox/blob/master/docs/themes.md) — light/dark, custom tokens and premium glass
- [Chemistry preset](https://github.com/blcklab/tessiox/blob/master/docs/chemistry.md) — import and caveats
- [API reference](https://github.com/blcklab/tessiox/blob/master/docs/api.md) — entry points and controller methods

## Try the examples

From the repository (Node.js 20 or newer):

```bash
npm ci
npm run check
npm run demo
```

Open `http://localhost:4173/demo/` for the Vanilla demo. The Vue adapter and private Studio are **different projects**; they are not required to install or use Tessiox.

## Package imports

| Import | What it provides |
| --- | --- |
| `@blcklab/tessiox` | Pure TypeScript data, state, layouts and types |
| `@blcklab/tessiox/dom` | Vanilla tile and browser components |
| `@blcklab/tessiox/style.css` | Optional browser styling |
| `@blcklab/tessiox/presets/chemistry` | Optional 118-element JSON dataset |
| `@blcklab/tessiox/schema/collection.v1.json` | JSON Schema for portable collections |

Tessiox follows semantic versioning. Features may evolve in future releases; breaking API changes will be versioned accordingly. Issues and contributions are welcome at [GitHub](https://github.com/blcklab/tessiox).

MIT License. © BLCKLAB.

### Tile corner labels (0.1.1)

Use `visual.badge` to put small `NEW`, `BETA`, `DEMO` or `LIVE` labels on any tile, with configurable positions, colors, font size and opacity. See [the corner-label guide](docs/corner-labels.md).
