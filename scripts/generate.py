"""Render all public text and page variants from one bilingual source."""
import json
from html import escape as esc
from pathlib import Path
from urllib.parse import quote
from build_chat import chat_model

ROOT=Path(__file__).resolve().parents[1]
def load(path):
    return json.loads((ROOT/path).read_text(encoding='utf-8'))
def dumps(obj):
    return json.dumps(obj,ensure_ascii=False,indent=2)
def write(path,content):
    (ROOT/path).write_text(content.strip()+'\n',encoding='utf-8')
def js(value):
    return json.dumps(value,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
def local(obj, lang):
    if isinstance(obj,list):
        return [local(x,lang) for x in obj]
    if isinstance(obj,dict):
        if set(obj)=={'ar','en'}:
            return obj[lang]
        return {key:local(value,lang) for key,value in obj.items()}
    return obj

source=load('knowledge.json')
base=source['url']
revision=source['version']
graph={
    'sources':[dict(id=s['id'],title=s['title']) for s in source['sources']],
    'claims':[dict(id='C'+c['id'],title=c['title'],evidence=c['evidence'],metrics=c['metrics']) for c in source['cases']],
    'metrics':[dict(id=m['id'],evidence=[m['source']]) for m in source['metrics']],
    'education':[dict(title=s['title'],evidence=s['evidence']) for s in source['education']+source['certs']],
}
manifest=dict(protocol='AHUSAM',protocol_version='4',knowledge_release=revision,subject=source['name'],
              visibility='public',entrypoint='../connect.txt',graph=graph,
              resources=dict(arabic='interview-ar.md',english='interview-en.md',structured='../knowledge.json',
                             bundle='../llms-full.txt',evaluation='evaluation.json',discovery='architecture.html',
                             evidence=['background-ar.md','background-en.md']))
write('ai/manifest.json',dumps(manifest))
write('ai/evaluation.json',dumps(dict(version=revision,method='Expected local answer keys, tested in both languages',tests=load('scripts/questions.json'))))

def page_stub(kind,lang):
    return kind+('-en' if lang=='en' else '')+'.html'
def canonical(path):
    return base+('' if path=='index.html' else path)
def link(url,text,cls=''):
    return f'<a class="{cls}" href="{esc(url)}">{esc(text)}</a>'

class Edition:
    def __init__(self,lang):
        self.lang=lang
        self.alt='ar' if lang=='en' else 'en'
        self.tr=tr=lambda a,b:a if lang=='ar' else b
        self.direction=tr('rtl','ltr')
        self.k=k=dict(local(source,lang),lang=lang)
        self.name=k['name']
        self.contact=k['public_contact']
        self.home=page_stub('index',lang)
        self.full=page_stub('details',lang)
        self.pdf='cv-'+lang+'.pdf'
        self.card='card-'+lang+'.pdf'
        self.model=chat_model(k,tr)
        self.cases={c['id']:c for c in k['cases']}
        self.metrics={m['id']:m['description'] for m in k['metrics']}
        self.h,self.m=k['employment']['haram'],k['employment']['muzn']
        self.browse=tr('تصفح السيرة الذاتية','View full CV')
        self.sections=[('capabilities',tr('الاختصاصات','Expertise')),('work',tr('الخبرة المؤسسية','Experience')),
                       ('credentials',tr('المؤهلات والتدريب','Education and training')),('service',tr('العضويات والأعمال','Other work')),
                       ('portfolio',tr('قيد التطوير','In development')),('contact',tr('للتواصل','Contact'))]
    def signature(self,root='',label=True):
        return f'<img class="signature" width="2096" height="380" src="{root}assets/identity-signature.png" alt="{esc(self.name) if label else ""}">'
    def frame(self,title,body,kind,route,other,root='',scripts=(),styles=(),index=False):
        tr,k=self.tr,self.k
        pair={self.lang:route,self.alt:other}
        title=self.name+' | '+title
        description=self.name+' · '+k['focus']+' · '+self.h['short']+' '+self.h['since']+' · '+self.m['short']+' '+self.m['since']
        style_revision=revision+('-portrait4' if kind=='card' else '-identity3')
        script_revision=style_revision if kind=='card' else revision
        css=''.join(f'<link rel="stylesheet" href="{root}assets/{s}.css?v={style_revision}">' for s in ['identity',*styles])
        files=''.join(f'<script type="module" src="{root}{f}?v={script_revision}"></script>' for f in scripts)
        metadata='<meta name="robots" content="noindex,follow">'
        if kind=='card':
            image=base+'assets/card-'+self.lang+'.png'
            label=tr('وجها البطاقة المهنية','Both sides of the business card')
            metadata+=f'''<link rel="canonical" href="{canonical(route)}">
<meta property="og:type" content="profile"><meta property="og:title" content="{esc(title)}">
<meta property="og:url" content="{canonical(route)}"><meta property="og:description" content="{esc(description)}">
<meta property="og:image" content="{image}"><meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630"><meta property="og:image:alt" content="{label}">
<meta name="twitter:card" content="summary_large_image">'''
        if index:
            person={'@context':'https://schema.org','@type':'Person','@id':base+'#person','name':self.name,
                    'alternateName':source['name'][self.alt],'url':base,'description':description,
                    'jobTitle':[self.h['role'],self.m['role']],'worksFor':[{'@type':'Organization','name':j['org']} for j in [self.h,self.m]],
                    'knowsAbout':[s['title'] for s in k['disciplines']]}
            metadata=f'''<link rel="canonical" href="{canonical(route)}">
<link rel="alternate" hreflang="ar" href="{canonical(pair['ar'])}"><link rel="alternate" hreflang="en" href="{canonical(pair['en'])}">
<link rel="alternate" hreflang="x-default" href="{canonical(pair['ar'])}">
<link rel="describedby" type="application/json" href="ai/manifest.json">
<meta property="og:type" content="profile"><meta property="og:title" content="{esc(title)}">
<meta property="og:url" content="{canonical(route)}"><meta property="og:locale" content="{tr('ar_SA','en_GB')}">
<meta property="og:description" content="{esc(description)}"><meta property="og:image" content="{base}assets/identity-signature.jpg">
<script type="application/ld+json">{js(person)}</script>'''
        return f'''<!doctype html>
<html lang="{self.lang}" dir="{self.direction}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer"><meta name="theme-color" content="#14243B">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; font-src 'self'; img-src 'self'; script-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'">
<title>{esc(title)}</title><meta name="description" content="{esc(description)}">
{metadata}
{css}{files}
</head><body data-view="{kind}">{body}</body></html>'''
    def header(self,details=False):
        tr=self.tr
        first=link((self.home if details else '')+'#ask',tr('اسأل عن السيرة','Ask a question'))
        return f'''<a class="skip" href="#main">{tr('انتقل إلى المحتوى','Skip to content')}</a>
<header class="wrap mast"><a class="mark" href="{self.home}" aria-label="{self.name}" dir="ltr">AHUSAM<span>.</span></a>
<nav aria-label="{tr('الرئيسية','Main navigation')}">{first}{link('card-'+self.lang+'.html',tr('البطاقة','Card'),'card-nav')}{link(self.pdf,tr('نسخة PDF','PDF CV'),'pdf')}{link('#contact',tr('للتواصل','Contact'),'contact-nav')}
<a class="lang" lang="{self.alt}" hreflang="{self.alt}" href="{page_stub('details' if details else 'index',self.alt)}">{tr('English','العربية')}</a></nav></header>'''
    def contact_links(self):
        c=self.contact
        return f'''<a dir="ltr" href="mailto:{c['email']}">{c['email']}</a><a dir="ltr" href="tel:{c['phone']}">{c['phone']}</a>'''
    def footer(self):
        tr=self.tr
        return f'''<footer class="wrap" id="contact"><h2>{tr('للتواصل','Contact')}</h2>
<div class="contact">{self.contact_links()}</div>
<div class="endlinks">{link('card-'+self.lang+'.html',tr('البطاقة المهنية','Business card'))}{link('ai/profile-'+self.lang+'.html',tr('المرجع المهني','Profile reference'))}{link('#main',tr('أعلى الصفحة','Back to top'))}</div></footer>'''
    def desk(self):
        tr=self.tr
        lines=''.join(f'<button type="button" data-topic="{key}"><span>{esc(q)}</span><span class="arrow" aria-hidden="true">↗</span></button>' for key,q in list(self.k['questions'].items())[:7])
        return f'''<section id="ask" class="desk" aria-labelledby="desk-title">
<div class="topline"><h2 id="desk-title">{tr('اسأل عن السيرة','Ask about his work')}</h2><button class="reset js-only" type="button" hidden>{tr('محادثة جديدة','New conversation')}</button></div>
<div class="js-only"><form id="compose-form"><label class="sr-only" for="compose-input">{tr('سؤالك','Your question')}</label>
<input id="compose-input" type="text" maxlength="900" required autocomplete="off" placeholder="{tr('اكتب سؤالك هنا','Type your question')}" aria-describedby="privacy">
<button type="submit">{tr('اسأل','Ask')}</button></form>
<small id="privacy">{tr('الإجابات من السيرة المنشورة. يبقى سؤالك على جهازك.','Answers come from this profile. Questions stay on your device.')}</small>
<div id="thread" role="log" aria-live="polite" aria-relevant="additions" tabindex="0" aria-label="{tr('المحادثة','Conversation')}" hidden></div>
<div class="question-list">{lines}</div></div>
<noscript>{''.join(f'<details><summary>{esc(q)}</summary><p>{esc(self.model["answers"][key])}</p></details>' for key,q in list(self.k['questions'].items())[:7])}</noscript>
<script type="application/json" id="chat-data">{js(self.model)}</script></section>'''
    def evidence(self):
        tr=self.tr
        tabs,panels=[],[]
        for i,d in enumerate(self.k['disciplines']):
            c=self.cases[d['case']]
            n=f'{i+1:02}'
            tabs.append(f'<a id="tab-{i}" href="#sample-{i}"><span dir="ltr">{n}</span>{esc(d["title"])}</a>')
            metric=next((self.metrics[m] for m in c['metrics']),'')
            panels.append(f'''<article id="sample-{i}" class="sample">
<small>{esc(d['title'])}</small><h3>{esc(c['title'])}</h3><p>{esc(d['text'])}</p>
<p class="proof">{esc(metric or c['text'])}</p>
{link(self.full+'#case-'+c['id'],tr('السياق والمسؤوليات','Role and context'),'text-link')}</article>''')
        return f'''<section class="wrap evidence" id="capabilities"><h2>{tr('الاختصاصات وشواهدها','Expertise in practice')}</h2>
<div class="index-grid"><div class="tabs">{''.join(tabs)}</div><div class="samples">{''.join(panels)}</div></div></section>'''
    def home_page(self):
        tr,k=self.tr,self.k
        line=lambda j:f'''<div class="posting"><div><strong>{esc(j['org'])}</strong><span>{j['role']} · {j['unit']}</span></div><bdi>{j['since']}</bdi></div>'''
        hero=f'''<div class="wrap opening"><section class="intro"><h1>{self.signature(label=self.lang=='ar')}{tr('','<span>'+self.name+'</span>')}</h1>
<h2>{esc(k['focus']).replace(' · ', '<br>')}</h2><p>{esc(k['lead'])}</p>
<div class="posts">{line(self.h)}{line(self.m)}</div>
<div class="actions">{link(self.full,self.browse,'primary')}{link(self.pdf,tr('السيرة في صفحتين','Two-page CV'),'text-link')}</div></section>{self.desk()}</div>'''
        band=f'''<section class="band"><div class="wrap band-content"><div><h2>{tr('الأنظمة التعليمية في المسجد النبوي','Educational systems at the Prophet’s Mosque')}</h2>
<p>{k['continuity']}</p></div><div class="band-proof"><p>{esc(self.cases['01']['text'])}</p>
<p>{self.metrics['M36']} {self.metrics['M38']}</p>{link(self.full+'#work',tr('نطاق العمل والأرقام','Scope and figures'),'text-link')}</div></div></section>'''
        body=self.header()+f'<main id="main" tabindex="-1">{hero}{band}{self.evidence()}</main>'+self.footer()
        write(self.home,self.frame(k['focus'],body,'home',self.home,page_stub('index',self.alt),scripts=['app.js','assets/chat-shell.js'],styles=['site','chat-shell'],index=True))
    def case_page(self,row):
        level="h4" if row["id"] in self.h["cases"]+self.m["cases"] else "h3"
        metric=''.join(f'<li>{esc(self.metrics[x])}</li>' for x in row['metrics'])
        note=f'<ul class="counts">{metric}</ul>' if metric else ''
        more=f'<p>{esc(row["detail"])}</p>' if row['detail'] else ''
        return f'''<article class="case" id="case-{row['id']}" data-record><{level}>{esc(row['title'])}</{level}>
<p>{esc(row['text'])}</p>{more}{note}</article>'''
    def job(self,j,i):
        tr=self.tr
        works=''
        for count,key in enumerate(j['cases']):
            if i==1 and count in [0,2]:
                works+=f'<h4 class="kicker">{tr("تأسيس القسمين","Department setup") if not count else tr("الأنظمة والتأهيل","Systems and training")}</h4>'
            works+=self.case_page(self.cases[key])
        scale=f'''<aside class="scale"><p>{esc(self.k['continuity'])}</p><p>{self.metrics['M35']}</p></aside>''' if not i else ''
        return f'''<section class="job" id="role-{i}"><h3>{esc(j['org'])}</h3>
<p class="byline">{j['role']} · {j['unit']} · {j['since']}</p><p>{esc(j['summary'])}</p>{scale}{works}</section>'''
    def degree(self,i,printable=False):
        row=self.k['education'][i]
        school=esc(row['school'])
        if i<2:
            academy='International Business Academy of Switzerland (IBAS)'
            school=school.replace(academy,f'<bdi lang="en">{academy}</bdi>')
        el='h4' if printable else 'h3'
        return f'''<div class="degree" id="{'print' if printable else 'degree'}-{i}" {'' if printable else 'data-record'}><div><{el}>{esc(row['title'])}</{el}><p>{school}</p></div><strong>{row['status']}</strong></div>'''
    def education(self):
        certs=''.join(f'''<li data-record id="cert-{i}"><h4>{esc(c['title'])}</h4><p>{esc(' · '.join(filter(None,[c['issuer'],c['date']])))}</p></li>''' for i,c in enumerate(self.k['certs']))
        return ''.join(self.degree(i) for i in range(4))+f'''<details id="training"><summary>{self.tr('الشهادات والدورات المهنية','Certificates and training')}</summary><ul class="certs">{certs}</ul></details>'''
    def handoff(self):
        tr=self.tr
        ref=base+'ai/interview-'+self.lang+'.md'
        q=self.k['question']
        links=''.join(f'''<a href="{url}{quote(ref+chr(10)+q,safe='')}" target="_blank" rel="noopener noreferrer" data-base="{url}"><img src="assets/{icon}.svg" width="24" height="24" alt="">{name}</a>''' for name,url,icon in self.k['providers'])
        return f'''<details id="external-assistants"><summary>{tr('سؤال مساعد خارجي','Ask an external assistant')}</summary>
<p>{tr('عند اختيار مساعد يُفتح رابط يتضمّن سؤالك ومرجع السيرة. تجنّب إدخال معلومات خاصة.','Choosing an assistant opens a link containing your question and the public profile reference. Avoid private information.')}</p>
<label for="custom-question" class="js-only">{tr('السؤال','Question')}</label>
<input class="js-only" id="custom-question" maxlength="900" value="{esc(q)}" data-reference="{ref}">
<div class="providers">{links}</div></details>'''
    def full_page(self):
        tr,k=self.tr,self.k
        side=''.join(f'<a href="#{key}"><span dir="ltr">{i:02}</span>{esc(label)}</a>' for i,(key,label) in enumerate(self.sections,1))
        section=lambda i,body:f'''<section class="chapter" id="{self.sections[i][0]}"><h2><span dir="ltr">{i+1:02}</span>{self.sections[i][1]}</h2>{body}</section>'''
        competencies=''.join(f'''<article id="skill-{s['id']}" data-record><h3>{esc(s['title'])}</h3><p>{esc(s['text'])}</p>{link('#case-'+s['case'],self.cases[s['case']]['title'],'text-link')}</article>''' for s in k['disciplines'])
        skills=f'''<div class="disciplines">{competencies}</div><p>{esc(k['otherSkills'])} {esc(k['languages'])}</p>'''
        job=self.job(self.h,0)+f'<small>{k["limits"]}</small>'+self.job(self.m,1)
        service=''.join(self.case_page(c) for c in k['cases'] if c['group']=='service')
        projects=self.case_page(self.cases['20'])+''.join(f'''<article class="case" id="pilot-{i}" data-record><h3>{esc(c['title'])}</h3><p>{esc(c['text'])}</p></article>''' for i,c in enumerate(k['projects']))
        lookup=f'''<form class="lookup js-only" id="search-form"><label for="question">{tr('البحث في السيرة','Search the CV')}</label>
<input type="search" id="question" maxlength="150" placeholder="{tr('مهارة أو جهة أو مؤهل','Skill, employer or degree')}">
<small id="count" role="status"></small><ul id="matches"></ul></form>'''
        intro=f'''<div class="full-heading">{self.signature(label=False)}<h1>{esc(self.name)}</h1>
<p class="byline">{esc(k['focus'])}</p><p>{esc(k['approach'])}</p>
<div class="actions">{link(self.pdf,tr('نسخة PDF','PDF CV'),'primary')}<button class="text-link js-only" type="button" data-print>{tr('طباعة السيرة','Print CV')}</button>{link(self.home+'#ask',tr('محادثة السيرة','Ask a question'),'text-link')}</div></div>'''
        personal=' · '.join(self.contact[field+'_'+self.lang] for field in ['location','nationality','birth','marital_status'])
        body=self.header(True)+f'''<main id="main" tabindex="-1"><div class="wrap record"><aside><nav class="directory" aria-label="{tr('فهرس السيرة','Contents')}">{side}</nav>{lookup}</aside>
<div class="chapters">{intro}{section(0,skills)}{section(1,job)}{section(2,self.education())}{section(3,service)}{section(4,projects)}
<details id="personal"><summary>{tr('بيانات التعريف','Personal details')}</summary><p>{esc(personal)}</p></details>
{self.handoff()}</div></div>{self.print_layout()}</main>'''+self.footer()
        write(self.full,self.frame(tr('السيرة المهنية','Professional CV'),body,'details',self.full,page_stub('details',self.alt),scripts=['app.js'],styles=['site','cv-print'],index=True))
    def codes(self):
        links=[]
        for code,label,icon in [('site',self.tr('تصفح السيرة الذاتية','View the CV'),''),('chatgpt','ChatGPT','openai'),('claude','Claude','claude')]:
            url=self.k['qr'][code]
            logo=f'<img class="logo" src="assets/{icon}.svg" alt="">' if icon else ''
            links.append(f'''<a href="{url}"><img class="code" alt="" src="assets/cv-qr-{code}.svg">
<div><strong>{logo}<bdi>{label}</bdi></strong><bdi class="short" dir="ltr">{url[8:]}</bdi></div></a>''')
        return '<div class="codes">'+''.join(links)+'</div>'
    def print_layout(self):
        k,tr=self.k,self.tr
        def row(i,more=''):
            c=self.cases[i]
            return f'<div class="pr-row"><h4>{esc(c["title"])}</h4><p>{esc(c["text"])} {esc(more)}</p></div>'
        def head(j):
            return f'<h3>{esc(j["org"])}</h3><div class="pr-role">{j["role"]} · {j["unit"]} · {j["since"]}</div>'
        def foot(n):
            return f'<div class="folio">{link(base,"ahusam.me")}<bdi>{self.name}</bdi><bdi dir="ltr">0{n} / 02</bdi></div>'
        def facts(*ids):
            return ' '.join(self.metrics['M'+str(m)] for m in ids)
        a=self.cases
        overview=tr('تحليل متطلبات العمل وتطوير الإجراءات وربط البيانات وإعداد التقارير، مع متابعة التشغيل والدعم الفني وتدريب المستخدمين.',
                    'Business requirements, process design, data integration and reporting, backed by operational support and user training.')
        return f'''<div class="print-only">
<section class="sheet"><div class="pr-title">{self.signature(label=False)}<div>{esc(self.name)}</div></div>
<div class="pr-contact">{self.contact_links()}<bdi>{self.contact['location_'+self.lang]}</bdi></div>
<h2>{esc(k['focus'])}</h2><p>{overview}</p>
{head(self.h)}<p>{esc(self.h['summary'])}</p><p class="pr-highlight">{k['continuity']}</p>
{row('01',a['01']['detail']+' '+facts(36,37,38))}{row('14',facts(39,40))}{row('15',facts(41))}{row('04')}
<p class="pr-limit">{self.metrics['M35']}</p>
<div class="bottom">{self.codes()}{foot(1)}</div></section>
<section class="sheet"><div class="pr-running"><span>{self.name}</span><span>{tr('المسار المهني والمؤهلات','Experience and education')}</span></div>
{head(self.m)}
<div class="pr-row"><h4>{tr('التأسيس والتنظيم','Department setup')}</h4><p>{a['16']['text']} {a['17']['text']}</p></div>
{row('08')}{row('02')}{row('07')}
<h3>{tr('أعمال وعضويات مختارة','Selected work and board service')}</h3>
{row('03')}{row('18')}{row('05')}
<h3>{tr('المؤهلات العلمية','Education')}</h3>
{''.join(self.degree(i,True) for i in range(4))}
<div class="pr-row short-training"><h4>{tr('من التأهيل المهني','Selected professional training')}</h4>
<p>{' · '.join(esc(k['certs'][i]['title']) for i in [6,14,1,3])}</p></div>
<div class="bottom">{foot(2)}</div></section></div>'''
    def card_page(self):
        k,tr=self.k,self.tr
        pdf=self.card
        slug='card-'+self.lang+'.html'
        other='card-'+self.alt+'.html'
        phone=self.contact['phone']
        formatted=f'{phone[:4]} {phone[4:6]} {phone[6:9]} {phone[9:]}'
        mail=self.contact['email']
        vcf='ahusam-'+self.lang+'.vcf'
        # vCard 3.0, with only public fields and native line endings for phone import.
        fields=['BEGIN:VCARD','VERSION:3.0','FN:'+self.name,'N:;'+self.name+';;;',
                'TEL;TYPE=CELL:'+phone,'EMAIL;TYPE=INTERNET:'+mail,'URL:'+base,'END:VCARD']
        (ROOT/vcf).write_bytes(('\r\n'.join(fields)+'\r\n').encode('utf-8'))
        icons={
            'save':'M12 4v11m-5-5 5 5 5-5M4 15v5h16v-5',
            'contact':'M15 21v-2a6 6 0 0 0-12 0v2M21 7v6m-3-3h6M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
            'qr':'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM21 14v3m-7 4h3m4 0h-1',
            'turn':'M4 9a9 7 0 1 1 0 6M4 4v5h5',
            'share':'M7 9v12h14V9h-3M14 14V2m-4 4 4-4 4 4',
            'phone':'M7 3H4Q2 3 3 8Q6 19 17 21Q21 22 21 19V16L16 14L14 16Q10 14 8 10L10 8Z',
            'mail':'M2 5h20v14H2zM2 6l10 8L22 6'
        }
        def icon(key):
            return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="{icons[key]}"/></svg>'
        def assistant(key,title,logo):
            return f'''<a class="assistant" href="{k['qr'][key]}" dir="ltr">
<img class="code" src="assets/cv-qr-{key}.svg" alt="">
<strong><img src="assets/{logo}.svg" alt="">{title}</strong></a>'''
        primary=k['qr']['card']
        domain=primary.split('://')[1]
        face=f'''<section class="face recto">
<img alt="" class="engraving" src="assets/card-engraving.svg">
<h1>{self.signature(label=self.lang=='ar')}<span lang="en" dir="ltr" aria-hidden="{'true' if self.lang=='ar' else 'false'}">{esc(source['name']['en'])}</span></h1>
<p class="discipline">{esc(k['focus']).replace(' · ','<br>')}</p>
<p class="practice">{esc(k['specialty'])}</p>
<button type="button" class="present js-only" aria-haspopup="dialog" aria-controls="show-qr">{icon('qr')}{tr('عرض رمز للمسح','Show a QR code')}</button>
<a class="domain" dir="ltr" href="{base}">{domain}</a>
</section>'''
        reverse=f'''<section class="face verso" id="reverse">
<img alt="" class="engraving" src="assets/card-portal.svg">
<a class="principal" href="{primary}"><img class="code" alt="" src="assets/cv-qr-card.svg">
<strong>{tr('تصفح السيرة الذاتية','View the CV')}</strong>
<bdi dir="ltr">{domain}</bdi></a>
<div class="interview">
<div class="channels">{assistant('chatgpt','ChatGPT','openai')}{assistant('claude','Claude','claude')}</div>
</div>
<div class="reach" dir="ltr">
<a href="tel:{phone}">{icon('phone')}{formatted}</a>
<a href="mailto:{mail}">{icon('mail')}{mail}</a>
</div></section>'''
        title=tr('البطاقة المهنية','Business card')
        body=f'''<header class="card-bar">
<a href="{self.home}" class="mark" dir="ltr">AHUSAM<span>.</span></a>
<a href="{self.full}">{self.browse}</a><a href="{other}" class="lang" lang="{self.alt}" hreflang="{self.alt}">{tr('English','العربية')}</a>
</header><main>
<div class="stage"><div class="business-card">{face}{reverse}</div></div>
<div class="tools">
<button type="button" class="js-only" id="turn" aria-controls="reverse" aria-pressed="false">{icon('turn')}<span>{tr('اقلب البطاقة','Flip card')}</span></button>
<a href="{vcf}" download>{icon('contact')}{tr('حفظ جهة الاتصال','Save contact')}</a>
<a href="{pdf}" download>{icon('save')}{tr('بطاقة PDF','PDF card')}</a>
<button type="button" class="js-only" id="share">{icon('share')}{tr('مشاركة','Share')}</button>
</div>
<p id="notice" role="status"></p>
<dialog id="show-qr" aria-labelledby="qr-caption">
<div class="qr-header"><h2 id="qr-caption">{tr('اختر رمزًا للمسح','Choose a QR code')}</h2>
<button type="button" id="dismiss">{tr('إغلاق','Close')}</button></div>
<div class="qr-choices" role="group" aria-labelledby="qr-caption">
<button type="button">{tr('السيرة','CV')}</button>
<button type="button" dir="ltr">ChatGPT</button><button type="button" dir="ltr">Claude</button>
</div>
<a class="qr-link" aria-live="polite"><img alt=""><span></span></a>
</dialog></main>'''
        write(slug,self.frame(title,body,'card',slug,other,scripts=['assets/card.js'],styles=['card']))
    def references(self):
        tr,k=self.tr,self.k
        lines=[f"# AHUSAM | {self.name} | {revision}",'',k['focus'],'',k['lead'],'',k['approach']]
        def h2(title):
            lines.extend(['','## '+title])
        def pair(heading,content):
            lines.extend(['',f'**{heading}** — {content}'])
        for j in (self.h,self.m):
            h2(j['org']+' · '+j['since'])
            lines.extend(['',j['role']+' · '+j['unit'],'',j['summary']])
            if j==self.h:
                lines.extend(['',k['continuity'],'',self.metrics['M35']])
            for key in j['cases']:
                c=self.cases[key]
                pair(c['title'],(c['text']+' '+c['detail']).strip())
                if c['metrics']:
                    lines.extend(['',' '.join(self.metrics[m] for m in c['metrics'])])
            if j==self.h:
                lines.extend(['',k['limits']])
        h2(self.sections[0][1])
        for s in k['disciplines']:
            pair(s['title'],s['text'])
        lines.extend(['',k['otherSkills']+' '+k['languages']])
        h2(self.sections[3][1])
        for c in k['cases']:
            if c['group']=='service':
                pair(c['title'],(c['text']+' '+c['detail']).strip())
        h2(tr('مشروعات قيد التطوير والاختبار','Projects under development and testing'))
        pair(self.cases['20']['title'],self.model['answers']['assistant'])
        for c in k['projects']:
            pair(c['title'],c['text'])
        h2(tr('المؤهلات العلمية','Education'))
        for d in k['education']:
            pair(d['title'],d['school']+' · '+d['status'])
        h2(tr('الشهادات والدورات المهنية','Certificates and training'))
        for c in k['certs']:
            pair(c['title'],' · '.join(filter(None,[c['issuer'],c['date']])) or tr('تدريب','Training'))
        h2(tr('للتواصل','Contact'))
        lines.extend(['',self.contact['location_'+self.lang]+' · '+self.contact['email']+' · '+self.contact['phone']])
        reference='\n'.join(lines)
        lines.extend(['','<!-- interview guidance -->'])
        h2(tr('إرشادات الإجابة','Interview guidance'))
        lines.extend(['',*k['guidance'],'',self.model['answers']['original'],'',self.model['answers']['workload'],
                      '',self.model['answers']['impact'],'',self.model['answers']['weaknesses'],'',base+'ai/background-'+self.lang+'.md'])
        brief='\n'.join(lines)
        write('ai/interview-'+self.lang+'.md',brief)
        background=[f'# AHUSAM | {self.name} | {revision}',k['limits'],self.model['answers']['privacy']]
        for m in k['metrics']:
            label=str(m['value'])+' · ' if m['relation']=='context' else ''
            if m['id']=='M42':
                background.append(f"**{m['id']}** {k['continuity']} [{m['source']}]")
                continue
            background.append(f"**{m['id']}** {label}{m['description']} [{m['source']}]")
        for s in k['sources']:
            background.extend([f"## {s['id']} · {s['title']}",s['scope'],s['limit']])
            if 'url' in s:background.append(s['url'])
        bg='\n\n'.join(background)
        write('ai/background-'+self.lang+'.md',bg)
        profile=f'profile-{self.lang}.html'
        arch=tr('architecture-ar.html','architecture.html')
        def shell(filename,other,title,content,scripts=()):
            header=f'''<header class="mast"><a href="../{self.home}">{self.signature('../')}</a>
<nav>{link('../'+self.full,self.browse)}{link(other,tr('English','العربية'),'lang')}</nav></header>'''
            body=f'<main class="reference wrap">{header}<h1>{esc(title)}</h1>{content}</main>'
            write('ai/'+filename,self.frame(title,body,'reference','','',root='../',scripts=scripts,styles=['site']))
        body=[link(arch,tr('دليل الشواهد','Evidence guide'),'text-link')]
        for line in reference.splitlines()[1:]:
            if line.startswith('## '):body.append('<h2>'+esc(line[3:])+'</h2>')
            elif line.startswith('**'):
                a,b=line[2:].split('**',1)
                body.append(f'<p><strong>{esc(a)}</strong>{esc(b)}</p>')
            elif line:body.append('<p>'+esc(line)+'</p>')
        shell(profile,'profile-'+self.alt+'.html',self.name,'\n'.join(body))
        options=''.join(f'<option value="C{row["id"]}">{esc(row["title"])}</option>' for row in k['cases'])
        content=f'''<p>{tr('يعرض الدليل وصف كل شاهد وحدود ما يمكن استنتاجه منه. تبقى أصول السجلات الخاصة لدى أصحابها.','Explore the scope and limits of each source. Private records remain with their owners.')}</p>
<label for="claim">{tr('اختر عملًا','Choose a contribution')}</label><select id="claim">{options}</select>
<div id="edges"></div><button class="primary" id="verify">{tr('فحص اتساق الملفات','Check consistency')}</button><pre role="status" id="status"></pre>
<div class="actions">{link('manifest.json',tr('فهرس الشواهد','Evidence index'))}{link('background-'+self.lang+'.md',tr('المراجع','Sources'))}{link(profile,tr('السيرة المهنية','Profile'))}</div>'''
        shell(arch,tr('architecture.html','architecture-ar.html'),tr('دليل الشواهد','Evidence guide'),content,['ai/architecture.js'])
        return brief,bg
    def gateway(self):
        tr=self.tr
        for name,url,icon in self.k['providers'][:2]:
            code=self.k['qr'][name.lower()].split('/')[-2]
            message=base+'ai/interview-ar.md\n'+self.k['question']
            target=url+quote(message,safe='')
            primary=f'''<a class="primary" href="{target}" rel="noopener noreferrer" target="_blank"><img src="../assets/{icon}.svg" alt="" width="24" height="24">افتح {name}</a>'''
            body=f'''<main class="gateway"><a href="/">{self.signature('../')}</a><h1>{primary}</h1>
<textarea id="prompt" dir="auto" readonly aria-label="السؤال">{esc(message)}</textarea>
<p>إذا لم يظهر السؤال تلقائيًا، انسخه والصقه في المحادثة.</p>
<div class="actions"><button type="button" class="js-only text-link" id="copy">نسخ السؤال</button>
{link(url.split('?')[0],'فتح '+name+' دون النص')}</div>
<p id="copy-status" role="status"></p><a href="/#ask">اسأل من الموقع</a></main>'''
            write(code+'/index.html',self.frame(name,body,'gateway','','',root='../',scripts=['assets/gateway.js'],styles=['site']))

editions={lang:Edition(lang) for lang in ['ar','en']}
context={}
for lang,edition in editions.items():
    edition.home_page()
    edition.full_page()
    edition.card_page()
    context[lang]=edition.references()
editions['ar'].gateway()
intro='# AHUSAM | '+revision+'\n\n'+'\n\n'.join(base+'ai/interview-'+lang+'.md\n\n'+'\n'.join(source['guidance'][lang]) for lang in editions)
write('connect.txt',intro)
briefs={lang:context[lang][0] for lang in editions}
write('llms-full.txt','\n\n'.join([intro,*briefs.values(),*(context[lang][1] for lang in editions)]))
write('llms.txt','# AHUSAM | '+source['name']['en']+'\n\n'+source['focus']['en']+'\n\n'+'\n'.join(
    f'- [{path}]({base}{path})' for path in ['connect.txt','ai/interview-ar.md','ai/interview-en.md','ai/background-ar.md','ai/background-en.md','knowledge.json','llms-full.txt','ai/manifest.json']))
write('skills/ahusam-professional-advisor/SKILL.md','''---
name: ahusam-professional-advisor
description: Answer professional questions from the public bilingual profile of Abdulrahman Husamuddin Al-Sheikh.
---

'''+intro+'\n\n'+'\n\n'.join(briefs.values()))
assert all(len(x)<22000 for x in briefs.values())
write('backend/public-cv.ts','// Generated from knowledge.json by scripts/generate.py\nexport const cv = '+dumps(briefs)+';')
routes=['','index-en.html','details.html','details-en.html']
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
      '\n'.join(f'  <url><loc>{base}{r}</loc></url>' for r in routes)+'\n</urlset>')
write('robots.txt',f'User-agent: *\nAllow: /\nSitemap: {base}sitemap.xml')
print('Generated bilingual pages, QR handoffs, interview references, evidence guide and backend context',revision)
