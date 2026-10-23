import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const fixtureUrl = new URL('../examples/portfolio-fixture.json', import.meta.url);
const items = JSON.parse(readFileSync(fileURLToPath(fixtureUrl), 'utf8'));

assert.equal(items.length, 24, 'Must preserve 24 portfolio sample entries');
assert.equal(items.filter(item => !item.metadata.sample).length, 8, 'Eight actual packages in source');
assert.equal(items.filter(item => item.metadata.sample).length, 16, 'Sixteen demo-only entries in source');
assert.equal(new Set(items.map(item => item.id)).size, items.length, 'IDs must be stable and unique');
const categories = new Set(items.flatMap(item => item.categoryIds));
assert.equal(categories.size, 5, 'Source behavior has five inferred families');
for (const [index, item] of items.entries()) {
  assert.ok(item.id && item.label && item.symbol, `Required field missing at ${index}`);
  assert.equal(item.number, index + 1, `Preserve source display order at ${index}`);
  assert.ok(item.categoryIds.every(cat => categories.has(cat)), 'No unknown category');
  assert.ok(item.visual.accent.startsWith('rgb('), 'Accent migrated to CSS color');
  for (const link of item.links ?? []) assert.ok(/^https:\/\//.test(link.href), 'Fixture links use HTTPS');
  for (const medium of item.media ?? []) assert.ok(medium.id && medium.kind === 'image' && medium.src && medium.alt);
}
assert.equal(items[0].id, '@blcklab/sekai64');
assert.equal(items[2].symbol, 'Wl', 'Explicit source symbol overrides auto generation');
assert.ok(items.some(item => item.media?.length), 'Screenshot gallery test fixture preserved');
const countByCategory = Object.fromEntries([...categories].map(cat => [cat, items.filter(item => item.categoryIds.includes(cat)).length]));
console.log(`M0 fixture verified: ${items.length} items; ${categories.size} categories; 8 real / 16 demo; 12-per-page parity target.`);
console.log('Category counts:', countByCategory);
console.log('NOTE: This is a contract/fixture verification, NOT a renderer or a visual regression test.');

// M0 architecture amendment checks: these validate fixtures/docs, not runtime behavior.
const contracts = readFileSync(new URL('../src/contracts.ts', import.meta.url), 'utf8');
const sample = JSON.parse(readFileSync(new URL('../examples/chemistry-sample.json', import.meta.url), 'utf8'));
assert.equal(sample.schemaVersion, 1);
assert.equal(sample.layout, 'positioned');
assert.equal(sample.layoutOptions.columns, 18);
assert.equal(sample.items.length, 10, 'M0 chemistry example is deliberately partial; complete 118-element dataset is M3');
assert.equal(new Set(sample.items.map(item => item.id)).size, sample.items.length);
assert.deepEqual(sample.items.map(item => item.number), Array.from({ length: 10 }, (_, i) => i + 1));
for (const element of sample.items) {
  assert.ok(element.position.row > 0 && element.position.column > 0 && element.position.column <= 18);
  assert.equal(element.metadata.atomicNumber, element.number);
  assert.ok(sample.categories.some(category => element.categoryIds.includes(category.id)));
}
assert.ok(contracts.includes('export interface CollectionDefinition'));
assert.ok(contracts.includes('Omitted items and source => an intentional empty collection'));
assert.ok(!/readonly preset\??:/.test(contracts), 'No magic preset registry is exposed by the core contract');
console.log('M0 data-first amendment verified: no implicit preset in contract; portable 10-item JSON collection has 18-column positions.');

const portfolioCollection = JSON.parse(readFileSync(new URL('../examples/portfolio-collection.json', import.meta.url), 'utf8'));
const jsonSchema = JSON.parse(readFileSync(new URL('../schema/collection.v1.schema.json', import.meta.url), 'utf8'));
assert.equal(portfolioCollection.schemaVersion, sample.schemaVersion);
assert.deepEqual(portfolioCollection.items, items, 'Wrapper may not silently mutate source fixture');
assert.equal(portfolioCollection.browser.pageSize, 12);
assert.equal(portfolioCollection.layout, 'auto-grid');
assert.equal(portfolioCollection.layoutOptions.columns, 4);
assert.equal(portfolioCollection.layoutOptions.rows, 3);
assert.equal(portfolioCollection.layoutOptions.breakpoints[0].columns, 2);
assert.equal(jsonSchema.properties.schemaVersion.const, 1);
assert.ok(jsonSchema.properties.items && jsonSchema.$defs.position);
console.log('Both chemistry and BLCKLAB collections use the same versioned JSON document contract.');

// M0 dynamic-layout contract: static shape and fixture requirements, NOT a layout renderer.
const fixedGrid = JSON.parse(readFileSync(new URL('../examples/fixed-grid-collection.json', import.meta.url), 'utf8'));
const responsiveGrid = JSON.parse(readFileSync(new URL('../examples/responsive-collection.json', import.meta.url), 'utf8'));
const layoutSchema = jsonSchema.$defs.layoutOptions.properties;
assert.ok(layoutSchema.rows && layoutSchema.columns && layoutSchema.breakpoints && layoutSchema.overflow);
assert.ok(jsonSchema.$defs.item.properties.span && jsonSchema.$defs.layoutBreakpoint);
assert.equal(fixedGrid.items.length, 24);
assert.equal(fixedGrid.layoutOptions.columns, 4);
assert.equal(fixedGrid.layoutOptions.rows, 3);
assert.equal(fixedGrid.layoutOptions.overflow, 'paginate');
assert.equal(fixedGrid.browser.pagination, 'pages');
assert.equal(fixedGrid.browser.pageSize, 12);
assert.equal(responsiveGrid.layoutOptions.columns, 'auto');
assert.equal(responsiveGrid.layoutOptions.rows, 'auto');
assert.deepEqual(responsiveGrid.layoutOptions.breakpoints.map(b => [b.minWidthPx, b.columns]), [[0,2],[640,4],[1100,6]]);
assert.deepEqual(responsiveGrid.items[0].span, { columnSpan: 2, rowSpan: 2 });
assert.equal(sample.layoutOptions.rows, 7);
assert.equal(sample.layoutOptions.overflow, 'error');
assert.ok(contracts.includes('export interface LayoutBreakpoint'));
assert.ok(contracts.includes('export type GridCount'));
assert.ok(contracts.includes('readonly rows?: GridCount'));
console.log('M0 dynamic layout amendment verified: 4x3 paginated, container-responsive 2/4/6 columns, and positioned 18x7 examples.');
