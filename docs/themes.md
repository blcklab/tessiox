# Themes, colors and glass

Tessiox includes four theme names: `classic-minimal`, `premium-glass`, `dark-premium` and `soft-aesthetic`. Each collection may select one, and each item can override its material, accent or images.

```ts
const grid = createTessioxTiles('#tiles', {
  items,
  theme: 'premium-glass',
  colorMode: 'auto',
  tile: { material: 'glass' },
});

grid.setColorMode('dark');
grid.setTheme('classic-minimal');
```

`colorMode` supports `light`, `dark` and `auto` (follow system appearance). For a custom theme, define an `id`, `light` tokens and optional `dark` tokens. Supported tokens include font family, text and surface colors, accent, border, corner radius, spacing, tile size, motion timing and glass controls.

## Glass effect controls

```ts
const item = {
  id: 'luna', label: 'Luna',
  visual: {
    material: 'glass',
    glass: {
      blurPx: 12,
      saturation: 1.1,
      tintOpacity: 0.18,
      highlightOpacity: 0.25,
      borderOpacity: 0.35,
      shadowStrength: 0.3,
    },
  },
};
```

Glass is optional and supports graceful fallback when backdrop blur is unavailable. The stylesheet is opt-in; import `@blcklab/tessiox/style.css` when using the DOM renderer.
