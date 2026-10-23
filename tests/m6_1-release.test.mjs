import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGridController } from '../dist/index.js';
const css = readFileSync(new URL('../dist/dom/style.css', import.meta.url),'utf8');
const pkg = JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));

test('M6.1 typography is data-driven, and global defaults never depend on a dataset', () => {
  const grid = createGridController();
  assert.deepEqual(grid.getItems(), []);
  grid.destroy();
  const collection = createGridController({items:[{id:'lu',label:'Luna',visual:{typography:{symbol:{fontSize:'27px',opacity:.1},title:{fontFamily:'monospace'}}}}]});
  assert.equal(collection.getItems()[0].visual.typography.symbol.opacity,.1);
  collection.destroy();
});

test('M6.1 overlay symbol CSS never forces a font size over a caller override', () => {
  const rule = css.match(/\.eg \.eg-overlay-symbol\s*\{([^}]*)\}/)?.[1];
  assert.ok(rule,'overlay CSS should exist');
  assert.ok(!/font-size\s*:[^;]*!important/i.test(rule),'font size should respect inline typography configuration');
});

test('M6.1 publishes only the standalone vanilla engine, without adapter dependencies', () => {
  assert.equal(pkg.name,'@blcklab/tessiox');
  assert.match(pkg.version, /^\d+\.\d+\.\d+$/);
  assert.ok(!pkg.dependencies?.vue && !pkg.peerDependencies?.vue);
  assert.ok(!pkg.dependencies?.react && !pkg.peerDependencies?.react);
  assert.equal(pkg.publishConfig.access,'public');
  assert.equal(pkg.publishConfig.tag, undefined, 'workflow chooses next or latest from pushed tag');
  assert.equal(pkg.exports['./dom'].import,'./dist/dom/index.js');
  assert.equal(pkg.exports['./style.css'],'./dist/dom/style.css');
});
