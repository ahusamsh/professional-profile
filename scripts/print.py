"""Print the same HTML that visitors see. No site or provider requests are made."""
from pathlib import Path
import os, shutil, sys
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
import fitz

ROOT=Path(__file__).resolve().parents[1]
def chromium(p):
    path=os.getenv('CHROMIUM_BIN') or shutil.which('google-chrome') or shutil.which('chromium')
    return p.chromium.launch(executable_path=path,headless=True)

def render(browser,lang,card):
    stem=('card-' if card else 'cv-')+lang
    page=browser.new_page(java_script_enabled=False,offline=True)
    page.emulate_media(media='print')
    filename='card-'+lang if card else 'details'+('-en' if lang=='en' else '')
    page.goto((ROOT/(filename+'.html')).as_uri())
    page.evaluate('document.fonts.ready')
    for i in page.locator('.face' if card else '.sheet').all():
        print(stem,i.evaluate("e => [e.offsetHeight,e.scrollHeight,e.querySelector('.bottom')?.offsetTop]"))
    doc=fitz.open(stream=page.pdf(print_background=True,prefer_css_page_size=True,tagged=True),filetype='pdf')
    page.close()
    assert len(doc)==2, (stem,len(doc))
    # Chromium rounds the physical paper size. Set the exact bank-card / A4 trim.
    w,h=(53.98,85.6) if card else (210,297)
    for sheet in doc:
        sheet.set_mediabox(fitz.Rect(0,0,w*72/25.4,h*72/25.4))
    meta=doc.metadata
    meta.update(creationDate='',modDate='',author='AHUSAM')
    doc.set_metadata(meta)
    destination=ROOT/(stem+'.pdf')
    if '--check' in sys.argv:
        # Ignore changing PDF metadata. Compare page text, rendered pixels and link actions.
        with fitz.open(destination) as saved:
            assert len(doc)==len(saved),stem
            for current,expected in zip(doc,saved):
                assert current.get_text()==expected.get_text(),(stem,'outdated text')
                assert [a['uri'] for a in current.get_links()]==[a['uri'] for a in expected.get_links()],stem
                assert current.get_pixmap(dpi=96).digest==expected.get_pixmap(dpi=96).digest,(stem,'render changed')
    else:
        doc.save(destination,garbage=4,deflate=True,no_new_id=True)
    doc.close()
def share_preview(browser,lang):
    # Isolate the offline, script-free print document from the interactive site.
    page=browser.new_page(java_script_enabled=False,offline=True,viewport={'width':1200,'height':630})
    markup=(ROOT/f'card-{lang}.html').read_text(encoding='utf-8')
    with TemporaryDirectory(dir=ROOT) as tmp:
        document=Path(tmp)/'share.html'
        sheet='<link rel="stylesheet" href="../scripts/card-preview.css">'
        document.write_text(markup.replace('href="assets/','href="../assets/').replace(
            'src="assets/','src="../assets/').replace('</head>',sheet+'</head>'),encoding='utf-8')
        page.goto(document.as_uri())
        page.evaluate('document.fonts.ready')
    for face in page.locator('.face').all():
        box=face.bounding_box()
        assert 0<box['x']<1200-box['width'] and 0<box['y']<630-box['height'], box
    image=page.screenshot()
    page.close()
    destination=ROOT/f'assets/card-{lang}.png'
    if '--check' in sys.argv:
        assert destination.read_bytes()==image, (lang,'outdated share preview')
    else:
        destination.write_bytes(image)

if __name__=='__main__':
    with sync_playwright() as p:
        browser=chromium(p)
        for lang in ['ar','en']:
            for card in [False,True]:
                render(browser,lang,card)
            share_preview(browser,lang)
        browser.close()
