import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const manifest = JSON.parse(read('.principia/playground.json'));
let count = 0;

for (const plugin of manifest.plugins) {
  assert.equal(plugin.asset.version, '0.1.1');
  for (const example of plugin.examples) {
    const folder = `${plugin.examplesRoot}/${example.id}`;
    const html = read(`${folder}/index.html`);
    const runner = read(`${folder}/main.js`);
    read(`${folder}/style.css`);
    JSON.parse(read(`${folder}/example.json`));

    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(new Set(ids).size, ids.length, `${folder}: duplicate IDs`);
    assert.ok(ids.every((id) => id.startsWith('tessiox-')), folder);
    for (const match of runner.matchAll(/\b(?:element|listen)\('([^']+)'/g)) {
      assert.ok(ids.includes(`tessiox-${match[1]}`), `${folder}: missing ${match[1]}`);
    }
    execFileSync(process.execPath, ['--input-type=module', '--check'], { input: runner });
    console.log(`PASS ${example.id}: files, IDs and syntax`);
    count++;
  }
}
assert.equal(count, 7);

if (process.argv[2]) {
  const installed = resolve(process.argv[2]);
  const pkg = JSON.parse(readFileSync(resolve(installed, 'package.json'), 'utf8'));
  assert.equal(pkg.name, '@blcklab/tessiox');
  assert.equal(pkg.version, '0.1.1');
  const core = await import(pathToFileURL(resolve(installed, 'dist/index.js')).href);
  const dom = await import(pathToFileURL(resolve(installed, 'dist/dom/index.js')).href);
  for (const name of ['createTessiox', 'createTessioxTile', 'createTessioxTiles']) {
    assert.equal(typeof dom[name], 'function');
  }
  const grid = core.createGridController({
    items: [
      { id: 'a', label: 'Lunar Atlas' },
      { id: 'b', label: 'Solar Atlas' },
    ],
  });
  try {
    grid.setQuery({ text: 'Lunar' });
    const view = grid.getView({ width: 640 });
    assert.deepEqual(view.items.map((item) => item.id), ['a']);
    assert.ok(view.layout.placements.a);
  } finally {
    grid.destroy();
  }
  console.log('PASS published version, DOM exports, core filtering and layout');
} else {
  console.log('Published-package and browser execution not checked.');
}
