import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as core from '../dist/index.js';
import * as dom from '../dist/dom/index.js';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
test('Tessiox remains a framework-independent Vanilla JS and TypeScript package', () => {
  assert.equal(pkg.name, '@blcklab/tessiox');
  assert.ok(!pkg.dependencies?.vue && !pkg.peerDependencies?.vue);
  assert.ok(!pkg.dependencies?.react && !pkg.peerDependencies?.react);
  assert.equal(dom.createTessiox, dom.createElementGrid);
  assert.equal(dom.createTessioxTiles, dom.createElementTiles);
  assert.equal(dom.createTessioxTile, dom.createElementTile);
  assert.equal(typeof core.createGridController, 'function');
});
