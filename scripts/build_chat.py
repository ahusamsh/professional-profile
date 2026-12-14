"""Build both chat pages from the public profile and its evidence catalogue."""
from pathlib import Path
from html import escape
import json

root = Path(__file__).resolve().parent.parent
k = json.loads((root / 'knowledge.json').read_text(encoding='utf-8'))
graph = json.loads((root / 'ai/manifest.json').read_text(encoding='utf-8'))['graph']
email = 'me@ahusam.me'
person = k['public_contact']
profile = k['profile']

def h(x):
    return escape(str(x), quote=True)

def build(lang):
    en = lang == 'en'
    side = int(en)
    def tr(ar,eng): return eng if en else ar
    def copy(key): return profile[key][side]
    def case(i, field=9): return k['cases'][i-1][field+side].split(' [E')[0]
    def project(i): return k['portfolio'][i][3+side].split(' [E')[0]
    def study(*ids):
        return '\n\n'.join(k['education'][i][side]+'\n'+k['education'][i][side+2] for i in ids)
    detail=tr('details.html','details-en.html')
    t={
        'group':tr(['الخبرة والاستشارة','من واقع العمل','المؤهلات والتواصل'],['Expertise and advice','Work in practice','Education and contact']),
        'brand':copy('role'), 'new':tr('محادثة جديدة','New conversation'),
        'record':tr('السيرة الكاملة','Full CV'), 'contact':tr('التواصل المهني','Contact'),
        'lang':tr('English','العربية'), 'assistant':tr('السيرة المهنية','Professional profile'),
        'prompt':tr('اسأل عن خبرته أو دوره في مشروع…','Ask about his experience or a project…'),
        'send':tr('إرسال','Send'), 'also':tr('أسئلة مقترحة','Suggested questions'),
        'menu':tr('موضوعات المحادثة','Conversation topics'),
        'identity':tr('عبدالرحمن حسام الدين الشيخ','Abdulrahman Husamuddin Al-Sheikh'),
        'link':tr('تفاصيل المشروع','Project details'),
        'unmatched':tr('لم أجد جوابًا دقيقًا عن هذه النقطة. هل تقصد دوره في مشروع معيّن، أم كيف يمكنه مساعدة جهتك؟','I couldn’t identify that detail. Are you asking about his role in a specific project or how he could help your organisation?'),
        'process':tr('محادثة السيرة','Profile conversation'),
        'noJS':tr('يمكنك قراءة الإجابات أدناه أو تفعيل JavaScript لطرح سؤال.','Read the answers below or enable JavaScript to ask a question.'),
    }
    welcome=tr('حين يتعطّل العمل بين فريقين، هل يحتاجان إلى نظام جديد أم إلى قرار يحدّد مسؤولية كل فريق؟ أساعد الجهات على تحديد موضع الخلل، ومقارنة الحلول، ثم تحويل القرار إلى إجراء واضح ونظام يدعم تنفيذه.',
               'When work stalls between teams, do they need a new system or a clear decision about who is responsible? I help organisations find the cause, compare options and turn the decision into a process and a system people can use.')
    welcome+='\n\n'+tr('في جمعية مزن للإتقان، قارنتُ بين الاختبارات الفصلية والمستمرة، واقترحتُ الجمع بينهما. وأسّستُ قسم الاختبارات وبنيتُ نظامه من تنظيم العمل الميداني إلى إصدار النتائج.',
                        'At Muzn, I compared term-based exams with year-round testing and proposed a combined schedule. I also set up the Examinations Department and built its system for running exams and publishing results.')
    # Answers shared by typed questions and follow-up buttons.
    answers={
        'education':study(2,0,1,3), 'masters':study(2,0,1), 'mba':study(0,1),
        'aiDegree':study(0), 'digitalDegree':study(1), 'hadith':study(2), 'bachelor':study(3),
        'current':k['identity']['current_role_'+lang],
        'decision':copy('decision'), 'exam':copy('delivery'), 'transport':copy('trace'),
        'operations':copy('operations'), 'inventory':case(13)+' '+case(13,11), 'meals':case(12)+' '+case(12,11),
        'ijazah':case(2)+' '+case(2,11),'schools':case(5)+' '+case(5,11), 'club':case(6)+' '+case(9),
        'adoption':case(4)+' '+case(4,11),
        'training':tr('قدّم بنفسه دورتين في خدمات Google ونظام رافد بإجمالي ست ساعات. ونسّق ثلاث دورات لتأهيل المختبرين والدورة الأولى للقاعدة المدنية. وتغطّي تقارير التنسيق المتاحة دورتين للمختبرين ودورة القاعدة المدنية، بإجمالي 40 ساعة.',
                      'He taught two courses on Google services and Rafed, totalling six hours. He coordinated three examiner courses and the first Al-Qaida Al-Madaniyah course. Reports cover two of the examiner courses and the Al-Qaida course, totalling 40 coordinated hours.'),
        'mosqueExam':tr('ربط ترشيح الطالب باعتماده وحجز موعده، ثم تسجيل الدرجات والملاحظات التجويدية وتدقيق النتيجة قبل نشرها وإصدار الشهادة. وهكذا يستطيع الفريق متابعة الطلب عبر مراحله.',
                        'He linked nomination and approval to booking, marks and recitation notes. Staff can then review the result before publishing it and issuing a certificate.'),
        'supervision':tr('جمع تقرير الزيارة وردّ المعلّم وتعليق الموجّه في مسار متابعة واحد. ويضمّ أرشيف التقييم والمتابعة 1,046 سجلًا مؤرّخًا بين 19 سبتمبر 2023 و21 يوليو 2024.',
                         'He connected each visit report with the teacher’s response and the supervisor’s comments. The evaluation and supervision export contains 1,046 records dated 19 September 2023 to 21 July 2024.'),
        'data':tr('تضم القاعدة المركزية لتطبيقات الحلقات أكثر من 439 ألف سجل يحمل معرّف طالب، وأكثر من 355 ألف قيمة مختلفة للمعرّف، وأكثر من 50 ألف سجل تحضير معلّم. تقيس هذه الأرقام حجم البيانات التاريخية، وقد يتكرّر الشخص في أكثر من سجل.',
                  'The central workbook contains over 439,000 student records with more than 355,000 distinct ID values, plus over 50,000 teacher check-in records. These are historical records. A person can appear more than once, so these figures cannot establish a count of active users.'),
        'workload':tr('سجّل تقريران لقسم الاختبارات في مزن 476 ترشيحًا في الفترة الأولى و439 في الثانية. وبلغ المجموع 915 ترشيحًا و709 حالات حضور و602 حالة نجاح. وقد يُرشّح الطالب في الفترتين.',
                      'Muzn’s two exam reports list 476 nominations in one period and 439 in the other. Together they record 915 nominations, 709 attendances and 602 passes. Students can appear in both periods.'),
        'impact':tr('يمكن تتبّع طلب الاختبار من الترشيح إلى الشهادة، ومراجعة ملاحظات الزيارة مع ردّ المعلّم. وتبيّن السجلات حجم العمل. أمّا تقدير الوقت أو التكلفة التي وفّرها النظام فيحتاج إلى قياس قبل التطبيق وبعده، وهو غير متاح هنا.',
                    'Staff can track an exam from nomination to certificate and review teachers’ responses alongside visit notes. The records show workload. Quantifying time or cost savings would require before-and-after measurements that are unavailable here.'),
        'system':tr('يتولّى تحليل الإجراء وتحديد ما يلزم لتنفيذه، ويمتد دوره إلى بناء التطبيقات وربط البيانات واختبارها مع المستخدمين. في النقل مثلًا، صمّم الانتقال من مؤشر الغياب إلى سجلّ الرحلة التي تحتاج إلى مراجعة.',
                    'He analyses workflows, defines requirements, builds applications, connects data and checks the result with users. In transport reporting, for example, he designed a way to trace an absence figure to the journey that needs review.'),
        'competition':case(3,11),
        'branches':tr('شملت خطة رمضان 1446هـ خمسة فروع، هي القرآن كاملًا، و15 جزءًا، و5 أجزاء، والكبار، وأجمل تلاوة.','The Ramadan 1446 AH plan listed five categories covering the full Quran, 15 parts, five parts, adults and best recitation.'),
        'finals':tr('بنى نظام فرز النتائج والتقارير. وتوثّق الخطة خمسة فروع، أما أعداد المشاركين النهائية وأسماء الفائزين فلم تُنشر هنا.','He built the results and reporting system. The plan lists five categories. Final participant totals and winners are not available here.'),
        'ai':tr('بنى أنظمة الشؤون التعليمية واختبارات مزن وقارئ المدينة باستخدام التطبيقات وأدوات الأتمتة من دون ذكاء اصطناعي. وفي مشروع HalaqatAI اللاحق، '+project(0),
                'He built the educational operations, Muzn exam and Qari Al Madinah systems using applications and automation without AI. HalaqatAI is a later project. '+project(0)),
        'assistant':project(0),'core':project(1),'platform':project(2),'path':project(12),'research':project(11),
        'since':tr('بدأ عمله الإداري في حلقات المسجد النبوي عام 2015 في القبول والتسجيل والاختبارات. وانتقل من تنفيذ الإجراءات إلى تحليلها وتطوير أنظمتها، ويعمل اليوم في شعبة تقنية المعلومات.',
                   'He began in admissions, registration and exams at the Prophet’s Mosque in 2015. He went on to analyse and redesign those workflows and now works in the IT Section.'),
        'nationality':tr('يحمل الجنسيتين السودانية والبريطانية.','He holds Sudanese and British citizenship.'),
        'location':person['location_'+lang], 'birth':person['birth_'+lang], 'family':person['marital_status_'+lang],
        'email':email,'phone':person['phone'],
        'request':tr('يكفي في البداية وصف مثال واحد. ما الطلب الذي يتأخر، وبين أي فريقين ينتقل، وما الذي يحتاج إليه صاحب القرار حتى يحسمه؟ أرسل وصفًا مختصرًا إلى ','Start with one example. Which request gets delayed, which teams handle it, and what does the decision maker need to resolve it? Email ')+email,
    }
    built=[]
    def add(tid,group,question,desc,body,followups,ids=(),sources=()):
        blocks=[dict(kind='case',id=k['cases'][i-1][0],
                     title=case(i,7),organisation=case(i,1),status=case(i,5),
                     text=case(i),evidence=graph['claims'][i-1]['evidence']) for i in ids]
        refs=list(dict.fromkeys([*sources,*(a for b in blocks for a in b['evidence'])]))
        built.append(dict(id=tid,group=group,question=tr(*question),description=tr(*desc),body=body,
                          blocks=blocks,sources=refs,followups=followups))
        return blocks
    def ask(key,ar,eng):
        return dict(question=tr(ar,eng),answer=answers[key])
    def go(key):
        return dict(topic_id=key)
    add('about',0,('ما خبرته وما دوره؟','What is his expertise?'),('تحليل الأعمال وتطوير الأنظمة','Business analysis and systems'),
        k['identity'][lang]+'\n\n'+tr('بدأ مساره في حلقات المسجد النبوي عام 2015. وفي مزن أسّس قسمي الإجازات والاختبارات وبنى أنظمتهما. وتمتد خبرته إلى أنظمة الجرد والفواتير والتحقق من تسليم الوجبات.',
        'He began working at the Prophet’s Mosque in 2015. At Muzn, he set up the Ijazah and Examinations departments and built their systems. His work also covers stock control, invoicing and delivery verification.'),
        [go('consulting'),go('methods'),go('numbers'),go('other'),go('education')], sources=['E01','E02','E06','E14'])
    add('consulting',0,('متى أستعين به؟','When should we bring him in?'),('تشخيص المشكلة واختيار الحل','Diagnosis and options'),
        tr('يفيدك حين تتأخر الطلبات بين الإدارات، أو تختلف الفرق على صلاحيات الاعتماد، أو تصدر تقارير لا تكشف سبب المشكلة. يتتبّع معك طلبًا فعليًا، ويحدّد موضع التعطّل، ويقارن البدائل. والنتيجة التي تعملان عليها هي إجراء يحدّد من يقرّر، وبأي بيانات، وما الذي ينفّذه النظام.',
           'Bring him in when requests stall between departments, approval authority is unclear or reports fail to explain a problem. He traces a real request with your team, identifies the bottleneck and compares options. Together you define who decides, what information they need and what the system should do.')+'\n\n'+copy('decision'),
        [ask('transport','كيف يحوّل تقريرًا إلى قرار؟','How can a report guide a decision?'),go('methods'),go('contact')],[8,13],['E31'])
    add('methods',0,('كيف يحوّل المشكلة إلى نظام؟','How does he design a system?'),('المسؤوليات والبيانات والتنفيذ','Decisions, data and delivery'),
        tr('يبدأ بحالة حقيقية ويتتبّعها مع من ينفّذها. يحدّد أين يتوقّف الطلب، ومن يملك القرار، وما المعلومة الناقصة. ثم يختبر بدائل الإجراء ويصوغ شروط الاعتماد والصلاحيات ومتطلبات النظام، ويراجعها مع الفريق بعد التشغيل.',
           'He follows a real case with the people handling it. Where does it stop, who can decide, and what information is missing? He compares options, specifies approval rules, permissions and system requirements, then checks the workflow with staff once it is in use.')+'\n\n'+copy('trace'),
        [ask('decision','كيف يفاضل بين الحلول؟','How does he weigh alternatives?'),ask('adoption','كيف يهيّئ الفريق لاستخدام النظام؟','How does he prepare users?'),go('other')],[4,8],['E31'])
    add('numbers',0,('ما أبرز النتائج الموثّقة؟','What do the records show?'),('ما بُني وحجم العمل','Delivery and workload'),
        copy('delivery')+'\n\n'+answers['supervision'],
        [ask('workload','كيف توزّعت ترشيحات مزن؟','How did nominations break down?'),ask('data','ما حجم البيانات التي عمل عليها؟','How large was the dataset?'),ask('impact','هل قيس التوفير في الوقت أو التكلفة؟','Were time or cost savings measured?')],[8,1])
    add('haram',1,('ما دوره في المسجد النبوي؟','What did he build at the Prophet’s Mosque?'),('تحليل الأنظمة وربط البيانات','Systems and data integration'),
        answers['current']+'\n\n'+tr('طوّر تطبيقات تربط أعمال المعلّمين والموجّهين والاختبارات. ومن أمثلتها مسار يجمع تقرير الزيارة وردّ المعلّم وتعليق الموجّه، ومسار يصل ترشيح الطالب بإصدار شهادته.',
        'He developed applications for teachers, supervisors and exam staff. One workflow brings together the visit report, the teacher’s response and the supervisor’s comments. Another links a student’s nomination to the final certificate.'),
        [ask('mosqueExam','كيف يعمل مسار الاختبارات؟','How does the exam process work?'),ask('supervision','كيف نظّم المتابعة؟','How did he organise supervision?'),ask('since','متى بدأ عمله هناك؟','When did he start there?')],[1,4])
    add('muzn',1,('ماذا أسّس في جمعية مزن؟','What did he establish at Muzn?'),('الإجازات والاختبارات','Certification and exams'),
        tr('أسّس في جمعية مزن للإتقان قسمي الإجازات والاختبارات. طوّر للأول نظامًا يتابع الطالب من طلب الالتحاق والمقابلة إلى اختيار المجيز وإتمام الختمة وإصدار الإجازة. وفي الثاني قارن بدائل الجدولة وبنى نظامًا لإدارة الاختبارات وتدقيق الدرجات وإعلان النتائج.',
           'He established the Ijazah and Examinations departments at Muzn. For Ijazah, he built a system covering application, interview, teacher assignment, recitation progress and certification. For exams, he compared scheduling options and built a system for running exams, checking marks and releasing results.'),
        [ask('decision','ما البدائل التي درسها؟','Which options did he evaluate?'),ask('workload','ما حجم عمل قسم الاختبارات؟','How busy was the exams team?'),ask('training','ما الدورات التي قدّمها ونسّقها؟','Which courses did he teach or coordinate?')],[2,8,7])
    add('qari',1,('ما مساهمته في قارئ المدينة؟','What was his role in Qari Al Madinah?'),('التخطيط والتحكيم والنتائج','Planning, judging and results'),
        case(3)+' '+case(3,11),[ask('branches','ما الفروع التي شملتها الخطة؟','Which categories were planned?'),ask('finals','هل تتوافر النتائج النهائية؟','Are final results available?'),go('methods')],[3])
    add('other',1,('ماذا أنجز خارج التعليم؟','What has he built beyond education?'),('المخزون والفواتير والتوزيع','Inventory, invoicing and distribution'),
        copy('operations'),[ask('transport','كيف صمّم تقارير النقل؟','How did he design transport reports?'),ask('schools','ما خبرته في مجالس الإدارة؟','What board experience does he have?'),ask('club','ما أبرز مبادراته الطلابية؟','What student initiatives did he lead?')],[13,12,5,6,9,10,11])
    projects=add('initiatives',1,('ما المشاريع قيد التطوير؟','What is he developing now?'),('الذكاء الاصطناعي والمنتجات الرقمية','AI and digital products'),
        'HalaqatAI — '+project(0)+'\n\n'+project(1),[ask('ai','هل استخدم الذكاء الاصطناعي في أنظمته الأولى؟','Did his early systems use AI?'),ask('path','ما فكرة درب؟','What is Darb?'),ask('research','كيف يدعم التحليل البحثي؟','How does he support research?')],sources=['E13','E19','E32','E34'])
    for i in (2,3,4,6,7,12):
        r=k['portfolio'][i]
        projects.append(dict(kind='project',title=k['portfolio_titles_en'][i] if en else r[0],organisation=r[side+1],text=project(i)))
    add('education',2,('ما مؤهلاته العلمية؟','What are his qualifications?'),('الدرجة المكتملة والدراسات الحالية','Degrees and current studies'),
        study(2,0,1,3),[ask('mba','ماذا يدرس في سويسرا؟','What is he studying in Switzerland?'),ask('hadith','أين يدرس الحديث؟','Where is he studying Hadith?'),ask('bachelor','ما الدرجة التي حصل عليها؟','Which degree has he completed?')], sources=['E15','E35','E14'])
    personal=add('personal',2,('البيانات الشخصية','Personal details'),('الإقامة والجنسية وسنة الميلاد','Location, citizenship and birth year'),
        tr('يقيم في المدينة المنورة بالمملكة العربية السعودية. يحمل الجنسيتين السودانية والبريطانية، ومن مواليد 1995م / 1416هـ. متزوج وله ثلاثة أطفال.',
           'He lives in Madinah, Saudi Arabia, and holds Sudanese and British citizenship. Born in 1995 (1416 AH), he is married and has three children.'),
        [go('contact'),go('about')])
    facts=[('الجنسية','Nationality','nationality'),('سنة الميلاد','Year of birth','birth'),('الجوال','Phone','phone'),('الإقامة','Based in','location'),('الحالة الاجتماعية','Family','marital_status')]
    personal.append(dict(kind='personal',items=[dict(label=tr(a,b),value=person['phone'] if key=='phone' else person[key+'_'+lang],href='tel:'+person['phone'] if key=='phone' else None) for a,b,key in facts]))
    add('contact',2,('كيف أتواصل معه؟','How can I reach him?'),('للاستشارات والمشاريع','Consultations and projects'),
        copy('contact')+'\n\n'+email+'\n'+person['phone'],[ask('request','ماذا أكتب في طلب الاستشارة؟','What should I include in my enquiry?'),go('consulting')])
    questions={item['id']:item['question'] for item in built}
    for item in built:
        for f in item['followups']:
            if 'topic_id' in f: f['question']=questions[f['topic_id']]

    menu=[]
    for g,title in enumerate(t['group']):
        entries=[]
        for item in built:
            if item['group']!=g:continue
            icon='✦' if g==0 else ('↗' if g==1 else '◌')
            entries.append('<button type="button" class="conversation-item" data-topic="'+h(item['id'])+'" aria-current="false"><span class="item-symbol" aria-hidden="true">'+icon+'</span><span class="item-text"><strong>'+h(item['question'])+'</strong><small>'+h(item['description'])+'</small></span></button>')
        menu.append('<div class="menu-group"><p class="group-title">'+h(title)+'</p>'+''.join(entries)+'</div>')
    payload=dict(lang=lang,detail=detail,ui=t,topics=built,welcome=welcome,answers=answers)
    json_data=json.dumps(payload,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('>','\\u003e').replace('&','\\u0026')
    page="""<!doctype html><html lang="__LANG__" dir="__DIR__"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#141617"><meta name="description" content="__META__">
<title>__TITLE__</title><link rel="canonical" href="__CANONICAL__">
<link rel="alternate" hreflang="ar" href="https://ahusam.me/"><link rel="alternate" hreflang="en" href="https://ahusam.me/index-en.html">
<meta property="og:type" content="profile"><meta property="og:site_name" content="AHUSAM"><meta property="og:title" content="__TITLE__"><meta property="og:description" content="__META__">
<link rel="stylesheet" href="assets/chat-shell.css?v=13"><script defer src="assets/chat-shell.js?v=15"></script>
<script type="application/ld+json">__PERSON_JSON__</script></head>
<body class="chat-home"><a class="skip-link" href="#main">__SKIP__</a>
<div class="site-shell">
<aside class="sidebar" id="sidebar" aria-label="__MENU_LABEL__">
<div class="brand-block"><a class="brand thuluth-brand" href="__HOME__"><img src="assets/name-thuluth.png" alt="__IDENTITY__" width="2300" height="400"></a></div>
<a href="#main" class="new-session"><span aria-hidden="true">＋</span>__NEW__</a>
<div class="sidebar-scroll">__MENU__</div>
<div class="sidebar-footer"><a class="full-record" href="__DETAIL__">__RECORD__ <span aria-hidden="true">↗</span></a></div>
</aside>
<div id="scrim" class="scrim" hidden></div>
<main id="main" class="workspace"><header class="workspace-header">
<div class="header-start"><button class="menu-toggle" type="button" id="menu-toggle" aria-expanded="true" aria-controls="sidebar" aria-label="__MENU_LABEL__" title="__MENU_LABEL__"><span aria-hidden="true">☰</span></button></div>
<div class="header-actions"><a id="language-link" href="__ALT_HOME__" lang="__ALT_LANG__">__LANG_LABEL__</a><a href="mailto:__EMAIL__" class="email-action">__CONTACT__ <span aria-hidden="true">↗</span></a></div></header>
<section class="chat-scroll" id="chat-scroll" tabindex="-1" aria-label="__PROCESS__"><div class="chat-inner">

<div class="topic-heading"><h1 id="topic-heading">__WELCOME_TOPIC__</h1><p id="topic-summary">__WELCOME_DESC__</p></div>
<div id="thread-messages" class="thread-messages" aria-live="polite" aria-relevant="additions"></div>
<div class="related-threads"><h2>__ALSO__</h2><div id="related-list" class="related-list"></div></div>
</div></section>
<div class="compose-wrapper"><form id="compose-form" class="compose-form"><label class="sr-only" for="compose-input">__PROMPT__</label><textarea id="compose-input" rows="1" maxlength="900" placeholder="__PROMPT__" aria-label="__PROMPT__"></textarea><button type="submit" class="compose-send" id="compose-send" aria-label="__SEND__">↑</button></form></div>
</main>
<aside id="document-preview" class="document-preview" aria-label="__PREVIEW_LABEL__" hidden>
  <div class="document-preview-header">
    <span class="document-preview-label">__PREVIEW_LABEL__</span>
    <div class="document-preview-actions">
      <a id="preview-new-tab" href="__DETAIL__" target="_blank" rel="noopener" aria-label="__OPEN_OUTSIDE__" title="__OPEN_OUTSIDE__">↗</a>
      <button id="preview-close" type="button" aria-label="__CLOSE_PREVIEW__" title="__CLOSE_PREVIEW__">×</button>
    </div>
  </div>
  <iframe id="preview-frame" title="__PREVIEW_LABEL__" loading="lazy"></iframe>
</aside>
</div>
<script type="application/json" id="chat-data">__DATA__</script>
<noscript><style>.site-shell{display:none}body{overflow:auto}</style><div class="no-script"><h2>__IDENTITY__</h2><p>__BRAND__</p><p>__NOJS__</p><a href="__DETAIL__">__FULL__</a> · <a href="mailto:__EMAIL__">__EMAIL__</a>__NO_SCRIPT_CONTENT__</div></noscript>
</body></html>"""
    person_ld=json.dumps({'@context':'https://schema.org','@type':'Person','name':t['identity'],'url':'https://ahusam.me/','email':email,'telephone':person['phone'],'birthDate':person['date_of_birth'],'jobTitle':t['brand'],'description':k['identity'][lang]},ensure_ascii=False).replace('<','\\u003c')
    fallback=''.join('<section><h2>'+h(i['question'])+'</h2><p style="white-space:pre-line">'+h(i['body'])+'</p></section>' for i in built)
    changes={
    '__LANG__':lang,'__DIR__':'ltr' if en else 'rtl','__META__':h(k['identity'][lang]),'__TITLE__':h(t['identity']+' | '+t['brand']),
    '__CANONICAL__':'https://ahusam.me/index-en.html' if en else 'https://ahusam.me/',
    '__PERSON_JSON__':person_ld,'__SKIP__':'Skip to conversation' if en else 'الانتقال إلى المحادثة',
    '__MENU_LABEL__':h(t['menu']),'__HOME__':'index-en.html' if en else 'index.html','__BRAND__':h(t['brand']),
    '__NEW__':h(t['new']),'__MENU__':''.join(menu),'__IDENTITY__':h(t['identity']),
    '__DETAIL__':detail,'__RECORD__':h(t['record']),
    '__WELCOME_TOPIC__':h(t['identity']),
    '__ALT_HOME__':'index.html' if en else 'index-en.html','__ALT_LANG__':'ar' if en else 'en','__LANG_LABEL__':h(t['lang']),
    '__CONTACT__':h(t['contact']),'__EMAIL__':email,'__PROCESS__':h(t['process']),
    '__WELCOME_DESC__':h(t['brand']),
    '__ALSO__':h(t['also']),'__PROMPT__':h(t['prompt']),'__SEND__':h(t['send']),
    '__FULL__':h(t['record']),'__DATA__':json_data,
    '__PREVIEW_LABEL__':'Document preview' if en else 'معاينة السيرة الكاملة',
    '__OPEN_OUTSIDE__':'Open in new tab' if en else 'فتح في نافذة جديدة',
    '__CLOSE_PREVIEW__':'Close document and return to chat' if en else 'إغلاق الملف والعودة إلى المحادثة',
    '__NOJS__':h(t['noJS']),'__NO_SCRIPT_CONTENT__':fallback
    }
    for key,val in changes.items():page=page.replace(key,val)
    assert '__' not in page, 'Unreplaced placeholder'
    (root/('index-en.html' if en else 'index.html')).write_text(page,encoding='utf-8')
for lang in ('ar','en'):
    build(lang)
print('Chat home built, Arabic and English; all topics derived from knowledge.json')

