/** Install our *actual npm tarball* into a clean consumer, then test ESM and public types. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const temp = mkdtempSync(join(tmpdir(), 'tessiox-consumer-'));
const exec = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore','pipe','pipe'] });
try {
  const packed = JSON.parse(exec('npm', ['pack', '--json', '--ignore-scripts', '--pack-destination', temp], root));
  const tgz = join(temp, packed[0].filename);
  assert.ok(existsSync(tgz), 'npm pack should produce an installable tarball');
  const consumer = join(temp, 'consumer');
  const { mkdirSync } = await import('node:fs');
  mkdirSync(consumer);
  writeFileSync(join(consumer, 'package.json'), JSON.stringify({ private: true, type: 'module' }));
  exec('npm', ['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund', '--package-lock=false', tgz], consumer);
  writeFileSync(join(consumer, 'verify.mjs'), `
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGridController } from '@blcklab/tessiox';
import { createElementTile, createTessioxTiles } from '@blcklab/tessiox/dom';
const grid = createGridController({ items: [{ id:'luna',label:'Luna' }] });
assert.equal(grid.getResolvedSymbol(grid.getItems()[0]), 'Lu');
assert.equal(typeof createElementTile, 'function');
assert.equal(typeof createTessioxTiles, 'function');
const preset = import.meta.resolve('@blcklab/tessiox/presets/chemistry');
assert.equal(JSON.parse(readFileSync(new URL(preset))).items.length,118);
assert.ok(import.meta.resolve('@blcklab/tessiox/style.css').endsWith('/dist/dom/style.css'));
grid.destroy();
`);
  exec('node', ['verify.mjs'], consumer);
  writeFileSync(join(consumer, 'consumer.ts'), `
import { createGridController, type GridItem } from '@blcklab/tessiox';
import { createElementTiles, type ElementGridDOMOptions } from '@blcklab/tessiox/dom';
const item: GridItem = { id: 'luna', label: 'Luna', visual: { typography: { symbol: { fontFamily: 'serif', fontSize: '22px' } } } };
const opts: ElementGridDOMOptions = { items: [item], tile: { typography: { title: { opacity: 0.8 } } } };
const controller = createGridController(opts);
const factory: typeof createElementTiles = createElementTiles;
controller.destroy(); void factory;
`);
  writeFileSync(join(consumer, 'tsconfig.json'), JSON.stringify({ compilerOptions: { module:'ESNext',moduleResolution:'Bundler',target:'ES2022',lib:['ES2022','DOM'],noEmit:true,strict:true }, files:['consumer.ts'] }));
  exec('tsc', ['-p','tsconfig.json'], consumer);
  const installed = JSON.parse(readFileSync(join(consumer,'node_modules/@blcklab/tessiox/package.json'), 'utf8'));
  assert.equal(installed.name, '@blcklab/tessiox');
  assert.equal(installed.version, JSON.parse(readFileSync(join(root,'package.json'))).version);
  assert.ok(!installed.dependencies?.vue && !installed.dependencies?.react);
  console.log(`Packed consumer verified: ${installed.name}@${installed.version}; ESM imports, chemistry/style exports, Vanilla runtime and TypeScript declarations.`);
} finally { rmSync(temp, { recursive: true, force: true }); }
