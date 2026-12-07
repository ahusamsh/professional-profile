from pathlib import Path
from html import escape
import json,re

root=Path(__file__).resolve().parent.parent
k=json.loads((root/'knowledge.json').read_text(encoding='utf-8'))
email='me@ahusam.me'
def h(x): return escape(str(x), quote=True)
def ev(i):
    row=k['cases'][i]
    return list(dict.fromkeys(re.findall(r'E\d{2}',row[13]+' '+row[11])))[:6]
topics=[
 ('about',0,'من هو عبدالرحمن حسام الدين؟','من هو عبدالرحمن؟','Who is Abdulrahman?','A concise professional introduction','نبذة تعريف شخص سيرة مهنية خبرة','who career profile biography',[],[], 'about'),
 ('haram',1,'كيف بنى منظومة الشؤون التعليمية؟','الحرم وحلقات القرآن والأنظمة','What did he build for Quran circles?','Educational affairs and operational systems','حرم حلقات معلمين شؤون تعليمية جوجل بيانات اتمتة','mosque circles teachers educational apps systems',[0,3],[], ''),
 ('muzn',1,'ماذا أسّس في جمعية مزن؟','الإجازات والاختبارات والتدريب','What did he establish at Muzn?','Ijazah, examinations and training','مزن اجازات اختبارات مختبرين رافد تأسيس','muzn ijazah exam department training',[1,7,6],[], ''),
 ('qari',1,'ماذا أنجز في قارئ المدينة؟','التخطيط والتسجيل والتحكيم والنتائج','What did he do for Qari Al Madinah?','Planning, judging and results','قارئ المدينة مسابقة تحكيم تسجيل نتائج','qari madinah competition judging results',[2],[], ''),
 ('methods',1,'كيف يحوّل الاحتياج إلى نظام؟','من تحليل العمل إلى تشغيل التطبيقات','How does he turn needs into systems?','From requirements to operational tools','طريقة تحليل متطلبات بيانات الاجراءات تحسين','requirements processes analysis workflow systems',[0,3,7],[], ''),
 ('education',2,'ما مؤهلاته العلمية؟','الدراسات الحالية والشهادة المكتملة','What are his qualifications?','Current study and completed degrees','ماجستير بكالوريوس شهادة دراسة جامعة تخصص','mba bachelor degree qualification education',[],[], 'education'),
 ('numbers',2,'ما الأرقام التي يمكن توثيقها؟','مؤشرات بحدودها ومصادرها','Which numbers are documented?','Figures with their scope and limits','ارقام احصائيات مؤشرات عدد دورات نتائج','numbers metrics indicators evidence statistics',[],[2,3,4,7],'numbers'),
 ('initiatives',2,'ما مشاريعه الجاري تطويرها؟','مبادرات لا تُعرض كمنتجات مطلقة','Which initiatives are in development?','Projects distinct from delivered systems','مشاريع مبادرات ذكاء اصطناعي halaqatai منصة حجا','initiatives products in development halaqatai',[],[], 'initiatives'),
 ('other',2,'ما أعماله وخبراته الأخرى؟','المدارس والمبادرات والمشروعات السابقة','What other work has he done?','Earlier work and activities','مدارس السودان نادي مكتبة معرض افطار مخزون','schools sudan library inventory activities',[4,5,8,9,10,11,12],[], ''),
 ('contact',2,'كيف يمكن التواصل معه؟','العنوان المهني والموقع','How can I contact him?','Professional email and website','تواصل بريد ايميل اتصال','contact email reach',[],[], 'contact')
]
ui={
'ar':{
'group':['البداية','أعمال أساسية','المؤهلات والأدلة'],
'brand':'ملف مهني تفاعلي','new':'بدء محادثة','record':'السيرة التفصيلية','contact':'التواصل','lang':'English','meta':'مبني على خبرات وأعمال موثقة','mode':'استكشف المسار المهني','assistant':'الملف المهني','visitor':'سؤال الزائر','status':'إجابة من ملف مهني منشور','prompt':'اسأل عن الخبرات أو المشروعات…','send':'أرسل','note':'تستند الإجابات إلى السيرة المنشورة، وليست ردود نموذج ذكاء اصطناعي مباشر.','also':'تابع الاستكشاف','sources':'الأدلة والشواهد','full':'فتح المرجع الكامل','email':'البريد المهني','menu':'قائمة المحادثات','close':'إغلاق القائمة','evidence':'اطّلع على الأدلة المرتبطة','identity':'عبدالرحمن حسام الدين الشيخ','subtitle':'أسئلة عن العمل، وإجابات يمكن الرجوع إلى مصادرها.','test':'جرّب سؤالًا آخر','type':'موضوعات جاهزة','link':'عرض تفاصيل العمل','unmatched':'لم أجد إجابة موثقة مباشرة لهذا السؤال ضمن الموضوعات المتاحة. يمكنك الانتقال إلى المرجع الكامل أو متابعة السؤال في مساعد ذكاء اصطناعي خارجي.','external':'استكمل السؤال في ChatGPT','sourceInfo':'مصادر الإجابة','process':'أعمال ونتائج موثقة','none':'لا توجد أدلة منفصلة مسجلة لهذا الموضوع','noJS':'فعّل JavaScript لاستعراض المحادثات، أو استخدم السيرة التفصيلية.','subject':'الموضوع','foot':'ملف يحرره صاحبه؛ ليس تقييمًا مهنيًا مستقلًا.'
},
'en':{
'group':['Start here','Key work','Qualifications and evidence'],
'brand':'Interactive professional record','new':'Start conversation','record':'Full professional record','contact':'Contact','lang':'العربية','meta':'Grounded in documented work','mode':'Explore the professional record','assistant':'Professional record','visitor':'Visitor question','status':'From the published professional record','prompt':'Ask about experience or projects…','send':'Send','note':'Answers are from a published profile, not a live AI model.','also':'Explore next','sources':'Evidence and sources','full':'Read full reference','email':'Professional email','menu':'Conversations','close':'Close conversations','evidence':'Explore related evidence','identity':'Abdulrahman Husamuddin Al-Sheikh','subtitle':'Questions about work, with answers linked to supporting sources.','test':'Try another question','type':'Prepared topics','link':'Read the work record','unmatched':'There is no verified prepared answer for this question. You can explore the complete record or continue in an external AI assistant.','external':'Continue in ChatGPT','sourceInfo':'Answer sources','process':'Documented work and outcomes','none':'No separate sources listed for this topic','noJS':'Enable JavaScript to browse conversations, or open the detailed CV.','subject':'Topic','foot':'Owner-maintained record, not an independent professional assessment.'
}}
overview={
'ar':'بدأ عبدالرحمن مساره المهني عام 2015 في حلقات المسجد النبوي. تشمل خبرته تنظيم العمليات التعليمية، وتحليل الإجراءات، وبناء تطبيقات لإدارة الأعمال، إضافة إلى تأسيس قسمي الإجازات والاختبارات في جمعية مزن والمساهمة في التخطيط لمسابقة قارئ المدينة وبناء نظامها الإلكتروني.',
'en':'Abdulrahman began his professional career in 2015 with the Prophet’s Mosque Quran circles. His record includes educational operations, process analysis and building applications, together with establishing Ijazah and examination departments at Muzn and contributing to the planning and software for Qari Al Madinah.'
}
for lang in ('ar','en'):
    en=lang=='en'; side=1 if en else 0; t=ui[lang]; detail='details-en.html' if en else 'details.html'
    built=[]
    for tid,group,qa,da,qe,de,searcha,se,ci,mi,special in topics:
        question=qe if en else qa; desc=de if en else da
        cases=[]
        for j in ci:
            c=k['cases'][j]
            cases.append(dict(kind='case',id=c[0],title=c[8 if en else 7],organisation=c[2 if en else 1],status=c[6 if en else 5],text=c[10 if en else 9],evidence=ev(j)))
        met=[]
        for j in mi:
            m=k['metrics'][j]
            met.append(dict(kind='metric',id=m['id'],value=m['value'],title=m[lang],text=m['note_'+lang],evidence=[m['source']]))
        blocks=cases+met
        if special=='education':
            blocks += [dict(kind='education',title=r[side],text=r[side+2]) for r in k['education']]
        if special=='initiatives':
            blocks += [dict(kind='project',title=r[0],organisation=r[2 if en else 1],text=r[4 if en else 3]) for r in k['portfolio'][:5]]
        if special=='contact':blocks.append(dict(kind='contact',email=email))
        if special=='about':
            blocks.append(dict(kind='links',topics=['haram','muzn','qari']))
        if special=='education':
            body='Two MBA specialisations are in progress, while the bachelor’s degree is completed.' if en else 'دراستا الماجستير قيد الدراسة، أما البكالوريوس فهو مؤهل مكتمل.'
        elif special=='numbers':
            body='These indicators have separate scopes. They are not equivalent to unique people served or personal achievements.' if en else 'تختلف دلالات المؤشرات، فلا تُجمع باعتبارها عدد أشخاص أو نتائج شخصية.'
        elif special=='initiatives':
            body='These are development projects or prototypes as described in the record, not necessarily launched products.' if en else 'تُذكر هذه المشاريع وفق مراحلها بوصفها أعمال تطوير أو نماذج أولية، لا منتجات مطلقة.'
        elif special=='contact':
            body='For professional enquiries, please use the email address below.' if en else 'للتواصل بشأن الفرص المهنية والتعاون، استخدم البريد التالي.'
        else:
            body=overview[lang] if special=='about' else (cases[0]['text'] if cases else '')
        sources=list(dict.fromkeys(a for b in blocks for a in b.get('evidence',[])))
        if special=='about':sources=['E01','E06','E03']
        elif special=='education':sources=['E15','E35','E14']
        elif special=='initiatives':sources=['E13']
        sources=[x for x in sources if any(z['id']==x for z in k['sources'])]
        built.append(dict(id=tid,group=group,question=question,description=desc,search=se if en else searcha,body=body,blocks=blocks,sources=sources))
    menu=[]
    for g,title in enumerate(t['group']):
        entries=[]
        for item in built:
            if item['group']!=g:continue
            icon='✦' if g==0 else ('↗' if g==1 else '◌')
            entries.append('<button type="button" class="conversation-item" data-topic="'+h(item['id'])+'" aria-current="false"><span class="item-symbol" aria-hidden="true">'+icon+'</span><span class="item-text"><strong>'+h(item['question'])+'</strong><small>'+h(item['description'])+'</small></span></button>')
        menu.append('<div class="menu-group"><p class="group-title">'+h(title)+'</p>'+''.join(entries)+'</div>')
    payload=dict(lang=lang,detail=detail,ui=t,topics=built,allSources=[dict(id=s['id'],title=s[lang],supports=s['supports_'+lang],limits=s['limits_'+lang]) for s in k['sources']])
    json_data=json.dumps(payload,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('>','\\u003e').replace('&','\\u0026')
    page="""<!doctype html><html lang="__LANG__" dir="__DIR__"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#12262b"><meta name="description" content="__META__">
<title>__TITLE__</title><link rel="canonical" href="__CANONICAL__">
<link rel="alternate" hreflang="ar" href="https://ahusam.me/"><link rel="alternate" hreflang="en" href="https://ahusam.me/index-en.html">
<meta property="og:type" content="profile"><meta property="og:site_name" content="AHUSAM"><meta property="og:title" content="__TITLE__"><meta property="og:description" content="__META__">
<link rel="stylesheet" href="assets/chat-shell.css?v=1"><script defer src="assets/chat-shell.js?v=1"></script>
<script type="application/ld+json">__PERSON_JSON__</script></head>
<body class="chat-home"><a class="skip-link" href="#main">__SKIP__</a>
<div class="site-shell">
<aside class="sidebar" id="sidebar" aria-label="__MENU_LABEL__">
<div class="brand-block"><a class="brand" href="__HOME__">AH<span>◈</span>USAM</a><p>__BRAND__</p></div>
<a href="#main" class="new-session"><span aria-hidden="true">＋</span>__NEW__</a>
<div class="sidebar-scroll">__MENU__</div>
<div class="sidebar-footer"><div class="side-person"><span class="mini-avatar">AH</span><span><strong>__IDENTITY__</strong><small>__META_SHORT__</small></span></div><a class="full-record" href="__DETAIL__">__RECORD__ <span aria-hidden="true">↗</span></a></div>
</aside>
<div id="scrim" class="scrim" hidden></div>
<main id="main" class="workspace"><header class="workspace-header">
<div class="header-start"><button class="menu-toggle" type="button" id="menu-toggle" aria-expanded="false" aria-controls="sidebar" aria-label="__MENU_LABEL__">☰</button><div class="header-label"><small>AHUSAM <span>/</span> __MODE__</small><strong id="active-topic">__WELCOME_TOPIC__</strong></div></div>
<div class="header-actions"><a id="language-link" href="__ALT_HOME__" lang="__ALT_LANG__">__LANG_LABEL__</a><a href="mailto:__EMAIL__" class="email-action">__CONTACT__ <span aria-hidden="true">↗</span></a></div></header>
<section class="chat-scroll" id="chat-scroll" tabindex="-1" aria-label="__PROCESS__"><div class="chat-inner">
<div class="chat-topmark"><span class="topmark-avatar">AH</span><span>__MODE__</span></div>
<div class="topic-heading"><p class="eyebrow">__SUBHEAD__</p><h1 id="topic-heading">__WELCOME_TOPIC__</h1><p id="topic-summary">__WELCOME_DESC__</p></div>
<div id="thread-messages" class="thread-messages" aria-live="polite" aria-relevant="additions"></div>
<div class="related-threads"><h2>__ALSO__</h2><div id="related-list" class="related-list"></div></div>
</div></section>
<div class="compose-wrapper"><form id="compose-form" class="compose-form"><label class="sr-only" for="compose-input">__PROMPT__</label><textarea id="compose-input" rows="1" maxlength="900" placeholder="__PROMPT__" aria-label="__PROMPT__"></textarea><button type="submit" class="compose-send" id="compose-send" aria-label="__SEND__">↑</button></form><p class="compose-hint">__NOTE__</p></div>
</main><aside class="source-rail" aria-label="__EVIDENCE__"><div class="rail-head"><span>AH / DOSSIER</span><h2>__SOURCE_INFO__</h2><p>__FOOT__</p></div><div class="rail-sources" id="rail-sources"></div><div class="rail-footer"><small>__EMAIL_LABEL__</small><a href="mailto:__EMAIL__" dir="ltr">__EMAIL__</a><a href="__DETAIL__">__FULL__ ↗</a></div></aside>
</div>
<script type="application/json" id="chat-data">__DATA__</script>
<noscript><style>.site-shell{display:none}body{overflow:auto}</style><div class="no-script"><h2>__IDENTITY__</h2><p>__NOJS__</p><a href="__DETAIL__">__FULL__</a> · <a href="mailto:__EMAIL__">__EMAIL__</a>__NO_SCRIPT_CONTENT__</div></noscript>
</body></html>"""
    person=json.dumps({'@context':'https://schema.org','@type':'Person','name':t['identity'],'url':'https://ahusam.me/','email':email,'description':k['identity'][lang]},ensure_ascii=False).replace('<','\\u003c')
    fallback=''.join('<section><h2>'+h(i['question'])+'</h2><p>'+h(i['body'])+'</p></section>' for i in built)
    changes={
    '__LANG__':lang,'__DIR__':'ltr' if en else 'rtl','__META__':h(k['identity'][lang]),'__TITLE__':h(t['identity']+' | '+t['brand']),
    '__CANONICAL__':'https://ahusam.me/index-en.html' if en else 'https://ahusam.me/',
    '__PERSON_JSON__':person,'__SKIP__':'Skip to conversation' if en else 'الانتقال إلى المحادثة',
    '__MENU_LABEL__':h(t['menu']),'__HOME__':'index-en.html' if en else 'index.html','__BRAND__':h(t['brand']),
    '__NEW__':h(t['new']),'__MENU__':''.join(menu),'__IDENTITY__':h(t['identity']),
    '__META_SHORT__':h(t['meta']),'__DETAIL__':detail,'__RECORD__':h(t['record']),
    '__MODE__':h(t['mode']),'__WELCOME_TOPIC__':h(built[0]['question']),
    '__ALT_HOME__':'index.html' if en else 'index-en.html','__ALT_LANG__':'ar' if en else 'en','__LANG_LABEL__':h(t['lang']),
    '__CONTACT__':h(t['contact']),'__EMAIL__':email,'__PROCESS__':h(t['process']),
    '__SUBHEAD__':h(t['subtitle']),'__WELCOME_DESC__':h(built[0]['description']),
    '__ALSO__':h(t['also']),'__PROMPT__':h(t['prompt']),'__SEND__':h(t['send']),'__NOTE__':h(t['note']),
    '__EVIDENCE__':h(t['sources']),'__SOURCE_INFO__':h(t['sourceInfo']),'__FOOT__':h(t['foot']),
    '__EMAIL_LABEL__':h(t['email']),'__FULL__':h(t['full']),'__DATA__':json_data,
    '__NOJS__':h(t['noJS']),'__NO_SCRIPT_CONTENT__':fallback
    }
    for key,val in changes.items():page=page.replace(key,val)
    assert '__' not in page, 'Unreplaced placeholder'
    (root/('index-en.html' if en else 'index.html')).write_text(page,encoding='utf-8')
print('Chat home built, Arabic and English; all topics derived from knowledge.json')
