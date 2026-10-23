/** Build an optional chemistry JSON collection. ZERO runtime dependency on the core. */
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const sourceUrl = new URL('../data/chemistry/elements-source.json', import.meta.url);
const outputUrl = new URL('../presets/chemistry/collection.json', import.meta.url);
const raw = JSON.parse(readFileSync(sourceUrl, 'utf8'));

const groups = [
  ['alkali-metal', 'Alkali metals', '#e4866b'],
  ['alkaline-earth', 'Alkaline earth metals', '#ddac65'],
  ['transition-metal', 'Transition metals', '#7b98e0'],
  ['post-transition-metal', 'Post-transition metals', '#66afad'],
  ['metalloid', 'Metalloids', '#8ca85f'],
  ['reactive-nonmetal', 'Reactive nonmetals', '#6dbda7'],
  ['halogen', 'Halogens', '#b989df'],
  ['noble-gas', 'Noble gases', '#ad8fdd'],
  ['lanthanoid', 'Lanthanoids', '#d19bc0'],
  ['actinoid', 'Actinoids', '#d9a276'],
];
const categories = groups.map(([id,label,accent]) => ({id,label,accent}));
const familyColor = Object.fromEntries(groups.map(([id,,accent]) => [id,accent]));
const ALKALI = new Set([3,11,19,37,55,87]);
const ALKALINE = new Set([4,12,20,38,56,88]);
const HALOGENS = new Set([9,17,35,53,85,117]);
const NOBLE = new Set([2,10,18,36,54,86,118]);
const METALLOID = new Set([5,14,32,33,51,52]);
const NONMETAL = new Set([1,6,7,8,15,16,34]);
const POST = new Set([13,31,49,50,81,82,83,84,113,114,115,116]);
function family(n) {
  if (n >= 57 && n <= 71) return 'lanthanoid';
  if (n >= 89 && n <= 103) return 'actinoid';
  if (ALKALI.has(n)) return 'alkali-metal';
  if (ALKALINE.has(n)) return 'alkaline-earth';
  if (HALOGENS.has(n)) return 'halogen';
  if (NOBLE.has(n)) return 'noble-gas';
  if (METALLOID.has(n)) return 'metalloid';
  if (NONMETAL.has(n)) return 'reactive-nonmetal';
  if (POST.has(n)) return 'post-transition-metal';
  return 'transition-metal';
}
function location(n) {
  if (n === 1) return { row:1, column:1, period:1, group:1, block:'s'};
  if (n === 2) return { row:1, column:18, period:1, group:18, block:'s'};
  if (n >= 3 && n <= 10) {
    const column = n <= 4 ? n - 2 : n + 8;
    return {row:2, column, period:2, group:column, block:column <= 2 ? 's' : 'p'};
  }
  if (n >= 11 && n <= 18) {
    const column = n <= 12 ? n - 10 : n;
    return {row:3, column, period:3, group:column, block:column <= 2 ? 's' : 'p'};
  }
  if (n >= 19 && n <= 54) {
    const row = n <= 36 ? 4 : 5;
    const column = row === 4 ? n - 18 : n - 36;
    return {row, column, period:row, group:column, block:column <= 2 ? 's' : column <= 12 ? 'd' : 'p'};
  }
  if (n >= 55 && n <= 86) {
    if (n >= 58 && n <= 71) return {row:8,column:n-54,period:6,group:null,block:'f'};
    const column = n <= 57 ? n-54 : n-68;
    return {row:6,column,period:6,group:column,block:column <= 2 ? 's' : column <= 12 ? 'd' : 'p'};
  }
  if (n >= 87 && n <= 118) {
    if (n >= 90 && n <= 103) return {row:9,column:n-86,period:7,group:null,block:'f'};
    const column = n <= 89 ? n-86 : n-100;
    return {row:7,column,period:7,group:column,block:column <= 2 ? 's' : column <= 12 ? 'd' : 'p'};
  }
  throw new Error(`Unsupported atomic number: ${n}`);
}

assert.equal(raw.schemaVersion,1);
assert.equal(raw.elements.length,118);
const occupied = new Set();
const items = raw.elements.map(({number,symbol,name},i) => {
  assert.equal(number,i+1,'Atomic numbers must be ordered 1..118');
  assert.match(symbol,/^[A-Z][a-z]?$/,'Standard element symbol');
  assert.equal(typeof name,'string');
  assert.ok(name.length > 1);
  const {row,column,period,group,block} = location(number);
  const pos = `${row}:${column}`;
  assert.ok(!occupied.has(pos),`Overlapping chemistry cells: ${pos}`);
  occupied.add(pos);
  const category = family(number);
  const categoryLabel = categories.find(c=>c.id===category)?.label ?? category;
  return {
    id: `element-${number}`,
    label: name,
    symbol,
    number,
    description: `${name} (${symbol}) · atomic number ${number} · period ${period}. ${categoryLabel}.`,
    categoryIds: [category],
    tags: [symbol,`period-${period}`,block,category],
    position: {row,column},
    visual: { accent: familyColor[category] },
    links: [{id:'pubchem',label:'PubChem element profile',href:`https://pubchem.ncbi.nlm.nih.gov/element/${number}`,external:true}],
    metadata: {atomicNumber:number,period,group,block,series:category,tableRow:row,tableColumn:column},
  };
});

const collection = {
  schemaVersion:1,
  id:'chemistry-periodic-table-118',
  label:'Periodic Table of the Elements',
  description:'118 named chemical elements. Optional example collection, not a core default. Detached lanthanoid and actinoid series follow rows 8 and 9.',
  layout:'positioned',
  layoutOptions:{columns:18,rows:9,overflow:'error',columnGapPx:5,rowGapPx:5},
  theme:'classic-minimal',
  tile:{minSizePx:78,maxSizePx:94,aspectRatio:1,symbolStrategy:'none'},
  browser:{searchable:true,categoryFilter:true,pagination:'none',showFeaturedPreview:true,allowFullscreen:true},
  categories,
  items,
  metadata:{
    preset:'chemistry',
    version:'1.0.0',
    source:'data/chemistry/elements-source.json',
    namingReference:'https://iupac.org/what-we-do/periodic-table-of-elements/',
    reference:'https://pubchem.ncbi.nlm.nih.gov/periodic-table/',
    arrangement:'18-column, 9 visual rows. La/Ac occupy group 3 in periods 6/7; Ce–Lu and Th–Lr occupy detached rows. No duplicate element tiles.',
    classificationNote:'Family labels are illustrative display groupings, not official IUPAC classifications. Group 3 placement is an explicitly chosen convention.',
    usesImplicitCoreDefault:false,
  },
};

// Check 118 unique positions and 18x9 bounds before writing any output.
assert.equal(occupied.size,118);
for (const item of items) {
  assert.ok(item.position.row >= 1 && item.position.row <= 9);
  assert.ok(item.position.column >= 1 && item.position.column <= 18);
  assert.ok(categories.some(c=>c.id===item.categoryIds[0]));
}
const payload = JSON.stringify(collection,null,2) + '\n';
if (process.argv.includes('--check')) {
  assert.equal(readFileSync(outputUrl,'utf8'),payload,'Preset is out of date: npm run preset:chemistry:build');
  console.log('Chemistry preset is deterministic and up to date: 118 elements / 18 columns / 9 visual rows');
} else {
  writeFileSync(outputUrl,payload);
  console.log('Created optional 118-element chemistry JSON preset:',fileURLToPath(outputUrl));
}
