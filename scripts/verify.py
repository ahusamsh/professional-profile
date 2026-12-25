"""Run from the repository root after node scripts/build.mjs. Uses only Python 3."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import json

class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids, self.refs, self.headings = set(), [], 0
        self.feed(path.read_text())
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a:
            assert a['id'] not in self.ids, ('duplicate ID', a['id'])
            self.ids.add(a['id'])
        if tag == 'h1':
            self.headings += 1
        if tag in ('a','img','script','link'):
            self.refs.append(a.get('href',a.get('src','')))

pages = {p.resolve(): Page(p) for p in Path('.').rglob('*.html')}
for path, page in pages.items():
    assert page.headings == 1, path
    for address in page.refs:
        url = urlsplit(address)
        if url.scheme or url.netloc:
            continue
        dest = Path('index.html').resolve() if url.path == '/' else ((path.parent / unquote(url.path)).resolve() if url.path else path)
        if url.path.startswith('/'):
            dest = (Path.cwd() / unquote(url.path).lstrip('/')).resolve()
        if dest.is_dir():
            dest = dest / 'index.html'
        assert dest.is_file(), (path, address)
        if url.fragment and dest in pages:
            assert url.fragment in pages[dest].ids, (path, address)
data=json.loads(Path('knowledge.json').read_text())
manifest=json.loads(Path('ai/manifest.json').read_text())
evaluation=json.loads(Path('ai/evaluation.json').read_text())
assert data['version']==manifest['knowledge_release']==evaluation['version']
graph=manifest['graph']
ids={s['id'] for s in data['sources']}
assert ids=={s['id'] for s in graph['sources']}
assert {m['id']:m['source'] for m in data['metrics']}=={m['id']:m['evidence'][0] for m in graph['metrics']}
assert [c['id'] for c in graph['claims']]==['C'+c[0] for c in data['cases']]
for claim in graph['claims']+graph['metrics']:
    assert claim['evidence'] and set(claim['evidence'])<=ids
for lang, filename in [('ar','details.html'),('en','details-en.html')]:
    brief=Path('ai/interview-'+lang+'.md').read_text().strip()
    for pack in ['llms-full.txt','skills/ahusam-professional-advisor/SKILL.md']:
        assert brief in Path(pack).read_text()
    assert data['version'] in brief
    assert {f'case-{x[0]}' for x in data['cases']} <= pages[Path(filename).resolve()].ids
assert all(q.get('question_ar') and q.get('question_en') for q in evaluation['tests'])
print(f'{len(pages)} HTML pages, {sum(len(p.refs) for p in pages.values())} links and assets, {len(ids)} sources, {len(graph["claims"])} cases, {len(graph["metrics"])} indicators, {len(evaluation["tests"])} bilingual evaluation scenarios.')

# The in-progress MBA programmes must stay distinct from the completed Bachelor's degree.
from html import unescape
from re import sub
import re
for i, lang in enumerate(('ar','en')):
    suffix='' if lang=='ar' else '-en'
    names=[row[i] for row in data['education'][:2]]
    assert len(set(names)) == 2
    for route in ['details'+suffix+'.html', 'ai/profile-'+lang+'.html', 'ai/interview-'+lang+'.md']:
        plain=unescape(sub(r'<[^>]+>',' ',Path(route).read_text(encoding='utf-8')))
        assert all(name in plain for name in names), route

    home='index'+suffix+'.html'
    html=Path(home).read_text(encoding='utf-8')
    assert 'class="site-shell"' in html and 'id="chat-data"' in html
    assert 'id="compose-privacy"' in html and 'id="answer-provider"' not in html
    assert 'aria-describedby="compose-privacy"' in html
    for short,brand,logo in [('/g/','ChatGPT','openai'),('/c/','Claude','claude')]:
        assert f'href="{short}" aria-label="{brand}" title="{brand}"><img src="assets/{logo}.svg" alt=""' in html
    assert 'id="compose-form"' in html and 'id="thread-messages"' in html
    assert 'assets/chat-shell.js?v=26' in html and 'assets/chat-shell.css?v=19' in html
    match=re.search(r'<script type="application/json" id="chat-data">(.+?)</script>',html)
    assert match, ('missing topic payload', home)
    payload=json.loads(match.group(1))
    assert payload['lang']==lang
    assert len(payload['topics'])>=11
    topicids=[topic['id'] for topic in payload['topics']]
    assert len(set(topicids))==len(topicids)
    assert all(topic['question'] and topic['body'] for topic in payload['topics'])
    assert all(ev in ids for topic in payload['topics'] for ev in topic['sources'])
    assert all(len(topic['followups']) >= 2 for topic in payload['topics'])
    assert all(f['question'] and (f.get('answer') or f.get('topic_id')) and f.get('answer') != topic['body']
               for topic in payload['topics'] for f in topic['followups'])
    assert len({topic['id'] for topic in payload['topics']}) == len(payload['topics'])
    assert 'class="source-rail"' not in html and 'سؤال الزائر' not in html
    assert 'assets/identity-signature.png' in html and 'assets/identity.css?v=3' in html

    assert all('case-'+b['id'] in pages[Path('details'+suffix+'.html').resolve()].ids
               for topic in payload['topics'] for b in topic['blocks'] if b['kind']=='case')
    assert all(term in html for term in ('me@ahusam.me','application/ld+json'))

for filename in ('details.html','details-en.html'):
    html=Path(filename).read_text(encoding='utf-8')
    assert 'href="mailto:me@ahusam.me"' in html
    assert html.count('data-provider=')==4
    assert 'id="contact"' in html and 'application/ld+json' in html
    assert html.count('class="cv-print-qr"') == 3
    for key, suffix in [('site',''),('chatgpt','g/'),('claude','c/')]:
        assert f'class="cv-print-qr" href="https://ahusam.me/{suffix}"' in html
        assert f'assets/cv-qr-{key}.svg' in html

assert all(Path(item).is_file() for item in
           ('scripts/build_chat.py','assets/chat-shell.js','assets/chat-shell.css'))
print('Conversational profile: bilingual topics, evidence links, contact, and detailed record verified.')

# External providers live only in the optional section of the detailed CV.
action=Path('assets/chat-shell.js').read_text(encoding='utf8')
assert 'appendFollowup' in action and 'typeAnswer(answer' in action
assert 'raw.githubusercontent.com' not in action
assert 'window.open(' not in action
for lang,suffix in [('ar',''),('en','-en')]:
    record=Path('details'+suffix+'.html').read_text(encoding='utf8')
    assert 'https://ahusam.me/ai/interview-'+lang+'.md' in record
    for url in ['https://claude.ai/new?q=','https://chatgpt.com/?q=','https://www.perplexity.ai/search?q=','https://grok.com/?q=']:
        assert url in record
    assert 'raw.githubusercontent.com' not in record
    for filename in ['index'+suffix+'.html','details'+suffix+'.html','ai/interview-'+lang+'.md','ai/profile-'+lang+'.html','ai/background-'+lang+'.md']:
        content=Path(filename).read_text(encoding='utf8')
        plain=unescape(sub(r'<[^>]+>',' ',content))
        assert all(row[int(lang=='en')] in plain for row in data['education']), filename
        assert 'International Business Academy of Switzerland (IBAS)' in plain
        assert ('سويسرا' if lang=='ar' else 'Switzerland') in plain
        assert data['profile']['role'][int(lang=='en')].lower() in plain.lower()
        assert not re.search(r'برنامج[يَ]* ماجستير|الأكاديمية الدولية للأعمال|two mba|both mba',plain,re.I),filename
# Ensure the public presentation does not regress into self-attribution
# disclaimers; detailed provenance remains available in the source catalogue.
class VisitorText(HTMLParser):
    def __init__(self):
        super().__init__()
        self.skip=0
        self.parts=[]
    def handle_starttag(self, tag, attrs):
        if tag in ('script','style'):
            self.skip+=1
    def handle_endtag(self, tag):
        if tag in ('script','style'):
            self.skip=max(0,self.skip-1)
    def handle_data(self, text):
        if not self.skip:
            self.parts.append(text)

banned_public=('وفق إفادة صاحب الملف','بحسب إفادة صاحب الملف',
               'صاحب الملف','according to the owner','owner-reported',
               'owner statement','self-report')
for filename in ('index.html','index-en.html','details.html','details-en.html'):
    page=Path(filename).read_text(encoding='utf8')
    visitor=VisitorText()
    visitor.feed(page)
    rendered=' '.join(visitor.parts).casefold()
    assert not any(term.casefold() in rendered for term in banned_public), filename
    if filename.startswith('index'):
        import re
        match=re.search(r'<script type="application/json" id="chat-data">(.+?)</script>',page)
        assert match
        payload=json.loads(match.group(1))
        for topic in payload['topics']:
            displayed=[topic['body'],topic['question'],topic['description']]
            displayed.extend(x.get('answer','') for x in topic['followups'])
            displayed.extend(x.get('text','') for x in topic['blocks'])
            assert not any(term.casefold() in item.casefold()
                           for item in displayed for term in banned_public), topic['id']

ar_guide=Path('ai/interview-ar.md').read_text(encoding='utf8')
en_guide=Path('ai/interview-en.md').read_text(encoding='utf8')
assert 'لا تذكر المراجع' in ar_guide and 'ماجستير الحديث الشريف وعلومه' in ar_guide
assert 'Do not automatically add references' in en_guide and 'Omdurman Islamic University' in en_guide
assert 'Discuss growth opportunities' in en_guide
assert 'Never recast a proven negative fact as its opposite.' not in en_guide or 'never recast a proven negative fact as its opposite' in en_guide.lower()
print('Professional narrative and constructive-critical-response guidance verified.')


# The default external-assistant reference must be a professional brief rather
# than the old 40-50K-character audit dossier. Keep the long dossier intact
# separately for explicit diligence/source requests.
for lang in ('ar','en'):
    brief=Path(f'ai/interview-{lang}.md').read_text(encoding='utf8')
    deep=Path(f'ai/background-{lang}.md').read_text(encoding='utf8')
    assert 4000 < len(brief) < 13000
    assert len(deep) > 3000
    assert not re.search(r'\\[E\\d{2}\\]', brief), lang
    assert ('8 جداول بيانات' not in brief if lang=='ar' else '8 tables' not in brief)
    assert all(row[int(lang=='en')] in deep for row in data['achievements'])
    assert ('**ماجستير إدارة الأعمال في الذكاء الاصطناعي**' in brief
            if lang=='ar' else '**MBA in Artificial Intelligence**' in brief)
    assert ('**ماجستير إدارة الأعمال في التحول الرقمي**' in brief
            if lang=='ar' else '**MBA in Digital Transformation**' in brief)

initializer=Path('connect.txt').read_text(encoding='utf8')
assert 'do not show evidence codes' in initializer
assert 'do not introduce disclaimers about things the visitor did not ask about' in initializer.lower()
link_code=Path('app.js').read_text(encoding='utf8')
assert 'config.reference, questionText()' in link_code and 'encodeURIComponent(message())' in link_code
assert 'raw.githubusercontent.com' not in link_code
print('Presentation-first brief, curated public background and ChatGPT links verified.')

# Personal fields are sourced from the public CV data block. Do not publish a
# guessed marital status or detailed household street address.
public=data.get('public_contact',{})
assert public['nationality_ar']=='سوداني، بريطاني'
assert public['date_of_birth']=='1995'
assert public['phone'].startswith('+966')
assert public['location_ar']=='المدينة المنورة، المملكة العربية السعودية'
assert public['marital_status_ar']=='متزوج، ولديه 3 أطفال' and public['marital_status_en']=='Married, 3 children'
for lang, file in [('ar','index.html'),('en','index-en.html')]:
    doc=Path(file).read_text(encoding='utf8')
    brief=doc.split('<script type="application/json" id="chat-data">',1)[1].split('</script>',1)[0]
    content=json.loads(brief)
    topics={topic['id']:topic for topic in content['topics']}
    assert 'personal' in topics and 'contact' in topics
    blocks=[block for block in topics['personal']['blocks'] if block['kind']=='personal']
    assert len(blocks)==1 and len(blocks[0]['items'])==5
    values=[item['value'] for item in blocks[0]['items']]
    assert public['phone'] in values and public['nationality_'+lang] in values
    assert public['birth_'+lang] in values and public['location_'+lang] in values
for lang, file in [('ar','details.html'),('en','details-en.html')]:
    doc=Path(file).read_text(encoding='utf8')
    assert 'id="personal"' in doc and 'class="personal-grid"' in doc
    assert public['birth_'+lang] in doc and public['phone'] in doc
    assert public['location_'+lang] in doc
for file in ('index.html','index-en.html','details.html','details-en.html'):
    doc=Path(file).read_text(encoding='utf8')
    assert 'Mufleh Ibn Ahmad' not in doc and '4460' not in doc
    assert 'الحالة الاجتماعية: أعزب' not in doc
print('Public personal-information fields, privacy limits and bilingual display verified.')

# Three ongoing postgraduate studies and a completed bachelor's degree.
assert len(data['education'])==4
assert 'أم درمان الإسلامية' in data['education'][2][2]
assert 'قيد الدراسة' in data['education'][2][2]
assert 'بكالوريوس' in data['education'][3][0]
for lang in ('ar','en'):
    profile=Path(f'ai/interview-{lang}.md').read_text(encoding='utf8')
    assert 'Omdurman Islamic University' in profile if lang=='en' else 'أم درمان الإسلامية' in profile
    assert '1416' in profile and '1995' in profile
for name in ('index.html','index-en.html'):
    page=Path(name).read_text(encoding='utf8')
    assert '<div class="header-label">' not in page
    assert '<div class="chat-topmark">' not in page
    assert '<p>ملف مهني تفاعلي</p>' not in page
    assert '1995-07-06' not in page
print('Graduate education, minimal introduction and birth-year privacy verified.')



# One persistent conversation and same-page document preview on each language.
for name in ('index.html','index-en.html'):
    html=Path(name).read_text(encoding='utf8')
    assert 'id="document-preview"' in html
    assert 'id="preview-frame"' in html and 'id="preview-close"' in html
    assert 'id="menu-toggle"' in html and 'id="sidebar"' in html
js=Path('assets/chat-shell.js').read_text(encoding='utf8')
assert "shell.classList.add('preview-open')" in js
assert "shell.classList.toggle('sidebar-collapsed')" in js
assert 'openPreview(anchor.href, anchor)' in js
assert "thread.replaceChildren();" in js and "const navigate = (id, question, missed) =>" in js
assert "closePreview();" in js and "if (full) footer.append(link(ui.record" in js
print('Persistent topic navigation and document preview verified.')
for suffix in ['', '-en']:
    doc = Path('details'+suffix+'.html').read_text(encoding='utf8')
    assert doc.index('id="capabilities"') < doc.index('id="work"') < doc.index('id="credentials"') < doc.index('id="record"')
    assert '<details id="cases"' in doc and '<details id="portfolio"' in doc
    assert doc.count('class="expertise"') == len(data['profile']['disciplines'])
    for row in data['profile']['disciplines']:
        assert 'id="skill-'+row[0]+'"' in doc
        assert row[0] in data['profile']['skillAnswers']
    assert 'class="decision-example"' not in doc
    assert 'id="external-assistants"' in doc
print('Skills, responsibilities and qualifications precede the optional project record.')

import subprocess
subprocess.run(['node','scripts/verify_chat.mjs'],check=True)

# Printed QR links must remain short, fixed, and usable without JavaScript.
from urllib.parse import parse_qs
for slug, provider, expected_host, expected_path in [
    ('g', 'ChatGPT', 'chatgpt.com', '/'),
    ('c', 'Claude', 'claude.ai', '/new'),
]:
    route = Path(slug, 'index.html')
    html = route.read_text(encoding='utf-8')
    if slug == 'g':
        match = re.search(r'<a class="identity-redirect-primary" href="([^"]+)"', html)
        assert match and 'location.replace(' not in html, route
        assert 'id="copy"' in html and 'id="prompt"' in html and 'readonly' in html, route
        assert 'href="https://chatgpt.com/"' in html and 'navigator.clipboard.writeText' in html, route
    else:
        match = re.search(r'<meta http-equiv="refresh" content="0; url=([^"]+)">', html)
        assert match, route
    target = unescape(match.group(1))
    resolved = urlsplit(target)
    assert (resolved.scheme, resolved.netloc, resolved.path) == ('https', expected_host, expected_path), route
    question = parse_qs(resolved.query).get('q', [''])[0]
    assert question == 'https://ahusam.me/ai/interview-ar.md\nهات نبذة عن عبدالرحمن حسام الدين', route
    assert 'href="' + match.group(1) + '"' in html and provider in html, route
    if slug == 'g':
        visible = re.search(r'<textarea[^>]*id="prompt"[^>]*>(.*?)</textarea>', html, re.S)
        assert visible and unescape(visible.group(1)) == question, route
    else:
        js = re.search(r'location\.replace\(("[^"]+")\);', html)
        assert js and json.loads(js.group(1)) == target, route
    assert '../assets/identity.css?v=3' in html and '<a class="identity-redirect-local" href="/">' in html, route
for suffix in ('', '-en'):
    home = Path('index' + suffix + '.html').read_text(encoding='utf-8')
    assert 'href="details' + suffix + '.html#contact" class="email-action"' in home
    detail = Path('details' + suffix + '.html').read_text(encoding='utf-8')
    assert 'href="mailto:me@ahusam.me"' in detail and 'href="tel:+966559860271"' in detail
    assert 'التواصل المهني' not in home and 'التواصل المهني' not in detail
print('Two fixed, accessible assistant redirects and public contact links verified.')

for web_page in ('details.html','details-en.html','ai/profile-ar.html','ai/profile-en.html','ai/architecture-ar.html','ai/architecture.html'):
    text = Path(web_page).read_text(encoding='utf-8')
    assert 'assets/identity.css?v=3' in text and 'assets/identity-signature.png' in text, web_page
theme = Path('assets/identity.css').read_text(encoding='utf-8')
assert all(color in theme for color in ('#F7F5EF','#14243B','#278B87','#196965','#CBD5D0','#E5ECE7'))
print('One shared identity across both languages, all profile pages and assistant links.')

signature = Path("assets/identity-signature.png").read_bytes()
assert signature.startswith(b"\x89PNG\r\n\x1a\n") and b"tRNS" in signature
assert "identity-ink.svg" not in theme and "filter:none" in theme
print("The approved header signature ships with real transparency and needs no SVG filter.")

# A two-page print edition is separate from the complete interactive CV.
for suffix in ('', '-en'):
    doc = Path('details'+suffix+'.html').read_text(encoding='utf8')
    assert doc.count('class="cv-print-page"') == 2
    assert 'assets/cv-print.css?v=3' in doc
    summary = doc.split('class="cv-print-summary"', 1)[1].split('<div class="wrap">', 1)[0]
    assert all(text in summary for text in ('2015', '2022', '01 / 02', '02 / 02', 'ahusam.me'))
    assert summary.count('class="cv-print-qr"') == 3
    assert 'class="cv-print-signature"' in summary and 'assets/identity-signature.png' in summary
style = Path('assets/cv-print.css').read_text(encoding='utf8')
assert 'break-before:page' in style and '.cv-print-summary{display:none}' in style
assert '[data-view="details"] main>:not(.cv-print-summary){display:none!important}' in style

# Removed display badges and withdrawn hybrid examination proposal.
for suffix in ('', '-en'):
    doc = Path('details'+suffix+'.html').read_text(encoding='utf8')
    assert 'class="org"' not in doc
    assert doc.count('<article class="project"><h3>') == len(data['achievements'])+3+len(data['portfolio'])
for path in ['index.html', 'index-en.html', 'details.html', 'details-en.html',
             'knowledge.json', 'ai/manifest.json', 'ai/interview-ar.md', 'ai/interview-en.md',
             'ai/background-ar.md', 'ai/background-en.md', 'ai/profile-ar.html', 'ai/profile-en.html',
             'llms-full.txt', 'backend/public-cv.ts']:
    body = Path(path).read_text(encoding='utf8')
    assert not re.search(r'(?:اقتراح|اقترح) الجمع بين|مسار هجين|hybrid option|proposed a combin', body, re.I), path

# Owner-confirmed association start date must appear in both the printable and detailed CV and model references.
for suffix,lang,date,full_date in (("", "ar", "أغسطس 2024 – حتى الآن", "أغسطس 2024"), ("-en", "en", "Aug 2024 – Present", "August 2024")):
    doc=Path("details"+suffix+".html").read_text(encoding="utf8")
    summary=doc.split('class="cv-print-summary"',1)[1].split('<div class="wrap">',1)[0]
    assert date in summary and date in doc.split('class="career-row" id="role-1"',1)[1]
    for path in [f"index{suffix}.html",f"ai/interview-{lang}.md",f"ai/background-{lang}.md",f"ai/profile-{lang}.html","llms-full.txt","skills/ahusam-professional-advisor/SKILL.md","backend/public-cv.ts"]:
        assert full_date in Path(path).read_text(encoding="utf8"),path
print("Bilingual employment start dates and generated references verified.")
