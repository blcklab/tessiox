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

  const samples = [
    { id: 'a', label: 'Aether', symbol: 'Ae', number: 1 },
    { id: 'b', label: 'Orion', symbol: 'Or', number: 2 },
    { id: 'c', label: 'Nova', symbol: 'No', number: 3 },
  ];

  const grid = module.createTessioxTiles(element('grid'), {
    items: samples,
    theme: 'dark-premium',
    colorMode: 'dark',
    layoutOptions: { columns: 3, rows: 'auto' },
    tile: { minSizePx: 64, maxSizePx: 180 },
  });

  function refresh() {
    const badge = {
      text: element('text').value,
      position: element('position').value,
      variant: element('variant').value,
      color: element('accent').value,
      opacity: Number(element('opacity').value),
      fontSize: `${element('font').value}px`,
      visible: element('visible').checked,
    };
    grid.updateOptions({ tile: { badge } });
    grid.setItems([
      samples[0],
      { ...samples[1], visual: { badge: { text: 'DEMO' } } },
      { ...samples[2], visual: { badge: { visible: false } } },
    ]);
    element('json').textContent = JSON.stringify({ tile: { badge } }, null, 2);
    element('status').textContent = 'Aether inherits; Orion overrides text; Nova hides the label.';
  }

  for (const name of ['text', 'position', 'variant', 'accent', 'opacity', 'font', 'visible']) {
    listen(name, 'input', refresh);
  }
  refresh();

  return () => {
    lifetime.abort();
    grid.destroy();
  };
}
