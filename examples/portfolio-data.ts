/**
 * M0 compatibility fixture, derived from the uploaded portfolio (24 entries).
 * Original previewKey and packageName remain in metadata: never in the core.
 * The dataset includes 16 explicitly marked DEMO entries, not real products.
 * All category inference happened here, outside the library.
 */
import type { GridItem, Category } from '../src/index.js';

export interface PortfolioMetadata {
  readonly packageName: string;
  readonly sample: boolean;
  readonly previewKey: string | null;
  readonly previewLines?: readonly string[];
}

export const portfolioItems = [
  {
    "id": "@blcklab/sekai64",
    "label": "Sekai64",
    "symbol": "Sk",
    "number": 1,
    "description": "A TypeScript renderer for modern web graphics, with WebGPU and WebGL2 paths and the pieces I need for interactive 3D work.",
    "categoryIds": [
      "graphics"
    ],
    "tags": [
      "WebGPU",
      "WebGL2",
      "TypeScript"
    ],
    "visual": {
      "accent": "rgb(139, 92, 246)",
      "appearance": "standard",
      "fallback": "symbol"
    },
    "metadata": {
      "packageName": "@blcklab/sekai64",
      "sample": false,
      "previewKey": "terminal",
      "previewLines": [
        "renderer · WebGPU / WebGL2",
        "draw · shade · present"
      ]
    },
    "links": [
      {
        "id": "source",
        "label": "GitHub",
        "href": "https://github.com/blcklab/sekai64",
        "external": true
      }
    ]
  },
  {
    "id": "@blcklab/anyo",
    "label": "Anyo",
    "symbol": "An",
    "number": 2,
    "description": "A JSON-first way to describe worlds, entities, avatars, and interactions without tying the data model to one renderer.",
    "categoryIds": [
      "graphics"
    ],
    "tags": [
      "3D worlds",
      "JSON",
      "Developer tools"
    ],
    "visual": {
      "accent": "rgb(79, 70, 229)",
      "appearance": "standard",
      "fallback": "symbol"
    },
    "metadata": {
      "packageName": "@blcklab/anyo",
      "sample": false,
      "previewKey": "terminal",
      "previewLines": [
        "world.json · entities · systems",
        "describe · compose · render"
      ]
    },
    "links": [
      {
        "id": "source",
        "label": "GitHub",
        "href": "https://github.com/blcklab/anyo",
        "external": true
      }
    ]
  },
  {
    "id": "@blcklab/anyo-world-loader",
    "label": "World Loader",
    "symbol": "Wl",
    "number": 3,
    "description": "A loader for opening an Anyo world straight from a repository, so a world can be versioned, shared, forked, and opened like code.",
    "categoryIds": [
      "worlds"
    ],
    "tags": [
      "Anyo",
      "GitHub",
      "Interactive web"
    ],
    "visual": {
      "accent": "rgb(14, 165, 233)",
      "appearance": "standard",
      "fallback": "symbol"
    },
    "metadata": {
      "packageName": "@blcklab/anyo-world-loader",
      "sample": false,
      "previewKey": "terminal",
      "previewLines": [
        "repo → world",
        "load · resolve · open"
      ]
    },
    "links": [
      {
        "id": "source",
        "label": "GitHub",
        "href": "https://github.com/blcklab/anyo-world-loader",
        "external": true
      }
    ]
  },
  {
    "id": "@blcklab/sumijs",
    "label": "SumiJS",
    "symbol": "Su",
    "number": 4,
    "description": "A lightweight toolkit for rendering text and images as ASCII across terminals, HTML, SVG, JSON, and browser experiences.",
    "categoryIds": [
      "developer-tools"
    ],
    "tags": [
      "ASCII",
      "Browser + Node",
      "Open source"
    ],
    "visual": {
      "accent": "rgb(124, 58, 237)",
      "appearance": "standard",
      "fallback": "symbol"
    },
    "metadata": {
      "packageName": "@blcklab/sumijs",
      "sample": false,
      "previewKey": "ascii"
    },
    "links": [
      {
        "id": "source",
        "label": "GitHub",
        "href": "https://github.com/blcklab/sumijs",
        "external": true
      }
    ]
  },
  {
    "id": "@blcklab/bridge",
    "label": "Bridge",
    "symbol": "Br",
    "number": 5,
    "description": "A browser-native command interface for building interactive terminals, developer tools, shortcuts, and command-driven UI.",
    "categoryIds": [
      "interface"
    ],
    "tags": [
      "Terminal UI",
      "Developer tools",
      "Vue"
    ],
    "visual": {
      "accent": "rgb(15, 23, 42)",
      "appearance": "standard",
      "fallback": "symbol"
    },
    "metadata": {
      "packageName": "@blcklab/bridge",
      "sample": false,
      "previewKey": "terminal",
      "previewLines": [
        "> help",
        "open · build · ship"
      ]
    },
    "links": [
      {
        "id": "source",
        "label": "GitHub",
        "href": "https://github.com/blcklab/bridge",
        "external": true
      }
    ]
  },
  {
    "id": "@blcklab/siriusx",
    "label": "SiriusX",
    "symbol": "Sx",
    "number": 6,
    "description": "A real-catalog astronomy toolkit for observer-based star positions, astrometry, constellations, planning, and renderer adapters.",
    "categoryIds": [
      "astronomy"
    ],
    "tags": [
      "Real stars",
      "Astrometry",
      "TypeScript"
    ],
    "visual": {
      "accent": "rgb(59, 130, 246)",
      "appearance": "standard",
      "fallback": "symbol"
    },
    "metadata": {
      "packageName": "@blcklab/siriusx",
      "sample": false,
      "previewKey": "stars"
    },
    "links": [
      {
        "id": "source",
        "label": "GitHub",
        "href": "https://github.com/blcklab/siriusx",
        "external": true
      }
    ]
  },
  {
    "id": "@blcklab/luna",
    "label": "Luna",
    "symbol": "Lu",
    "number": 7,
    "description": "A focused lunar toolkit for moon position, phase, illumination, rise and set times, visibility, and sky-driven interfaces.",
    "categoryIds": [
      "astronomy"
    ],
    "tags": [
      "Astronomy",
      "Moon data",
      "TypeScript"
    ],
    "visual": {
      "accent": "rgb(99, 102, 241)",
      "appearance": "standard",
      "fallback": "symbol"
    },
    "metadata": {
      "packageName": "@blcklab/luna",
      "sample": false,
      "previewKey": "moon"
    },
    "links": [
      {
        "id": "source",
        "label": "GitHub",
        "href": "https://github.com/blcklab/luna",
        "external": true
      }
    ]
  },
  {
    "id": "@blcklab/helios",
    "label": "Helios",
    "symbol": "He",
    "number": 8,
    "description": "A compact solar toolkit for sun position, sunrise and sunset events, daylight state, and time-aware visual experiences.",
    "categoryIds": [
      "astronomy"
    ],
    "tags": [
      "Solar data",
      "Time aware",
      "TypeScript"
    ],
    "visual": {
      "accent": "rgb(245, 158, 11)",
      "appearance": "standard",
      "fallback": "symbol"
    },
    "metadata": {
      "packageName": "@blcklab/helios",
      "sample": false,
      "previewKey": "solar"
    },
    "links": [
      {
        "id": "source",
        "label": "GitHub",
        "href": "https://github.com/blcklab/helios",
        "external": true
      }
    ]
  },
  {
    "id": "@blcklab/sample-atlas",
    "label": "Atlas Demo",
    "symbol": "At",
    "number": 9,
    "description": "Sample-only project data used to exercise the portfolio catalog, screenshots, external links, and multi-page navigation.",
    "categoryIds": [
      "developer-tools"
    ],
    "tags": [
      "Sample data",
      "Dashboard",
      "Screenshots"
    ],
    "visual": {
      "accent": "rgb(124, 58, 237)",
      "appearance": "standard",
      "fallback": "symbol"
    },
    "metadata": {
      "packageName": "@blcklab/sample-atlas",
      "sample": true,
      "previewKey": "terminal",
      "previewLines": [
        "atlas · inspect · build",
        "sample · gallery · demo"
      ]
    },
    "media": [
      {
        "id": "screenshot-1",
        "kind": "image",
        "src": "/projects/demo/atlas-dashboard.svg",
        "alt": "Sample Atlas dashboard screenshot",
        "caption": "Dashboard sample"
      },
      {
        "id": "screenshot-2",
        "kind": "image",
        "src": "/projects/demo/atlas-detail.svg",
        "alt": "Sample Atlas build graph screenshot",
        "caption": "Build graph sample"
      }
    ],
    "links": [
      {
        "id": "website",
        "label": "Website",
        "href": "https://example.com",
        "external": true
      }
    ]
  },
  {
    "id": "@blcklab/sample-prism",
    "label": "Prism Demo",
    "symbol": "Pr",
    "number": 10,
    "description": "Sample-only developer tool entry with multiple screenshots for testing the selected-project media gallery.",
    "categoryIds": [
      "developer-tools"
    ],
    "tags": [
      "Sample data",
      "CLI",
      "Developer tools"
    ],
    "visual": {
      "accent": "rgb(59, 130, 246)",
      "appearance": "standard",
      "fallback": "symbol"
    },
    "metadata": {
      "packageName": "@blcklab/sample-prism",
      "sample": true,
      "previewKey": "terminal",
      "previewLines": [
        "prism inspect sample.json",
        "parse · validate · preview"
      ]
    },
    "media": [
      {
        "id": "screenshot-1",
        "kind": "image",
        "src": "/projects/demo/prism-console.svg",
        "alt": "Sample Prism console screenshot",
        "caption": "Console sample"
      },
      {
        "id": "screenshot-2",
        "kind": "image",
        "src": "/projects/demo/prism-grid.svg",
        "alt": "Sample Prism project grid screenshot",
        "caption": "Grid sample"
      }
    ],
    "links": [
      {
        "id": "source",
        "label": "GitHub",
        "href": "https://github.com/blcklab",
        "external": true
      }
    ]
  },
  {
    "id": "@blcklab/sample-nova",
    "label": "Nova Demo",
    "symbol": "Nv",
    "number": 11,
    "description": "Sample-only project used to demonstrate a larger BLCKLAB project table.",
    "categoryIds": [
      "developer-tools"
    ],
    "tags": [
      "Sample data",
      "Runtime"
    ],
    "visual": {
      "accent": "rgb(14, 165, 233)",
      "appearance": "standard",
      "fallback": "symbol"
    },
    "metadata": {
      "packageName": "@blcklab/sample-nova",
      "sample": true,
      "previewKey": "stars"
    }
  },
  {
    "id": "@blcklab/sample-forge",
    "label": "Forge Demo",
    "symbol": "Fg",
    "number": 12,
    "description": "Sample-only project used to test pagination and the full-table catalog.",
    "categoryIds": [
      "developer-tools"
    ],
    "tags": [
      "Sample data",
      "Tooling"
    ],
    "visual": {
      "accent": "rgb(15, 23, 42)",
      "appearance": "standard",
      "fallback": "symbol"
    },
    "metadata": {
      "packageName": "@blcklab/sample-forge",
      "sample": true,
      "previewKey": "terminal"
    }
  },
  {
    "id": "@blcklab/sample-orbit",
    "label": "Orbit Demo",
    "symbol": "Or",
    "number": 13,
    "description": "Sample-only astronomy entry used to test project family variety.",
    "categoryIds": [
      "astronomy"
    ],
    "tags": [
      "Sample data",
      "Astronomy"
    ],
    "visual": {
      "accent": "rgb(99, 102, 241)",
      "appearance": "standard",
      "fallback": "symbol"
    },
    "metadata": {
      "packageName": "@blcklab/sample-orbit",
      "sample": true,
      "previewKey": "moon"
    }
  },
  {
    "id": "@blcklab/sample-glyph",
    "label": "Glyph Demo",
    "symbol": "Gl",
    "number": 14,
    "description": "Sample-only typography tool used to exercise the element grid.",
    "categoryIds": [
      "interface"
    ],
    "tags": [
      "Sample data",
      "Typography"
    ],
    "visual": {
      "accent": "rgb(124, 58, 237)",
      "appearance": "standard",
      "fallback": "symbol"
    },
    "metadata": {
      "packageName": "@blcklab/sample-glyph",
      "sample": true,
      "previewKey": "ascii"
    }
  },
  {
    "id": "@blcklab/sample-relay",
    "label": "Relay Demo",
    "symbol": "Ry",
    "number": 15,
    "description": "Sample-only transport layer entry for catalog density testing.",
    "categoryIds": [
      "developer-tools"
    ],
    "tags": [
      "Sample data",
      "Transport"
    ],
    "visual": {
      "accent": "rgb(16, 185, 129)",
      "appearance": "standard",
      "fallback": "symbol"
    },
    "metadata": {
      "packageName": "@blcklab/sample-relay",
      "sample": true,
      "previewKey": "terminal"
    }
  },
  {
    "id": "@blcklab/sample-flux",
    "label": "Flux Demo",
    "symbol": "Fx",
    "number": 16,
    "description": "Sample-only state system project for pagination testing.",
    "categoryIds": [
      "developer-tools"
    ],
    "tags": [
      "Sample data",
      "State"
    ],
    "visual": {
      "accent": "rgb(236, 72, 153)",
      "appearance": "standard",
      "fallback": "symbol"
    },
    "metadata": {
      "packageName": "@blcklab/sample-flux",
      "sample": true,
      "previewKey": "terminal"
    }
  },
  {
    "id": "@blcklab/sample-mesh",
    "label": "Mesh Demo",
    "symbol": "Ms",
    "number": 17,
    "description": "Sample-only geometry project for testing a full ecosystem view.",
    "categoryIds": [
      "graphics"
    ],
    "tags": [
      "Sample data",
      "Geometry"
    ],
    "visual": {
      "accent": "rgb(6, 182, 212)",
      "appearance": "standard",
      "fallback": "symbol"
    },
    "metadata": {
      "packageName": "@blcklab/sample-mesh",
      "sample": true,
      "previewKey": "terminal"
    }
  },
  {
    "id": "@blcklab/sample-vale",
    "label": "Vale Demo",
    "symbol": "Va",
    "number": 18,
    "description": "Sample-only interface project used to fill the catalog naturally.",
    "categoryIds": [
      "interface"
    ],
    "tags": [
      "Sample data",
      "UI"
    ],
    "visual": {
      "accent": "rgb(168, 85, 247)",
      "appearance": "standard",
      "fallback": "symbol"
    },
    "metadata": {
      "packageName": "@blcklab/sample-vale",
      "sample": true,
      "previewKey": "terminal"
    }
  },
  {
    "id": "@blcklab/sample-echo",
    "label": "Echo Demo",
    "symbol": "Ec",
    "number": 19,
    "description": "Sample-only media project used to test selection from the full table.",
    "categoryIds": [
      "interface"
    ],
    "tags": [
      "Sample data",
      "Media"
    ],
    "visual": {
      "accent": "rgb(34, 197, 94)",
      "appearance": "standard",
      "fallback": "symbol"
    },
    "metadata": {
      "packageName": "@blcklab/sample-echo",
      "sample": true,
      "previewKey": "terminal"
    }
  },
  {
    "id": "@blcklab/sample-arc",
    "label": "Arc Demo",
    "symbol": "Ar",
    "number": 20,
    "description": "Sample-only graphics utility used for visual catalog testing.",
    "categoryIds": [
      "graphics"
    ],
    "tags": [
      "Sample data",
      "Graphics"
    ],
    "visual": {
      "accent": "rgb(249, 115, 22)",
      "appearance": "standard",
      "fallback": "symbol"
    },
    "metadata": {
      "packageName": "@blcklab/sample-arc",
      "sample": true,
      "previewKey": "solar"
    }
  },
  {
    "id": "@blcklab/sample-pixel",
    "label": "Pixel Demo",
    "symbol": "Px",
    "number": 21,
    "description": "Sample-only renderer entry used to demonstrate dense project browsing.",
    "categoryIds": [
      "graphics"
    ],
    "tags": [
      "Sample data",
      "Renderer"
    ],
    "visual": {
      "accent": "rgb(139, 92, 246)",
      "appearance": "standard",
      "fallback": "symbol"
    },
    "metadata": {
      "packageName": "@blcklab/sample-pixel",
      "sample": true,
      "previewKey": "terminal"
    }
  },
  {
    "id": "@blcklab/sample-loom",
    "label": "Loom Demo",
    "symbol": "Lm",
    "number": 22,
    "description": "Sample-only framework entry used to demonstrate more than one catalog page.",
    "categoryIds": [
      "developer-tools"
    ],
    "tags": [
      "Sample data",
      "Framework"
    ],
    "visual": {
      "accent": "rgb(37, 99, 235)",
      "appearance": "standard",
      "fallback": "symbol"
    },
    "metadata": {
      "packageName": "@blcklab/sample-loom",
      "sample": true,
      "previewKey": "terminal"
    }
  },
  {
    "id": "@blcklab/sample-rune",
    "label": "Rune Demo",
    "symbol": "Rn",
    "number": 23,
    "description": "Sample-only parser entry used for full-table search testing.",
    "categoryIds": [
      "developer-tools"
    ],
    "tags": [
      "Sample data",
      "Parser"
    ],
    "visual": {
      "accent": "rgb(234, 88, 12)",
      "appearance": "standard",
      "fallback": "symbol"
    },
    "metadata": {
      "packageName": "@blcklab/sample-rune",
      "sample": true,
      "previewKey": "ascii"
    }
  },
  {
    "id": "@blcklab/sample-axis",
    "label": "Axis Demo",
    "symbol": "Ax",
    "number": 24,
    "description": "Sample-only data toolkit used to demonstrate the complete BLCKLAB table.",
    "categoryIds": [
      "developer-tools"
    ],
    "tags": [
      "Sample data",
      "Data"
    ],
    "visual": {
      "accent": "rgb(79, 70, 229)",
      "appearance": "standard",
      "fallback": "symbol"
    },
    "metadata": {
      "packageName": "@blcklab/sample-axis",
      "sample": true,
      "previewKey": "terminal"
    }
  }
] as const satisfies readonly GridItem<PortfolioMetadata>[];

export const portfolioCategories = [
  {
    "id": "astronomy",
    "label": "Astronomy"
  },
  {
    "id": "developer-tools",
    "label": "Developer Tools"
  },
  {
    "id": "graphics",
    "label": "Graphics"
  },
  {
    "id": "interface",
    "label": "Interface"
  },
  {
    "id": "worlds",
    "label": "Worlds"
  }
] as const satisfies readonly Category[];
