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

  const items = [
    { id: 'a', label: 'Lunar Atlas', symbol: 'La' },
    { id: 'b', label: 'Solar Atlas', symbol: 'Sa' },
    { id: 'c', label: 'Orbital Mechanics', symbol: 'Om' },
    { id: 'd', label: 'Optical Signals', symbol: 'Os' },
  ];
  const grid = module.createGridController({
    items,
    layoutOptions: { columns: 'auto', rows: 'auto' },
  });
  element('source').value = JSON.stringify(items, null, 2);

  function refresh() {
    grid.setQuery({ text: element('query').value });
    const view = grid.getView({ width: Number(element('width').value) });
    element('output').textContent = JSON.stringify({
      filteredItems: view.filteredItems,
      items: view.items.map((item) => ({
        id: item.id,
        label: item.label,
        symbol: grid.getResolvedSymbol(item),
        position: view.layout.placements[item.id],
      })),
      columns: view.layout.columnCount,
    }, null, 2);
    element('status').textContent = `${view.items.length} visible items`;
  }

  function apply() {
    try {
      const next = JSON.parse(element('source').value);
      if (!Array.isArray(next)) throw new Error('Expected an array of items.');
      grid.setItems(next);
      refresh();
    } catch (error) {
      element('status').textContent = error.message;
    }
  }
  listen('apply', 'click', apply);
  listen('query', 'input', refresh);
  listen('width', 'input', refresh);
  refresh();

  return () => {
    lifetime.abort();
    grid.destroy();
  };
}
