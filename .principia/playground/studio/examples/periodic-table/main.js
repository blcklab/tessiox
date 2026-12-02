export function run({ module }) {
  const lifetime = new AbortController();
  const { signal } = lifetime;

  function element(name) {
    const node = document.getElementById(`tessiox-${name}`);
    if (!node) {
      throw new Error(`Missing Tessiox element: tessiox-${name}`);
    }
    return node;
  }

  function listen(name, event, handler) {
    element(name).addEventListener(event, handler, { signal });
  }

  const elements = [
    ["H", "Hydrogen", 1, 1, 1],
    ["He", "Helium", 2, 1, 18],
    ["Li", "Lithium", 3, 2, 1],
    ["Be", "Beryllium", 4, 2, 2],
    ["B", "Boron", 5, 2, 13],
    ["C", "Carbon", 6, 2, 14],
    ["N", "Nitrogen", 7, 2, 15],
    ["O", "Oxygen", 8, 2, 16],
    ["F", "Fluorine", 9, 2, 17],
    ["Ne", "Neon", 10, 2, 18],
    ["Na", "Sodium", 11, 3, 1],
    ["Mg", "Magnesium", 12, 3, 2],
    ["Al", "Aluminium", 13, 3, 13],
    ["Si", "Silicon", 14, 3, 14],
    ["P", "Phosphorus", 15, 3, 15],
    ["S", "Sulfur", 16, 3, 16],
    ["Cl", "Chlorine", 17, 3, 17],
    ["Ar", "Argon", 18, 3, 18],
    ["K", "Potassium", 19, 4, 1],
    ["Ca", "Calcium", 20, 4, 2],
    ["Sc", "Scandium", 21, 4, 3],
    ["Ti", "Titanium", 22, 4, 4],
    ["V", "Vanadium", 23, 4, 5],
    ["Cr", "Chromium", 24, 4, 6],
    ["Mn", "Manganese", 25, 4, 7],
    ["Fe", "Iron", 26, 4, 8],
    ["Co", "Cobalt", 27, 4, 9],
    ["Ni", "Nickel", 28, 4, 10],
    ["Cu", "Copper", 29, 4, 11],
    ["Zn", "Zinc", 30, 4, 12],
    ["Ga", "Gallium", 31, 4, 13],
    ["Ge", "Germanium", 32, 4, 14],
    ["As", "Arsenic", 33, 4, 15],
    ["Se", "Selenium", 34, 4, 16],
    ["Br", "Bromine", 35, 4, 17],
    ["Kr", "Krypton", 36, 4, 18],
    ["Rb", "Rubidium", 37, 5, 1],
    ["Sr", "Strontium", 38, 5, 2],
    ["Y", "Yttrium", 39, 5, 3],
    ["Zr", "Zirconium", 40, 5, 4],
    ["Nb", "Niobium", 41, 5, 5],
    ["Mo", "Molybdenum", 42, 5, 6],
    ["Tc", "Technetium", 43, 5, 7],
    ["Ru", "Ruthenium", 44, 5, 8],
    ["Rh", "Rhodium", 45, 5, 9],
    ["Pd", "Palladium", 46, 5, 10],
    ["Ag", "Silver", 47, 5, 11],
    ["Cd", "Cadmium", 48, 5, 12],
    ["In", "Indium", 49, 5, 13],
    ["Sn", "Tin", 50, 5, 14],
    ["Sb", "Antimony", 51, 5, 15],
    ["Te", "Tellurium", 52, 5, 16],
    ["I", "Iodine", 53, 5, 17],
    ["Xe", "Xenon", 54, 5, 18],
    ["Cs", "Caesium", 55, 6, 1],
    ["Ba", "Barium", 56, 6, 2],
    ["La", "Lanthanum", 57, 6, 3],
    ["Ce", "Cerium", 58, 8, 4],
    ["Pr", "Praseodymium", 59, 8, 5],
    ["Nd", "Neodymium", 60, 8, 6],
    ["Pm", "Promethium", 61, 8, 7],
    ["Sm", "Samarium", 62, 8, 8],
    ["Eu", "Europium", 63, 8, 9],
    ["Gd", "Gadolinium", 64, 8, 10],
    ["Tb", "Terbium", 65, 8, 11],
    ["Dy", "Dysprosium", 66, 8, 12],
    ["Ho", "Holmium", 67, 8, 13],
    ["Er", "Erbium", 68, 8, 14],
    ["Tm", "Thulium", 69, 8, 15],
    ["Yb", "Ytterbium", 70, 8, 16],
    ["Lu", "Lutetium", 71, 8, 17],
    ["Hf", "Hafnium", 72, 6, 4],
    ["Ta", "Tantalum", 73, 6, 5],
    ["W", "Tungsten", 74, 6, 6],
    ["Re", "Rhenium", 75, 6, 7],
    ["Os", "Osmium", 76, 6, 8],
    ["Ir", "Iridium", 77, 6, 9],
    ["Pt", "Platinum", 78, 6, 10],
    ["Au", "Gold", 79, 6, 11],
    ["Hg", "Mercury", 80, 6, 12],
    ["Tl", "Thallium", 81, 6, 13],
    ["Pb", "Lead", 82, 6, 14],
    ["Bi", "Bismuth", 83, 6, 15],
    ["Po", "Polonium", 84, 6, 16],
    ["At", "Astatine", 85, 6, 17],
    ["Rn", "Radon", 86, 6, 18],
    ["Fr", "Francium", 87, 7, 1],
    ["Ra", "Radium", 88, 7, 2],
    ["Ac", "Actinium", 89, 7, 3],
    ["Th", "Thorium", 90, 9, 4],
    ["Pa", "Protactinium", 91, 9, 5],
    ["U", "Uranium", 92, 9, 6],
    ["Np", "Neptunium", 93, 9, 7],
    ["Pu", "Plutonium", 94, 9, 8],
    ["Am", "Americium", 95, 9, 9],
    ["Cm", "Curium", 96, 9, 10],
    ["Bk", "Berkelium", 97, 9, 11],
    ["Cf", "Californium", 98, 9, 12],
    ["Es", "Einsteinium", 99, 9, 13],
    ["Fm", "Fermium", 100, 9, 14],
    ["Md", "Mendelevium", 101, 9, 15],
    ["No", "Nobelium", 102, 9, 16],
    ["Lr", "Lawrencium", 103, 9, 17],
    ["Rf", "Rutherfordium", 104, 7, 4],
    ["Db", "Dubnium", 105, 7, 5],
    ["Sg", "Seaborgium", 106, 7, 6],
    ["Bh", "Bohrium", 107, 7, 7],
    ["Hs", "Hassium", 108, 7, 8],
    ["Mt", "Meitnerium", 109, 7, 9],
    ["Ds", "Darmstadtium", 110, 7, 10],
    ["Rg", "Roentgenium", 111, 7, 11],
    ["Cn", "Copernicium", 112, 7, 12],
    ["Nh", "Nihonium", 113, 7, 13],
    ["Fl", "Flerovium", 114, 7, 14],
    ["Mc", "Moscovium", 115, 7, 15],
    ["Lv", "Livermorium", 116, 7, 16],
    ["Ts", "Tennessine", 117, 7, 17],
    ["Og", "Oganesson", 118, 7, 18]
  ];

  // The example owns its chemistry data; Tessiox is domain-independent.
  // La and Ac occupy group 3. The two f-block rows begin below the main table.
  const colors = ['#e7c58d', '#b7d7a2', '#9bb8d9', '#d0b4e4', '#8fcbbd'];
  const items = elements.map(([symbol, label, number, row, column]) => ({
    id: symbol.toLowerCase(),
    label,
    symbol,
    number,
    position: { row, column },
    visual: {
      accent: colors[row >= 8 ? 3 : column === 18 ? 4 : column <= 2 ? 0 : column <= 12 ? 2 : 1],
    },
  }));

  const grid = module.createTessioxTiles(element('grid'), {
    items,
    layout: 'positioned',
    layoutOptions: { columns: 18, rows: 9, overflow: 'error', columnGapPx: 3, rowGapPx: 3 },
    tile: { minSizePx: 44 },
    theme: 'premium-glass',
    colorMode: 'dark',
    onEvent(event) {
      if (event.type !== 'select' || !event.item) return;
      const { number, symbol, label } = event.item;
      element('status').textContent = `${number} · ${symbol} · ${label}`;
    },
  });
  listen('mode', 'change', () => grid.setColorMode(element('mode').value));
  listen('theme', 'change', () => grid.setTheme(element('theme').value));
  element('status').textContent = '118 elements · colors illustrate regions, not official classifications.';

  return () => {
    lifetime.abort();
    grid.destroy();
  };
}
