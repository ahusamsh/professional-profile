"""Print the same HTML that visitors see. No site or provider requests are made."""
from pathlib import Path
import os, shutil, sys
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
    for i in page.locator('.business-card' if card else '.sheet').all():
        print(stem,i.evaluate("e => [e.offsetHeight,e.scrollHeight,e.querySelector('.bottom,.codes').offsetTop]"))
    doc=fitz.open(stream=page.pdf(print_background=True,prefer_css_page_size=True,tagged=True),filetype='pdf')
    page.close()
    assert len(doc)==(1 if card else 2), (stem,len(doc))
    # Chromium rounds the physical paper size. Set the exact bank-card / A4 trim.
    w,h=(85.6,53.98) if card else (210,297)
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
if __name__=='__main__':
    with sync_playwright() as p:
        browser=chromium(p)
        for lang in ['ar','en']:
            for card in [False,True]:
                render(browser,lang,card)
        browser.close()
