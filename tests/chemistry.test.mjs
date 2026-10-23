import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGridController } from '../dist/index.js';

const chemistry = JSON.parse(readFileSync(new URL('../presets/chemistry/collection.json', import.meta.url), 'utf8'));
const byNumber = new Map(chemistry.items.map(x => [x.number,x]));
const position = n => byNumber.get(n).position;
const options = () => ({
  items:chemistry.items, categories:chemistry.categories,layout:chemistry.layout,
  layoutOptions:chemistry.layoutOptions,tile:chemistry.tile,browser:chemistry.browser,
  selectionFallback:'first-visible',
});

test('chemistry is a versioned optional JSON dataset with 118 unique items', () => {
  assert.equal(chemistry.schemaVersion,1);
  assert.equal(chemistry.items.length,118);
  assert.equal(chemistry.layout,'positioned');
  assert.equal(chemistry.layoutOptions.columns,18);
  assert.equal(chemistry.layoutOptions.rows,9);
  assert.deepEqual(chemistry.items.map(e=>e.number),Array.from({length:118},(_,i)=>i+1));
  assert.equal(new Set(chemistry.items.map(e=>e.id)).size,118);
  assert.equal(new Set(chemistry.items.map(e=>e.symbol)).size,118);
  assert.equal(new Set(chemistry.items.map(e=>`${e.position.row}:${e.position.column}`)).size,118);
  assert.equal(byNumber.get(1).symbol,'H');
  assert.equal(byNumber.get(13).label,'Aluminium');
  assert.equal(byNumber.get(16).label,'Sulfur');
  assert.deepEqual([113,115,117,118].map(n=>byNumber.get(n).symbol),['Nh','Mc','Ts','Og']);
  assert.ok(chemistry.metadata.arrangement.includes('La/Ac'));
});

test('18-column classic positions and detached series use no duplicate tiles', () => {
  assert.deepEqual(position(1),{row:1,column:1});
  assert.deepEqual(position(2),{row:1,column:18});
  assert.deepEqual(position(10),{row:2,column:18});
  assert.deepEqual(position(26),{row:4,column:8});
  assert.deepEqual(position(57),{row:6,column:3});
  assert.deepEqual(position(58),{row:8,column:4});
  assert.deepEqual(position(71),{row:8,column:17});
  assert.deepEqual(position(72),{row:6,column:4});
  assert.deepEqual(position(86),{row:6,column:18});
  assert.deepEqual(position(89),{row:7,column:3});
  assert.deepEqual(position(90),{row:9,column:4});
  assert.deepEqual(position(103),{row:9,column:17});
  assert.deepEqual(position(104),{row:7,column:4});
  assert.deepEqual(position(118),{row:7,column:18});
  for(const item of chemistry.items) {
    assert.ok(item.position.row >= 1 && item.position.row <= 9);
    assert.ok(item.position.column >= 1 && item.position.column <= 18);
    assert.ok(chemistry.categories.some(cat=>item.categoryIds.includes(cat.id)));
    assert.match(item.links[0].href, /^https:\/\/pubchem\.ncbi\.nlm\.nih\.gov\/element\/\d+$/);
  }
});

test('headless engine renders positioned chemistry through generic API', () => {
  const grid = createGridController(options());
  let view = grid.getView({width:1536});
  assert.equal(view.items.length,118);
  assert.deepEqual([view.layout.columnCount,view.layout.rowCount],[18,9]);
  assert.deepEqual(view.layout.placements['element-118'],{row:7,column:18});
  assert.equal(grid.getResolvedSymbol(byNumber.get(118)),'Og');
  grid.setSelectedId('element-79');
  assert.equal(grid.getState().selectedId,'element-79');
  grid.setQuery({text:'gold'});
  view = grid.getView({width:480});
  assert.equal(view.items.length,1);
  assert.equal(view.items[0].number,79);
  assert.deepEqual(view.layout.placements['element-79'],{row:6,column:11});
  grid.setQuery({text:''});
  grid.setCategory('noble-gas');
  view = grid.getView({width:480});
  assert.equal(view.items.length,7);
  assert.ok(view.items.every(item=>item.categoryIds.includes('noble-gas')));
  grid.setCategory(null);
  assert.equal(grid.getView({width:1024}).items.length,118);
  grid.destroy();
});

test('headless engine still defaults to empty and has no chemistry import', () => {
  const empty = createGridController();
  assert.equal(empty.getState().status,'empty');
  assert.equal(empty.getView({width:800}).items.length,0);
  empty.destroy();
});
