import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGridController } from '../dist/index.js';
import * as dom from '../dist/dom/index.js';
const schema=JSON.parse(readFileSync(new URL('../schema/collection.v1.schema.json',import.meta.url)));

test('M6 tile-only and single-tile API are independently exported',()=>{
  assert.equal(typeof dom.createElementTiles,'function');
  assert.equal(typeof dom.createElementTile,'function');
  assert.equal(typeof dom.createElementGrid,'function');
});
test('M6 JSON-safe typography contract supports role-specific opacity and gradient',()=>{
  const typography=schema.$defs.tileTypography;
  for(const name of ['symbol','title','subtitle','meta']) assert.deepEqual(typography.properties[name],{'$ref':'#/$defs/tileTextStyle'});
  assert.equal(schema.$defs.tileTextStyle.properties.opacity.minimum,0);
  assert.equal(schema.$defs.tileTextStyle.properties.opacity.maximum,1);
  assert.equal(schema.$defs.tileTextStyle.properties.gradientText.type,'object');
  assert.deepEqual(schema.$defs.tile.properties.typography,{'$ref':'#/$defs/tileTypography'});
  assert.deepEqual(schema.$defs.visual.properties.typography,{'$ref':'#/$defs/tileTypography'});
});
test('M6 generic engine accepts a faint artwork watermark plus strong acronym',()=>{
  const items=[{id:'luna',label:'Luna',visual:{
    backgroundImage:{src:'/assets/luna.png',opacity:.12,scale:1.2},
    typography:{symbol:{fontSize:'2.5rem',fontWeight:800,opacity:1},title:{opacity:.8}},
  }}];
  const grid=createGridController({items});
  assert.equal(grid.getItems()[0].visual.backgroundImage.opacity,.12);
  assert.equal(grid.getResolvedSymbol(grid.getItems()[0]),'Lu');
  assert.equal(grid.getView({width:300}).items.length,1);
  grid.destroy();
});
test('M6 core installation and checks are independent of Vue and React',()=>{
  const root=JSON.parse(readFileSync(new URL('../package.json',import.meta.url)));
  assert.ok(!root.dependencies?.vue && !root.peerDependencies?.vue);
  assert.ok(!root.dependencies?.react && !root.peerDependencies?.react);
  assert.doesNotMatch(root.scripts.check, /vue|react/i);
  const js=readFileSync(new URL('../dist/index.js',import.meta.url),'utf8');
  const vanilla=readFileSync(new URL('../dist/dom/index.js',import.meta.url),'utf8');
  assert.doesNotMatch(js+vanilla,/from [\'\"](?:vue|react)[\'\"]/);
  assert.equal(typeof dom.createElementTiles,'function');
  assert.equal(typeof dom.createElementTile,'function');
});
