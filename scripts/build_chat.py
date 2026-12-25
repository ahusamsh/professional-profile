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
        'group':tr(['السيرة المهنية','الخبرات والأعمال','معلومات إضافية'],['Professional profile','Experience and service','Further information']),
        'brand':copy('role'), 'new':tr('محادثة جديدة','New conversation'),
        'record':tr('السيرة الكاملة','Full CV'), 'contact':tr('للتواصل','Contact'),
        'lang':tr('English','العربية'), 'assistant':tr('السيرة المهنية','Professional profile'),
        'prompt':tr('اكتب سؤالك عن السيرة','Ask about the CV'),
        'send':tr('إرسال','Send'), 'also':tr('موضوعات ذات صلة','Related topics'),
        'menu':tr('موضوعات المحادثة','Conversation topics'),
        'identity':tr('عبدالرحمن حسام الدين الشيخ','Abdulrahman Husamuddin Al-Sheikh'),
        'link':tr('تفاصيل المشروع','Project details'),
        'unmatched':tr('لا تتضمن السيرة جوابًا عن هذا السؤال.','The CV does not answer this question.'),
        'process':tr('محادثة السيرة','Profile conversation'),
        'noJS':tr('يمكنك قراءة الإجابات أدناه أو تفعيل JavaScript لطرح سؤال.','Read the answers below or enable JavaScript to ask a question.'),
    }
    welcome=''
    # Answers shared by typed questions and follow-up buttons.
    edyou_hr=tr('شهادة إكمال المحتوى التعليمي: الإدارة الاستراتيجية للموارد البشرية (EDYOU، ديسمبر 2026). وهي شهادة إكمال محتوى تعليمي وليست مؤهلًا أكاديميًا أو إثباتًا لساعات معتمدة.','Certificate of completion of learning content: Strategic Human Resource Management (EDYOU, December 2026). It certifies completion of learning content, not an academic award or proof of academic credit.')
    answers={
        'education':study(0,1,2,3)+'\n\n'+edyou_hr, 'edyouHR':edyou_hr, 'masters':study(0,1,2), 'mba':study(0,1),
        'aiDegree':study(0), 'digitalDegree':study(1), 'hadith':study(2), 'bachelor':study(3),
        'current':k['identity']['current_role_'+lang],
        'muznSince':copy('muznEmployment'),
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
        'data':tr('هذه السيرة لا تنشر سجلات الطلاب أو المعلمين أو معرّفاتهم.','This profile does not publish student or teacher records or identifiers.'),
        'workload':tr('سجّل تقريران لقسم الاختبارات في مزن 476 ترشيحًا في الفترة الأولى و439 في الثانية. وبلغ المجموع 915 ترشيحًا و709 حالات حضور و602 حالة نجاح. وقد يُرشّح الطالب في الفترتين.',
                      'Muzn’s two exam reports list 476 nominations in one period and 439 in the other. Together they record 915 nominations, 709 attendances and 602 passes. Students can appear in both periods.'),
        'impact':tr('يربط نظام اختبارات المسجد النبوي الترشيح بالموعد والنتيجة والشهادة. لم يُقَس مقدار الوقت أو التكلفة التي وفرها النظام.','The Prophet’s Mosque exams system links nomination to booking, results and certification. Time and cost savings have not been measured.'),
        'system':tr('في منصة إجازات مزن، ربط طلب الالتحاق بالمقابلة وإسناد الطالب للمجيز ومتابعة التقدّم حتى إصدار الإجازة.','In Muzn Ijazat, he connected applications, interviews, teacher assignment and progress tracking through to certification.'),
        'competition':case(3,11),
        'branches':tr('شملت خطة رمضان 1446هـ خمسة فروع، هي القرآن كاملًا، و15 جزءًا، و5 أجزاء، والكبار، وأجمل تلاوة.','The Ramadan 1446 AH plan listed five categories covering the full Quran, 15 parts, five parts, adults and best recitation.'),
        'finals':tr('بناء نظام فرز النتائج والتقارير. وتوثّق الخطة خمسة فروع، أما أعداد المشاركين النهائية وأسماء الفائزين فلم تُنشر هنا.','He built the results and reporting system. The plan lists five categories. Final participant totals and winners are not available here.'),
        'ai':tr('تطوير واختبار HalaqatAI لاسترجاع معلومات الحلقات من سجلاتها ضمن صلاحيات المستخدم. ويطوّر مداد للبحث بمصادر متعددة.','He developed and tested HalaqatAI to retrieve information from circle records within each user’s access rights. He is developing Midad for research across multiple sources.'),
        'assistant':project(0),'core':project(1),'platform':project(2),'path':project(12),'research':project(11),
        'since':tr('بدأ عمله الإداري في حلقات المسجد النبوي عام 2015 في القبول والتسجيل والاختبارات. وانتقل من تنفيذ الإجراءات إلى تحليلها وتطوير أنظمتها، ويعمل اليوم في شعبة تقنية المعلومات.',
                   'He began in admissions, registration and exams at the Prophet’s Mosque in 2015. He went on to analyse and redesign those workflows and now works in the IT Section.'),
        'nationality':tr('يحمل الجنسيتين السودانية والبريطانية.','He holds Sudanese and British citizenship.'),
        'location':person['location_'+lang], 'birth':person['birth_'+lang], 'family':person['marital_status_'+lang],
        'email':email,'phone':person['phone'],
        'scope':copy('scope'),'board':copy('board'),'portfolio':copy('portfolioOverview'),
        'alternatives':tr('يحدّد معايير المفاضلة قبل دراسة الخيارات، ويقدّر ما يحتاج إليه كل بديل من موارد ووقت، وما يترتّب عليه من كلفة وأثر في جودة الخدمة. ثم يعرض أسباب الترجيح والقيود التي قد تؤثّر في التنفيذ.',
                          'He establishes the criteria for a decision, then evaluates the resources, time, cost and service implications of each option. He sets out the reasons for his recommendation and the constraints on implementation.'),
        'team':tr('تشمل خبرته توزيع المسؤوليات بين فرق العمل، وتنسيق أعمال اللجان، ووضع خطط التنفيذ ومتابعتها، وإعداد العاملين لتولّي مهامهم.',
                  'His management experience covers assigning responsibilities, coordinating committees, overseeing implementation plans and preparing staff for their duties.'),
        'requirements':tr('يحدّد الغرض من الإجراء والجهة المخوّلة باتخاذ القرار، ثم يبيّن شروط الاعتماد والبيانات اللازمة لكل مرحلة. ويصوغ هذه الأحكام في متطلبات يمكن التحقّق منها عند اختبار النظام.',
                          'He identifies the purpose of a procedure and who has authority to decide. He defines the conditions for approval and the information required at each stage, then translates these rules into requirements that can be tested.'),
        'intro':k['identity'][lang],
    }
    for key, response in profile['skillAnswers'].items():
        answers[key]=response[side]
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
    add('about',0,('نبذة مهنية','Professional biography'),('الاختصاص والمسؤوليات','Expertise and responsibilities'),
        copy('overview')+'\n\n'+copy('brief'),
        [go('skills'),go('consulting'),go('methods'),go('career'),go('education')],sources=['E01','E02','E06','E14'])
    add('skills',0,('المهارات المهنية','Professional skills'),('تصميم المسارات الرقمية وتوظيف الذكاء الاصطناعي','Digital workflow design and applied AI'),
        copy('skillsSummary'),[ask(row[0],row[1],row[2]) for row in profile['disciplines']],sources=['E01','E02','E03','E31','E33'])
    add('consulting',0,('الاختصاص الاستشاري','Advisory work'),('اختيار ما يستحق الرقمنة أو الأتمتة','Choosing what to digitise or automate'),
        copy('consulting'),[ask('alternatives','منهج المفاضلة بين البدائل','Appraisal of options'),ask('organisation','توزيع الاختصاصات والصلاحيات','Responsibilities and authority'),go('methods')],sources=['E02','E03','E33'])
    add('methods',0,('منهج تحليل الأعمال','Approach to business analysis'),('من الإجراء إلى التطبيق وقياسه','From workflow to implementation and measurement'),
        copy('methods'),[ask('requirements','صياغة متطلبات النظام','Defining system requirements'),ask('performance','قياس الأداء','Performance measurement'),ask('transport','مثال من تحليل بيانات النقل','Example from transport analysis')],sources=['E01','E02','E31'])
    add('career',0,('المسار المهني','Career history'),('المسؤوليات والعضويات','Appointments and board service'),
        copy('career'),[go('haram'),go('muzn'),ask('board','عضوية مجلس الإدارة','Board membership'),go('qari')],sources=['E06','E14','E15','E29'])
    add('education',0,('المؤهلات العلمية','Education'),('الدراسات العليا والدرجة الجامعية','Postgraduate and undergraduate studies'),
        answers['education'],[ask('mba','الدراسة في سويسرا','Studies in Switzerland'),ask('hadith','الدراسات العليا في الحديث','Postgraduate studies in Hadith'),ask('bachelor','الدرجة الجامعية','Undergraduate degree'),ask('edyouHR','شهادة الإدارة الاستراتيجية للموارد البشرية','Strategic Human Resource Management certificate')],sources=['E15','E35','E14'])
    add('haram',1,('حلقات المسجد النبوي','Prophet’s Mosque'),('شعبة تقنية المعلومات','Information Technology Section'),
        answers['current']+' '+tr('وسبق له العمل في القبول والتسجيل وتنسيق الاختبارات وإعداد مواد التدريب.',
                                  'He previously worked in admissions, registration, examination coordination and the preparation of training materials.'),
        [ask('mosqueExam','نظام الاختبارات','Examination system'),ask('supervision','نظام المتابعة','Supervision records'),ask('since','بداية المسار الإداري','Early career')],[1,4])
    add('muzn',1,('جمعية مزن للإتقان','Muzn Association'),('تأسيس الأقسام وتطوير نظم العمل','Departmental and systems development'),
        tr('أسّس قسمي الإجازات والاختبارات في جمعية مزن للإتقان، وتولّى تنظيم العمل فيهما وتطوير أنظمتهما. وشملت مسؤولياته إعداد الخطط ودراسة بدائل التنفيذ وتنسيق تأهيل المختبرين.',
           'He established the Ijazah and Examinations departments at Muzn, defined their procedures and developed their systems. His responsibilities included planning, assessing operating options and coordinating examiner training.'),
        [ask('muznSince','متى بدأ العمل في مزن؟','When did he start at Muzn?'),ask('decision','تخطيط الاختبارات','Examination planning'),ask('workload','إحصاءات الاختبارات','Examination statistics'),ask('training','التدريب والتأهيل','Training and staff development')],[2,8,7])
    add('qari',1,('مسابقة قارئ المدينة','Qari Al Madinah'),('التخطيط وتنسيق أعمال اللجان','Planning and committee coordination'),
        tr('شارك في تخطيط المسابقة وتنفيذها وتنسيق أعمال الأمانة العامة واللجان، وتطوير النظام الإلكتروني لإدارة مراحلها وإصدار نتائجها.',
           'He helped plan and administer the competition, coordinated the work of the secretariat and committees, and developed the system for managing the competition and publishing its results.'),
        [ask('branches','فروع المسابقة','Competition categories'),ask('competition','تنظيم اللجان','Committee structure'),go('numbers')],[3])
    add('other',1,('مجالات التطبيق','Fields of application'),('الإدارة والنقل والمخزون والتوزيع','Administration, transport and logistics'),
        copy('scope'),[ask('transport','تحليل بيانات النقل','Transport analysis'),ask('inventory','الرقابة على المخزون','Stock control'),ask('meals','توثيق التوزيع','Delivery verification')],[13,12,5,6,9,10,11])
    add('numbers',1,('الأعمال والنتائج','Selected work and results'),('التأسيس الإداري والأنظمة','Founding departments and building systems'),
        copy('portfolioOverview'),
        [ask('workload','ترشيحات الاختبارات','Exam nominations'),ask('transport','نظام النقل التعليمي','Student transport system'),ask('impact','قياس الأثر','Impact measurement')],[8,1])
    projects=add('initiatives',1,('المشروعات قيد التطوير','Projects in development'),('الأنظمة وتطبيقات الذكاء الاصطناعي','Information systems and AI'),
        tr('تشمل مشروعاته قيد التطوير تطبيقات الذكاء الاصطناعي في استرجاع المعرفة المؤسسية، وأنظمة إدارة الصلاحيات وتبادل البيانات، ومنصّات للتعليم والبحث.',
           'His current development work includes AI applications for institutional knowledge retrieval, systems for access management and data exchange, and platforms for education and research.'),
        [ask('assistant','HalaqatAI','HalaqatAI'),ask('core','الخدمات المشتركة للأنظمة','Shared system services'),ask('path','مبادرة درب','Darb'),ask('research','أدوات البحث والتقويم','Research and assessment')],sources=['E13','E19','E32','E34'])
    for i in (2,3,4,6,7,12):
        r=k['portfolio'][i]
        projects.append(dict(kind='project',title=k['portfolio_titles_en'][i] if en else r[0],organisation=r[side+1],text=project(i)))
    personal=add('personal',2,('البيانات الشخصية','Personal details'),('الإقامة والجنسية وسنة الميلاد','Location, citizenship and birth year'),
        tr('يقيم في المدينة المنورة بالمملكة العربية السعودية. يحمل الجنسيتين السودانية والبريطانية، ومن مواليد 1995م / 1416هـ. متزوج وله ثلاثة أطفال.',
           'He lives in Madinah, Saudi Arabia, and holds Sudanese and British citizenship. Born in 1995 (1416 AH), he is married and has three children.'),
        [go('contact'),go('about')])
    facts=[('الجنسية','Nationality','nationality'),('سنة الميلاد','Year of birth','birth'),('الجوال','Phone','phone'),('الإقامة','Based in','location'),('الحالة الاجتماعية','Family','marital_status')]
    personal.append(dict(kind='personal',items=[dict(label=tr(a,b),value=person['phone'] if key=='phone' else person[key+'_'+lang],href='tel:'+person['phone'] if key=='phone' else None) for a,b,key in facts]))
    add('contact',2,('للتواصل','Contact'),('الجوال والبريد','Phone and email'),
        email+'\n'+person['phone'],[go('career'),go('personal')])
    editorial = json.loads("{\"about\":[\"نبذة\",\"Overview\",\"\",\"\",\"يعمل في حلقات المسجد النبوي منذ 2015. بناء نظام الاختبارات المستخدم منذ 2022، وتطوير أدوات تحضير المعلّمين والمتابعة والإشراف.\",\"He has worked with the Prophet’s Mosque Quran circles since 2015. He built their examination system, in use since 2022, and developed teacher attendance and supervision tools.\"],\"skills\":[\"المهارات\",\"Skills\",\"\",\"\",\"بناء أنظمة للتسجيل والتحضير والاختبارات، وتطوير أدوات للبحث واسترجاع المعلومات بالذكاء الاصطناعي.\",\"He built registration, attendance and examination systems and developed AI tools for research and information retrieval.\"],\"consulting\":[\"تصميم الأنظمة\",\"Systems design\",\"\",\"\",\"في نظام اختبارات المسجد النبوي، ربط الترشيح والاعتماد بحجز الموعد. ثم جمع الدرجات والنتائج والشهادات في النظام نفسه.\",\"For the Prophet’s Mosque examinations system, he connected nomination and approval with booking. He brought marks, results and certificates into the same system.\"],\"methods\":[\"تحليل الإجراءات\",\"Process analysis\",\"\",\"\",\"في النقل التعليمي، ربط تسجيل الطالب بالحافلة والتحضير اليومي. وأتاح للمشرف الرجوع من التقرير إلى سجلات الحضور.\",\"In student transport, he linked enrolment to bus assignments and daily attendance. Supervisors can trace reports back to the attendance records.\"],\"career\":[\"المسار المهني\",\"Career\",\"\",\"\",\"بدأ في القبول والتسجيل بحلقات المسجد النبوي عام 2015، ثم تولّى تنسيق الاختبارات. يعمل حاليًا في شعبة تقنية المعلومات.\",\"He began in admissions and registration for the Prophet’s Mosque Quran circles in 2015, then coordinated exams. He now works in the IT section.\"],\"education\":[\"المؤهلات\",\"Education\",\"\",\"\"],\"haram\":[\"حلقات المسجد النبوي\",\"Prophet’s Mosque Quran circles\",\"الاختبارات والتحضير\",\"Exams and attendance\",\"بناء نظام الاختبارات المستخدم منذ 2022، من ترشيح الطالب إلى إصدار شهادته، وتطوير تطبيق دخول المعلم والتحضير برمز QR.\",\"He built the examination system in use since 2022, from nominating students to issuing certificates. He also developed teacher sign-in and QR attendance.\"],\"muzn\":[\"جمعية مزن للإتقان\",\"Muzn Association\",\"الإجازات والاختبارات\",\"Recitation certification and exams\",\"تأسيس قسم الاختبارات وقسم الإجازات، وتطوير منصة إجازات مزن ونظام مستقل لتسجيل درجات الاختبارات وتدقيقها وإصدار نتائجها.\",\"He founded the Examinations and Ijazah departments. He developed the Muzn Ijazat platform and a separate system for entering and reviewing marks and publishing results.\"],\"qari\":[\"مسابقة قارئ المدينة\",\"Qari Al Madinah\",\"\",\"\",\"بناء نظام التسجيل والتصفيات والتحكيم واحتساب نتائج الفروع الخمسة.\",\"He built the registration, qualifying, judging and scoring system for the competition’s five categories.\"],\"other\":[\"النقل والمخزون والتوزيع\",\"Transport, inventory and distribution\",\"\",\"\",\"بناء تطبيقَي النقل والتحضير وربطهما بتسجيل الطلاب والحافلات. وطوّر نظامًا لتوثيق تسليم الوجبات وآخر يربط الجرد اليومي بالفواتير.\",\"He built the transport and attendance apps and linked them to student registration and bus assignments. He also built a meal delivery verification system and another connecting stock counts and invoices.\"],\"numbers\":[\"أعمال مختارة\",\"Selected work\",\"\",\"\"],\"initiatives\":[\"مشروعات قيد التطوير\",\"Projects in development\",\"\",\"\",\"تطوير واختبار HalaqatAI لاسترجاع معلومات الحلقات وفق الصلاحيات. ويطوّر مداد للبحث، وعريف مشروعه التجاري الذي يستخدم الذكاء الاصطناعي.\",\"He developed and tested HalaqatAI for authorised access to circle records. He is developing Midad for research and Areef, his commercial project that uses AI.\"],\"personal\":[\"البيانات الشخصية\",\"Personal details\",\"\",\"\"],\"contact\":[\"للتواصل\",\"Contact\",\"\",\"\"]}")
    for item in built:
        copy_row=editorial[item['id']]
        item['question']=copy_row[side]
        item['description']=copy_row[2+side]
        if len(copy_row)>4:
            item['body']=copy_row[4+side]
        if item['id'] in ('about','career'):
            item['body'] += '\n\n' + copy('muznEmployment')
        elif item['id']=='muzn':
            item['body'] = copy('muznEmployment') + '\n\n' + item['body']
    selected=next(item for item in built if item['id']=='numbers')
    built.remove(selected)
    built.insert(next(i for i,item in enumerate(built) if item['id']=='muzn'),selected)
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
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#14243B"><meta name="description" content="__META__">
<title>__TITLE__</title><link rel="canonical" href="__CANONICAL__">
<link rel="alternate" hreflang="ar" href="https://ahusam.me/"><link rel="alternate" hreflang="en" href="https://ahusam.me/index-en.html">
<meta property="og:type" content="profile"><meta property="og:site_name" content="AHUSAM"><meta property="og:title" content="__TITLE__"><meta property="og:description" content="__META__">
<link rel="stylesheet" href="assets/chat-shell.css?v=19"><link rel="stylesheet" href="assets/identity.css?v=3"><script defer src="assets/chat-shell.js?v=26"></script>
<script type="application/ld+json">__PERSON_JSON__</script></head>
<body class="chat-home"><a class="skip-link" href="#main">__SKIP__</a>
<div class="site-shell">
<aside class="sidebar" id="sidebar" aria-label="__MENU_LABEL__">
<div class="brand-block"><a class="brand thuluth-brand" href="__HOME__"><img src="assets/identity-signature.png" alt="__IDENTITY__" width="2096" height="380"></a></div>
<a href="#main" class="new-session"><span aria-hidden="true">＋</span>__NEW__</a>
<div class="sidebar-scroll">__MENU__</div>
<div class="sidebar-footer"><a class="full-record" href="__DETAIL__">__RECORD__ <span aria-hidden="true">↗</span></a></div>
</aside>
<div id="scrim" class="scrim" hidden></div>
<main id="main" class="workspace"><header class="workspace-header">
<div class="header-start"><button class="menu-toggle" type="button" id="menu-toggle" aria-expanded="true" aria-controls="sidebar" aria-label="__MENU_LABEL__" title="__MENU_LABEL__"><span aria-hidden="true">☰</span></button><a class="identity-masthead" href="__HOME__"><img class="identity-signature" src="assets/identity-signature.png" alt="__IDENTITY__" width="2096" height="380"></a></div>
<div class="header-actions"><a id="language-link" href="__ALT_HOME__" lang="__ALT_LANG__">__LANG_LABEL__</a><div class="header-provider-links"><a class="header-provider" href="/g/" aria-label="ChatGPT" title="ChatGPT"><img src="assets/openai.svg" alt="" width="18" height="18"></a><a class="header-provider" href="/c/" aria-label="Claude" title="Claude"><img src="assets/claude.svg" alt="" width="18" height="18"></a></div><a href="__DETAIL__#contact" class="email-action">__CONTACT__</a></div></header>
<section class="chat-scroll" id="chat-scroll" tabindex="-1" aria-label="__PROCESS__"><div class="chat-inner">

<div class="topic-heading"><h1 id="topic-heading">__WELCOME_TOPIC__</h1><p id="topic-summary">__WELCOME_DESC__</p></div>
<div id="thread-messages" class="thread-messages" aria-live="polite" aria-relevant="additions"></div>
<div class="related-threads"><h2>__ALSO__</h2><div id="related-list" class="related-list"></div></div>
</div></section>
<div class="compose-wrapper"><p class="compose-privacy" id="compose-privacy">__COMPOSE_PRIVACY__</p><form id="compose-form" class="compose-form"><label class="sr-only" for="compose-input">__PROMPT__</label><textarea id="compose-input" rows="1" maxlength="900" placeholder="__PROMPT__" aria-label="__PROMPT__" aria-describedby="compose-privacy"></textarea><button type="submit" class="compose-send" id="compose-send" aria-label="__SEND__">↑</button></form></div>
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
    '__COMPOSE_PRIVACY__':h(tr('الأسئلة غير الموجودة في السيرة قد تُرسل للنموذج المحلي أو إلى OpenAI. لا تدخل بيانات خاصة.','Questions not answered by the CV may be sent to the local model or OpenAI. Do not enter private information.')),'__CONTACT__':h(t['contact']),'__EMAIL__':email,'__PROCESS__':h(t['process']),
    '__WELCOME_DESC__':h(tr('التحول الرقمي وتوظيف الذكاء الاصطناعي · حلقات المسجد النبوي منذ 2015','Digital transformation and applied AI · Prophet’s Mosque Quran circles since 2015')),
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

