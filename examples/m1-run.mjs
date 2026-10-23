import { readFile } from 'node:fs/promises';
import { createGridController } from '../dist/index.js';

const portfolio = JSON.parse(await readFile(new URL('./portfolio-collection.json', import.meta.url)));
const grid = createGridController(portfolio);
const desktop = grid.getView({ width: 1000 });
console.log(`Collection: ${portfolio.label}`);
console.log(`Entries: ${desktop.totalItems} | Columns: ${desktop.layout.columnCount} | Rows: ${desktop.layout.rowCount}`);
console.log(`Page 1/${desktop.pageCount}:`, desktop.items.map(i => grid.getResolvedSymbol(i)).join(' · '));
grid.setQuery({page:1});
const next = grid.getView({width:1000});
console.log(`Page 2/${next.pageCount}:`, next.items.map(i => grid.getResolvedSymbol(i)).join(' · '));
grid.setItems([]);
console.log(`After setItems([]): ${grid.getState().status}`);
grid.destroy();
