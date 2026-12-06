# API reference

## Package imports

| Import | Use |
| --- | --- |
| `@blcklab/tessiox` | Headless controller, TypeScript types, validation, layout, and theme helpers |
| `@blcklab/tessiox/dom` | Browser components |
| `@blcklab/tessiox/style.css` | Styles for the browser components |
| `@blcklab/tessiox/presets/chemistry` | Optional periodic table JSON |
| `@blcklab/tessiox/schema/collection.v1.json` | JSON Schema for collection files |

## Browser components

| Factory | Renders |
| --- | --- |
| `createTessiox(target, options)` | Collection browser |
| `createTessioxTiles(target, options)` | Grid of tiles |
| `createTessioxTile(target, item, options)` | Single tile |

The factories are also available as `createElementGrid`, `createElementTiles`, and `createElementTile`. Each returns a handle with `element`, `controller`, `setItems`, `setTheme`, `setColorMode`, `setAnimationPlayback`, `setAnimationSpeed`, `updateOptions`, `refresh`, and `destroy`.

## Headless controller

Import `createGridController` when you want Tessiox to handle data, state, and layout for your own renderer.

```js
import { createGridController } from '@blcklab/tessiox';

const core = createGridController({
  items: [{ id: 'album-a', label: 'Album A' }],
});

core.setQuery({ text: 'album' });
const view = core.getView({ width: 600 });
```

Use `getState()` to read the current query and selection, `setSource()` to swap a data source, and `subscribe()` to listen for changes. Call `destroy()` when you're done. The [exported types](../src/contracts.ts) list all options and controller methods.
