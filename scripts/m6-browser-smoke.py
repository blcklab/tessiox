from pathlib import Path
from urllib.parse import urlparse
from mimetypes import guess_type
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    page=browser.new_page(viewport={'width':1450,'height':1000},device_scale_factor=1)
    page.set_default_timeout(8000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    def serve(route):
        f=(ROOT/urlparse(route.request.url).path.lstrip('/')).resolve()
        if not f.is_relative_to(ROOT) or not f.is_file():
            route.fulfill(status=404,body='not found');return
        route.fulfill(status=200,body=f.read_bytes(),content_type=guess_type(f.name)[0] or 'application/octet-stream')
    page.route('https://eg.test/**',serve)
    html=(ROOT/'demo/m6-tile-only.html').read_text().replace('<head>','<head><base href="https://eg.test/demo/"/>')
    page.set_content(html,wait_until='domcontentloaded')
    page.wait_for_selector('.eg-tile')
    assert page.locator('.eg-tile').count()==12,page.locator('.eg-tile').count()
    assert page.locator('.eg[data-display="tiles"]').count()==1
    assert not page.locator('.eg-header').is_visible()
    assert not page.locator('.eg-preview').is_visible()
    assert not page.locator('.eg-toolbar').is_visible()
    assert page.locator('.portfolio .featured').count()==1
    page.get_by_role('button',name='Luna',exact=True).hover()
    assert page.locator('#hero-name').inner_text()=='Luna'
    assert page.locator('.eg-tile[aria-label="Luna"] .eg-background-art img').count()==1
    assert page.locator('.eg-tile[aria-label="Luna"] .eg-symbol').inner_text()=='Lu'
    assert page.locator('.eg-tile[aria-label="Luna"] .eg-symbol').evaluate('(e)=>getComputedStyle(e).fontWeight')=='800'
    assert float(page.locator('.eg-tile[aria-label="Luna"] .eg-background-art img').evaluate('(e)=>getComputedStyle(e).opacity'))==.14
    page.get_by_role('button',name='Luna',exact=True).click()
    assert page.locator('.eg-tile[aria-label="Luna"]').get_attribute('aria-pressed')=='true'
    page.get_by_role('button',name='Toggle glass').click()
    assert page.locator('.eg').get_attribute('data-theme')=='premium-glass'
    page.get_by_role('button',name='Sekai64',exact=True).hover()
    assert page.locator('#hero-name').inner_text()=='Sekai64'
    page.get_by_role('button',name='Luna',exact=True).hover()
    page.screenshot(path=str(ROOT/'demo/m6-tile-only-preview.png'),full_page=True)
    # API helpers are exported separately and core remains framework-agnostic.
    result=page.evaluate('''async()=>{
      const api=await import('../dist/dom/index.js');
      const host=document.createElement('div'); document.body.append(host);
      const t=api.createElementTile(host,{id:'solo',label:'Solo',symbol:'So'});
      const ok=host.querySelectorAll('.eg-tile').length===1 && host.querySelector('.eg').dataset.display==='tiles';
      t.destroy();return ok && host.children.length===0;
    }''')
    assert result,'Single standalone tile helper must clean up correctly'
    paged=page.evaluate('''async()=>{
      const api=await import('../dist/dom/index.js');
      const host=document.createElement('div');document.body.append(host);
      const items=Array.from({length:24},(_,i)=>({id:String(i),label:'Item '+i}));
      const grid=api.createElementTiles(host,{items,browser:{pagination:'pages',pageSize:12},layoutOptions:{columns:4,rows:3,overflow:'paginate'}});
      const a=host.querySelectorAll('.eg-tile').length===12;
      grid.controller.setQuery({page:1});
      const b=host.querySelectorAll('.eg-tile').length===12 && host.querySelector('.eg-tile').textContent.includes('12');
      const c=getComputedStyle(host.querySelector('.eg-pager')).display==='none';
      grid.destroy();return a && b && c;
    }''')
    assert paged,'Tile-only mode must permit externally-controlled pagination'
    assert not errors,errors
    print('M6 Chromium passed: tile-only isolation, 12 tiles, custom hero, preview/selection, image opacity, typography, live theme, standalone mount/destroy')
    browser.close()
