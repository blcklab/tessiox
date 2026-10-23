# Chemistry data provenance and limitations

The optional `presets/chemistry/collection.json` is constructed from `elements-source.json` using `scripts/build-chemistry.mjs`.

- **Atomic number, English name, symbol:** initial local data extracted from RDKit's `Chem.GetPeriodicTable()` (RDKit is an authoring convenience, **not a runtime requirement**). Naming reference: [IUPAC's Periodic Table](https://iupac.org/what-we-do/periodic-table-of-elements/), including the officially approved 2016 names of elements 113, 115, 117 and 118.
- **Linked per-element reference:** [PubChem elements](https://pubchem.ncbi.nlm.nih.gov/docs/elements). Each element has an HTTPS link to its PubChem profile by atomic number.
- **Display positions and category labels:** assigned by BLCKLAB's *conventional layout mapping* (`scripts/build-chemistry.mjs`); **not** copied from an official IUPAC classification. Group-3 and period/series positioning choices are explicitly described in the collection metadata and `docs/M3-HANDOFF.md`.

Names and symbols are versioned locally. This distribution does not claim a live verified official periodic-table sync. Atomic weight and other physical/experimental values are intentionally omitted to avoid unverified or outdated scientific claims.

Element information and metadata are ordinary portable JSON and are decoupled from the library's framework-independent core. The dataset file can be replaced by the consuming application's own verified collection without modifying the renderer.
