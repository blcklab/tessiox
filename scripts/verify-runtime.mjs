import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {createGridController, generateSymbol} from '../dist/index.js';

const result=createGridController({items:[{id:'luna',label:'Luna'}],theme:'premium-glass'});
assert.equal(result.getResolvedSymbol(result.getItems()[0]),'Lu');
assert.equal(generateSymbol('Luna'),'Lu');
assert.equal(result.getView({width:400}).items[0].id,'luna');
assert.equal(result.resolveTheme('dark').mode,'dark');
result.destroy();

// Ensure core source never references browser-specific runtime APIs or Vue packages.
for (const name of await readdir(new URL('../src/core/',import.meta.url))) {
  if (!name.endsWith('.ts')) continue;
  const source=await readFile(new URL('../src/core/'+name,import.meta.url),'utf8');
  assert.doesNotMatch(source,/\b(?:document|window|HTMLElement|localStorage|ResizeObserver)\s*[.(]/);
  assert.doesNotMatch(source, /from\s+['"](?:vue|react|@vue\/)/);
}
console.log('M1 runtime import + framework independence checks passed.');
