import { createTessioxTiles } from '../dist/dom/index.js';
const labels = [
  {id:'sekai',label:'Sekai64',symbol:'Sk',number:'01',visual:{accent:'#866bef',badge:{text:'STABLE',variant:'outline',position:'top-right',opacity:.9}}},
  {id:'anyo',label:'Anyo',symbol:'An',number:'02',visual:{accent:'#5864e8',badge:{text:'BETA',variant:'soft',position:'top-right',color:'#7360dd'}}},
  {id:'luna',label:'Luna',symbol:'Lu',number:'03',visual:{accent:'#977ded',backgroundImage:{src:'./assets/luna-artwork-no-word.png',opacity:.14,scale:1.1},variant:'illustrated',badge:{text:'NEW',variant:'solid',position:'top-right',color:'#8971ea',textColor:'#fff'}}},
  {id:'helios',label:'Helios',symbol:'He',number:'04',visual:{accent:'#eb9b28',badge:{text:'LIVE',variant:'outline',position:'top-right',color:'#ae7217',fontSize:'10px'}}},
  {id:'bridge',label:'Bridge',symbol:'Br',number:'05',visual:{accent:'#3b4457'}},
  {id:'siriusx',label:'SiriusX',symbol:'Sx',number:'06',visual:{accent:'#5f87ef',badge:{text:'PUBLIC',variant:'plain',position:'bottom-right',fontSize:'9px'}}},
  {id:'grapheox',label:'Grapheox',symbol:'Gr',number:'07',visual:{accent:'#5ebc93',badge:{text:'LAB',variant:'soft',position:'bottom-left',color:'#36a37d'}}},
  {id:'kineox',label:'Kineox',symbol:'Ki',number:'08',visual:{accent:'#d96d9f',badge:{text:'PREVIEW',variant:'outline',position:'top-left',color:'#c05b8b'}}}
];
const tessiox = createTessioxTiles('#demo',{items:labels,tile:{minSizePx:105,maxSizePx:210,aspectRatio:1,typography:{symbol:{fontSize:'clamp(22px,3vw,40px)'},title:{fontSize:'12px'}}},layoutOptions:{columns:4,rows:2,columnGapPx:12,rowGapPx:12,breakpoints:[{minWidthPx:0,columns:2,rows:4},{minWidthPx:520,columns:4,rows:2}]},theme:'classic-minimal',colorMode:'light'});
let dark = false;let hidden = false;let position = 0;
document.querySelector('#toggle-theme').addEventListener('click',()=>{dark=!dark;tessiox.setColorMode(dark?'dark':'light')});
document.querySelector('#toggle-badge').addEventListener('click',()=>{hidden=!hidden;labels[2]={...labels[2],visual:{...labels[2].visual,badge:{...labels[2].visual.badge,visible:!hidden}}};tessiox.setItems(labels)});
document.querySelector('#cycle-position').addEventListener('click',()=>{const positions=['top-right','bottom-right','bottom-left','top-left'];position=(position+1)%positions.length;labels[2]={...labels[2],visual:{...labels[2].visual,badge:{...labels[2].visual.badge,position:positions[position]}}};tessiox.setItems(labels)});
document.documentElement.dataset.tessioxReady = 'true';
