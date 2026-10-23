"""Capture the actual 118-element browser rendering; no external server required."""
from pathlib import Path
from urllib.parse import urlparse
from mimetypes import guess_type
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent.parent
with sync_playwright() as playwright:
    browser=playwright.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1920,'height':1260},device_scale_factor=1)
    def serve(route):
        file=(root/urlparse(route.request.url).path.lstrip('/')).resolve()
        if not file.is_relative_to(root) or not file.is_file():
            route.fulfill(status=404,body='Not Found')
            return
        route.fulfill(status=200,body=file.read_bytes(),content_type=guess_type(file.name)[0] or 'application/octet-stream',headers={'access-control-allow-origin':'*'})
    page.route('https://eg.test/**',serve)
    html=(root/'demo/index.html').read_text().replace('<head>','<head><base href="https://eg.test/demo/" />')
    page.set_content(html,wait_until='domcontentloaded')
    page.wait_for_selector('.eg-tile')
    page.locator('#dataset').select_option('chemistry')
    page.add_style_tag(content='''
        .shell { max-width: 1800px !important; }
        .eg[data-presentation="stacked"] {max-width: 1800px;}
        .eg .eg-scroll {width:100%;}
        .eg .eg-grid {max-width: 1550px;}
    ''')
    page.wait_for_function('document.querySelectorAll(".eg-tile").length === 118')
    output=root/'demo/m3-chemistry-preview.png'
    page.screenshot(path=str(output),full_page=True,animations='disabled')
    print(f'Actual browser screenshot: {output} ({output.stat().st_size} bytes)')
    browser.close()
