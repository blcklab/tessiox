import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  createGridController, ElementGridError, generateSymbol, resolveCounts,
  contextFromViewport, paginateAutoGrid, positionedLayout, validateItems,
} from '../dist/index.js';

const items = n => Array.from({length:n}, (_,i) => ({id:`id-${i}`,label:`Project ${i}`, categoryIds: [i % 2 ? 'odd':'even']}));
const v = (controller, width=500) => controller.getView({width});
const throws = (f, code) => assert.throws(f, e => e instanceof ElementGridError && e.code === code);

test('empty by default and [] are truly empty: never inject chemistry', () => {
  for (const opts of [{}, {items: []}]) {
    const c = createGridController(opts);
    assert.equal(c.getState().status, 'empty');
    assert.deepEqual(c.getItems(), []);
    assert.deepEqual(v(c).items, []);
    assert.equal(v(c).pageCount, 0);
    c.destroy();
  }
});

test('reject conflicting source and items including empty array', () => {
  throws(() => createGridController({items:[],source:{id:'x',load:async()=>({items:[]})}}), 'CONFLICTING_DATA');
  throws(() => createGridController({items: items(2).concat(items(2))}), 'DUPLICATE_ID');
  throws(() => validateItems([{id:'',label:'x'}]), 'INVALID_ITEM_ID');
});

test('grapheme-aware symbols, whitespace, initials, Unicode, explicit overrides', () => {
  assert.equal(generateSymbol('Luna'),'Lu');
  assert.equal(generateSymbol('World Loader','initials'),'WL');
  assert.equal(generateSymbol('  Einstein '),'Ei');
  assert.equal(generateSymbol('A'),'A');
  assert.equal(generateSymbol('  '),'');
  assert.equal(generateSymbol('👩🏽‍🚀 Nebula'),'👩🏽‍🚀 '); // first two graphemes include separating whitespace
  assert.equal(generateSymbol('🌙 Moon','initials'),'🌙M');
  const c = createGridController({items:[{id:'s',label:'Sekai64', symbol:'Sx'}]});
  assert.equal(c.getResolvedSymbol(c.getItems()[0]),'Sx');
  assert.equal(generateSymbol('Thing','none'),'');
});

test('stable IDs survive reorder, append, replace; removal clears selection and preview', () => {
  const c = createGridController({items:items(4), initialSelectedId:'id-2'});
  const selected = [];
  c.subscribe((_,event) => { if(event.type==='select') selected.push(event.id); });
  c.setPreviewId('id-3');
  c.setItems([items(4)[3], items(4)[2], items(4)[0],items(4)[1], {id:'z',label:'Z'}]);
  assert.equal(c.getState().selectedId,'id-2');
  assert.equal(c.getState().resolvedPreviewId,'id-3');
  c.setItems([{id:'z',label:'Z'}]);
  assert.equal(c.getState().selectedId,null);
  assert.equal(c.getState().previewId,null);
  assert.deepEqual(selected,[null]);
});

test('first-visible selection fallback; disabled item cannot be manually selected', () => {
  const c = createGridController({items:[{id:'a',label:'A', disabled:true},{id:'b',label:'B'}],selectionFallback:'first-visible'});
  assert.equal(c.getState().selectedId,'b');
  throws(()=>c.setSelectedId('a'),'DISABLED_ITEM');
  c.setItems([{id:'c',label:'C'}]);
  assert.equal(c.getState().selectedId,'c');
  c.setQuery({text:'none'});
  assert.equal(c.getState().selectedId,'c'); // selection is preserved if filtered out
});

test('hover preview distinct from committed selection and catalog state', () => {
  const c = createGridController({items:items(2)});
  c.setSelectedId('id-0');
  c.setPreviewId('id-1');
  assert.equal(c.getState().selectedId,'id-0');
  assert.equal(c.getState().resolvedPreviewId,'id-1');
  c.setPreviewId(null);
  assert.equal(c.getState().resolvedPreviewId,'id-0');
  c.setCatalogOpen(true);
  assert.equal(c.getState().catalogOpen,true);
  throws(()=>c.setPreviewId('missing'),'UNKNOWN_ITEM');
});

test('dynamic query filters, counts, sorting, paging and snapshots', () => {
  const c = createGridController({items:items(20),browser:{pagination:'pages',pageSize:6}});
  assert.equal(v(c).items.length, 6);
  assert.equal(v(c).pageCount, 4);
  assert.deepEqual({...v(c).categoryCounts},{even:10,odd:10});
  c.setQuery({page:1});
  assert.equal(v(c).items[0].id,'id-6');
  c.setCategory('odd');
  assert.equal(c.getState().query.page,0);
  assert.equal(v(c).filteredItems,10);
  assert.equal(v(c).pageCount,2);
  c.setQuery({text:'Project 1'});
  assert.ok(v(c).items.every(item=>item.label.includes('Project 1')));
  c.setQuery({text:'',categoryIds:[], orderBy:'label',direction:'desc'});
  assert.equal(v(c).items[0].id, 'id-19');
  const snapshot = c.getState();
  snapshot.query.categoryIds.push('bogus'); // detached read
  assert.deepEqual(c.getState().query.categoryIds,[]);
  c.setQuery({page:1000});
  assert.equal(v(c).page,3); // effective clamp, without mutating input state in getter
});

test('fixed 4x3 paged layout gives exactly 2 pages for 24 items', () => {
  const c = createGridController({items:items(24), layoutOptions:{columns:4,rows:3,overflow:'paginate'},browser:{pagination:'pages',pageSize:12}});
  const first = v(c,700);
  assert.deepEqual([first.layout.columnCount,first.layout.rowCount,first.items.length,first.pageCount],[4,3,12,2]);
  assert.deepEqual(first.layout.placements['id-11'],{row:3,column:4,rowSpan:1,columnSpan:1});
  c.setQuery({page:1});
  const second = v(c);
  assert.equal(second.items[0].id,'id-12');
  assert.equal(second.items.length,12);
});

test('responsive breakpoint driven columns and rows', () => {
  const c = createGridController({items:items(12), layoutOptions:{breakpoints:[{minWidthPx:0,columns:2,rows:6},{minWidthPx:680,columns:4,rows:3},{minWidthPx:1100,columns:6,rows:2}]}});
  assert.equal(v(c,320).layout.columnCount,2);
  assert.equal(v(c,720).layout.columnCount,4);
  assert.equal(v(c,1400).layout.columnCount,6);
});

test('auto columns are derived from width, gap and requested tile width', () => {
  const c = createGridController({items:items(20),tile:{minSizePx:100,gapPx:10}, layoutOptions:{maxColumns:5}});
  assert.equal(v(c,230).layout.columnCount,2);
  assert.equal(v(c,800).layout.columnCount,5);
  c.updateOptions({layoutOptions:{columns:3}});
  assert.equal(v(c,800).layout.columnCount,3);
});

test('overflow extend retains every item, error rejects, paginate requires browser pager', () => {
  const base={items:items(17),layoutOptions:{columns:4,rows:3}};
  assert.equal(v(createGridController(base)).layout.rowCount,5);
  throws(()=>v(createGridController({...base,layoutOptions:{...base.layoutOptions,overflow:'error'}})),'GRID_OVERFLOW');
  throws(()=>v(createGridController({...base,layoutOptions:{...base.layoutOptions,overflow:'paginate'}})),'PAGINATION_REQUIRED');
});

test('spans reduce effective per-page capacity; nothing is discarded', () => {
  const input = [
    {id:'big',label:'Big',span:{rowSpan:2,columnSpan:2}},
    ...items(7),
  ];
  const c = createGridController({items:input,layoutOptions:{columns:3,rows:3,overflow:'paginate'},browser:{pagination:'pages',pageSize:8}});
  const first=v(c);
  assert.equal(first.items[0].id,'big');
  assert.ok(first.items.length < 8);
  assert.ok(first.pageCount>1);
  let seen=[];
  for(let i=0;i<first.pageCount;i++) { c.setQuery({page:i});seen.push(...v(c).items.map(x=>x.id)); }
  assert.deepEqual(seen,input.map(x=>x.id));
  const tooWide=createGridController({items:[{id:'x',label:'X',span:{columnSpan:5}}],layoutOptions:{columns:4}});
  throws(()=>v(tooWide),'ITEM_TOO_WIDE');
});

test('column flow deterministically places every item', () => {
  const c=createGridController({items:items(10),layoutOptions:{columns:3,flow:'column',rows:4}});
  const view=v(c);
  assert.equal(view.items.length,10);
  assert.deepEqual(view.layout.placements['id-4'],{row:1,column:2,rowSpan:1,columnSpan:1});
  const auto=createGridController({items:items(10),layoutOptions:{columns:3,flow:'column'}});
  assert.equal(v(auto).items.length,10);
});

test('positioned layouts support intentional holes and 18-column chemistry', async () => {
  const data=JSON.parse(await readFile(new URL('../examples/chemistry-sample.json',import.meta.url)));
  const c=createGridController(data);
  const view=v(c,350);
  assert.equal(view.items.length,10);
  assert.equal(view.layout.columnCount,18);
  assert.ok(view.layout.rowCount>=1);
  assert.equal(view.layout.placements['element-1'].column,1);
  assert.equal(view.layout.placements['element-2'].column,18);
  const bad=createGridController({items:[{id:'a',label:'A',position:{row:1,column:1}},{id:'b',label:'B',position:{row:1,column:1}}],layout:'positioned'});
  throws(()=>v(bad),'LAYOUT_COLLISION');
  const oob=createGridController({items:[{id:'a',label:'A',position:{row:2,column:3}}],layout:'positioned',layoutOptions:{columns:2,rows:2}});
  throws(()=>v(oob),'OUT_OF_BOUNDS');
});

test('validation of breakpoints, spans, counts, options updates', () => {
  throws(()=>createGridController({layoutOptions:{columns:0}}),'INVALID_COUNT');
  throws(()=>createGridController({layoutOptions:{breakpoints:[{minWidthPx:100,columns:2},{minWidthPx:50,columns:3}]}}),'INVALID_BREAKPOINT');
  throws(()=>createGridController({layoutOptions:{minColumns:5,maxColumns:3}}),'INVALID_LAYOUT');
  throws(()=>createGridController({items:[{id:'x',label:'X',span:{rowSpan:-1}}]}),'INVALID_COUNT');
  const c=createGridController({items:items(4)});
  throws(()=>c.updateOptions({layoutOptions:{columns:-2}}),'INVALID_COUNT');
  assert.equal(v(c).items.length,4);
});

test('themes can hot switch, inherit and resolve flat/glass materials',()=>{
  const c=createGridController({items:items(1)});
  assert.equal(c.resolveTheme().tokens.surface,'#FFFFFF');
  c.setTheme('premium-glass');
  assert.equal(c.resolveTheme().tokens.glass.blurPx,18);
  const unregister=c.registerTheme({id:'brand',extends:'premium-glass',light:{accent:'#123456'},dark:{glass:{blurPx:10}}});
  c.setTheme('brand');
  assert.equal(c.resolveTheme('dark').tokens.accent,'#123456');
  assert.equal(c.resolveTheme('dark').tokens.glass.blurPx,10);
  unregister();
  throws(()=>c.resolveTheme(),'UNKNOWN_THEME');
});

test('named layout plugins register cleanly, and invalid results fail',()=>{
  const c=createGridController({items:items(2)});
  const remove=c.registerLayout({id:'custom',calculate:({items})=>({columnCount:2,rowCount:1,placements:Object.fromEntries(items.map((i,idx)=>[i.id,{row:1,column:idx+1}]))})});
  c.setLayout('custom');
  assert.equal(v(c).layout.placements['id-1'].column,2);
  remove();
  throws(()=>v(c),'UNKNOWN_LAYOUT');
});

test('subscription unsubscribe and destroy lifecycle',()=>{
  const c=createGridController({items:items(2)});
  let events=[];
  const un=c.subscribe((_,e)=>events.push(e.type));
  c.setSelectedId('id-1');
  c.setPreviewId('id-0');
  un();
  c.setCatalogOpen(true);
  assert.deepEqual(events,['select','preview']);
  c.destroy();
  c.destroy();
  throws(()=>c.setItems(items(3)),'DESTROYED');
});

test('data-source refresh and source-owned paging are not double filtered',async()=>{
  let calls=[];
  const source={id:'memory',load:async q=>{calls.push(q);return {items:items(4),total:12,hasMore:true};}};
  const c=createGridController({browser:{pagination:'pages',pageSize:4}});
  await c.setSource(source);
  assert.equal(c.getState().status,'ready');
  c.setQuery({text:'absent',page:1});
  await c.refresh();
  assert.equal(v(c).items.length,4);
  assert.equal(v(c).pageCount,3);
  assert.equal(v(c).page,1);
  assert.ok(calls.some(q=>q.text==='absent'));
});

test('stale source responses cannot overwrite newer query, and abort is signaled',async()=>{
  let requests=[];
  const source={id:'deferred',load:(q,signal)=>new Promise(resolve=>requests.push({q,signal,resolve}))};
  const c=createGridController();
  const old=c.setSource(source);
  c.setQuery({text:'new'});
  assert.equal(requests.length,2);
  assert.equal(requests[0].signal.aborted,true);
  requests[1].resolve({items:[{id:'new',label:'NEW'}]});
  requests[0].resolve({items:[{id:'old',label:'OLD'}]});
  await old;
  await Promise.resolve();
  assert.equal(c.getItems()[0].id, 'new');
  assert.equal(c.getState().status, 'ready');
});

test('source errors are reported without corrupting the state; source invalidation reloads',async()=>{
  let notify=()=>{}, unsubscribed=false, loads=0;
  const source={id:'watch', subscribe(cb){notify=cb;return()=>{unsubscribed=true}}, async load(){loads++;if(loads===1)throw new Error('bad network');return {items:[{id:'ok',label:'OK'}]};}};
  const c=createGridController();
  const events=[];c.subscribe((_,e)=>events.push(e.type));
  await c.setSource(source);
  assert.equal(c.getState().status,'error');
  notify();
  await c.refresh();
  assert.equal(c.getState().status,'ready');
  assert.equal(c.getItems()[0].id,'ok');
  assert.ok(events.includes('error'));
  await c.setSource(null);
  assert.equal(unsubscribed,true);
  assert.equal(c.getState().status,'empty');
});

test('app-style config mutations notify subscribers without remount',()=>{
  const c=createGridController({items:items(10)});
  const events=[];c.subscribe((_,e)=>events.push(e.type+('reason' in e?':'+e.reason:'')));
  c.updateOptions({layoutOptions:{columns:4,rows:3},theme:'premium-glass'});
  assert.equal(v(c).layout.columnCount,4);
  assert.equal(c.resolveTheme().id,'premium-glass');
  assert.ok(events.includes('config:layout'));
  assert.ok(events.includes('config:theme'));
});

test('source selection is ID-stable across remotely loaded pages', async()=>{
  const c=createGridController({browser:{pagination:'pages',pageSize:2}});
  await c.setSource({id:'paged',load:async q=>({items:q.page===0?items(2):[{id:'other',label:'Other'}],total:3})});
  c.setSelectedId('id-0');
  c.setQuery({page:1});
  await c.refresh();
  assert.equal(c.getState().selectedId,'id-0');
  assert.equal(v(c).page,1);
  c.setSelectedId('id-from-other-page');
  assert.equal(c.getState().selectedId,'id-from-other-page');
});

test('symbol strategy plugins work without domain-specific engine imports',()=>{
  const c=createGridController({items:[{id:'x',label:'Hello World',visual:{symbolStrategy:'caps'}}]});
  const unregister=c.registerSymbolStrategy('caps',label=>label.split(' ').map(x=>x[0]).join('').toUpperCase());
  assert.equal(c.getResolvedSymbol(c.getItems()[0]),'HW');
  unregister();
  assert.throws(()=>c.getResolvedSymbol(c.getItems()[0]),/not registered/);
});

test('fixed row count supplies minimum even when overflow is extend',()=>{
  const c=createGridController({items:items(2),layoutOptions:{columns:4,rows:3,overflow:'extend'}});
  assert.equal(v(c).layout.rowCount,3);
});

test('real portfolio JSON fixture can drive core with its existing categories and artwork',async()=>{
  const config=JSON.parse(await readFile(new URL('../examples/portfolio-collection.json',import.meta.url)));
  const c=createGridController(config);
  assert.equal(c.getItems().length,24);
  assert.equal(c.getCategories().length,5);
  assert.equal(v(c,1000).layout.columnCount,4);
  assert.ok(c.getItems().some(item => item.media?.length));
  assert.ok(c.getItems().some(item => item.visual?.accent));
  assert.equal(v(c,1000).pageCount,2);
});
