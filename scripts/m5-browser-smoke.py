"""M5 real Chromium tests for facets/sorting/gallery/page keyboard/catalog mode. No network required."""
from pathlib import Path
from urllib.parse import urlparse
from mimetypes import guess_type
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    page=browser.new_page(viewport={'width':1460,'height':1100},device_scale_factor=1)
    page.set_default_timeout(5000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    def serve(route):
        f=(ROOT/urlparse(route.request.url).path.lstrip('/')).resolve()
        if not f.is_relative_to(ROOT) or not f.is_file():
            route.fulfill(status=404,body='not found',headers={'access-control-allow-origin':'*'}); return
        route.fulfill(status=200,body=f.read_bytes(),content_type=guess_type(f.name)[0] or 'application/octet-stream',headers={'access-control-allow-origin':'*'})
    page.route('https://eg.test/**',serve)
    html=(ROOT/'demo/index.html').read_text().replace('<head>','<head><base href="https://eg.test/demo/"/>')
    page.set_content(html,wait_until='domcontentloaded')
    page.wait_for_selector('.eg-tile')
    assert page.locator('.eg-tile').count()==12
    assert page.get_by_label('Sort collection').is_visible()
    assert page.get_by_label('Category matching').is_visible()
    assert not page.locator('.eg-tags-filter').is_visible()
    page.get_by_role('button',name='Tags ▾').click()
    assert page.locator('.eg-tags-filter .eg-chip').count()>5
    page.get_by_role('button',name='Tags ▾').click()
    assert not page.locator('.eg-tags-filter').is_visible()
    # Multi-category OR, AND, clearing and page reset.
    page.get_by_role('button',name='Graphics · 5',exact=False).click()
    assert page.locator('.eg-tile').count()==5
    page.get_by_role('button',name='Astronomy · 4',exact=False).click()
    assert page.locator('.eg-tile').count()==9
    page.get_by_label('Category matching').select_option('all')
    assert page.locator('.eg-tile').count()==0
    assert 'No matching items' in page.locator('.eg-empty').inner_text()
    page.get_by_role('button',name='Clear filters').click()
    assert page.locator('.eg-tile').count()==12
    # Sort by label then revert.
    page.get_by_label('Sort collection').select_option('label:desc')
    assert page.locator('.eg-tile').first.get_attribute('aria-label')=='World Loader'
    page.get_by_label('Sort collection').select_option('')
    assert page.locator('.eg-tile').first.get_attribute('aria-label')=='Sekai64'
    # Search + reset via toolbar.
    page.get_by_label('Search collection').fill('luna')
    assert page.locator('.eg-tile').count()==1
    page.get_by_role('button',name='Clear filters').click()
    assert page.locator('.eg-tile').count()==12
    # Preview gallery from demo item in first page.
    page.get_by_role('button',name='Atlas Demo',exact=True).click()
    assert page.locator('.eg-preview h3').inner_text()=='Atlas Demo'
    assert page.locator('.eg-gallery-stage img').count()==1
    assert page.locator('.eg-gallery-thumb').count()==2
    page.wait_for_function('document.querySelector(".eg-gallery-stage img").complete')
    assert page.locator('.eg-gallery-stage img').evaluate('(i)=>i.naturalWidth > 0')
    page.screenshot(path=str(ROOT/'demo/m5-gallery-preview.png'),full_page=True)
    before=page.locator('.eg-gallery-stage img').get_attribute('src')
    page.locator('.eg-gallery-thumb').nth(1).click()
    assert page.locator('.eg-gallery-stage img').get_attribute('src')!=before
    # Keyboard page change retains keyboard focus and expandable catalog restores 12/page.
    page.get_by_role('button',name='Sekai64',exact=True).focus()
    page.keyboard.press('PageDown')
    assert page.locator('.eg-tile').count()==12
    assert page.locator('.eg-cell').first.locator('.eg-label').inner_text()=='Orbit Demo'
    assert page.evaluate('document.activeElement?.classList.contains("eg-tile")')
    assert page.locator('.eg-pager').is_visible()
    page.get_by_role('button',name='Expand collection').click()
    assert page.locator('.eg-tile').count()==24
    assert not page.locator('.eg-pager').is_visible()
    page.get_by_role('button',name='Collapse collection').focus()
    page.keyboard.press('Escape')
    assert page.locator('.eg-tile').count()==12
    assert page.locator('.eg-pager').is_visible()
    assert page.get_by_role('button',name='Expand collection').evaluate('(e)=>document.activeElement===e')
    # Live options update, selection survives updates.
    page.evaluate('window.demoGrid.updateOptions({browser:{categoryMode:"single",sortable:false,tagFilter:false}})')
    assert not page.get_by_label('Sort collection').is_visible()
    assert not errors,errors
    page.screenshot(path=str(ROOT/'demo/m5-browser-preview.png'),full_page=True)
    print('M5 browser passed: categories OR/AND, no-results, reset, sort, gallery, keyboard paging, expand/restore, live options.')
    browser.close()
