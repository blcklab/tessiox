"""Optional real-browser smoke tests. Requires pip install playwright and Chromium.
Uses Playwright request interception so network access and a local HTTP server are unnecessary.
Run: python scripts/browser-smoke.py
"""
from pathlib import Path
from urllib.parse import urlparse
from mimetypes import guess_type
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'])
    page = browser.new_page(viewport={'width': 1400, 'height': 1000}, device_scale_factor=1)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))

    def serve(route):
        file = (ROOT / urlparse(route.request.url).path.lstrip('/')).resolve()
        if not file.is_relative_to(ROOT) or not file.is_file():
            route.fulfill(status=404, headers={'access-control-allow-origin': '*'}, body='Not found')
            return
        route.fulfill(status=200, body=file.read_bytes(), content_type=guess_type(file.name)[0] or 'application/octet-stream', headers={'access-control-allow-origin': '*'})

    page.route('https://eg.test/**', serve)
    html = (ROOT / 'demo/index.html').read_text().replace('<head>', '<head><base href="https://eg.test/demo/" />')
    page.set_content(html, wait_until='domcontentloaded')
    page.wait_for_selector('.eg-tile')

    def assert_tiles(amount):
        assert page.locator('.eg-tile').count() == amount, f'Expected {amount} tiles, got {page.locator(".eg-tile").count()}'

    assert_tiles(12)
    assert page.locator('.eg-preview h3').inner_text() == 'Sekai64'
    assert page.locator('.eg').get_attribute('data-presentation') == 'split'
    assert float(page.locator('.eg-cell').first.bounding_box()['width']) <= 97
    page.get_by_role('button', name='Luna', exact=True).click()
    assert page.locator('.eg-preview h3').inner_text() == 'Luna'
    assert page.get_by_role('button', name='Luna', exact=True).get_attribute('aria-pressed') == 'true'
    page.get_by_role('button', name='Anyo', exact=True).hover()
    assert page.locator('.eg-preview h3').inner_text() == 'Anyo'
    assert page.get_by_role('button', name='Luna', exact=True).get_attribute('aria-pressed') == 'true'
    page.get_by_label('Search collection').fill('Sirius')
    assert_tiles(1)
    page.get_by_label('Search collection').fill('')
    page.get_by_role('button', name='Next').click()
    assert_tiles(12)
    assert page.locator('.eg-cell').first.locator('.eg-label').inner_text() == 'Orbit Demo'
    page.get_by_role('button', name='Expand collection').click()
    assert_tiles(24)
    page.get_by_role('button', name='Collapse collection').click()
    assert_tiles(12)
    page.locator('#theme').select_option('dark-premium')
    assert page.locator('.eg').get_attribute('data-theme') == 'dark-premium'
    page.locator('#theme').select_option('premium-glass')
    assert page.locator('.eg').get_attribute('data-glass') == 'true'
    page.locator('#columns').select_option('6')
    assert page.locator('.eg-grid').evaluate('(el) => getComputedStyle(el).gridTemplateColumns.split(" ").length') == 6
    page.locator('#columns').select_option('preset')
    page.locator('#dataset').select_option('chemistry')
    assert_tiles(118)
    assert page.get_by_role('button', name='Oganesson', exact=True).count() == 1
    assert page.get_by_role('button', name='Gold', exact=True).count() == 1
    assert page.locator('.eg-cell').count() == 118
    assert page.locator('.eg-grid').evaluate('(el) => getComputedStyle(el).gridTemplateColumns.split(" ").length') == 18
    assert page.locator('.eg-scroll').evaluate('(e) => e.scrollWidth > e.clientWidth')
    page.get_by_label('Search collection').fill('Oganesson')
    assert_tiles(1)
    page.get_by_label('Search collection').fill('')
    assert_tiles(118)
    page.locator('#dataset').select_option('albums')
    assert_tiles(12)
    page.locator('.eg-art-image').first.wait_for(state='visible')
    page.wait_for_function('document.querySelector(".eg-art-image").complete')
    assert page.locator('.eg-art-image').first.evaluate('(img) => img.naturalWidth > 0')
    page.locator('#dataset').select_option('empty')
    assert_tiles(0)
    assert 'empty' in page.locator('.eg-empty').inner_text().lower()
    page.locator('#dataset').select_option('portfolio')
    page.set_viewport_size({'width':640,'height':930})
    assert page.locator('.eg-grid').evaluate('(el) => getComputedStyle(el).gridTemplateColumns.split(" ").length') == 2
    page.evaluate('window.demoGrid.setItems([{id:"new",label:"New project"}])')
    assert_tiles(1)
    assert page.locator('.eg-preview h3').inner_text() == 'New project'
    page.evaluate('window.demoGrid.destroy()')
    assert page.locator('.eg').count() == 0
    assert not errors, f'Unexpected browser errors: {errors}'
    print('M3 Playwright browser smoke passed: 24-item portfolio, split preview, selection, search, paging, expand, theme, responsive columns, 118-element positioned chemistry, image, empty state, reactive replacement, cleanup')
    browser.close()
