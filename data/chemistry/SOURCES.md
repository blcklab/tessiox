# Chemistry data sources

The [chemistry preset](../../presets/chemistry/collection.json) is generated from [the local element data](elements-source.json) by [the build script](../../scripts/build-chemistry.mjs).

- RDKit's `Chem.GetPeriodicTable()` provided the original atomic numbers, English names, and symbols. [IUPAC's periodic table](https://iupac.org/what-we-do/periodic-table-of-elements/) is the naming reference.
- Each item links to its [PubChem element profile](https://pubchem.ncbi.nlm.nih.gov/docs/elements).
- BLCKLAB assigned the display positions and broad category colors. The layout places La and Ac in group 3 and Ce–Lu and Th–Lr in separate rows.

The dataset is versioned with the package. Atomic weights and other physical measurements are outside its scope.
