# Themes

Choose from `classic-minimal`, `premium-glass`, `dark-premium`, or `soft-aesthetic`. Set `colorMode` to `'light'` or `'dark'`, or use `'auto'` to follow the system.

```js
const grid = createTessioxTiles('#tiles', {
  items,
  theme: 'premium-glass',
  colorMode: 'auto',
});

grid.setColorMode('dark');
```

For a custom theme, pass an object with an `id`, `light` tokens, and optional `dark` tokens. Tokens cover colors, typography, spacing, tile size, motion, and glass effects.

## Glass effects

Set `material: 'glass'` on the shared `tile` settings or on an item's `visual` settings. Add `glass` settings there to adjust the effect.

```js
const tile = {
  material: 'glass',
  glass: {
    blurPx: 12,
    tintOpacity: 0.18,
    borderOpacity: 0.35,
  },
};
```

The built-in stylesheet includes a fallback for browsers without backdrop blur.
