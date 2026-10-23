# Tiles, artwork and typography

You can style a whole collection with `tile` options and give special items their own `visual` overrides. Tessiox merges typography options **per role and per property**: changing the Luna symbol opacity does not reset its font size.

## A subtle image behind the acronym

```ts
const luna = {
  id: 'luna', label: 'Luna', symbol: 'Lu',
  visual: {
    variant: 'illustrated',
    material: 'glass',
    accent: '#9474ed',
    backgroundImage: {
      src: '/assets/luna.png',
      opacity: 0.12,
      scale: 1.1,
      fit: 'contain',
      position: 'center',
    },
    typography: {
      symbol: { fontSize: '32px', fontWeight: 800, opacity: 1 },
      title: { fontSize: '11px', fontWeight: 600 },
      meta: { opacity: 0.45 },
    },
  },
};
```

The image and text are separate layers, so `opacity: 0.12` fades the art without fading `Lu`. Use `foregroundImage` for image-first identities. `layers` also supports decorative image, shape, icon or symbol content. An icon provider is supplied by the application through `renderIcon`.

## Tile compositions

Built-in variants: `classic`, `split`, `stacked`, `symbol-only`, `hero`, `badge` and `illustrated`. Materials: `inherit`, `flat`, `soft`, `glass`, `frosted`, `outlined`, `elevated`.

For split tiles use `visual.split`:

```ts
visual: {
  variant: 'split',
  split: { direction: 'vertical', ratio: [1, 1.3], divider: true },
}
```

`vertical` separates left and right regions; `horizontal` separates top and bottom regions. The ratio controls their relative sizes.

## Custom fonts and sizes

Control `fontFamily`, `fontSize`, `fontWeight`, `fontStyle`, `letterSpacing`, `lineHeight`, `textTransform`, `color`, `opacity`, `textAlign` and optional `gradientText`. They can be set independently for `symbol`, `title`, `subtitle` and `meta`:

```ts
tile: {
  typography: {
    symbol: { fontFamily: 'Inter, sans-serif', fontSize: '30px' },
    title: { fontSize: '12px', opacity: 0.95 },
  },
}
```

Supply custom fonts in your own CSS. The browser renderer validates CSS values before applying them; unsupported declarations are ignored. Very small tiles still need sensible font sizes and contrast.

Animated GIFs work in background, foreground and legacy image layers. See [Animated artwork](animated-artwork.md) for optional playback controls and reduced-motion behavior.
