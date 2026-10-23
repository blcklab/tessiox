import { createElementTiles } from '../dist/dom/index.js';
const collection = await (await fetch('../examples/portfolio-collection.json')).json();
const items = collection.items.slice(0, 12).map(item => ({...item, visual:{...item.visual}}));
const luna = items.find(item=>item.label==='Luna');
if(luna) luna.visual={ ...luna.visual, variant:'illustrated',material:'glass',
 backgroundImage:{src:'./assets/luna-artwork-no-word.png',opacity:.14,scale:1.55,position:'right',fit:'contain'},
 typography:{symbol:{opacity:1,fontWeight:800,fontSize:'clamp(1.7rem,3.8vw,2.8rem)',color:'#8969ef'},
 title:{opacity:.95,fontWeight:650},meta:{opacity:.48}} };
let selectedId=items[0].id, previewId=null;
function drawHero(){const item=items.find(item=>item.id===(previewId??selectedId))??items[0];
 document.getElementById('hero-name').textContent=item.label;
 document.getElementById('hero-category').textContent=item.categoryIds?.[0]??'PROJECT';
 document.getElementById('hero-description').textContent=item.description??'App-owned preview content';
 const hero=document.getElementById('hero');hero.replaceChildren();
 if(item.label==='Luna'){const img=new Image();img.src='./assets/luna-artwork-no-word.png';img.alt='Luna moon character';hero.append(img)}
 else {const label=document.createElement('div');label.className='preview-code';label.textContent=item.symbol??item.label.slice(0,2);hero.append(label)}
}
const grid=createElementTiles('#onlyTiles',{items,theme:'classic-minimal',colorMode:'light',layout:'auto-grid',
 layoutOptions:{columns:4,rows:3,overflow:'extend',columnGapPx:8,rowGapPx:8},
 tile:{minSizePx:85,aspectRatio:1,symbolStrategy:'smart-two',variant:'classic',material:'soft'},
 initialSelectedId:selectedId, previewOnHover:true,
 onEvent:event=>{if(event.type==='select')selectedId=event.id;if(event.type==='preview')previewId=event.id;if(['select','preview'].includes(event.type))drawHero()}});
drawHero();
window.m6Grid=grid;
document.getElementById('glass').addEventListener('click',()=>grid.setTheme(grid.element.dataset.theme==='premium-glass'?'classic-minimal':'premium-glass'));
