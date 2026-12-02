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
        dest = (path.parent / unquote(url.path)).resolve() if url.path else path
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
    assert ids <= pages[Path(filename).resolve()].ids
assert all(q.get('question_ar') and q.get('question_en') for q in evaluation['tests'])
print(f'{len(pages)} HTML pages, {sum(len(p.refs) for p in pages.values())} links and assets, {len(ids)} sources, {len(graph["claims"])} cases, {len(graph["metrics"])} indicators, {len(evaluation["tests"])} bilingual evaluation scenarios.')

# Protect the distinction between the two qualifications on every public surface.
from html import unescape
from re import sub
for i, lang in enumerate(('ar', 'en')):
    suffix = '' if lang == 'ar' else '-en'
    names = [entry[i] for entry in data['education'][:2]]
    assert len(set(names)) == 2
    for route in ['index'+suffix+'.html', 'details'+suffix+'.html', 'ai/profile-'+lang+'.html', 'ai/interview-'+lang+'.md']:
        text = unescape(sub(r'<[^>]+>', ' ', Path(route).read_text()))
        assert all(name in text for name in names), route
    page = Path('index'+suffix+'.html').read_text()
    anchors = ['ai-interview','about','work','credentials','memberships','portfolio','roles']
    offsets = [page.index('<section id="'+label+'"') for label in anchors]
    assert offsets == sorted(offsets)

    interview = page.split('<section id="ai-interview"', 1)[1].split('</section>', 1)[0]
    assert interview.index('data-provider="ChatGPT"') < interview.index('<details')
    assert interview.count('data-provider=') == 5
    assert 'id="custom-question"' in interview and 'download="SKILL.md"' in interview
    assert all('href="details'+suffix+'.html#'+key+'"' in page for key in ('assistant','journey','portfolio','training','evidence','capabilities'))

# Keep professional contact and the interview discoverable in each language.
for filename in ('index.html', 'index-en.html', 'details.html', 'details-en.html'):
    page = Path(filename).read_text()
    assert 'id="contact"' in page and 'href="#contact"' in page
    assert 'href="mailto:ahusam.sh@gmail.com"' in page
    assert page.count('data-provider=') == 5
    assert 'application/ld+json' in page

# Editorial profile layout: keep career identity separate from the interview.
for filename in ('index.html', 'index-en.html'):
    page = Path(filename).read_text()
    assert 'class="cover-aside"' in page and 'class="interview-controls"' in page
    assert page.index('class="cover-aside"') < page.index('<section id="ai-interview"') < page.index('<section id="about"')
    assert 'class="work-list"' in page and 'site.css?v=34' in page
