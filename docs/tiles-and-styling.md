# Tiles and styling

Use `tile` to style the whole grid and `visual` to customize a single item. Typography settings merge by role and property, so changing one item's symbol color keeps the shared font size.

## Add artwork and style the text

```js
const luna = {
  id: 'luna',
  label: 'Luna',
  symbol: 'Lu',
  visual: {
    variant: 'illustrated',
    accent: '#9474ed',
    backgroundImage: { src: '/assets/luna.png', opacity: 0.12, fit: 'contain' },
    typography: {
      symbol: { fontSize: '32px', fontWeight: 800 },
      title: { fontSize: '11px' },
    },
  },
};
```

Image opacity affects the artwork alone. Use `foregroundImage` for artwork in front of the tile. For more control, `layers` accepts image, shape, icon, and symbol layers. Supply `renderIcon` to draw icons from your app.

Set typography for `symbol`, `title`, `subtitle`, or `meta`. Each role supports settings such as `fontFamily`, `fontSize`, `fontWeight`, `color`, and `opacity`. Load any custom fonts in your app's CSS.

## Change the tile shape and finish

| Option | Values |
| --- | --- |
| `variant` | `classic`, `split`, `stacked`, `symbol-only`, `hero`, `badge`, `illustrated` |
| `material` | `inherit`, `flat`, `soft`, `glass`, `frosted`, `outlined`, `elevated` |

For a split tile, set `variant: 'split'` and configure `split`. A vertical split puts the regions side by side. A horizontal split stacks them. Use `ratio` to size the regions and `divider` to draw a line between them.

See also [themes](themes.md), [corner labels](corner-labels.md), and [animated artwork](animated-artwork.md).
