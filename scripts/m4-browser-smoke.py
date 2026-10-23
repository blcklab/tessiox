"""M4 browser verification: composed tiles, imagery, split ratios, responsive layouts and fallbacks."""
from pathlib import Path
from urllib.parse import urlparse
from mimetypes import guess_type
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    page=browser.new_page(viewport={'width':1440,'height':1100},device_scale_factor=1)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    def serve(route):
        file=(ROOT / urlparse(route.request.url).path.lstrip('/')).resolve()
        if not file.is_relative_to(ROOT) or not file.is_file():
            route.fulfill(status=404,body='Not found',headers={'access-control-allow-origin':'*'});return
        route.fulfill(status=200,body=file.read_bytes(),content_type=guess_type(file.name)[0] or 'application/octet-stream',headers={'access-control-allow-origin':'*'})
    page.route('https://eg.test/**',serve)
    html=(ROOT/'demo/index.html').read_text().replace('<head>','<head><base href="https://eg.test/demo/" />')
    page.set_content(html,wait_until='domcontentloaded')
    page.locator('#dataset').select_option('identity')
    page.wait_for_function('document.querySelectorAll(".eg-tile").length === 12')
    assert page.locator('.eg-tile[data-variant="split"]').count() >= 3
    assert page.locator('.eg-tile[data-variant="illustrated"]').count() >= 2
    assert page.locator('.eg-tile[data-material="frosted"]').count() >= 1
    luna=page.get_by_role('button',name='Luna',exact=True)
    assert luna.locator('.eg-background-art .eg-composed-image').count()==1
    assert luna.locator('.eg-symbol').inner_text()=='Lu'
    assert float(luna.locator('.eg-background-art img').get_attribute('style').split('opacity: ')[1].split(';')[0]) < .3
    sirius=page.get_by_role('button',name='SiriusX',exact=True)
    assert sirius.get_attribute('data-variant')=='split'
    assert sirius.locator('.eg-tile-info .eg-label').inner_text()=='SiriusX'
    assert sirius.locator('.eg-category').text_content()=='Astronomy'
    assert sirius.get_attribute('data-divider')=='true'
    assert sirius.locator('.eg-tile-body').evaluate('(e)=>getComputedStyle(e).gridTemplateRows.split(" ").length')==2
    anyo=page.get_by_role('button',name='Anyo',exact=True)
    assert anyo.get_attribute('data-split-direction')=='vertical'
    assert anyo.locator('.eg-tile-body').evaluate('(e)=>getComputedStyle(e).gridTemplateColumns.split(" ").length')==2
    images=page.locator('.eg-composed-image')
    page.wait_for_function('Array.from(document.querySelectorAll(".eg-composed-image")).every(i=>i.complete)')
    assert images.count()>=9
    assert images.evaluate_all('(imgs)=>imgs.every(i=>i.naturalWidth>0)'), 'All bundled artwork should load'
    first=page.locator('.eg-tile').first
    before=first.bounding_box()
    page.screenshot(path=str(ROOT/'demo/m4-identity-preview.png'),full_page=True)
    page.get_by_role('button',name='SiriusX',exact=True).click()
    assert page.locator('.eg-preview h3').inner_text()=='SiriusX'
    # Per-item image errors should never silently remove an enabled acronym.
    page.evaluate('''() => window.demoGrid.setItems([
      {id:"x",label:"No photo",visual:{variant:"split",foregroundImage:{src:"javascript:alert(1)"},split:{ratio:[1,2]}}},
      {id:"y",label:"Background image broken",visual:{variant:"illustrated",backgroundImage:{src:"/missing-art.png",opacity:.2}}}
    ])''')
    assert page.get_by_role('button',name='No photo').locator('.eg-symbol').inner_text()=='Np'
    assert page.get_by_role('button',name='Background image broken').locator('.eg-symbol').inner_text()=='Bi'
    page.wait_for_timeout(100)
    assert page.get_by_role('button',name='Background image broken').locator('.eg-symbol').count()==1
    page.locator('#dataset').select_option('identity')
    page.set_viewport_size({'width':580,'height':940})
    assert page.locator('.eg-grid').evaluate('(e)=>getComputedStyle(e).gridTemplateColumns.split(" ").length')==2
    assert page.locator('.eg-tile').count()==12
    assert not errors, errors
    print('M4 browser passed: 12 mixed identity tiles, layered artwork and acronyms, split regions, glass materials, preview, safe URL and load failures, responsive 2-column grid.')
    print('Preview:',ROOT/'demo/m4-identity-preview.png')
    browser.close()
