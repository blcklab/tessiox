# Chemistry preset

The optional chemistry preset is a ready-to-use periodic table with 118 elements. Each item has a name, symbol, atomic number, category, and position.

```js
import { createTessiox } from '@blcklab/tessiox/dom';
import chemistry from '@blcklab/tessiox/presets/chemistry' with { type: 'json' };
import '@blcklab/tessiox/style.css';

createTessiox('#chemistry', chemistry);
```

If your tooling lacks JSON import support, copy the preset to your app's public files and [load it with `fetch()`](collections.md#load-a-json-collection).

The layout places La and Ac in group 3 and Ce–Lu and Th–Lr in two separate rows. Colors show broad element families for display. The preset focuses on names, symbols, and placement. See the [data sources and layout notes](../data/chemistry/SOURCES.md) for details.
