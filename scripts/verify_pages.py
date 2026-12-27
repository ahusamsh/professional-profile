"""Confirm the deployed files on ahusam.me match this revision. No secrets or browser data."""
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import URLError
from concurrent.futures import ThreadPoolExecutor
from time import sleep, monotonic
import os

root=Path(__file__).resolve().parents[1]
version=os.environ.get('GITHUB_SHA','local')[:12]
origin='https://ahusam.me/'
files=['index.html','index-en.html','details.html','details-en.html','certificates.html','certificates-en.html','g/index.html','c/index.html',
       'connect.txt','llms.txt','llms-full.txt','knowledge.json','robots.txt','sitemap.xml','app.js',
       'skills/ahusam-professional-advisor/SKILL.md']
for lang in ['ar','en']:
    files.extend([f'card-{lang}.html',f'card-{lang}.pdf',f'cv-{lang}.pdf',f'ahusam-{lang}.vcf'])
for folder in ('ai','assets'):
    files.extend(sorted(str(p.relative_to(root)) for p in (root/folder).iterdir() if p.is_file()))

def check(name):
    route=name.removesuffix('index.html')
    expected=(root/name).read_bytes()
    request=Request(origin+route+'?release='+version+'-'+str(attempt),
                    headers={'Accept-Encoding':'identity','Cache-Control':'no-cache'})
    try:
        with urlopen(request,timeout=15) as result:
            return result.status==200 and result.url.startswith(origin) and result.read(len(expected)+1)==expected
    except (URLError,TimeoutError,ConnectionError):
        return False

if __name__=='__main__':
    deadline=monotonic()+485
    attempt=0
    pending=list(files)
    with ThreadPoolExecutor(max_workers=4) as pool:
        while pending and monotonic()<deadline:
            attempt+=1
            if 'index.html' in pending and not check('index.html'):
                print('Waiting for the new home page',flush=True)
            else:
                pending=[p for p,ok in zip(pending,pool.map(check,pending)) if not ok]
                print(len(files)-len(pending),'of',len(files),'published files matched',flush=True)
                if not pending:break
                print('Awaiting',pending[:8],flush=True)
            sleep(12)
    if pending:raise SystemExit('Still unmatched: '+', '.join(pending))
    print('Verified',origin,'against',version)
