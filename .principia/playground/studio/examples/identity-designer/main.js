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

  // Generate a small original raster watermark without a network request.
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D is unavailable.');
  context.strokeStyle = '#b7e4d5';
  context.lineWidth = 3;
  for (const angle of [0, Math.PI / 3, -Math.PI / 3]) {
    context.beginPath();
    context.ellipse(80, 80, 66, 23, angle, 0, Math.PI * 2);
    context.stroke();
  }
  context.beginPath();
  context.arc(80, 80, 8, 0, Math.PI * 2);
  context.fillStyle = '#b7e4d5';
  context.fill();
  const artwork = canvas.toDataURL('image/png');

  function readItem() {
    return {
      id: 'aether',
      label: element('label').value.trim() || 'Aether',
      symbol: element('symbol').value.trim().slice(0, 4) || 'Ae',
      visual: {
        variant: element('variant').value,
        material: element('material').value,
        accent: element('accent').value,
        backgroundImage: {
          src: artwork,
          opacity: Number(element('opacity').value),
          fit: 'contain',
        },
        typography: {
          symbol: {
            fontSize: `${element('size').value}px`,
            fontWeight: 700,
          },
        },
        split: { direction: 'horizontal', ratio: [2, 1] },
      },
    };
  }

  const grid = module.createTessioxTile(element('grid'), readItem(), {
    theme: 'premium-glass',
    colorMode: 'dark',
    tile: { minSizePx: 140, maxSizePx: 210 },
  });

  function refresh() {
    const item = readItem();
    grid.setItems([item]);
    const portable = JSON.parse(JSON.stringify(item));
    portable.visual.backgroundImage.src = '[locally generated PNG]';
    element('json').textContent = JSON.stringify(portable, null, 2);
    element('status').textContent = 'Artwork and text opacity are independent.';
  }

  for (const name of ['label', 'symbol', 'accent', 'material', 'variant', 'opacity', 'size']) {
    listen(name, 'input', refresh);
  }
  refresh();

  return () => {
    lifetime.abort();
    grid.destroy();
  };
}
