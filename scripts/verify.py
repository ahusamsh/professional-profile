"""Offline contract checks. Optional --pdf verifies rendered pages and decodes every QR."""
import json, re, os, sys, subprocess
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, urljoin, parse_qs
from xml.etree import ElementTree

root=Path(__file__).resolve().parents[1]
os.chdir(root)
def read(path):
    return Path(path).read_text(encoding='utf-8')
def load(path):
    return json.loads(read(path))
class Page(HTMLParser):
    def __init__(self,path):
        super().__init__()
        self.ids=[]
        self.links=[]
        self.labels=set()
        self.fields=set()
        self.lang=''
        self.headings=0
        self.feed(read(path))
        self.close()
        assert self.headings==1,path
        assert self.fields<=self.labels,(path,self.fields-self.labels)
        assert len(self.ids)==len(set(self.ids)),(path,Counter(self.ids).most_common(1))
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='html':
            self.lang=a['lang']
            assert a['dir']=={'ar':'rtl','en':'ltr'}[self.lang]
        if tag=='h1':self.headings+=1
        if 'id'in a:self.ids.append(a['id'])
        if tag=='img':assert 'alt'in a
        if tag=='label':self.labels.add(a['for'])
        if tag in ('input','select','textarea') and 'aria-label' not in a:self.fields.add(a['id'])
        if a.get('target')=='_blank':assert {'noopener','noreferrer'}<=set(a['rel'].split())
        if tag in ('script','img') and 'src' in a:assert not urlsplit(a['src']).scheme
        for name in ['href','src']:
            if name in a:self.links.append(a[name])
        assert not any(key.startswith('on') for key in a)
pages={p.as_posix():Page(p) for p in Path('.').rglob('*.html') if not p.parts[0].startswith('.')}
k=load('knowledge.json')
base=k['url']
for path,p in pages.items():
    assert 'Content-Security-Policy' in read(path)
    for link in p.links:
        r=urlsplit(urljoin(base+path,link))
        assert r.scheme in ('https','tel','mailto'),(path,link)
        if r.hostname!='ahusam.me':continue
        target=r.path.lstrip('/')+('index.html' if not r.path or r.path.endswith('/') else '')
        assert Path(target).is_file(),(path,link,target)
        if r.fragment:assert r.fragment in pages[target].ids,(path,link)
print(len(pages),'documents and',sum(len(x.links) for x in pages.values()),'links and resource references')
ElementTree.parse('sitemap.xml')
for path in ['index.html','index-en.html','details.html','details-en.html']:
    html=read(path)
    assert html.count('rel="canonical"')==1 and 'hreflang="x-default"' in html
    person=json.loads(html.split('type="application/ld+json">')[1].split('</script>')[0])
    assert person['jobTitle']==[j['role'][pages[path].lang] for j in k['employment'].values()]
    assert 'identity-signature.png' in html and 'data-view=' in html
    assert len(html.encode())<73000
    assert not re.search(r'<(?:script|img)[^>]+src="(?:https?:|//)',html)
    assert all(name not in html for name in ('get_ai_provider_runtime_configs','SUPABASE_SERVICE_ROLE_KEY'))
assert b'tRNS' in Path('assets/identity-signature.png').read_bytes()
manifest=load('ai/manifest.json')
assert manifest['knowledge_release']==k['version']==load('ai/evaluation.json')['version']
g=manifest['graph']
def ids(rows):
    names=[s['id'] for s in rows]
    assert len(names)==len(set(names))
    return set(names)
sources=ids(k['sources'])
assert sources==ids(g['sources'])
assert ids(k['metrics'])==ids(g['metrics'])
assert ids(g['claims'])=={'C'+i for i in ids(k['cases'])}
for row in g['claims']+g['metrics']+g['education']+k['projects']+list(k['employment'].values()):
    assert row['evidence'] and set(row['evidence'])<=sources,row
metrics={m['id']:m for m in k['metrics']}
for row in g['claims']:
    assert all(metrics[i]['source'] in row['evidence'] for i in row['metrics'])
assert [row['awarded'] for row in k['education']]==[False,False,False,True]
assert len(k['certs'])>=30
assert any(c.get('verification_url','').endswith('EDYOU-SJ3W-DEMC') for c in k['certs'])
assert [(metrics[f'M{i}']['value'],metrics[f'M{i}']['relation']) for i in range(35,43)]==[
 (394883,'exact'),(35000,'over'),(2200,'over'),(1548,'exact'),(50000,'over'),(57000,'over'),(6000,'over'),(4,'over')]
for n in range(35,42):
    m=metrics['M'+str(n)]
    assert all(format(m['value'],',') in s for s in m['description'].values())
assert all(len(metrics['M'+str(n)]['value'])==2 for n in range(18,21))
backend=json.loads(read('backend/public-cv.ts').split('export const cv = ')[1].strip().rstrip(';'))
for lang,suffix in [('ar',''),('en','-en')]:
    details=read('details'+suffix+'.html')
    home=read('index'+suffix+'.html')
    card=f'card-{lang}.html'
    assert f'property="og:image" content="{base}assets/card-{lang}.png"' in read(card)
    assert Path(f'assets/card-{lang}.png').read_bytes()[:8]==b'\x89PNG\r\n\x1a\n'
    assert k['question']['ar'] not in read(card)
    vcf=f'ahusam-{lang}.vcf'
    assert card in pages['index'+suffix+'.html'].links and card in pages['details'+suffix+'.html'].links
    assert {vcf,f'card-{lang}.pdf',k['qr']['card'],k['qr']['chatgpt'],k['qr']['claude']}<=set(pages[card].links)
    contact=k['public_contact']
    name=k['name'][lang]
    fields=['BEGIN:VCARD','VERSION:3.0','FN:'+name,'N:;'+name+';;;',
            'TEL;TYPE=CELL:'+contact['phone'],'EMAIL;TYPE=INTERNET:'+contact['email'],'URL:'+base,'END:VCARD','']
    assert Path(vcf).read_bytes().decode().split('\r\n')==fields
    visible,summary=details.split('<div class="print-only">')
    assert summary.count('class="sheet"')==2
    brief=read(f'ai/interview-{lang}.md').strip()
    assert brief==backend[lang] and len(brief)<22000
    assert brief in read('llms-full.txt') and brief in read('skills/ahusam-professional-advisor/SKILL.md')
    assert read('ai/background-'+lang+'.md').strip() in read('llms-full.txt')
    assert all(f'id="case-{row["id"]}"' in visible for row in k['cases'])
    for article in [home,visible,summary,brief,read('ai/profile-'+lang+'.html')]:
        assert article.index('2015')<article.index('2024')
        for m in range(35,42):
            n=format(metrics[f'M{m}']['value'],',')
            assert n in article,(lang,m,n)
        for row in k['education']:
            assert row['status'][lang] in article
    for row in k['certs']:
        assert row['title'][lang] in brief
    for provider in k['providers']:
        urls=[q for q in pages['details'+suffix+'.html'].links if q.startswith(provider[1])]
        assert len(urls)==1
        assert parse_qs(urlsplit(urls[0]).query)=={'q':[base+f'ai/interview-{lang}.md\n'+k['question'][lang]]}
assert k['qr']==dict(card='https://ahusam.me',site='https://ahusam.me/',chatgpt='https://ahusam.me/g/',claude='https://ahusam.me/c/')
prompt='https://ahusam.me/ai/interview-ar.md\nهات نبذة عن عبدالرحمن حسام الدين'
for slug,host,path in [('g','chatgpt.com','/'),('c','claude.ai','/new')]:
    file=slug+'/index.html'
    url,=[urlsplit(x) for x in pages[file].links if urlsplit(x).query.startswith('q=')]
    assert (url.scheme,url.hostname,url.path)==('https',host,path)
    assert parse_qs(url.query)=={'q':[prompt]}
    assert prompt in read(file) and 'id="copy"' in read(file)
for f in [*pages,'knowledge.json','llms.txt','llms-full.txt','connect.txt','backend/public-cv.ts',*Path('ai').glob('*.md')]:
    assert not re.search(r'\.supabase\.co|docs\.google\.com|drive\.google\.com|qm\.edu\.sa|(?:19|20)\d\d-\d\d-\d\dT\d\d:|over —|أكثر من —', read(f),re.I),f
assert not re.search(r'fetch\(|\.innerHTML|localStorage|sessionStorage|XMLHttpRequest',read('assets/chat-shell.js')+read('assets/match.mjs')+read('app.js')+read('assets/card.js'))
print(len(sources),'source descriptions,',len(g['claims']),'contributions and',len(metrics),'metrics verified')
subprocess.run(['node','scripts/verify_chat.mjs'],check=True)
subprocess.run(['node','backend/cv_gateway.test.mjs'],check=True)
if '--pdf' in sys.argv:
    from verify_print import verify_files
    verify_files(k)
