from pathlib import Path
from html import escape
import json,re

root=Path(__file__).resolve().parent.parent
k=json.loads((root/'knowledge.json').read_text(encoding='utf-8'))
email='me@ahusam.me'
person=k['public_contact']
def h(x): return escape(str(x), quote=True)
def professional_copy(text):
    text=str(text).strip()
    text=text.replace('وفق السيرة السابقة', '').replace('بحسب السيرة السابقة','')
    text=text.replace('according to the prior CV','').replace('according to the earlier CV','')
    # The public narrative speaks directly about work. Source qualification is
    # retained in knowledge.json and AI references, not repeated on every card.
    for phrase in ('وفق إفادة صاحب الملف','بحسب إفادة صاحب الملف',
                   'بحسب قوله','وفق السيرة السابقة','حسب إفادة صاحب الملف',
                   'إفادة صاحب الملف','وفق ما ذكره صاحب الملف'):
        text=text.replace(phrase,'')
    for phrase in ('according to the owner','according to the profile owner',
                   'according to the earlier profile','per the earlier CV',
                   'owner-reported'):
        text=text.replace(phrase,'')
    text=text.replace('؛ ؛','؛ ').replace(', ;', ';').replace('؛  ؛','؛ ')

    return ' '.join(text.split()).strip('؛،, .')

def metric_copy(metric,lang):
    overrides={
      'M03':('قسم الإجازات وقسم الاختبارات في جمعية مزن.', 'The Ijazah and Examination departments at Muzn.'),
      'M04':('ثلاث دورات لإعداد المختبرين، منها دورتان تتوافر تقارير تفصيلية عنهما.', 'Three examiner-preparation courses, with detailed reports available for two.'),
      'M05':('خمسة فروع ضمن خطة مسابقة قارئ المدينة.', 'Five categories included in the Qari Al Madinah competition plan.'),
      'M08':('تقريران مفصلان من دورات إعداد المختبرين.', 'Detailed reports for two examiner-preparation courses.')}
    if metric['id'] in overrides:
        return overrides[metric['id']][0 if lang=='ar' else 1]
    return professional_copy(metric['note_'+lang])

def ev(i):
    row=k['cases'][i]
    return list(dict.fromkeys(re.findall(r'E\d{2}',row[13]+' '+row[11])))[:6]
topics=[
 ('about',0,'المسار المهني','مجالات الخبرة وطريقة العمل','Professional journey','Areas of experience and approach','نبذة تعريف شخص سيرة مهنية خبرة','who career profile biography',[],[], 'about'),
 ('personal',0,'البيانات الأساسية','الجنسية والميلاد والتواصل والموقع','Personal details','Nationality, date of birth and contact details','الجنسية الميلاد تاريخ ميلاد الجوال الهاتف العنوان الحالة الاجتماعية المدينة','nationality birth date telephone address married personal details',[],[], 'personal'),
 ('haram',1,'كيف بنى منظومة الشؤون التعليمية؟','الحرم وحلقات القرآن والأنظمة','What did he build for Quran circles?','Educational affairs and operational systems','حرم حلقات معلمين شؤون تعليمية جوجل بيانات اتمتة','mosque circles teachers educational apps systems',[0,3],[], ''),
 ('muzn',1,'ماذا أسّس في جمعية مزن؟','الإجازات والاختبارات والتدريب','What did he establish at Muzn?','Ijazah, examinations and training','مزن اجازات اختبارات مختبرين رافد تأسيس','muzn ijazah exam department training',[1,7,6],[], ''),
 ('qari',1,'ماذا أنجز في قارئ المدينة؟','التخطيط والتسجيل والتحكيم والنتائج','What did he do for Qari Al Madinah?','Planning, judging and results','قارئ المدينة مسابقة تحكيم تسجيل نتائج','qari madinah competition judging results',[2],[], ''),
 ('methods',1,'كيف يحوّل الاحتياج إلى نظام؟','من تحليل العمل إلى تشغيل التطبيقات','How does he turn needs into systems?','From requirements to operational tools','طريقة تحليل متطلبات بيانات الاجراءات تحسين','requirements processes analysis workflow systems',[0,3,7],[], ''),
 ('education',2,'ما مؤهلاته العلمية؟','الدراسات الحالية والشهادة المكتملة','What are his qualifications?','Current study and completed degrees','ماجستير بكالوريوس شهادة دراسة جامعة تخصص','mba bachelor degree qualification education',[],[], 'education'),
 ('numbers',2,'ما حجم الأنظمة والأعمال التي أنجزها؟','نماذج من حجم الأعمال والبرامج','What is the scale of his systems and work?','Examples of projects and programme scale','ارقام احصائيات مؤشرات عدد دورات نتائج','numbers metrics indicators evidence statistics',[],[2,3,4,7],'numbers'),
 ('initiatives',2,'ما مشاريعه الجاري تطويرها؟','أعمال في مراحل التطوير','Which initiatives are in development?','Projects in development','مشاريع مبادرات ذكاء اصطناعي halaqatai منصة حجا','initiatives products in development halaqatai',[],[], 'initiatives'),
 ('other',2,'ما أعماله وخبراته الأخرى؟','المدارس والمبادرات والمشروعات السابقة','What other work has he done?','Earlier work and activities','مدارس السودان نادي مكتبة معرض افطار مخزون','schools sudan library inventory activities',[4,5,8,9,10,11,12],[], ''),
 ('contact',2,'كيف يمكن التواصل معه؟','الهاتف والبريد والموقع','How can I contact him?','Phone, email and location','تواصل بريد ايميل اتصال','contact email reach',[],[], 'contact')
]
ui={
'ar':{
'group':['البداية','أعمال أساسية','المؤهلات والمشاريع'],
'brand':'ملف مهني تفاعلي','new':'بدء محادثة','record':'السيرة التفصيلية','contact':'التواصل','lang':'English','meta':'خبرات في الإدارة وتطوير الأنظمة','mode':'استكشف المسار المهني','assistant':'الملف المهني','visitor':'','status':'خلاصة','prompt':'اسأل عن الخبرات أو المشروعات…','send':'أرسل','note':'','also':'تابع الاستكشاف','sources':'الخبرات والأعمال','full':'فتح المرجع الكامل','email':'التواصل','menu':'قائمة المحادثات','close':'إغلاق القائمة','evidence':'اطّلع على الأدلة المرتبطة','identity':'عبدالرحمن حسام الدين الشيخ','subtitle':'خبرات في تنظيم العمل وتطوير الحلول الرقمية.','test':'جرّب سؤالًا آخر','type':'موضوعات جاهزة','link':'عرض تفاصيل العمل','unmatched':'هذا السؤال يحتاج إلى تفصيل إضافي. يمكنك متابعة الحوار في ChatGPT أو الرجوع إلى السيرة التفصيلية.','external':'استكمل السؤال في ChatGPT','sourceInfo':'مصادر الإجابة','process':'أعمال ونتائج موثقة','none':'يمكن الاطلاع على التفاصيل ضمن السيرة الموسعة','noJS':'فعّل JavaScript لاستعراض المحادثات، أو استخدم السيرة التفصيلية.','subject':'الموضوع','foot':'محتوى مهني يحرره صاحبه.'
},
'en':{
'group':['Start here','Key work','Qualifications and projects'],
'brand':'Interactive professional record','new':'Start conversation','record':'Full professional record','contact':'Contact','lang':'العربية','meta':'Administration and systems experience','mode':'Explore the professional record','assistant':'Professional record','visitor':'','status':'Overview','prompt':'Ask about experience or projects…','send':'Send','note':'','also':'Explore next','sources':'Experience and work','full':'Read full reference','email':'Contact','menu':'Conversations','close':'Close conversations','evidence':'Explore related evidence','identity':'Abdulrahman Husamuddin Al-Sheikh','subtitle':'Professional experience in operations and digital systems.','test':'Try another question','type':'Prepared topics','link':'Read the work record','unmatched':'This question calls for a more detailed discussion. Continue in ChatGPT or explore the full record.','external':'Continue in ChatGPT','sourceInfo':'Answer sources','process':'Documented work and outcomes','none':'No separate sources listed for this topic','noJS':'Enable JavaScript to browse conversations, or open the detailed CV.','subject':'Topic','foot':'Owner-maintained record, not an independent professional assessment.'
}}
topic_answers = {
    'about': ('يعمل عبدالرحمن في تطوير إجراءات العمل والأنظمة التي تدعمها. يبدأ بفهم ما يحتاجه الفريق في يومه، ثم يرتّب الخطوات والمسؤوليات ويحدد ما يمكن تبسيطه أو تحويله إلى نظام. بدأ مساره في الإدارة التعليمية، وامتدت خبرته إلى تحليل المتطلبات وتنظيم البرامج ومتابعة التنفيذ.', 'Abdulrahman works on improving how teams operate and designing the systems that support them. He starts by understanding what people need in their day-to-day work, then clarifies steps and responsibilities and decides what a system can simplify. His background is in educational administration, requirements analysis and programme operations.'),
    'haram': ('طوّر تطبيقات تنظّم أعمال الشؤون التعليمية في حلقات المسجد النبوي، من متابعة المعلمين والطلاب إلى إدارة الاختبارات وإصدار الشهادات. وشمل دوره فهم احتياج الفرق وربط الإجراءات بالبيانات التي تستخدمها يوميًا.', 'He developed applications for educational operations at the Prophet’s Mosque, from tracking teachers and students to managing examinations and issuing certificates. His role included understanding what teams needed and connecting their workflows to the data they used every day.'),
    'muzn': ('أسّس قسمي الإجازات والاختبارات في جمعية مزن. وشمل عمله تنظيم الإجراءات ومتابعة التشغيل وتطوير نظام الإجازات بما يخدم المجيزين والإدارة.', 'He established the Ijazah and Examination departments at Muzn. He organised procedures, followed up on operations and developed the Ijazah system to support reciters and administrators.'),
    'qari': ('شارك في التخطيط لمسابقة قارئ المدينة، وبنى نظامها الإلكتروني لتنظيم التسجيل والتحكيم وإدارة الدرجات والنتائج.', 'He helped plan Qari Al Madinah and built its system for registration, judging, scores and results.'),
    'methods': ('يبدأ بسؤال من ينفّذ العمل: ما الذي يحدث الآن، وأين يتكرر الجهد أو يتعطل الإجراء؟ ثم يحدد الخطوات والمسؤوليات والبيانات المطلوبة، ويصوغها كمتطلبات واضحة قبل بناء الأداة. وبعد التشغيل يراجع مع المستخدمين ما إذا كانت الأداة تسهّل العمل فعلًا.', 'He starts with the people doing the work: what happens now, and where do delays or duplicate effort arise? He maps the steps, responsibilities and data needed, then turns them into requirements before building a tool. Once it is in use, he checks with the team whether it actually makes the work easier.'),
    'other': ('إلى جانب عمله في التعليم والأنظمة، له خبرة في تأسيس المبادرات وتنظيم البرامج الطلابية والمشاركة في إدارة المؤسسات التعليمية.', 'Beyond his work in education and systems, he has experience starting initiatives, organising student programmes and contributing to the governance of educational institutions.'),
}
def clean_case(i,english=False):
    row=k['cases'][i]
    txt=row[12 if english else 11]
    # Prefer the owner's recorded task details; avoid citation markers in the conversational UI.
    txt=txt.split('[E')[0].strip()
    return professional_copy(txt)

def topic_followups(tid,english=False):
    ar=not english
    def qa(ar_question,en_question,ar_answer,en_answer):
        return dict(question=en_question if english else ar_question,
                    answer=en_answer if english else ar_answer)
    def from_case(ar_question,en_question,i):
        a=clean_case(i,False)
        b=clean_case(i,True)
        return qa(ar_question,en_question,a,b)
    if tid=='about':
        return [
            from_case('ما طبيعة العمل الذي نفذه في حلقات المسجد النبوي؟','What did he do at the Prophet’s Mosque circles?',0),
            from_case('كيف شارك في تأسيس أعمال الإجازات؟','What was his role in establishing Ijazah operations?',1),
            from_case('ما مساهمته في مسابقة قارئ المدينة؟','What did he contribute to Qari Al Madinah?',2)]
    if tid=='personal':
        return [
            qa('ما الجنسية؟','What nationalities does he hold?',person['nationality_ar'],person['nationality_en']),
            qa('كيف يمكن التواصل معه؟','How can I contact him?',person['phone']+' | '+email,person['phone']+' | '+email),
            qa('ما مكان إقامته؟','Where is he based?',person['location_ar'],person['location_en'])]
    if tid=='haram':
        return [
            from_case('ما الإجراءات التي شملتها التطبيقات؟','Which workflows did the applications cover?',0),
            from_case('ما دوره في تحليل الأنظمة ودعم مستخدميها؟','How did he contribute to requirements and user support?',3),
            qa('هل بُنيت منظومة الشؤون التعليمية باستخدام الذكاء الاصطناعي؟','Was the educational affairs system built with AI?',
               'بُنيت المنظومة الأصلية باستخدام التطبيقات وأدوات الأتمتة، بمعزل عن مشاريع الذكاء الاصطناعي التي بدأ تطويرها لاحقًا.',
               'The original system was built with applications and automation tools, separately from later AI initiatives.')]
    if tid=='muzn':
        return [
            from_case('ما الإجراءات التي نظمها في قسم الإجازات؟','Which Ijazah department processes did he organise?',1),
            from_case('كيف نظم إجراءات الاختبارات والنتائج؟','How did he organise examination workflows and results?',7),
            from_case('ما البرامج والدورات التي قدمها أو نسقها؟','Which training courses did he deliver or coordinate?',6)]
    if tid=='qari':
        return [
            from_case('ما الوظائف التي شملها نظام المسابقة؟','Which functions did the competition system cover?',2),
            qa('هل بُني نظام المسابقة بالذكاء الاصطناعي؟','Was AI used to build the competition system?',
               'طُوّر نظام قارئ المدينة بوصفه حلًا إلكترونيًا لإدارة المسابقة، مستقلًا عن مبادرات الذكاء الاصطناعي اللاحقة.',
               'The Qari Al Madinah competition system was developed as an operational application, independently of later AI initiatives.'),
            qa('هل توجد نتائج نهائية موثقة للمسابقة؟','Are the competition’s final results verified?',
               'تشمل الأعمال التخطيط وبناء النظام الإلكتروني؛ وتُراجع نتائج المسابقة النهائية في تقاريرها الرسمية عند الحاجة.',
               'The work includes planning and system delivery. Final competition outcomes should be drawn from official results reports.')]
    if tid=='methods':
        return [
            from_case('ما أمثلة ربط البيانات بالإجراءات اليومية؟','What are examples of linking data to daily processes?',0),
            from_case('ما الذي شمله تحليل متطلبات أنظمة الحلقات؟','What did Quran circles requirements analysis include?',3),
            from_case('كيف انتقلت إجراءات الاختبارات إلى نظام إلكتروني؟','How were examination processes digitised?',7)]
    if tid=='education':
        first,second,hadith,third=k['education'][:4]
        return [
            qa('ما دراسات الماجستير التي يواصلها؟','Which master’s programmes is he studying?',
               hadith[0]+'، إلى جانب '+first[0]+' و'+second[0]+'؛ جميعها قيد الدراسة.',
               hadith[1]+', '+first[1]+' and '+second[1]+'; all are in progress.'),
            qa('ما المؤهل الجامعي المكتمل؟','Which university qualification is completed?',
               third[0]+'، '+third[2]+'.',
               third[1]+', '+third[3]+'.'),
            qa('أين يدرس برامج الماجستير؟','Which institutions is he studying his master’s degrees with?',
               hadith[2]+'؛ وكذلك '+first[2]+'.',
               hadith[3]+'; '+first[3]+'.')]
    if tid=='numbers':
        m=k['metrics']
        def metric_answer(i):
            x=m[i]
            return str(x['value'])+' '+x['ar' if ar else 'en']+'؛ '+metric_copy(x,'ar' if ar else 'en')
        return [
            qa('ماذا يمثل رقم الأقسام في مزن؟','What does the Muzn department count mean?',
               metric_answer(2), metric_answer(2)),
            qa('ما مدى توثيق دورات إعداد المختبرين؟','How are the examiner courses documented?',
               metric_answer(3)+' '+metric_answer(7),
               metric_answer(3)+' '+metric_answer(7)),
            qa('هل فروع قارئ المدينة رقم مخطط أم منفذ؟','Were the Qari Al Madinah categories planned or completed?',
               metric_answer(4), metric_answer(4))]
    if tid=='initiatives':
        return [qa('ما فكرة HalaqatAI؟','What is HalaqatAI?',k['portfolio'][0][3],k['portfolio'][0][4]),
                qa('ما المقصود بالنواة المشتركة للأنظمة؟','What is the shared systems core?',k['portfolio'][1][3],k['portfolio'][1][4]),
                qa('ما وضع منصة الحلقات والمسابقات؟','What is the Quran circles platform status?',k['portfolio'][2][3],k['portfolio'][2][4])]
    if tid=='other':
        return [from_case('ما دوره في تأسيس مدارس العالية؟','What was his role at Al Aliya Schools?',4),
                from_case('كيف أسس نادي أصدقاء المكتبة؟','What did he do for Friends of the Library Club?',5),
                from_case('ما أمثلة الأنظمة التشغيلية السابقة؟','What are examples of his earlier operational tools?',11)]
    if tid=='contact':
        return [qa('ما عنوان التواصل المباشر؟','What is the direct contact address?',
                   'يمكن التواصل عبر me@ahusam.me.', 'The contact address is me@ahusam.me.'),
                qa('أين أجد السيرة التفصيلية؟','Where is the detailed record?',
                   'تتوفر السيرة التفصيلية على https://ahusam.me/details.html',
                   'The detailed record is at https://ahusam.me/details-en.html')]
    return []

for lang in ('ar','en'):
    en=lang=='en'; side=1 if en else 0; t=ui[lang]; detail='details-en.html' if en else 'details.html'
    built=[]
    for tid,group,qa,da,qe,de,searcha,se,ci,mi,special in topics:
        question=qe if en else qa; desc=de if en else da
        cases=[]
        for j in ci:
            c=k['cases'][j]
            cases.append(dict(kind='case',id=c[0],title=c[8 if en else 7],organisation=c[2 if en else 1],status=c[6 if en else 5],text=professional_copy(c[10 if en else 9]),evidence=ev(j)))
        met=[]
        for j in mi:
            m=k['metrics'][j]
            met.append(dict(kind='metric',id=m['id'],value=m['value'],title=m[lang],text=metric_copy(m,lang),evidence=[m['source']]))
        blocks=cases+met
        if special=='education':
            blocks += [dict(kind='education',title=r[side],text=r[side+2]) for r in [k['education'][2],k['education'][0],k['education'][1],k['education'][3]]]
        if special=='initiatives':
            blocks += [dict(kind='project',title=r[0],organisation=r[2 if en else 1],text=professional_copy(r[4 if en else 3])) for r in k['portfolio'][:5]]
        if special=='personal':
            values=[('الجنسية' if not en else 'Nationality',person['nationality_en' if en else 'nationality_ar'],None),
                    ('تاريخ الميلاد' if not en else 'Date of birth',person['birth_en' if en else 'birth_ar'],None),
                    ('الجوال' if not en else 'Phone',person['phone'],'tel:'+person['phone']),
                    ('الموقع' if not en else 'Location',person['location_en' if en else 'location_ar'],None)]
            status=person['marital_status_en' if en else 'marital_status_ar']
            if status:
                values.append(('الحالة الاجتماعية' if not en else 'Marital status',status,None))
            blocks.append(dict(kind='personal',items=[dict(label=x,value=y,href=z) for x,y,z in values]))
        if special=='contact':
            blocks.append(dict(kind='contact',email=email))
            blocks.append(dict(kind='personal',items=[
                dict(label='الجوال' if not en else 'Phone',value=person['phone'],href='tel:'+person['phone']),
                dict(label='الموقع' if not en else 'Location',value=person['location_en' if en else 'location_ar'],href=None)]))

        if special=='about':
            blocks=[]
        if special=='personal':
            body='بيانات التعريف والتواصل، إلى جانب الملف المهني والخبرات.' if not en else 'Personal and contact details alongside the professional record.'
        elif special=='education':
            body='Studying Hadith and its Sciences at Omdurman Islamic University (Department of Hadith, Faculty of Da’wah and Fundamentals of Religion) and two MBA specialisations at IBAS; bachelor’s degree completed.' if en else 'يدرس ماجستير الحديث الشريف وعلومه في قسم الحديث، كلية الدعوة وأصول الدين بجامعة أم درمان الإسلامية، وبرنامجَي ماجستير إدارة الأعمال في الذكاء الاصطناعي والتحول الرقمي لدى IBAS، إلى جانب بكالوريوس مكتمل من الجامعة الإسلامية بالمدينة المنورة.'
        elif special=='numbers':
            body='These indicators illustrate the range of systems and programmes associated with his work, with each figure reflecting its stated scope.' if en else 'تُظهر المؤشرات اتساع نطاق التطبيقات والبرامج التي شارك في بنائها وتشغيلها، مع اختلاف طبيعة كل رقم.'
        elif special=='initiatives':
            body='His current development work includes tools for Quran circles and competitions and a shared foundation for building related systems.' if en else 'تشمل أعماله قيد التطوير أدوات لحلقات القرآن والمسابقات، وأساسًا مشتركًا لبناء الأنظمة المتقاربة.'
        elif special=='contact':
            body='For professional enquiries, please use the email address below.' if en else 'للتواصل بشأن الفرص المهنية والتعاون، استخدم البريد التالي.'
        else:
            body=topic_answers.get(tid, ('', ''))[int(en)]
        sources=list(dict.fromkeys(a for b in blocks for a in b.get('evidence',[])))
        if special=='about':sources=['E01','E06','E03']
        elif special=='education':sources=['E15','E35','E14']
        elif special=='initiatives':sources=['E13']
        sources=[x for x in sources if any(z['id']==x for z in k['sources'])]
        followups=topic_followups(tid,en)
        if tid=='about':
            followups=[dict(question=t[4] if en else t[2],topic_id=t[0])
                       for t in topics if t[0] in ('haram','muzn','qari','education','methods')]
        built.append(dict(id=tid,group=group,question=question,description=desc,search=se if en else searcha,body=body,blocks=blocks,sources=sources,followups=followups))
    menu=[]
    for g,title in enumerate(t['group']):
        entries=[]
        for item in built:
            if item['group']!=g:continue
            icon='✦' if g==0 else ('↗' if g==1 else '◌')
            entries.append('<button type="button" class="conversation-item" data-topic="'+h(item['id'])+'" aria-current="false"><span class="item-symbol" aria-hidden="true">'+icon+'</span><span class="item-text"><strong>'+h(item['question'])+'</strong><small>'+h(item['description'])+'</small></span></button>')
        menu.append('<div class="menu-group"><p class="group-title">'+h(title)+'</p>'+''.join(entries)+'</div>')
    payload=dict(lang=lang,detail=detail,ui=t,topics=built)
    json_data=json.dumps(payload,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('>','\\u003e').replace('&','\\u0026')
    page="""<!doctype html><html lang="__LANG__" dir="__DIR__"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#141617"><meta name="description" content="__META__">
<title>__TITLE__</title><link rel="canonical" href="__CANONICAL__">
<link rel="alternate" hreflang="ar" href="https://ahusam.me/"><link rel="alternate" hreflang="en" href="https://ahusam.me/index-en.html">
<meta property="og:type" content="profile"><meta property="og:site_name" content="AHUSAM"><meta property="og:title" content="__TITLE__"><meta property="og:description" content="__META__">
<link rel="stylesheet" href="assets/chat-shell.css?v=12"><script defer src="assets/chat-shell.js?v=13"></script>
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
<div class="compose-wrapper"><form id="compose-form" class="compose-form"><label class="sr-only" for="compose-input">__PROMPT__</label><textarea id="compose-input" rows="1" maxlength="900" placeholder="__PROMPT__" aria-label="__PROMPT__"></textarea><button type="submit" class="compose-send" id="compose-send" aria-label="__SEND__">↑</button></form><p class="compose-hint">__NOTE__</p></div>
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
<noscript><style>.site-shell{display:none}body{overflow:auto}</style><div class="no-script"><h2>__IDENTITY__</h2><p>__NOJS__</p><a href="__DETAIL__">__FULL__</a> · <a href="mailto:__EMAIL__">__EMAIL__</a>__NO_SCRIPT_CONTENT__</div></noscript>
</body></html>"""
    person_ld=json.dumps({'@context':'https://schema.org','@type':'Person','name':t['identity'],'url':'https://ahusam.me/','email':email,'telephone':person['phone'],'birthDate':person['date_of_birth'],'description':k['identity'][lang]},ensure_ascii=False).replace('<','\\u003c')
    fallback=''.join('<section><h2>'+h(i['question'])+'</h2><p>'+h(i['body'])+'</p></section>' for i in built)
    changes={
    '__LANG__':lang,'__DIR__':'ltr' if en else 'rtl','__META__':h(k['identity'][lang]),'__TITLE__':h(t['identity']+' | '+t['brand']),
    '__CANONICAL__':'https://ahusam.me/index-en.html' if en else 'https://ahusam.me/',
    '__PERSON_JSON__':person_ld,'__SKIP__':'Skip to conversation' if en else 'الانتقال إلى المحادثة',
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
    '__PREVIEW_LABEL__':'Document preview' if en else 'معاينة السيرة الكاملة',
    '__OPEN_OUTSIDE__':'Open in new tab' if en else 'فتح في نافذة جديدة',
    '__CLOSE_PREVIEW__':'Close document and return to chat' if en else 'إغلاق الملف والعودة إلى المحادثة',
    '__NOJS__':h(t['noJS']),'__NO_SCRIPT_CONTENT__':fallback
    }
    for key,val in changes.items():page=page.replace(key,val)
    assert '__' not in page, 'Unreplaced placeholder'
    (root/('index-en.html' if en else 'index.html')).write_text(page,encoding='utf-8')
print('Chat home built, Arabic and English; all topics derived from knowledge.json')

