"""Server-rendered shell and no-script version of the bilingual interview."""
from html import escape as esc

# Compact line icons. Labels and questions come from the page, never from the icons.
paths = {
    'new':'M14 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9M10 14l1-4 8-8 3 3-8 8-4 1Z',
    'panel':'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM9 4v16',
    'close':'M6 6l12 12M18 6 6 18',
    'chat':'M8 10h8M8 14h5M7 4h10a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4H9l-5 3v-4q-1-1-1-3V8a4 4 0 0 1 4-4Z',
    'person':'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21c0-9 16-9 16 0',
    'work':'M5 7h14q2 0 2 2v9q0 2-2 2H5q-2 0-2-2V9q0-2 2-2ZM8 7V5q0-2 2-2h4q2 0 2 2v2M3 12q9 4 18 0M9 13v2m6-2v2',
    'award':'M19 9A7 7 0 1 1 5 9a7 7 0 1 1 14 0ZM8 15l-1 7 5-3 5 3-1-7M9 9l2 2 4-4',
    'skills':'M12 3 2 8l10 5 10-5-10-5ZM2 12l10 5 10-5M2 16l10 5 10-5',
    'education':'M2 9l10-5 10 5-10 5L2 9ZM6 11v6q6 5 12 0v-6M22 9v7',
    'spark':'M10 4c1 7 3 9 9 10-6 1-8 3-9 9-1-6-3-8-9-9 6-1 8-3 9-10ZM19 1v7m-3.5-3.5h7',
    'phone':'M7 3H4Q2 3 3 8Q6 19 17 21Q21 22 21 19V16L16 14L14 16Q10 14 8 10L10 8Z',
    'card':'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM10 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM5 16q3-5 6 0M15 10h4m-4 4h4',
    'pdf':'M13 3H6q-2 0-2 2v14q0 2 2 2h12q2 0 2-2V10l-7-7ZM13 3v7h7M8 13h7m-7 4h5',
    'globe':'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-5 4-5 16 0 20 5-4 5-16 0-20Z',
    'chart':'M4 20V5M4 20h17M9 16v-5m5 5V4m5 12V8',
    'up':'M12 20V4M5 11l7-7 7 7',
    'skip':'M5 6l6 6-6 6M13 6l6 6-6 6',
    'copy':'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM15 5q0-2-2-2H5q-2 0-2 2v8q0 2 2 2',
    'tips':'M9 18h6M10 21h4M8 15q0-1-2-4a7 7 0 1 1 12 0q-2 3-2 4',
    'out':'M6 18 18 6M7 6h11v11',
    'check':'M4 12l5 5L20 6',
}
def icon(name):
    return f'<svg class="i-{name}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="{paths[name]}"/></svg>'

def home_view(page, data):
    tr, k = page.tr, page.k
    questions = page.model['questions']
    heading = tr('مساعد السيرة', 'CV assistant')
    alt = 'index-en.html' if page.lang=='ar' else 'index.html'
    lang = tr('English','العربية')
    nav = [
        ('about','person',tr('نبذة عن عبدالرحمن','About Abdelrahman')),
        ('scope','work',tr('الخبرة المهنية','Experience')),
        ('numbers','award',tr('الإنجازات','Achievements')),
        ('skills','skills',tr('المهارات','Skills')),
        ('ai','spark',tr('الذكاء الاصطناعي','Applied AI')),
        ('education','education',tr('المؤهلات','Education')),
        ('contact','phone',tr('التواصل','Contact')),
    ]
    def topic(key, symbol, label):
        return f'<button type="button" data-topic="{key}">{icon(symbol)}<span>{esc(label)}</span></button>'
    menu = ''.join(topic(*item) for item in nav)
    initial = ''.join(topic(i,j,questions[i]) for i,j in [('numbers','award'),('impact','chart'),('ai','spark'),('education','education')])
    prompts = ''.join(f'<button type="button" data-topic="{i}">{esc(q)}</button>' for i,q in questions.items())
    fallback = ''.join(f'<details><summary>{esc(q)}</summary><p>{esc(page.model["answers"][key])}</p></details>' for key,q in questions.items() if key in {"numbers","scope","skills","education","ai","contact"})
    new = tr('محادثة جديدة','New chat')
    close = tr('إغلاق','Close')
    suggestions = tr('أسئلة مقترحة','Suggested questions')
    name = '' if page.lang=='ar' else f'<span>{esc(page.name)}</span>'
    def action(url, text, symbol):
        return f'<a href="{url}" target="_blank" rel="noopener noreferrer">{icon(symbol)}{text}</a>'
    alternatives = ''.join(f'<a href="{k["qr"][i]}" target="_blank" rel="noopener noreferrer" dir="ltr"><img src="assets/{mark}.svg" alt="" width="20" height="20">{title}</a>'
                           for i,mark,title in [('chatgpt','openai','ChatGPT'),('claude','claude','Claude')])
    return f'''<a class="skip" href="#ask">{tr('انتقل إلى المحادثة','Skip to conversation')}</a>
<div class="shell">
<aside id="sidebar" hidden aria-label="{tr('قائمة المحادثة','Chat menu')}">
<div class="brand"><a href="{page.home}" dir="ltr">AHUSAM<span>.</span></a>
<button class="icon" id="close-menu" aria-label="{close}">{icon('close')}</button></div>
<button class="reset">{icon('new')}{new}</button>
<div class="side-scroll">
<nav class="topics" aria-labelledby="topics-title"><h2 id="topics-title">{tr('استكشف السيرة','Explore the CV')}</h2>{menu}</nav>
<nav id="history" aria-labelledby="history-title" hidden><h2 id="history-title">{tr('في هذه المحادثة','In this chat')}</h2><ol></ol></nav>
</div>
<div class="resources">{action(page.pdf,tr('السيرة بصيغة PDF','Two-page PDF'),'pdf')}{action('cv-ats-'+page.lang+'.pdf',tr('نسخة ATS للوظائف','ATS-friendly PDF'),'pdf')}
{action('card-'+page.lang+'.html',tr('البطاقة المهنية','Business card'),'card')}
<h2>{tr('اسأل عبر','Ask via')}</h2><div class="providers">{alternatives}</div></div>
</aside>
<div class="shade" hidden></div>
<main id="main">
<header><div class="headgroup"><button class="icon js-only" id="menu" aria-label="{tr('قائمة المحادثة','Chat menu')}" aria-controls="sidebar" aria-expanded="false">{icon('panel')}</button>
<span class="assistant-title">{heading}</span>
<button class="icon js-only mobile-reset" aria-label="{new}" title="{new}">{icon('new')}</button></div>
<div class="actions"><a class="lang certificate-nav" href="{'certificates.html' if page.lang=='ar' else 'certificates-en.html'}">{icon('award')}{tr('الشهادات','Certificates')}</a><a class="full" target="_blank" rel="noopener noreferrer" href="{page.full}">{page.browse}{icon('out')}</a>
<a class="lang" href="{alt}" lang="{page.alt}" hreflang="{page.alt}">{icon('globe')}{lang}</a></div></header>
<div id="ask" tabindex="-1">
<div class="welcome"><h1>{page.signature(label=page.lang=='ar')}{name}</h1>
<p>{esc(k['specialty'])}</p></div>
<div id="conversation" tabindex="0" aria-label="{tr('سجل المحادثة','Conversation history')}" role="region" hidden>
<div class="readable"><div id="thread" role="log" aria-label="{heading}" aria-live="polite" aria-relevant="additions"></div>
<div id="related" class="question-list" aria-label="{tr('أسئلة متابعة','Follow-up questions')}" role="group" hidden></div></div></div>
<div class="dock js-only"><button type="button" id="latest" class="icon" aria-label="{tr('آخر رد','Latest answer')}" hidden>{icon('up')}</button>
<form id="compose-form">
<label class="sr-only" for="compose-input">{tr('سؤالك عن السيرة الذاتية','Ask about the CV')}</label>
<textarea id="compose-input" rows="1" maxlength="900" enterkeyhint="send" autocomplete="off" placeholder="{tr('ما الذي تودّ معرفته عن عبدالرحمن؟','What would you like to know about Abdelrahman?')}" aria-describedby="privacy" dir="{page.direction}"></textarea>
<div class="tools"><button type="button" id="suggest" aria-haspopup="dialog" aria-controls="suggestions">{icon('tips')}{suggestions}</button>
<button type="button" id="instant" class="icon" hidden title="{tr('إظهار الرد كاملًا','Show full reply')}" aria-label="{tr('إظهار الرد كاملًا','Show full reply')}">{icon('skip')}</button>
<button class="icon" id="send" type="submit" aria-label="{tr('إرسال السؤال','Send question')}" disabled>{icon('up')}</button></div></form>
<div id="starters" class="question-list">{initial}</div>
<p id="privacy">{tr('الإجابات من السيرة المنشورة. تبقى أسئلتك على جهازك.','Answers are based on the published CV. Your questions stay on this device.')}</p>
</div>
<noscript><div class="fallback"><p>{esc(k['lead'])}</p>{fallback}
{action(page.pdf,tr('السيرة بصيغة PDF','Two-page CV'),'pdf')}{action('cv-ats-'+page.lang+'.pdf',tr('نسخة ATS للوظائف','ATS-friendly PDF'),'pdf')}{action('card-'+page.lang+'.html',tr('البطاقة المهنية','Business card'),'card')}</div></noscript>
</div>
<div id="status" class="sr-only" role="status"></div>
<dialog id="suggestions" aria-labelledby="suggestion-title"><div class="dialog-top"><h2 id="suggestion-title">{suggestions}</h2>
<button class="icon" aria-label="{close}" id="dismiss">{icon('close')}</button></div><div class="choices">{prompts}</div></dialog>
<template id="reply-tools">{icon('spark')}{icon('copy')}{icon('check')}{icon('chat')}</template>
<script type="application/json" id="chat-data">{data}</script></main></div>'''

