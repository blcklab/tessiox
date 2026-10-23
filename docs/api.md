# Public API at a glance

## Import paths

| Path | Use |
| --- | --- |
| `@blcklab/tessiox` | Headless controller, types, validators, layout helpers, theme helpers |
| `@blcklab/tessiox/dom` | Vanilla DOM component factories and their TypeScript types |
| `@blcklab/tessiox/style.css` | Optional Vanilla stylesheet |
| `@blcklab/tessiox/presets/chemistry` | Optional chemistry JSON |
| `@blcklab/tessiox/schema/collection.v1.json` | Collection JSON Schema |

## Vanilla factories

- `createTessiox(target, options)` / `createElementGrid(target, options)` — full catalogue browser.
- `createTessioxTiles(target, options)` / `createElementTiles(target, options)` — tiles without extra UI.
- `createTessioxTile(target, item, options)` / `createElementTile(target, item, options)` — one identity tile.

All return an `ElementGridDOM` exposing `element`, `controller`, `setItems`, `setTheme`, `setColorMode`, `updateOptions`, `refresh`, and `destroy`.

## Headless controller

```ts
import { createGridController } from '@blcklab/tessiox';
const core = createGridController({ items: [{ id: 'a', label: 'Album A' }] });
const state = core.getState();
const page = core.getView({ width: 600 });
core.setQuery({ text: 'album' });
core.destroy();
```

The controller additionally supports `getItems`, `getCategories`, `getResolvedSymbol`, `resolveTheme`, `setSource`, `setSelectedId`, `setPreviewId`, `setCategory`, `setCatalogOpen`, `updateOptions`, `setTheme`, `setLayout`, `refresh`, `subscribe`, and registration hooks for layouts, symbol strategies and themes.

The core accepts data and measured viewport widths, and contains no browser-specific globals. DOM callbacks are intentionally not serializable to JSON. For precise fields see the exported TypeScript declarations.
