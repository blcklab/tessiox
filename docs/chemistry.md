# Optional chemistry dataset

Tessiox does **not** load chemistry by default. This is a regular JSON collection with 118 elements, scientific positions and category colors. Import it only when your application needs it.

```ts
import { createTessiox } from '@blcklab/tessiox/dom';
import chemistry from '@blcklab/tessiox/presets/chemistry' with { type: 'json' };
import '@blcklab/tessiox/style.css';

const table = createTessiox('#chemistry', chemistry);
```

The JSON import uses an import attribute; browser and bundler support differs. If your tooling doesn't support it, copy the JSON to your app's public directory and `fetch()` it instead.

The dataset supplies name, symbol, atomic number, broad display-family categories and positions. It deliberately doesn't attempt to be a complete property or atomic-weight database.

The 18-column layout follows a documented conventional group-3 choice: La and Ac appear in the main table, while Ce–Lu and Th–Lr occupy separate f-block rows. Category colors are illustrative groupings, not official IUPAC classifications. Names and symbols were initially sourced with RDKit tooling and checked against [IUPAC's periodic table](https://iupac.org/what-we-do/periodic-table-of-elements/); element pages link to [PubChem](https://pubchem.ncbi.nlm.nih.gov/docs/elements). See the repository's `data/chemistry/SOURCES.md` for provenance.

If you want a symbol-first Overview view or a larger Detailed view, those are **application configurations** rather than chemistry-only modes baked into Tessiox's core.
