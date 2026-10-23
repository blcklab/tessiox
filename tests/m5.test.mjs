import test from 'node:test';
import assert from 'node:assert/strict';
import { createGridController, filterItems, countTags, ElementGridError } from '../dist/index.js';
const items = [
  { id:'a',label:'Aurora', number:3,categoryIds:['sky','music'],tags:['calm','night'] },
  { id:'b',label:'Bridge', number:1,categoryIds:['dev'],tags:['code','night'] },
  { id:'c',label:'Cosmos', number:2,categoryIds:['sky'],tags:['night'] },
  { id:'d',label:'Drift', number:4,categoryIds:['music'],tags:['calm'] },
];
const shown = c => c.getView({width:600}).items.map(it=>it.id);

test('M5 union vs intersection category facets and additive tag filters', () => {
  const c=createGridController({items,browser:{pageSize:10}});
  c.toggleCategory('sky'); c.toggleCategory('music');
  assert.deepEqual(shown(c),['a','c','d']);
  assert.equal(c.getState().query.categoryIds.length,2);
  c.setQuery({categoryMatch:'all'});
  assert.deepEqual(shown(c),['a']);
  c.setQuery({categoryMatch:'any'});
  c.toggleTag('night');
  assert.deepEqual(shown(c),['a','c']);
  c.toggleTag('calm');
  assert.deepEqual(shown(c),['a']);
  assert.deepEqual({...c.getView({width:600}).tagCounts},{calm:2,night:2});
  c.toggleCategory('sky');
  assert.deepEqual(shown(c),['a']);
  c.clearFilters();
  assert.deepEqual(shown(c),['a','b','c','d']);
  assert.equal(c.getState().query.text,'');
  assert.deepEqual(c.getState().query.tagIds,[]);
  assert.deepEqual(c.getState().query.categoryIds,[]);
  c.destroy();
});

test('M5 filter changes reset page while selection keeps stable IDs', () => {
  const c=createGridController({items,browser:{pagination:'pages',pageSize:2},initialSelectedId:'c'});
  c.setQuery({page:1});
  assert.equal(c.getState().query.page,1);
  c.setQuery({tagIds:['night']});
  assert.equal(c.getState().query.page,0);
  assert.equal(c.getState().selectedId,'c');
  c.setQuery({orderBy:'number',direction:'desc'});
  assert.equal(c.getState().query.page,0);
  assert.deepEqual(shown(c),['a','c']);
  const copy=c.getState();copy.query.tagIds.push('corrupt');
  assert.deepEqual(c.getState().query.tagIds,['night']);
  c.setItems([{id:'c',label:'Cosmos',tags:['night']}]);
  assert.equal(c.getState().selectedId,'c');
  c.destroy();
});

test('M5 strict query validation and tag counts are generic',()=>{
  const c=createGridController({items});
  assert.deepEqual({...countTags(items)},{calm:2,night:3,code:1});
  assert.throws(()=>c.setQuery({categoryMatch:'xor'}),err=>err instanceof ElementGridError && err.code==='INVALID_QUERY');
  assert.throws(()=>c.setQuery({tagIds:[42]}),err=>err instanceof ElementGridError && err.code==='INVALID_QUERY');
  assert.deepEqual(shown(c),['a','b','c','d']);
  assert.deepEqual(filterItems(items,{text:'',categoryIds:[],tagIds:['night'],page:0,pageSize:5}).map(i=>i.id),['a','b','c']);
  c.destroy();
});

test('M5 optional preset remains optional and category + tag counts are facets',()=>{
  const c=createGridController();
  assert.deepEqual(shown(c),[]);
  c.setItems(items);
  c.setCategory('sky');
  const view=c.getView({width:600});
  assert.equal(view.filteredItems,2);
  assert.equal(view.categoryCounts.sky,2);
  assert.equal(view.categoryCounts.dev,1);
  assert.equal(view.tagCounts.night,2);
  assert.equal(view.tagCounts.calm,1);
  c.destroy();
});
