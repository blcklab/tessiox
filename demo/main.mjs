import { createElementGrid } from '../dist/dom/index.js';
const rawPortfolio = await (await fetch('../examples/portfolio-collection.json')).json();
// Demo-only progressive enhancement. The baseline compatibility fixture is untouched.
const portfolio = { ...rawPortfolio, label: 'BLCKLAB · Open Source', items: rawPortfolio.items.map(item =>
  item.label === 'Luna' ? { ...item, visual: { ...item.visual, layers: [{kind:'image', src:'./assets/luna.svg', decorative:true, scale:0.9}], fallback:'symbol' } } :
  item.label === 'Atlas Demo' ? { ...item, media: (item.media ?? []).map((m, i) => ({ ...m, src: i === 0 ? './assets/atlas-dashboard.svg' : './assets/atlas-detail.svg' })) } : item) };
const chemistry = await (await fetch('../presets/chemistry/collection.json')).json();
const identity = await (await fetch('../examples/m4-showcase.json')).json();
const albums = {
  schemaVersion:1,id:'music',label:'Albums',layout:'auto-grid',
  browser:{searchable:true,categoryFilter:true,categoryMode:'multiple',tagFilter:true,sortable:true,pagination:'pages',pageSize:12,showFeaturedPreview:true,showMediaGallery:true},
  categories:[{id:'ambient',label:'Ambient'},{id:'electronic',label:'Electronic'},{id:'jazz',label:'Jazz'}],
  layoutOptions:{columns:'auto',minColumns:1,maxColumns:6},tile:{minSizePx:126},
  items:['Nocturne','Solstice','Bloom','Harbor Lights','Afterglow','Dawn Chorus','Horizon','Aurora','Reverie','Sunroom','Paper Moon','Stillness'].map((name,i)=>({id:`album-${i}`,label:name,number:i+1,categoryIds:[['ambient','electronic','jazz'][i%3]],description:`A sample ${['ambient','electronic','jazz'][i%3]} record. Try a different theme, size, or category to see how the same component responds.`,visual:{accent:['#916eda','#d0896e','#52aaa6','#6f94dc'][i%4],...(i===0?{layers:[{kind:'image',src:'./assets/luna.svg',decorative:true,scale:.92}]}:{})}}))
};
const select = name => document.getElementById(name);
const demos = { portfolio, identity, albums, chemistry, empty:{ schemaVersion:1,id:'empty',label:'Empty',items:[],layout:'auto-grid' } };
let widget;
function config() {
  const datasetName = select('dataset').value;
  const source = demos[datasetName];
  const columns = select('columns').value;
  const rows = select('rows').value;
  const layoutOptions = {...(source.layoutOptions??{})};
  if (columns !== 'preset') { layoutOptions.columns = columns === 'auto' ? 'auto' : Number(columns); delete layoutOptions.breakpoints; }
  if (rows !== 'preset') { layoutOptions.rows = rows === 'auto' ? 'auto' : Number(rows); delete layoutOptions.breakpoints; }
  if (source.layout === 'positioned' && columns !== 'preset') { layoutOptions.columns = Math.max(18,Number(columns) || 18); }
  // A bounded fixed grid must page rather than silently truncate its dataset.
  if (source.layout !== 'positioned' && rows !== 'preset' && rows !== 'auto') { layoutOptions.overflow = 'paginate'; }
  return { ...source, title:source.label,layoutOptions,
    browser:{searchable:true,categoryFilter:true,categoryMode:'multiple',tagFilter:true,sortable:true,showFeaturedPreview:true,showMediaGallery:true,allowFullscreen:true,pagination:'pages',pageSize:12,...source.browser, ...(source.layout === 'positioned' ? {pagination:'none',sortable:false}: {})},
    theme:select('theme').value,colorMode:select('mode').value, presentation: datasetName === 'portfolio' ? 'split' : 'stacked',
    emptyMessage:'Your canvas is empty. Switch to a dataset or provide your own JSON.' };
}
function render() {
  widget?.destroy(); widget=createElementGrid('#gridMount',config());
  document.body.dataset.dark = String(select('mode').value === 'dark' || select('theme').value === 'dark-premium');
  window.demoGrid=widget; // convenient for demo/testing only; never in library core
}
for (const id of ['dataset','theme','mode','columns','rows']) select(id).addEventListener('change', render);
select('shuffle').addEventListener('click',()=>{
  const items=[...widget.controller.getItems()];
  if (!items.length || select('dataset').value==='chemistry') return;
  items.push(items.shift()); widget.setItems(items);
});
render();
