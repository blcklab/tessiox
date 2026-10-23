import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
assert.equal(pkg.name, '@blcklab/tessiox');
assert.match(pkg.version, /^\d+\.\d+\.\d+$/, 'Stable release must not have a prerelease suffix');
const lock = JSON.parse(readFileSync(new URL('../package-lock.json', import.meta.url)));
assert.equal(lock.version, pkg.version, 'Lockfile root version must match package.json');
assert.equal(lock.packages[''].version, pkg.version, 'Lockfile package version must match package.json');
assert.ok(!pkg.dependencies?.vue && !pkg.peerDependencies?.vue, 'main must never require Vue');
assert.ok(!pkg.dependencies?.react && !pkg.peerDependencies?.react, 'main must never require React');
const plan = JSON.parse(execFileSync('npm',['pack','--dry-run','--json','--ignore-scripts'],{cwd:new URL('..', import.meta.url),encoding:'utf8'}));
const paths = plan[0].files.map(file=>file.path);
assert.equal(plan[0].version, pkg.version, 'Packed npm version must match package.json');
for (const file of [
  'dist/index.js','dist/dom/index.js','dist/dom/style.css',
  'presets/chemistry/collection.json','schema/collection.v1.schema.json',
]) assert.ok(paths.includes(file),`${file} must ship with npm package`);
assert.ok(!paths.some(file=>file.includes('elements-source')||file.includes('examples/')||file.includes('demo/')),'No source/example assets in package');
assert.ok(!paths.some(file => file.startsWith('.internal/') || file.startsWith('docs/') || file.startsWith('src/') || file.startsWith('tests/') || file.startsWith('scripts/')), 'Developer history, docs directory, sources and tests must not ship in the npm tarball');
assert.ok(paths.includes('README.md') && paths.includes('LICENSE'), 'Public README and license must ship');
const allowed = file => file === 'package.json' || file === 'README.md' || file === 'LICENSE' || file.startsWith('dist/') || file === 'presets/chemistry/collection.json' || file === 'schema/collection.v1.schema.json';
assert.ok(paths.every(allowed), `Unexpected files in npm package: ${paths.filter(file => !allowed(file)).join(', ')}`);
assert.equal(pkg.exports['./presets/chemistry'],'./presets/chemistry/collection.json');
console.log(`M3 npm pack dry-run verified: ${paths.length} files; chemistry JSON is opt-in, not in the main entry.`);
