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

  const categories = [
    { id: 'graphics', label: 'Graphics' },
    { id: 'science', label: 'Science' },
    { id: 'tools', label: 'Developer tools' },
    { id: 'media', label: 'Media' },
  ];

  const items = [
    {
      "id": "luna",
      "label": "Luna",
      "symbol": "Lu",
      "number": 1,
      "categoryIds": [
        "graphics"
      ],
      "description": "Orbital presentation",
      "visual": {
        "accent": "#b5b9f0"
      }
    },
    {
      "id": "helios",
      "label": "Helios",
      "symbol": "He",
      "number": 2,
      "categoryIds": [
        "science"
      ],
      "description": "Solar calculations",
      "visual": {
        "accent": "#e5bd76"
      }
    },
    {
      "id": "anyo",
      "label": "Anyo",
      "symbol": "An",
      "number": 3,
      "categoryIds": [
        "graphics"
      ],
      "description": "Declarative worlds",
      "visual": {
        "accent": "#8fc5bf"
      }
    },
    {
      "id": "sekai64",
      "label": "Sekai64",
      "symbol": "Sk",
      "number": 4,
      "categoryIds": [
        "graphics"
      ],
      "description": "GPU rendering",
      "visual": {
        "accent": "#9eb8da"
      }
    },
    {
      "id": "yuirinx",
      "label": "Yuirinx",
      "symbol": "Yu",
      "number": 5,
      "categoryIds": [
        "tools"
      ],
      "description": "Syntax highlighting",
      "visual": {
        "accent": "#dfafbc"
      }
    },
    {
      "id": "porma",
      "label": "Porma",
      "symbol": "Po",
      "number": 6,
      "categoryIds": [
        "tools"
      ],
      "description": "Reactive components",
      "visual": {
        "accent": "#a4d0a1"
      }
    },
    {
      "id": "bridge",
      "label": "Bridge",
      "symbol": "Br",
      "number": 7,
      "categoryIds": [
        "tools"
      ],
      "description": "Command interfaces",
      "visual": {
        "accent": "#8bc5a4"
      }
    },
    {
      "id": "qrypt",
      "label": "Qrypt",
      "symbol": "Qy",
      "number": 8,
      "categoryIds": [
        "science"
      ],
      "description": "QR codes",
      "visual": {
        "accent": "#91cbd5"
      }
    },
    {
      "id": "omnimatrix",
      "label": "OmniMatrix",
      "symbol": "Om",
      "number": 9,
      "categoryIds": [
        "science"
      ],
      "description": "Optical data transfer",
      "visual": {
        "accent": "#c7a8d7"
      }
    },
    {
      "id": "solis",
      "label": "Solis",
      "symbol": "So",
      "number": 10,
      "categoryIds": [
        "science"
      ],
      "description": "Time-aware lighting",
      "visual": {
        "accent": "#e6bb87"
      }
    },
    {
      "id": "tessiox",
      "label": "Tessiox",
      "symbol": "Te",
      "number": 11,
      "categoryIds": [
        "graphics"
      ],
      "description": "Visual collections",
      "visual": {
        "accent": "#a4d7c7"
      }
    },
    {
      "id": "kineox",
      "label": "Kineox",
      "symbol": "Ki",
      "number": 12,
      "categoryIds": [
        "media"
      ],
      "description": "Cinematic video",
      "visual": {
        "accent": "#c7b4dc"
      }
    },
    {
      "id": "grapheox",
      "label": "Grapheox",
      "symbol": "Gr",
      "number": 13,
      "categoryIds": [
        "science"
      ],
      "description": "Data visualization",
      "visual": {
        "accent": "#9fc5ee"
      }
    },
    {
      "id": "naviox",
      "label": "Naviox",
      "symbol": "Na",
      "number": 14,
      "categoryIds": [
        "tools"
      ],
      "description": "Command navigation",
      "visual": {
        "accent": "#e2b5a9"
      }
    },
    {
      "id": "pxlrei",
      "label": "Pxlrei",
      "symbol": "Px",
      "number": 15,
      "categoryIds": [
        "graphics"
      ],
      "description": "Pixel rendering",
      "visual": {
        "accent": "#e9c278"
      }
    },
    {
      "id": "kireix",
      "label": "Kireix",
      "symbol": "Kr",
      "number": 16,
      "categoryIds": [
        "tools"
      ],
      "description": "Theme systems",
      "visual": {
        "accent": "#b5b5df"
      }
    }
  ];

  function show(item) {
    if (!item) return;
    element('symbol').textContent = item.symbol;
    element('symbol').style.color = item.visual.accent;
    element('label').textContent = item.label;
    element('description').textContent = item.description;
    element('meta').textContent = categories.find(
      (category) => category.id === item.categoryIds[0],
    )?.label ?? '';
  }

  const grid = module.createTessioxTiles(element('grid'), {
    items,
    categories,
    theme: 'premium-glass',
    colorMode: 'dark',
    layoutOptions: {
      columns: 'auto',
      rows: 'auto',
      breakpoints: [
        { minWidthPx: 0, columns: 2 },
        { minWidthPx: 340, columns: 4 },
      ],
    },
    tile: { minSizePx: 66, material: 'glass' },
    onEvent(event) {
      if (event.type === 'select') show(event.item);
    },
  });

  function filter() {
    const category = element('category').value;
    const visible = category === 'all'
      ? items
      : items.filter((item) => item.categoryIds.includes(category));

    grid.setItems(visible);
    const selected = visible.find((item) => item.id === 'tessiox') ?? visible[0];
    grid.controller.setSelectedId(selected.id);
    show(selected);
    element('count').textContent = `${visible.length} projects`;
  }

  listen('category', 'change', filter);
  listen('theme', 'change', () => grid.setTheme(element('theme').value));
  listen('mode', 'change', () => grid.setColorMode(element('mode').value));
  filter();
  element('status').textContent = 'Select a tile to inspect its identity.';

  return () => {
    lifetime.abort();
    grid.destroy();
  };
}
