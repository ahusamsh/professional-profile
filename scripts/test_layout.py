"""Render the release as a visitor would and check interactions without calling providers."""
import argparse
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from urllib.parse import urlsplit,parse_qs
from playwright.sync_api import sync_playwright, expect
from print import chromium,ROOT

class Static(SimpleHTTPRequestHandler):
    extensions_map={**SimpleHTTPRequestHandler.extensions_map,".mjs":"text/javascript",".js":"text/javascript"}
    def log_message(self,*_):
        pass
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(ROOT),**kwargs)
def scan_accessibility(page,axe,errors):
    if not axe:return
    page.evaluate(axe)
    issues=page.evaluate("""async()=> {
        let result=await axe.run({runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}});
        return result.violations.map(v=>[v.id,v.nodes.map(n=>n.target).slice(0,5)])
    }""")
    print('Accessibility',page.url.split('/')[-1],issues,flush=True)
    if issues:errors.append((page.url,issues))

def run(browser,origin,out,axe=None):
    errors=[]
    context=browser.new_context()
    page=context.new_page()
    page.set_default_timeout(3500)
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.on('response',lambda r: errors.append(str(r.url)) if r.status>=400 else None)
    outgoing=[]
    def route_request(route):
        url=route.request.url
        if url.startswith(origin+'/'):
            return route.continue_()
        if urlsplit(url).hostname in ('claude.ai','chatgpt.com') and route.request.is_navigation_request():
            outgoing.append(url)
            return route.fulfill(content_type='text/html',body='<title>test</title>')
        errors.append('Unexpected request '+url)
        return route.abort()
    context.route('**/*',route_request)
    for lang,suffix in [('ar',''),('en','-en')]:
        for kind in ['index','details','card-'+lang,'ai/profile-'+lang,'ai/architecture'+('-ar' if lang=='ar' else '')]:
            filename=kind+(suffix if kind in ('index','details') else '')+'.html'
            page.goto(origin+'/'+filename)
            page.evaluate('document.fonts.ready')
            for width in [320,390,768,1440]:
                page.set_viewport_size(dict(width=width,height=940))
                overflow=page.evaluate('document.documentElement.scrollWidth - innerWidth')
                print(filename,width,overflow,flush=True)
                if overflow>1:errors.append(f'{filename} overflow {overflow}px at {width}px')
                if out and width in [390,1440] and kind in ['index','details']:
                    page.screenshot(path=out/f'{kind}-{lang}-{width}.png',full_page=kind=='index')
            scan_accessibility(page,axe,errors)
            if kind=='index':
                ar=lang=='ar'
                def ask(q,fragment):
                    page.fill('#compose-input',q)
                    page.press('#compose-input','Enter')
                    expect(page.locator('#thread section').last.locator('.reply')).to_contain_text(fragment)
                def shot(name):
                    if out:page.screenshot(path=out/f'{name}-{lang}.png')
                assert page.locator('#sidebar').is_visible()
                assert page.locator('#compose-input').is_visible()
                assert page.locator('#send').is_disabled()
                page.locator('#starters [data-topic=numbers]').click()
                expect(page.locator('#thread .reply')).to_contain_text('35,000')
                assert '2024' in page.locator('#thread').inner_text()
                links=page.locator('#thread .reply-actions .continue-assistant')
                expect(links).to_have_count(2)
                assert not outgoing
                for i,(host,logo) in enumerate([('chatgpt.com','openai.svg'),('claude.ai','claude.svg')]):
                    link=links.nth(i)
                    expect(link).to_be_visible()
                    href=link.get_attribute('href')
                    assert urlsplit(href).hostname==host
                    assert link.locator('img').get_attribute('src')=='assets/'+logo
                    prompt=parse_qs(urlsplit(href).query)['q'][0]
                    assert 'https://ahusam.me/ai/interview-'+lang+'.md' in prompt
                    assert '35,000' in prompt
                    assert (page.locator('#thread .question').inner_text() in prompt)
                    with page.expect_popup() as opened:
                        link.click()
                    popup=opened.value
                    popup.wait_for_load_state()
                    assert urlsplit(popup.url).hostname==host
                    popup.close()
                assert len(outgoing)==2
                outgoing.clear()
                for width in (1440,390):
                    page.set_viewport_size(dict(width=width,height=840))
                    assert page.evaluate('document.documentElement.scrollWidth - innerWidth')<=1
                    assert page.locator('#compose-form').bounding_box()['y']>page.locator('#thread').bounding_box()['y']
                    shot(f'answer-{width}')
                scan_accessibility(page,axe,errors)
                page.emulate_media(reduced_motion='reduce')
                ask('ودوره في مزن؟' if ar else 'What is his role at Muzn?', '2024')
                ask('والاختبارات؟' if ar else 'And exams?', 'المختبرين' if ar else 'examiners')
                ask('كم عددهم؟' if ar else 'How many?', '476')
                ask('وفي الحرم؟' if ar else 'At the mosque?', '35,000')
                assert page.locator('#thread section').count()==5
                assert page.locator('#history button').count()==5
                shot('conversation')
                page.locator('#menu').click()
                assert page.locator('#sidebar').is_visible()
                shot('drawer')
                page.locator('#history button').last.click()
                assert not page.locator('#sidebar').is_visible()
                assert page.locator('#conversation').evaluate('n=>n.scrollTop')<25
                page.locator('#latest').click()
                context.grant_permissions(['clipboard-read','clipboard-write'],origin=origin)
                page.locator('#thread .copy').last.click()
                expect(page.locator('#status')).to_contain_text('نُسخ' if ar else 'Copied')
                assert '35,000' in page.evaluate('navigator.clipboard.readText()')
                page.locator('.mobile-reset').click()
                assert page.locator('#thread section').count()==0
                assert page.locator('#history button').count()==0
                page.locator('#suggest').click()
                expect(page.locator('#suggestions')).to_be_visible()
                page.locator('#suggestions [data-topic=ai]').click()
                expect(page.locator('#thread .reply')).to_contain_text('HalaqatAI')
                page.locator('#related [data-topic=aiDegree]').click()
                expect(page.locator('#thread .reply').last).to_contain_text('على وشك التخرج' if ar else 'Nearing graduation')
                page.set_viewport_size(dict(width=1440,height=900))
                shot('followup')
                scan_accessibility(page,axe,errors)
                page.locator('.topics [data-topic=numbers]').click()
                first=len(page.locator('#thread .reply').last.inner_text())
                ask('اختصر الرد' if ar else 'Summarise', 'مزن' if ar else 'Muzn')
                assert len(page.locator('#thread .reply').last.inner_text())<first
                original=page.locator('#thread .question').nth(page.locator('#thread .question').count()-2).inner_text()
                continuation=parse_qs(urlsplit(page.locator('#thread .continue-assistant').last.get_attribute('href')).query)['q'][0]
                assert original in continuation
                page.locator('#thread .variant').last.click()
                expect(page.locator('#thread .reply').last).to_contain_text('35,000')
                page.set_viewport_size(dict(width=360,height=480))
                page.focus('#compose-input')
                assert page.locator('#compose-form').evaluate('e=>e.getBoundingClientRect().bottom<=innerHeight')
                assert page.evaluate('document.documentElement.scrollWidth-innerWidth')<=1
                page.set_viewport_size(dict(width=1440,height=900))
                expect(page.locator('#sidebar')).to_be_visible()
                page.locator('#menu').click()
                assert not page.locator('#sidebar').is_visible()
                page.locator('#menu').click()
                page.locator('.reset').click()
                assert not page.locator('#conversation').is_visible()
                page.fill('#compose-input','نظام الاختبارات')
                page.press('#compose-input','Shift+Enter')
                assert page.locator('#thread section').count()==0
                for q,check in [('عدد الطلاب','394,883'),('مؤهلاته','MBA'),('هل حصل على الماجستير؟','MBA'),('ما هو دورك في مزن؟','2024')]:
                    ask(q,check)
                ask('<img onerror="1">','فقط' if ar else 'CV')
                assert page.locator('#thread .reply img').count()==0
                ask('ما حجم مسؤولياته في المسجد النبوي؟' if ar else 'What are his responsibilities at the mosque?', '2015')
                assert page.locator('#thread .reply a').count()==0
                page.locator('.reset').click()
                page.emulate_media(reduced_motion='no-preference')
                page.locator('#starters [data-topic=numbers]').click()
                page.locator('#instant').click()
                expect(page.locator('#thread .reply')).to_contain_text('35,000')
                page.locator('.reset').click()
                page.goto(origin+'/'+filename+'?motion=off#haram')
                expect(page.locator('#thread .reply')).to_contain_text('2015')
                page.locator('.reset').click()
                assert '#' not in page.url
            elif kind.startswith('card-'):
                for width in (320,390,768,1440):
                    page.set_viewport_size(dict(width=width,height=900))
                    assert page.locator('.recto').is_visible()
                    if out and width in (390,1440):
                        page.screenshot(path=out/f'card-{lang}-{width}-front.png')
                    if width in (320,390):
                        page.locator('.present').click()
                        expect(page.locator('#show-qr')).to_be_visible()
                        expect(page.locator('#turn')).to_have_attribute('aria-pressed','false')
                        for i,button in enumerate(page.locator('.qr-choices button').all()):
                            button.click()
                            expect(button).to_have_attribute('aria-pressed','true')
                            src=page.locator('.verso .code').nth(i).get_attribute('src')
                            href=page.locator('.verso a').nth(i).get_attribute('href')
                            assert page.locator('.qr-link img').get_attribute('src')==src
                            assert page.locator('.qr-link').get_attribute('href')==href
                            assert page.locator('#show-qr').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
                            if width==390 and i==1:
                                scan_accessibility(page,axe,errors)
                                if out:page.screenshot(path=out/f'present-{lang}.png')
                        if width==390:page.keyboard.press('Escape')
                        else:page.locator('#dismiss').click()
                        expect(page.locator('#show-qr')).not_to_be_visible()
                        expect(page.locator('.present')).to_be_focused()
                    page.locator('#turn').click()
                    page.evaluate("Promise.all(document.getAnimations().map(a=>a.finished))")
                    expect(page.locator('#turn')).to_have_attribute('aria-pressed','true')
                    assert page.locator('.verso .code').count()==3
                    assert page.locator('.recto').evaluate('el=>el.inert')
                    assert page.evaluate('document.documentElement.scrollWidth-innerWidth')<=1
                    if out and width in (390,1440):
                        page.screenshot(path=out/f'card-{lang}-{width}-back.png')
                    if width==390:
                        scan_accessibility(page,axe,errors)
                        for item in page.locator('.verso a').all():
                            item.click(trial=True)
                    page.keyboard.press('Escape')
                    page.evaluate("Promise.all(document.getAnimations().map(a=>a.finished))")
                with page.expect_download() as dl:
                    page.locator('a[href$=".vcf"]').click()
                assert dl.value.suggested_filename==f'ahusam-{lang}.vcf'
                assert Path(dl.value.path()).read_bytes()==(ROOT/f'ahusam-{lang}.vcf').read_bytes()
                if page.evaluate("typeof navigator.share !== 'function'"):
                    context.grant_permissions(['clipboard-read','clipboard-write'],origin=origin)
                    page.locator('#share').click()
                    expect(page.locator('#notice')).to_contain_text('نُسخ' if lang=='ar' else 'copied')
                    assert page.evaluate('navigator.clipboard.readText()')==origin+'/'+filename
                page.locator('.recto .signature').click()
                expect(page.locator('#turn')).to_have_attribute('aria-pressed','true')
            elif kind=='details':
                page.fill('#question','EDYOU')
                expect(page.locator('#matches a')).to_have_count(6)
                page.locator('#matches a').first.click()
                assert page.locator('#cert-0').is_visible()
                page.fill('#question','xyzxyz')
                assert page.locator('#matches a').count()==0
                page.locator('#external-assistants summary').click()
                page.fill('#custom-question','اختبار & سؤال؟')
                for a in page.locator('[data-base]').all():
                    assert parse_qs(urlsplit(a.get_attribute('href')).query)['q']==[f'https://ahusam.me/ai/interview-{lang}.md\nاختبار & سؤال؟']
            elif kind.startswith('ai/architecture'):
                page.wait_for_selector('#edges details')
                page.click('#verify')
                expect(page.locator('#status')).to_contain_text('✓')
                assert page.locator('#status').inner_text().count('✓')==7
    # One click from either homepage must open the actual gallery, not the CV.
    for lang,suffix in [('ar',''),('en','-en')]:
        for width in (390,1440):
            page.set_viewport_size(dict(width=width,height=840))
            page.goto(origin+'/index'+suffix+'.html')
            page.locator('.certificate-nav').click()
            page.wait_for_url('**/certificates'+suffix+'.html')
            expect(page.locator('#certificates > h1')).to_be_visible()
            assert page.locator('#certificates > h1').count()==1
            assert page.locator('.certificate-card').count()>0
            assert page.locator('.certificate-card').count()==page.locator('.certificate-scan img').count()
            assert page.locator('#certificates > h1').evaluate('e=>e.getBoundingClientRect().top < innerHeight')
            scan_accessibility(page,axe,errors)
        no_js=browser.new_context(java_script_enabled=False,viewport=dict(width=390,height=840))
        gallery=no_js.new_page()
        gallery.goto(origin+'/index'+suffix+'.html')
        gallery.locator('.certificate-nav').click()
        gallery.wait_for_url('**/certificates'+suffix+'.html')
        expect(gallery.locator('#certificates > h1')).to_be_visible()
        no_js.close()
    for direction in ('','-en'):
        page.goto(origin+'/details'+direction+'.html#role-0')
        assert page.locator('.scale').evaluate('e=>getComputedStyle(e).position')=='static'
    page.goto(origin+'/details.html?lang=en#case-08')
    page.wait_for_url('**/details-en.html#case-08')
    page.click('.lang')
    page.wait_for_url('**/details.html#case-08')
    for slug,host in [('g','chatgpt.com'),('c','claude.ai')]:
        page.goto(origin+'/'+slug+'/')
        scan_accessibility(page,axe,errors)
        for width in (320,390,768,1440):
            page.set_viewport_size(dict(width=width,height=940))
            assert page.evaluate('document.documentElement.scrollWidth - innerWidth')<=1
        context.grant_permissions(['clipboard-read','clipboard-write'],origin=origin)
        page.locator('#copy').click()
        expect(page.locator('#copy-status')).to_contain_text('تم نسخ')
        assert page.evaluate('navigator.clipboard.readText()').replace('\r\n','\n')==page.locator('#prompt').input_value()
        uri=urlsplit(page.locator('h1 a').get_attribute('href'))
        assert uri.hostname==host
        assert parse_qs(uri.query)['q']==[page.locator('#prompt').input_value()]
        if out:page.screenshot(path=out/f'{slug}.png')
        with page.expect_popup() as opened:
            page.locator('h1 a').click()
        popup=opened.value
        popup.wait_for_load_state()
        assert outgoing[-1]==uri.geturl() and popup.url==uri.geturl()
        popup.close()
    fallback=browser.new_page(java_script_enabled=False)
    fallback.goto(origin+'/index.html')
    assert fallback.locator('#ask summary').first.is_visible()
    for lang in ('ar','en'):
        fallback.goto(origin+'/card-'+lang+'.html')
        assert fallback.locator('.recto').is_visible() and fallback.locator('.verso').is_visible()
        assert not fallback.locator('#turn').is_visible() and not fallback.locator('#share').is_visible()
        assert fallback.locator('.verso').bounding_box()['y']>fallback.locator('.recto').bounding_box()['y']
    fallback.close()
    context.close()
    assert not errors,errors
    print('48 width checks, both UI languages, search, local interview, fallback, deep links and handoffs passed')

if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('--screens',type=Path)
    args.add_argument('--axe',type=Path)
    options=args.parse_args()
    out=options.screens
    axe=options.axe.read_text(encoding='utf-8') if options.axe else None
    if out:out.mkdir(exist_ok=True,parents=True)
    with ThreadingHTTPServer(('127.0.0.1',0),Static) as server, sync_playwright() as p:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=chromium(p)
        try:
            run(browser,'http://127.0.0.1:'+str(server.server_port),out,axe)
        finally:
            browser.close()
            server.shutdown()
