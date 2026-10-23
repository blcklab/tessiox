import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGridController, generateSymbol, validateItems } from '../dist/index.js';
import { ElementGridError } from '../dist/core/errors.js';

const file = new URL('../examples/m4-showcase.json', import.meta.url);
const show = () => JSON.parse(readFileSync(file, 'utf8'));

test('smart-two generates deterministic Unicode-friendly initials and honors overrides', () => {
  assert.equal(generateSymbol('World Loader','smart-two'),'WL');
  assert.equal(generateSymbol('SiriusX','smart-two'),'SX');
  assert.equal(generateSymbol('Luna','smart-two'),'Lu');
  assert.equal(generateSymbol('foo-bar','smart-two'),'fb');
  const c=createGridController({items:[{id:'sekai',label:'Sekai64',symbol:'Sk'}],tile:{symbolStrategy:'smart-two'}});
  assert.equal(c.getResolvedSymbol(c.getItems()[0]),'Sk');
  c.destroy();
});
test('individual composition overrides are data-driven; engine knows no image domain', () => {
  const collection=show();
  const c=createGridController({...collection});
  assert.ok(c.getItems().some(it=>it.visual?.backgroundImage));
  assert.ok(c.getItems().some(it=>it.visual?.variant==='split'));
  assert.ok(c.getItems().some(it=>it.visual?.foregroundImage));
  assert.equal(c.getView({width:850}).items.length,collection.items.length);
  assert.equal(c.getResolvedSymbol(c.getItems()[0]),'Lu');
  c.setItems([{id:'t',label:'Test Tile',visual:{variant:'split',split:{ratio:[2,3]}}}]);
  assert.equal(c.getItems()[0].visual.split.ratio[1],3);
  c.destroy();
});
test('strict invalid composition values reject before mounting', () => {
  const throws = fn => assert.throws(fn, e => e instanceof ElementGridError);
  throws(()=>createGridController({items:[{id:'x',label:'x',visual:{split:{ratio:[0,2]}}}]}));
  throws(()=>createGridController({items:[{id:'x',label:'x',visual:{backgroundImage:{src:'x',opacity:2}}}]}));
  throws(()=>createGridController({tile:{foregroundImage:{src:'x',scale:0}}}));
  throws(()=>validateItems([{id:'x',label:'x',visual:{backgroundImage:{src:''}}}]));
});
test('portable M4 schema includes split, imagery, text and material without core preset', () => {
  const schema = JSON.parse(readFileSync(new URL('../schema/collection.v1.schema.json',import.meta.url),'utf8'));
  for (const key of ['variant','split','backgroundImage','foregroundImage','text','material']) {
    assert.ok(schema.$defs.tile.properties[key],key);
    assert.ok(schema.$defs.visual.properties[key],key);
  }
  assert.equal(schema.$defs.tileSplit.properties.ratio.minItems,2);
  assert.equal(schema.$defs.tileImage.required[0],'src');
});
test('tile-level glass material values can override theme without breaking data-driven layout', () => {
  const c=createGridController({tile:{glass:{blurPx:14,tintOpacity:.5}}});
  assert.deepEqual(c.getView({width:500}).items,[]);
  assert.throws(()=>createGridController({tile:{glass:{tintOpacity:1.4}}}),e=>e instanceof ElementGridError);
  assert.throws(()=>createGridController({items:[{id:'a',label:'A',visual:{glass:{blurPx:-2}}}]}),e=>e instanceof ElementGridError);
  c.destroy();
});
