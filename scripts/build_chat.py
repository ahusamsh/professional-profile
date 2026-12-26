"""Compose local interview answers from the same localised record used for print."""
def chat_model(k, tr):
    jobs = k['employment']
    h, m = jobs['haram'], jobs['muzn']
    cases = {c['id']: c for c in k['cases']}
    metrics = {r['id']: r for r in k['metrics']}
    skills = {s['id']: s['text'] for s in k['disciplines']}
    public, lang = k['public_contact'], k['lang']
    def job(j):
        since = j['since'].replace('Since ', 'since ')
        return tr(f"يعمل في {j['org']} {since}، ومسمّاه الحالي «{j['role']}».",
                  f"He has worked with {j['org']} {since}. His current title is {j['role']}.")
    def case(key, detail=False):
        row = cases[key]
        return (row['text'] + (' ' + row['detail'] if detail else '')).strip()
    def named(key, detail=False):
        return cases[key]['title']+' — '+case(key,detail)
    def figures(*keys):
        return ' '.join(metrics['M'+str(key)]['description'] for key in keys)
    def exam_periods():
        columns = [metrics['M'+str(i)]['value'] for i in (18,19,20)]
        rows = []
        for period, (candidates,attended,passed) in zip(('1446','2026'),zip(*columns)):
            label = tr('الفصل الثاني من عام 1446هـ','the second term of 1446 AH') if period=='1446' else tr('الفصل الأول من عام 2026م','the first term of 2026')
            rows.append(tr(f'في {label} سُجّل {candidates} ترشيحًا، وحضر {attended} طالبًا، ونجح {passed} منهم.',
                           f'In {label}, Muzn recorded {candidates} nominations, {attended} attendances and {passed} passes.'))
        return '\n'.join(rows+[tr('قد يتكرر الطالب بين الفترتين.','Some students may appear in both periods.')])
    def studies(*indices):
        rows = k['education']
        return '\n\n'.join(' — '.join(rows[i][f] for f in ['title','school','status']) for i in indices)
    def cert(i):
        return ' · '.join(filter(None, [k['certs'][i].get(f) for f in ['title','issuer','date']]))
    def detail(key):
        return cases[key]['detail']
    def personal(key):
        return public[key+'_'+lang]
    start = job(h)
    association = job(m)
    titles = start+'\n'+association
    history = start+' '+h['summary']+' '+h['role_summary']+'\n\n'+association+' '+m['summary']+' '+m['role_summary']
    foundation = case('16')+' '+case('17')
    muzn_systems = case('08')+' '+case('02')
    strengths = tr('أبرز نقاط قوته الجمع بين فهم الاحتياجات المؤسسية والتحليل المنهجي للأنظمة والعمليات. ويترجم ذلك إلى حلول قابلة للتطبيق، مع مراعاة جودة البيانات واستمرارية التشغيل وتطوير الإجراءات.',
                   'His key strength is combining organisational understanding with systematic analysis of systems and processes. He translates that understanding into practical solutions, with attention to data quality, operational continuity and process improvement.')
    # Format achievements as scoped entries so that noun phrases retain their context.
    def entries(*rows):
        return '\n'.join('• '+entry for entry in rows)
    mosque_work = start+'\n'+entries(case('01')+' '+figures(36,38),case('14'),case('15'))+'\n\n'+k['continuity']
    summary = tr('تأسيس قسمَي الاختبارات والإجازات وتنظيم إجراءات العمل فيهما.',
                 'Establishment of the Examinations and Ijazah Departments and their operating procedures.')
    work = mosque_work+'\n\n'+association+'\n'+entries(summary,muzn_systems)
    intro = tr('من أبرز أعماله '+case('01'), 'His contributions include the '+case('01')[:1].lower()+case('01')[1:])
    overview = k['name']+'\n'+start+' '+intro+' '+k['continuity']+'\n\n'+association+' '+tr('ومن أعماله فيها '+summary,'His work includes the '+summary[:1].lower()+summary[1:])
    pilots = tr('من المشروعات قيد التطوير والاختبار','Projects in development and testing')+'\n'+entries(
        named('20'),*(j['title']+' — '+j['text'] for j in k['projects'][:2]))
    outcomes = tr('في حلقات المسجد النبوي، يستطيع فريق الاختبارات تتبّع الترشيح حتى إصدار الشهادة، ويستطيع المشرف مراجعة ملاحظته وردّ المعلّم عليها في سجل واحد.',
                  'At the Prophet’s Mosque, exam teams can trace a nomination through to certification. Supervisors can review their observation and the teacher’s response in one record.')
    a = {
        'identity':tr('أنا مساعد السيرة المهنية لعبدالرحمن حسام الدين. أختار الإجابة من معلومات سيرته المنشورة وأراعي سياق السؤال السابق. تعمل المحادثة على جهازك، ولا تتصل بنموذج خارجي.',
                      'I’m Abdelrahman’s CV assistant. I select answers from his published profile and use your previous question for context. The chat runs on your device without calling an external model.'),
        'source':tr('مصدر إجاباتي هو السيرة المهنية المنشورة لعبدالرحمن حسام الدين. تستند أرقام العمل إلى ملخّصات السجلات والتقارير التي اعتمدها. تبقى السجلات الأصلية وبيانات الأفراد خاصة.',
                    'My answers come from Abdelrahman’s published CV. The figures are based on his approved summaries of records and reports. The underlying records and personal data remain private.'),
        'hello':tr('أهلًا بك. يمكنني الإجابة عن خبرات عبدالرحمن ومشروعاته ومؤهلاته. ما الذي تودّ معرفته؟','Welcome. I can answer questions about Abdelrahman’s experience, projects and education. What would you like to know?'),
        'thanks':tr('على الرحب والسعة.','You’re welcome.'),
        'outcomes':outcomes+'\n\n'+figures(36,38,41)+'\n\n'+k['continuity'],
        'about': overview,
        'intro': titles, 'current': history,
        'scope': history, 'career': history+'\n\n'+named('05'), 'since': start+' '+h['summary'],
        'numbers': work, 'haram': mosque_work+'\n\n'+h['role_summary'],
        'data': figures(35), 'volume': figures(35,36)+'\n\n'+figures(39,40,41)+' '+k['limits'],
        'exam': case('01',True)+'\n\n'+figures(36,37,38), 'cohorts': figures(37,38),
        'term': figures(37), 'refresher': figures(38), 'attendance': case('14')+' '+figures(39),
        'progress': detail('14')+' '+figures(40), 'supervision': case('15')+' '+figures(41),
        'adoption': case('04',True), 'ongoing': case('01')+' '+case('14')+' '+case('15')+'\n\n'+k['continuity'],
        'continuity': k['continuity'], 'initiatives': pilots,
        'allProjects': tr('أنظمة الاختبارات والتحضير والحصاد التعليمي والزيارات الإشرافية في حلقات المسجد النبوي.','Examinations, teacher attendance, learning progress and supervisory visits at the Prophet’s Mosque.')+' '+k['continuity']+'\n\n'+pilots, 'assistant': case('20',True),
        'ai':tr('في مشروع HalaqatAI، يحدّد عبدالرحمن السجلات التي يمكن للمساعد الرجوع إليها، ويختبر دقة الإجابة والتزامها بصلاحيات السائل.',
                'For HalaqatAI, Abdelrahman defines which records the assistant may use, then tests answer accuracy and access controls.')+' '+detail('20')+'\n\n'+k['projects'][0]['title']+' — '+k['projects'][0]['text']+' '+tr('المشروع قيد التطوير.','The project is in development.'),
        'original': tr('بناء الأنظمة التعليمية الأصلية واختبارات مزن ونظام قارئ المدينة تمّ دون استخدام الذكاء الاصطناعي، وفق إفادته.',
                       'He reports that the original educational systems, Muzn examinations and Qari Al Madinah systems were developed without AI.')+' '+case('20',True),
        'muzn': association+' '+m['role_summary']+'\n\n'+foundation+'\n\n'+muzn_systems, 'muznSince': association,
        'department': tr('في جمعية مزن للإتقان','At Muzn')+'\n'+foundation, 'muznExam': case('16')+'\n\n'+case('08'), 'ijazah': case('17')+'\n\n'+case('02',True),
        'decision': detail('16'), 'training': case('07',True),
        'workload': exam_periods(),
        'qari': named('03',True), 'finals': tr('تحدّد خطة المسابقة خمسة فروع. لا يتوافر عدد نهائي موثّق للمشاركين أو الفائزين.',
                                             'The competition plan lists five categories. Final participant and winner counts are unavailable.'),
        'other': case('18',True)+'\n\n'+case('13')+' '+case('12'), 'transport':case('18',True),
        'inventory':case('13'), 'meals':case('12'), 'board':named('05',True), 'club':case('06',True)+' '+case('09'),
        'authority':titles+' '+m['role_summary']+'\n\n'+tr('تأسيس قسمَي الاختبارات والإجازات وتنظيم إجراءاتهما ضمن أعماله في مزن. لا توثّق السيرة تعيينه مديرًا لأيٍّ من القسمين أو تفويضه بالتوظيف.', 'His work at Muzn includes establishing both departments and their procedures. The record does not establish a department head appointment or hiring authority.'),
        'directReports':tr('لا يتوافر عدد موثّق للموظفين الذين يرفعون إليه مباشرة. ومن شواهد قيادته لفرق العمل إدارة فريق تنفيذ الملتقى الرمضاني في السودان عام 1439هـ.', 'His direct report count is undocumented. One example of team leadership is his work leading the Ramadan forum team in Sudan in 1439 AH.'),
        'technicalDegree':tr('لا تتضمن المؤهلات الموثّقة درجة في علوم الحاسب أو الهندسة. خبرته التقنية تطبيقية في تحليل النظم وتطويرها ودعم مستخدميها.', 'No computer science or engineering degree is listed. His technical experience includes systems analysis, application development and user support.'),
        'projectSkills':named('03')+'\n'+named('10')+'\n\n'+cert(14),
        'leadership': entries(named('05'),case('06'),named('10'),m['short']+' — '+summary),
        'strengths':strengths, 'skills':tr('تحليل الأعمال والنظم، وتحديد المتطلبات، وتطوير الإجراءات، والتخطيط ودراسة البدائل، وتحليل البيانات وقياس الأداء، ومتابعة التشغيل، وتوظيف الذكاء الاصطناعي في التحول الرقمي.','Business and systems analysis, requirements definition, process improvement, planning and options appraisal, data analysis and performance measurement, operational follow-up, and applied AI for digital transformation.')+'\n\n'+skills['organisation'],
        'weaknesses':tr('لا تتضمن السيرة شواهد محددة تبرر وصف جانب من خبرته بأنه نقطة ضعف. وتحديد جوانب التطوير المهني يتطلب تقييمًا مباشرًا للأداء، لا استنتاجًا من المعلومات غير المذكورة في السيرة.',
            'The CV does not establish a specific professional weakness. Identifying development needs requires a direct assessment of performance, rather than inferring weaknesses from information not included in the CV.'),
        'consulting':k['approach']+'\n\n'+named('19')+'\n'+m['short']+' — '+detail('16'),
        'methods':k['approach']+' '+skills['systems'], 'alternatives':skills['planning']+' '+detail('16'),
        'system':tr('خبرته الموثقة في تحليل النظم وتصميم الإجراءات وبناء التطبيقات وربط البيانات. تقييم مستوى البرمجة في لغة بعينها يتطلب عيّنة عمل تقنية.',
                    'His record covers systems analysis, process design, application development and data integration. Proficiency in a specific programming language needs a technical work sample.'),
        'impact':tr('يتجلى أثر أعماله في تحويل إجراءات الترشيح والاختبار ومراجعة النتائج وإصدار الشهادات إلى دورة عمل مترابطة، وفي استمرار تشغيل الأنظمة التعليمية وتطويرها لأكثر من أربع سنوات. ويضم أرشيف الاختبارات أكثر من 35,000 سجل اختبار، وتجاوز عدد المرشحين في دفعة فصلية واحدة 2,200 مرشح، وأكمل 1,548 طالبًا الاختبارات التنشيطية في جمادى الآخرة 1448هـ. كما توثق سجلات العمل أكثر من 50,000 تحضير للمعلمين و57,000 سجل للحصاد التعليمي و6,000 زيارة إشرافية. هذه مؤشرات فعلية على الاستخدام والاستمرارية وحجم العمليات. أما مقدار التوفير الزمني والمالي تحديدًا فيحتاج إلى أرقام مقارنة مستقلة.',
                    'The impact of his work is evident in an integrated workflow for nominations, examinations, results review and certification, and in educational systems that have remained in operation and development for more than four years. The exam archive contains more than 35,000 exam records; one term cohort exceeded 2,200 candidates, and 1,548 students completed refresher exams in Jumada al-Akhirah 1448 AH. Operational records also document more than 50,000 teacher attendance entries, 57,000 educational progress records and 6,000 supervisory visits. These are concrete indicators of use, continuity and operational scale. Quantifying time or financial savings specifically would require separate comparative figures.'),
        'budget':tr('تشمل خبرته دراسة تكلفة المختبرين وتقارير المخزون والفواتير. لا يتوافر سند لإدارة ميزانية كبيرة أو لشغل منصب مدير مالي.',
                    'His experience includes examiner cost comparisons and stock and invoice reports. The record does not establish budget ownership or a finance director appointment.'),
        'fit':tr('تدعم خبرته في تحليل المتطلبات وتأسيس الأقسام وتشغيل الأنظمة أدوار تطوير الأعمال والتحول الرقمي. ويتطلب تقييم الملاءمة القيادية تحديد الصلاحيات والميزانية وحجم الفريق. لا توثّق السيرة رتبة دولية أو منصب رئيس تنفيذي.',
                 'His requirements, department setup and operations experience supports process improvement and digital transformation work. Leadership fit depends on the role’s authority, budget and team size. No international rank or CEO appointment is documented.'),
        'count':tr('لا يوجد حصر موثّق لعدد المنتجات التي أُطلقت. قد تخص معرّفات متعددة مراحل مختلفة من نظام واحد.',
                  'There is no verified launch count. Multiple application identifiers may represent stages of one system.'),
        'institution':tr('الرقم المنشور في يوليو 2026 لأكثر من 80 ألف دارس يوميًا يخص برامج الحلقات كلها، ولا يُعرف منه عدد مستخدمي تطبيقاته.',
                         'The July 2026 figure of over 80,000 daily learners covers all circle programmes. It does not measure users of his applications.'),
        'plan':tr('هذا عدد ورد في التخطيط، ولا يثبت إشرافه المباشر على هذا العدد من الخاتمين.','This was a planning figure. It does not establish direct supervision of that many learners.'),
        'trainingEffect':tr('توثّق التقارير الحضور والمحتوى، ولا تتضمن قياسًا لأداء الموظفين بعد التدريب.',
                           'Reports document attendance and content. They do not measure subsequent staff performance.'),
        'education':studies(0,1,2,3),'masters':studies(0,1,2),'mba':studies(0,1),'aiDegree':studies(0),
        'digitalDegree':studies(1),'hadith':studies(2),'bachelor':studies(3),
        'graduated':tr('لم تُمنح له درجة ماجستير بعد.','No master’s degree has yet been awarded.')+'\n\n'+studies(0,1,2),
        'certs':'\n'.join(cert(i) for i in [18,19,20,32,23,43,42,17,14,6]), 'edyouHR':cert(0), 'edyouPlanning':cert(17),
        'pmp':cert(14)+'\n'+tr('التدريب موثّق، ولا تتوافر شهادة PMP في السجل.','The training is documented. PMP certification is unverified.'),
        'languages':k['languages'], 'contact':public['email']+'\n'+public['phone'],
        'personal':' · '.join(personal(x) for x in ['location','nationality','birth','marital_status']),
        'evidence':case('01')+' '+figures(36,38)+' '+tr('الأرقام معتمدة من صاحب السيرة. أصول السجلات خاصة.','The figures were supplied by the profile owner. The underlying records are private.'),
        'privacy':tr('المتاح أرقام إجمالية فقط. بيانات الأفراد ومعرّفاتهم وروابط العمل الداخلية خاصة.',
                     'Only aggregate figures are available. Individual records, identifiers and internal links are private.'),
        'unknown':tr('أجيب عن سيرة عبدالرحمن حسام الدين فقط. جرّب سؤالًا عن دوره في الحرم أو مزن، أو عن مشروع أو مؤهل بعينه.','I can answer questions about Abdelrahman’s CV. Try asking about his work at the Prophet’s Mosque or Muzn, a specific project or a qualification.'),
        'full':tr('تصفح السيرة الذاتية','View full CV'), **skills
    }
    a["both"] = strengths+"\n\n"+a["weaknesses"]
    for field in ['location','nationality','birth','marital_status']:
        a[field]=personal(field)
    for i,key in enumerate(['midad','areef','path','core','platform','noor','audio','research']):
        j=k['projects'][i]
        a[key]=j['title']+' · '+tr('قيد التطوير','In development')+'\n'+j['text']
    a['research']+=' '+tr('لا يثبت تطوير الأداة نتائج البحث أو اعتماده.','Tool design does not validate academic findings.')
    a['path']+=' '+tr('لا تتوافر أرقام مؤكدة لرحلات منفّذة أو إيرادات.','No trips or revenues are confirmed.')
    # Curated short answers keep the status of each degree and project explicit.
    brief = {
        'about':k['lead'], 'numbers':k['lead']+' '+k['continuity'],
        'scope':titles,
        'haram':start+' '+case('01'), 'since': start, 'exam':case('01'),
        'ongoing':k['continuity'], 'outcomes':outcomes, 'volume':figures(35,36),
        'muzn':association+' '+summary, 'muznExam':case('08'), 'ijazah':case('02'),
        'skills':a['skills'].split('\n')[0], 'methods':k['approach'],
        'ai':skills['appliedAI'],
        'education':'\n'.join(row['title']+' — '+row['status'] for row in k['education']),
        'leadership':case('05')+' '+case('10'), 'strengths':strengths.split('. ')[0]+'.'
    }
    return dict(lang=lang,answers=a,short=brief,questions=k['questions'],version=k['version'])
