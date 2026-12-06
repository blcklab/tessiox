# Corner labels

Set `visual.badge` to show a short label like **NEW**, **BETA**, or **LIVE**.

```js
const luna = {
  id: 'luna',
  label: 'Luna',
  symbol: 'Lu',
  visual: {
    badge: { text: 'NEW', position: 'top-right', variant: 'soft' },
  },
};
```

| Option | What it controls |
| --- | --- |
| `text` | Label to display. Empty text hides the label. |
| `position` | `top-right` (default), `top-left`, `bottom-right`, or `bottom-left`. |
| `variant` | `soft` (default), `solid`, `outline`, or `plain`. |
| `color` | Label accent. Defaults to the tile's accent. |
| `textColor`, `backgroundColor`, `borderColor` | Individual color overrides. |
| `fontFamily`, `fontSize`, `fontWeight`, `letterSpacing` | Label typography. |
| `opacity` | Transparency from `0` to `1`. |

Use `tile.badge` to set defaults for the whole grid. Each item's `visual.badge` overrides the fields it sets. Use `visible: false` to hide an inherited label.

The label is included in the tile's accessible name. Long labels are shortened on the tile and shown in full in a tooltip. A top-left label moves the tile's index down.
