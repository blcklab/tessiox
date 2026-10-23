"""M6.1 real Chromium test: font overrides across all tile compositions and sizes."""
from pathlib import Path
from mimetypes import guess_type
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
HTML = '''<!doctype html><html lang="en"><head><meta charset="utf-8"><link rel="stylesheet" href="/dist/dom/style.css"><style>body{background:#f3f5fa;margin:20px;font-family:system-ui} #large{width:1040px} #small{width:145px;margin-top:20px}</style></head><body><div id="large"></div><div id="small"></div><script type="module">
import {createElementTiles,createElementTile} from '/dist/dom/index.js';
const items = [
{id:'standard',label:'Standard',number:1,visual:{typography:{symbol:{opacity:0.36}}}},
{id:'split',label:'Split',number:2,visual:{variant:'split',text:{subtitle:'Demo'},typography:{symbol:{fontSize:'34px'},title:{opacity:.6}}}},
{id:'overlay',label:'Overlay',visual:{foregroundImage:{src:'/demo/assets/luna-artwork-no-word.png',opacity:.2},text:{showSymbol:true},typography:{symbol:{fontSize:'23px',fontFamily:'serif'}}}},
{id:'legacy',label:'Legacy',visual:{layers:[{kind:'symbol',text:'Wv'}],typography:{symbol:{fontSize:'31px',opacity:.5}}}},
{id:'fallback',label:'Fallback',visual:{layers:[{kind:'image',src:'javascript:alert(1)'}],typography:{symbol:{fontSize:'17px'}}}},
{id:'illustrated',label:'Illustrated',visual:{variant:'illustrated',backgroundImage:{src:'/demo/assets/luna-artwork-no-word.png',opacity:.12},typography:{title:{fontFamily:'serif'}}}},
{id:'badge',label:'Badge',visual:{variant:'badge'}},
];
window.grid = createElementTiles('#large',{
items, theme:'premium-glass', layoutOptions:{columns:4,rows:2},
tile:{typography:{symbol:{fontFamily:'monospace',fontSize:'29px',fontWeight:750,opacity:.95},title:{fontFamily:'monospace',fontSize:'11px',fontWeight:650,color:'#111111'},subtitle:{fontSize:'10px'},meta:{fontSize:'9px'}}}
});
window.small = createElementTile('#small',{id:'tiny',label:'Tiny',number:8,visual:{typography:{symbol:{fontSize:'18px'}}}},{tile:{typography:{symbol:{fontFamily:'monospace',fontWeight:600},title:{fontSize:'10px'}}}});
window.ready = true;
</script></body></html>'''

def route_handler(route):
    path = urlparse(route.request.url).path
    if path == '/m6_1-test':
        route.fulfill(status=200, content_type='text/html', body=HTML)
        return
    f = (ROOT / path.lstrip('/')).resolve()
    if not f.is_relative_to(ROOT) or not f.is_file():
        route.fulfill(status=404, body='not found')
        return
    route.fulfill(status=200, body=f.read_bytes(), content_type=guess_type(f.name)[0] or 'application/octet-stream')

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    page = browser.new_page(viewport={'width':1280,'height':920}, device_scale_factor=1)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('https://tessiox.test/**', route_handler)
    page.set_content(HTML.replace('<head>', '<head><base href="https://tessiox.test/">'), wait_until='domcontentloaded')
    page.wait_for_function('window.ready === true')
    def get(id, selector, prop):
        return page.locator(f'#large .eg-tile[aria-label="{id}"] {selector}').evaluate('(e, p) => getComputedStyle(e).getPropertyValue(p).trim()',prop)
    assert page.locator('#large .eg-tile').count()==7
    assert get('Standard','.eg-symbol','font-size')=='29px'
    assert 'monospace' in get('Standard','.eg-symbol','font-family')
    assert float(get('Standard','.eg-symbol','opacity'))==.36
    assert get('Standard','.eg-label','font-size')=='11px'
    assert get('Standard','.eg-number','font-size')=='9px'
    assert get('Split','.eg-symbol','font-size')=='34px'
    assert get('Split','.eg-label','font-size')=='11px'
    assert float(get('Split','.eg-label','opacity'))==.6
    assert get('Split','.eg-subtitle','font-size')=='10px'
    assert get('Overlay','.eg-overlay-symbol','font-size')=='23px'
    assert get('Legacy','.eg-layer .eg-symbol','font-size')=='31px'
    assert float(get('Legacy','.eg-layer .eg-symbol','opacity'))==.5
    assert get('Fallback','.eg-layer .eg-symbol','font-size')=='17px'
    assert get('Illustrated','.eg-symbol','font-size')=='29px'
    assert 'serif' in get('Illustrated','.eg-label','font-family')
    assert float(get('Illustrated','.eg-background-art img','opacity'))==.12
    assert get('Badge','.eg-symbol','font-size')=='29px'
    assert page.locator('#small .eg-symbol').evaluate('(e)=>getComputedStyle(e).fontSize')=='18px'
    page.evaluate("grid.updateOptions({tile:{typography:{symbol:{opacity:.77}}}})")
    assert get('Standard','.eg-symbol','font-size')=='29px'
    assert float(get('Standard','.eg-symbol','opacity'))==.36
    assert float(get('Badge','.eg-symbol','opacity'))==.77
    assert get('Badge','.eg-label','font-size')=='11px'
    assert page.locator('#large .eg-tile[aria-label="Standard"] .eg-symbol').evaluate('(e)=>e.getBoundingClientRect().width<=e.closest(".eg-tile").getBoundingClientRect().width')
    page.screenshot(path=str(ROOT/'demo/m6_1-typography-proof.png'), full_page=True)
    assert not errors, errors
    print('M6.1 Chromium passed: normal, split, overlay, legacy, image fallback, illustrated, badge, mobile-sized standalone; role-wise typography inheritance and dynamic partial updates.')
    browser.close()
