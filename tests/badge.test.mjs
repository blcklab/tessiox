import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGridController, validateItems } from '../dist/index.js';
import { ElementGridError } from '../dist/core/errors.js';

const schema = JSON.parse(readFileSync(new URL('../schema/collection.v1.schema.json', import.meta.url), 'utf8'));
const css = readFileSync(new URL('../dist/dom/style.css', import.meta.url), 'utf8');
const renderer = readFileSync(new URL('../dist/dom/index.js', import.meta.url), 'utf8');

test('corner badges are optional and the headless core stays collection-agnostic', () => {
  const empty = createGridController();
  assert.equal(empty.getItems().length, 0);
  empty.destroy();
  const collection = createGridController({ items: [
    { id: 'luna', label: 'Luna', symbol: 'Lu', visual: { badge: { text: 'NEW', position: 'top-right', opacity: 0.75, fontSize: '9px' } } },
    { id: 'sekai', label: 'Sekai64' },
  ] });
  assert.equal(collection.getItems()[0].visual.badge.text, 'NEW');
  assert.equal(collection.getItems()[1].visual, undefined);
  collection.destroy();
});

test('global badge defaults validate independently of item badges', () => {
  const grid = createGridController({
    tile: { badge: { position: 'top-right', variant: 'outline', fontSize: '9px' } },
    items: [{ id: 'a', label: 'A', visual: { badge: { text: 'BETA' } } }],
  });
  assert.equal(grid.getItems()[0].visual.badge.text, 'BETA');
  grid.destroy();
});

test('invalid badge metadata is rejected at the headless boundary', () => {
  const bad = [
    { text: 42 }, { text: 'NEW', position: 'center' },
    { text: 'NEW', variant: 'neon' }, { text: 'NEW', opacity: 1.5 },
    { text: 'NEW', opacity: -0.1 }, { text: 'NEW', opacity: Infinity },
  ];
  for (const badge of bad) {
    assert.throws(() => validateItems([{ id: 'bad', label: 'Bad', visual: { badge } }]),
      error => error instanceof ElementGridError && error.code === 'INVALID_TILE_BADGE');
  }
  assert.throws(() => createGridController({ tile: { badge: { text: 'X', opacity: -1 } } }),
    error => error instanceof ElementGridError && error.code === 'INVALID_TILE_BADGE');
});

test('portable schema accepts badge options for items and collection defaults', () => {
  assert.equal(schema.$defs.visual.properties.badge.$ref, '#/$defs/tileBadge');
  assert.equal(schema.$defs.tile.properties.badge.$ref, '#/$defs/tileBadge');
  assert.equal(schema.$defs.tileBadge.additionalProperties, false);
  assert.deepEqual(schema.$defs.tileBadge.properties.position.enum,
    ['top-right', 'top-left', 'bottom-right', 'bottom-left']);
  assert.equal(schema.$defs.tileBadge.properties.opacity.maximum, 1);
});

test('all placement and visual variants have a CSS rule and renderer uses textContent', () => {
  for (const place of ['top-right', 'top-left', 'bottom-right', 'bottom-left'])
    assert.ok(css.includes(`data-position="${place}"`), `${place} CSS is absent`);
  for (const variant of ['solid', 'outline', 'plain'])
    assert.ok(css.includes(`data-variant="${variant}"`), `${variant} CSS is absent`);
  assert.match(renderer, /eg-corner-badge/);
  assert.match(renderer, /const badge = \{ \.\.\.this\.opts\.tile\?\.badge, \.\.\.visual\.badge \}/);
  assert.doesNotMatch(renderer, /innerHTML\s*=/, 'No HTML injection in badge renderer');
});
