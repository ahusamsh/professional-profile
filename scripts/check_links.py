"""Optional public link smoke test with an unsigned browser and document GETs only."""
import json
from urllib.parse import quote,urlsplit
from playwright.sync_api import sync_playwright,Error
from print import chromium,ROOT

profile=json.loads((ROOT/'knowledge.json').read_text(encoding='utf-8'))
message=profile['url']+'ai/interview-ar.md\n'+profile['question']['ar']
targets=[('Homepage',profile['url']),('ChatGPT handoff',profile['qr']['chatgpt']),('Claude handoff',profile['qr']['claude']),
         ('Brief',message.splitlines()[0])]
targets.extend((name,url+quote(message,safe='')) for name,url,_ in profile['providers'][:2])

def only_document(route):
    req=route.request
    if req.method=='GET' and req.resource_type=='document' and urlsplit(req.url).hostname in (
        'ahusam.me','www.ahusam.me','chatgpt.com','claude.ai'):
        route.continue_()
    else:
        route.abort()

with sync_playwright() as playwright:
    browser=chromium(playwright)
    for label,url in targets:
        page=browser.new_page(java_script_enabled=False,service_workers='block')
        page.route('**/*',only_document)
        try:
            if urlsplit(url).hostname=='ahusam.me':
                # The published Claude page may navigate on load. Inspect its HTTP document first.
                response=page.request.get(url,timeout=14000,max_redirects=0)
                print(f'{label} · HTTP {response.status} · {urlsplit(url).path}',flush=True)
                continue
            response=page.goto(url,timeout=14000,wait_until='commit')
            final=urlsplit(response.url)
            code=response.status
            title=''
            if code==200:
                page.wait_for_load_state('domcontentloaded',timeout=5000)
                title=page.title()[:80]
            print(f'{label} · HTTP {code} · {final.hostname}{final.path} · {title}',flush=True)
        except Error as error:
            print(label,'· unable to confirm public document ·',type(error).__name__,flush=True)
        finally:
            page.close()
    browser.close()
