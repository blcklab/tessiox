# Corner labels for tiles

A Tessiox tile can display a small label such as **NEW**, **BETA**, **LIVE**, or **DEMO** in one corner. Labels are optional: nothing changes if you leave `badge` out.

## Give one tile a label

```ts
const luna = {
  id: 'luna',
  label: 'Luna',
  symbol: 'Lu',
  visual: {
    badge: {
      text: 'NEW',
      position: 'top-right',
      variant: 'soft',
      color: '#9474ed',
      opacity: 0.9,
      fontSize: '9px',
    },
  },
};
```

Pass this item to `createTessioxTiles`, `createTessioxTile`, or the Vue adapter's `ElementTiles`. The Vue adapter uses Tessiox's native renderer: no special badge component is required. **Update the Vue adapter dependency to Tessiox 0.1.1 or newer** before using this feature.

## Customize every label

- `text`: label text. No label appears when omitted or empty.
- `visible`: set `false` to hide an inherited label.
- `position`: `top-right` (default), `top-left`, `bottom-right`, or `bottom-left`.
- `variant`: `soft` (default), `solid`, `outline`, or `plain`.
- `color`: accent; if omitted, the tile's accent is used.
- `textColor`, `backgroundColor`, `borderColor`: optional color overrides.
- `opacity`: number from `0` (invisible) to `1` (opaque).
- `fontFamily`, `fontSize`, `fontWeight`, `letterSpacing`: optional text formatting.

You can also define collection defaults under `tile.badge`:

```ts
createTessioxTiles('#projects', {
  items: projects,
  tile: { badge: { variant: 'outline', position: 'top-right', fontSize: '9px' } },
});
```

Each item's `visual.badge` overrides only the properties it defines. When a shared default has `text`, use `visible: false` on an item to hide its label.

### Notes

- Labels are decorative and don't create a second click target. The main tile remains keyboard-accessible, and the label's text is included in its accessible name.
- Very long labels are shortened visually so the acronym still has room; their full text remains in a tooltip.
- Labels at the top-left move the index number down. For small tiles, prefer short text and the top-right position.
- No images, custom fonts, or extra dependencies are needed for labels. Colors and CSS font values are checked before applying them to the DOM.
