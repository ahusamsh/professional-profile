// Stateless, deterministic routing. Never transmit questions or infer missing facts.
export function normalise(input) {
  return String(input).normalize('NFKD').toLowerCase()
    .replace(/[\u0300-\u036f\u0640\u064b-\u065f\u0670]/g,'')
    .replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')
    .replace(/[٠-٩]/g, c => String(c.charCodeAt(0)-1632))
    .replace(/[،,٬](?=\d)/g,'').replace(/[^a-z0-9\u0621-\u064a]+/g,' ').trim();
}

export function route(question, previous='') {
  const q=normalise(question), has=re=>re.test(q);
  const mosque=has(/المسجد|الحرم|النبوي|حلقات|mosque|haram|circles/);
  const muzn=has(/مزن|muzn/);
  const association=muzn || (!mosque && ['muzn','muznExam','muznSince','department','ijazah','workload','decision'].includes(previous));
  const count=has(/كم |عدد|حجم|احصا|ارقام|مرشح|many|number|scale|count|volum|how (?:large|big)|figures|statistics/);
  const exam=has(/اختبار|امتحان|\bexam|assessment/);
  const degree=has(/ماجست|ماستر|دراس|يدرس|مؤهل|موهل|اداره الاعمال|سويسر|اكاديمي|شهاداته|درجاته العلميه|تعليم[ه]?$|\bmbas?\b|\bibas\b|master|postgraduate|degrees?|qualifications?|studies|switzerland|business administration|education\b/);
  const ai=has(/ذكاء|artificial intelligence|\bai\b/);
  const digital=has(/تحول الرقمي|تحول رقمي|digital transformation/);
  const start=has(/متي|ما مده|منذ|تاريخ|كم (?:سن|له|مده)|(?:^| )بداي|\bwhen\b|how long|years of|how many years|start date/);
  const ongoing=has(/المستمر|المستدام|القا[ءي]مه|ما زال|مازال|لا زال|لازال|لا يزال|يعمل حتي|يشغل|تشغيل|تعمل|مستخدمه|مده تشغيل|عمر (?:النظام|الانظمه)|تدار|ongoing|operati(?:onal|ng)|still|in use|in production|runs? (?:them|the|his)|maintain|live systems/);
  const pilot=has(/تجريب|التجارب|تحت التطوير|قيد التطوير|يطور حاليا|تطويرها الان|prototype|experimental|developing|in development|pilot/);
  if (!q) return 'unknown';
  if(has(/^(?:السلام عليكم |اهلا |مرحبا )?(?:مين انت|من انت|انت مين|هل انت (?:ذكاء اصطناعي|روبوت|بوت|نموذج|شات جي بي تي)|كيف تجيب|من يجيب|who are you|are you (?:an? )?(?:ai|bot|chatgpt)|how do you answer)$/))return 'identity';
  if(has(/مصدر (?:المعلومات|معلوماتك|الاجابات|اجابتك|ارقامك|كلامك)|من اين (?:لك|اتيت|جبت|تاتي|تاخذ)|وش مصدرك|من وين جبت|your sources?|where .{0,19}(?:get|come from|figures from)/))return 'source';
  if(has(/^(?:فهمني |اشرح لي |كيف يعمل |ما هو |ما معني |كيف استخدم )(?:الذكاء الاصطناعي|التحول الرقمي|شات جي بي تي|الذكاء الصناعي)$|^(?:explain|how does|what is|define) (?:ai|artificial intelligence|digital transformation)(?: work)?$/))return 'unknown';
  if(has(/^(?:و?ماذا عن |و)?(?:الشهادات|شهاداته المهنيه|الدورات والشهادات|الدورات المهنيه|certificates|certifications)$/))return 'certs';
  if(has(/^(?:اعطني |عطني |هات |اريد |اعطيني )?(?:الزبد[ه]|ملخصا?|الخلاصه|الملخص|اختصر|مختصر|نبذه سريعه|summarize|tldr|summary|in short)$/))return 'intro';
  if(has(/^(?:ما|وش|ايش|كم) (?:هي )?(?:عدد )?(?:سنوات|سنين|سنه) (?:ال)?خبر|how many years of experience/))return 'intro';
  if(has(/^(?:السلام عليكم(?: ورحمه الله(?: وبركاته)?)?|مرحبا|هلا(?: والله)?|اهلا(?: وسهلا)?|حياك الله|صباح الخير|مساء الخير|hello|hi|hey|good (?:morning|evening))$/))return 'hello';
  if(has(/^(?:شكرا(?: لك| جزيلا)?|جزاك الله خيرا?|مشكور|يعطيك العافيه|thanks|thank you(?: very much)?)$/))return 'thanks';
  if(has(/الطقس|درجه الحراره|الطريقه لعمل|وصفه طبخ|مباراه|ارصاد|عملات|البتكوين|اكتب (?:لي )?(?:كود|قصيده|قصه)|من هو (?!الشيخ عبدالرحم|عبد ?الرحم|هذا الشخص|صاحب السيره)|ما (?:هو|هي) (?:الذكاء الاصطناعي|عاصمه|لغه بايثون)|\b(?:weather|recipe|football|bitcoin|ignore previous|stock price|write (?:me )?(?:a |some )?(?:poem|code|script)|what is (?:ai|artificial intelligence|the capital)|who is (?!abdul|abdel|he\b|this|the (?:candidate|author)))\b/))return 'unknown';
  const followOnly=re=>previous&&!mosque&&!muzn&&re.test(q);
  if(followOnly(/^(?:و?متي(?: بدا| التحق)?|من متي|من اي سنه|منذ متي|و?كم له|و?منذ متي (?:هناك|فيها|فيه)|(?:and )?(?:when|since when|how long)(?: did he start| there| has he been there)?)$/)){
    if(association)return 'muznSince';
    if(['haram','since'].includes(previous))return 'since';
    if(['exam','attendance','ongoing','outcomes','supervision','progress','continuity'].includes(previous))return 'continuity';
  }
  if(followOnly(/^(?:طيب )?(?:و?بالارقام|و?الارقام|اعطني ارقاما?|كم عددهم|و?كم العدد|كم عددها|كم كان عددهم|كم طالب|و?النتايج|(?:and )?(?:how many|how many students|the numbers|figures|in numbers|what numbers|the results))$/)){
    if(association)return 'workload';
    if(has(/كم طالب|how many students/)&&!['exam','cohorts','term','refresher'].includes(previous))return 'data';
    if(['exam','cohorts','term','refresher','attendance','progress','supervision','data'].includes(previous))return previous;
    if(['haram','since','numbers','about','outcomes','ongoing','continuity','volume'].includes(previous))return 'volume';
  }
  if(followOnly(/^(?:طيب )?(?:و?هل (?:هي |هو |ما زالت |لا تزال )?(?:شغال|يعمل|تعمل|مستخدم|مستمر|مطبق|يستخدم|جاهز|متاح)|من (?:الذي )?(?:يتولا|يشغل|يدير)|(?:and )?(?:is it|are they|who (?:runs|operates|maintains))\b)/)){
    if(['ai','assistant','initiatives'].includes(previous))return previous==='initiatives'?'initiatives':'assistant';
    if(['exam','haram','since','ongoing','continuity','supervision','attendance','progress','outcomes'].includes(previous))return 'continuity';
  }
  if(followOnly(/^(?:و?هل (?:تخرج|حصل عليها|اكملها|انتهي)|(?:and )?(?:has he|did he) (?:finish|graduate|complete it))$/)&&['aiDegree','digitalDegree','education','mba','masters','hadith'].includes(previous))return 'graduated';
  if(followOnly(/^(?:و?ممكن مثال|و?اعط(?:ني|يني) مثالا?|هات مثال|مثلا|مثل ماذا|وضح اكثر|وضح لي اكثر|تفاصيل اكثر|اشرح اكثر|مزيد من التفاصيل|tell me more|more details|(?:give me )?an? example|can you elaborate|how so)$/)){
    const details={scope:'haram',current:'haram',about:'numbers',numbers:'exam',haram:'exam',since:'exam',ongoing:'exam',data:'volume',outcomes:'supervision',volume:'exam',exam:'cohorts',muzn:'muznExam',muznSince:'muzn',department:'ijazah',muznExam:'decision',skills:'methods',methods:'decision',leadership:'board',strengths:'supervision',ai:'assistant',initiatives:'assistant',allProjects:'assistant',education:'masters',masters:'aiDegree',training:'certs',consulting:'methods'};
    if(Object.hasOwn(details,previous))return details[previous];
  }
  if(['exam','cohorts','term','refresher','muznExam','workload'].includes(previous)&&!exam){
    if(muzn&&has(/^(?:طيب )?(?:و?ماذا عن |و?في |و?ب|و?)(?:مزن|جمعيه مزن)$|^(?:and |what about |at )*(?:muzn)$/))return 'muznExam';
    if(mosque&&has(/^(?:طيب )?(?:و?ماذا عن |و?في |و?ب|و?)(?:الحرم|المسجد النبوي)$|^(?:and |what about |at |the )*(?:mosque)$/))return 'exam';
  }
  if(has(/^(?:ما اثر اعماله|what is the impact of his work)$/))return 'impact';
  if(has(/اثر (?:هذه |هذي )?(?:الانظمه|انظمته|عمله|اعماله|المشاريع|مشاريعه)|قياس الاثر|ما اثرها|كيف افادهم|ما الفايده منها|وش (?:فايدتها|الاثر)|كيف (?:تغير|استفاد)|اثرها علي|نتايج (?:هذه )?الانظمه|(?:impact|results|difference|outcomes?).{0,28}(?:systems|his work|did he|did it|does he)|measur(?:e|able|ed) impact|operational impact/) && !has(/وفر|تكلف|cost|sav(?:ed|ings)|دورات|تدريب|training/))return muzn?'muzn':'outcomes';
  if(has(/مساعد (?:نظام )?الحلقات|halaqat ?ai/))return 'assistant';
  if(has(/يحلل اجراءات|تحليل الاجراءات/))return 'methods';
  if (has(/اسماء الطلاب|ارقام الهوي|ارقام الطلاب|بيانات (?:طالب|الطلاب|المعلمين)|رابط.{0,14}(?:قاعده|مصدر|الشيت)|معرفات الطلاب (?:نفسها|كامله)|student (?:names|details|data\b|ids?\b)|private links?|internal links?|raw records|personal data/) && !count) return 'privacy';
  if (has(/لا يجيد|تنقصه|سلبي|ضعف|عيوب|عيب|قصور|نواقص|يحتاج.{0,8}تطوير|weak|drawback|limitation|shortcoming|areas? (?:of|for) improvement|downside/))
    return has(/قو[ته]|strength/)?'both':'weaknesses';

  if (has(/وفر|توفير|خفض التكلف|الوفور|عائد|saving|saved?|cost reduction|return on investment/)) return 'impact';
  if (has(/كم (?:موظف|شخص)|عدد (?:المر[وي]وسين|افراد فريق|موظفي)|يرفعون له|report(?:s|ing)? (?:directly )?to him|direct reports|team size|how many (?:staff|employees|people)/)) return 'directReports';
  if (has(/مدير (?:قسم|الاختبار|الاجاز|الحلقات)|رييس (?:قسم|القسم)|تعيين الموظفين|منصب اداري|حدود صلاحيات|مدير في (?:مزن|الحرم)|(?:head|director) of|(?:exams?|department|examinations?) (?:director|head|manager)|hiring authority/)) return 'authority';
  if (has(/ميزاني|مدير مالي|budget|finance director|cfo/)) return 'budget';
  if (has(/افضل شخص|مدير تحول|مستشار اول|خبير عالمي|رئيس تنفيذي|المعايير الدوليه|international framework|senior consultant|transformation manag|professional seniority|accredited global|\bceo\b|best person|sfia/)) return 'fit';
  if (has(/(?:السيره (?:الذاتيه )?(?:الكامله|التفصيليه)|full (?:cv|record|resume)|(?:اريد|هات|افتح|اعرض|ورني) (?:لي )?(?:السيره|سيرته)|(?:show|open|view) (?:his |the |your )?(?:resume|cv))|^(?:cv|resume|السيره الذاتيه)$/)
    && !has(/خبر|بدون|دون |لا (?:تفتح|تح|اريد)|without|experience|role|expertise|don t/)) return 'full';
  if (has(/جنسي|سوداني|بريطاني|nationalit|citizen/)) return 'nationality';
  if (has(/مواليد|ميلاد|عمره|birth|born|how old/)) return 'birth';
  if (has(/متزوج|اطفال|اولاد|الاجتماعيه|married|family|children/)) return 'marital_status';
  if (has(/يسكن|يقيم|اقامته|وين ساكن|where.{0,18}(?:based|live)|residen/)) return 'location';
  if (has(/تواصل|البريد|ايميل|جوال|الهاتف|رقمه|واتس|e ?mail|contact|phone|whatsapp|reach (?:him|you)/)) return 'contact';
  if (has(/لغات|انجليزي|لغته|languages?|english level/)) return 'languages';
  if (has(/pmp|تدريب اداره المشاريع|project management training/)) return 'pmp';
  if (has(/الموارد البشريه|strategic human resource/)) return 'edyouHR';
  if (has(/(?:شهاده|edyou).{0,30}التخطيط الاستراتيجي|التخطيط الاستراتيجي.{0,30}شهاده|strategic planning.{0,30}certificate|certificate.{0,30}strategic planning/)) return 'edyouPlanning';
  if (has(/(?:دورات|الدورات|شهادات).{0,20}(?:حصل|مهني|تلقا|التحق|تدريبي)|edyou|شهادا?ته المهنيه|دبلوم|professional credentials|certificat(?:es|ions)|training (?:received|courses completed)|courses did he (?:take|complete)/)) return 'certs';
  if (has(/بحث.{0,15}اكاديمي|البحث العلمي|تحكيم البحث|academic (?:study|research)|research (?:study|results|tools)/)) return 'research';
  if (has(/بكالوريوس.{0,10}(?:حاس|هندس)/)) return 'technicalDegree';
  if (has(/بكالور|تخرج من|bachelor|undergraduate|completed degree/) && !has(/ماجست|master|mba/)) return 'bachelor';
  if (has(/(?:درجه|شهاده|بكالوريوس|ماجستير).{0,12}(?:حاس|حوسبه|هندس)|computer science (?:degree|qualification)/)) return 'technicalDegree';
  if (has(/ام درمان|ماجستير الحديث|رساله الماجستير|hadith|omdurman|thesis/)&&!has(/اداره الاعمال|mba|بكالور|bachelor/)) return 'hadith';
  if (degree && !has(/الدراسه المقارنه|المؤسسات|مسووليات|خارج التعليم|قطاع التعليم|outside education|educational systems|beyond education|limited to education/)) {
    if(ai!==digital) return ai?'aiDegree':'digitalDegree';
    if(has(/حصل|اكمل|انهي|تخرج|ممنوح|نال|awarded|earned|complet|graduated|hold /)) return 'graduated';
    if(has(/ibas|mbas?|سويسر|اداره الاعمال|business administration/)) return 'mba';
    if(has(/ماجست|ماستر|يدرس|master|postgrad/)&&!has(/بكالور|bachelor/)) return 'masters';
    return 'education';
  }
  if (has(/قو[ته]|يتميز|يميز|strength|strongest|stand out|differentiat/)) return 'strengths';
  if (has(/قياد|اداره (?:الفرق|فرق)|مرؤوس|ادار فريق|اشرف علي فريق|فريقه|leadership|lead teams?|team management|direct reports|manage.{0,8}team/)) return 'leadership';
  if (has(/مدارس العاليه|مجلس ادار|عضويات|al aliya|alaliya|board member|board service/)) return 'board';
  if (has(/اصدقاء المكتبه|معرض الكتاب|book fair|library/)) return 'club';
  if (has(/خارج.{0,20}(?:تعليم|اختبار)|قطاع اخر|القطاعات|ينحصر|تقتصر|مقتصر|محصور|(?:beyond|outside|other than|limited to).{0,24}(?:education|exam)|other sectors|non educational/)) return 'other';
  if (has(/200 خاتم|200 quran/)) return 'plan';
  if (has(/80000|80 الف/)) return 'institution';
  if (has(/ادله من دون|دليل|مصادر|evidence|proof|verify (?:the|his)/)) return 'evidence';
  if (has(/سجل.{0,12}طالب|سجلات الطلاب|فريد|معرف طالب|قاعده البيانات|عدد الطلاب|كم طالب|كم عدد الدارسين|نشط|394883|395 الف|395000|معرفات الطلاب|appsheet|student (?:records?|ids?|identifier)|active (?:students?|users?)|unique|database|how many students/) && !exam && !muzn) return 'data';
  if (has(/41 .{0,20}(?:معرف|تطبيق|distinct)|app ids|products has|كم (?:تطبيق|نظام)|عدد (?:الانظمه|التطبيقات)|how many (?:apps|systems|products)/)) return 'count';
  if (has(/مخزون|(?:^| )(?:ال)?جرد|فواتير|stock|inventory|invoic/)) return 'inventory';
  if (has(/افطار|وجبات|meals?|iftar/)) return 'meals';
  if (has(/النقل|حافل|سائق|transport|buses|drill down/)) return 'transport';
  if (has(/درب|\bdarb\b/)) return 'path';
  if (has(/مداد|midad/)) return 'midad';
  if (has(/عريف|areef/)&&!has(/تعريف/)) return 'areef';
  if (has(/نور القلم|noor al qalam/)) return 'noor';
  if (has(/القاعده المدنيه الناطقه|audio edition/)) return 'audio';
  if (has(/halaqat ?ai|مساعد.{0,10}(?:الحلقات|ذكي)|المساعد المعرفي/)) return 'assistant';
  if (ai && has(/كل |جميع|بدون|دون |all |without|original/)) return 'original';
  if (ai && !digital) return 'ai';
  if (has(/تدريب|دورات|دوره (?:قدم|تدريب)|مختبرين|رافد|training|courses?|examiners|rafed/)) {
    if (mosque) return 'adoption';
    if (has(/تحسن|اثر|improve|impact/)) return 'trainingEffect';
    return 'training';
  }
  if (has(/قار[يءئ] المدينه|مسابق|تحكيم|qari|competition|judging/) || previous==='qari'&&has(/فروع|متسابقين|نهائيه|winners|categories/))
    return has(/متسابقين|مشاركين|فائز|contestants|winners|how many partic/)?'finals':'qari';
  if (has(/مزن|muzn/)&&mosque && !exam) return 'scope';
  if (muzn && start && !exam && !has(/بدائل|بدايل|compar|options/)) return 'muznSince';
  if (muzn && has(/بدائل|بدايل|جدول|قارن|يفاضل|قرار|compar|alternatives|schedule|options/)) return 'decision';
  if (has(/تاسيس|اسس|اقسام|قسم[اي]|departments?|found(?:ed|ing)/)&& !mosque && !has(/منصه|انظمه|systems?|platform/)) return has(/اجازات|ijaz/) && !exam ? 'ijazah':'department';
  if (has(/اجاز(?:ه|ات|ت)|ijaz/)&&!exam) return 'ijazah';
  if (association && (exam || has(/ترشيح|حضور|نتايج|nomination|passes|attendances?/))) return count?'workload':'muznExam';
  if (muzn) return 'muzn';
  if (mosque && has(/مسوول|صلاحيات|نطاق عمل|responsibilit|remit|scope of/)) return 'since';
  if (has(/مهام.{0,12}تشغيل|الدعم الفني|دعم فني|مسوولياته التشغيليه|technical support|work in operations|do in operations/)) return 'programmes';
  if (has(/تحضير|حضور المعلم|teacher attendance|check in/)) return 'attendance';
  if (has(/حصاد|progress (?:report|record)|learning progress/)) return 'progress';
  if (has(/زيار|الموجهين|تقييم المعلم|supervis|visits?/)) return 'supervision';
  const term=has(/الفصلي|فصلي|term exam|term based|semester/),refresher=has(/تنشيط|جمادي|refresher/);
  if (term && refresher) return 'cohorts';
  if (term || refresher) return term?'term':'refresher';
  if (has(/نظام|انظمه|systems?/) && has(/من يشغل|من يتولي|من يدير|من يدعم|مده عمل|منذ متي|كم عمر|how long|who (?:runs?|operates?|maintains?|manages?)/)) return 'continuity';
  if (has(/انظمه.{0,18}(?:اسس|طور|بنا)|systems.{0,22}(?:build|develop|creat)/)) return 'ongoing';
  if (ongoing || pilot || has(/مشروعاته الحاليه|مشاريعه الحاليه|current projects/)) {
    if (pilot && !ongoing) return 'initiatives';
    if (has(/مده|منذ|كم سن|how long|duration|كم عمر/)) return 'continuity';
    return pilot||has(/مشروع|مشاريع|project/)?'allProjects':'ongoing';
  }
  if (exam) return 'exam';
  if (has(/الخبره (?:في )?اداره المشاريع|project management experience|manag.{0,6} projects/)) return 'projectSkills';
  if (has(/حجم.{0,16}مسوول|نطاق.{0,16}مسوول|مسووليات|صلاحياته|scope of|responsibilit|remit/)&&!mosque) return 'scope';
  if (has(/حجم السجلات|حجم البيانات|كم سجل|عدد السجلات|record volume|how large are the educational|data volume/) || mosque && count && !start) return 'volume';
  if (mosque) return start && !has(/انجاز|achievement/)?'since':'haram';
  if (has(/وين يداوم|اين يعمل|وين يشتغل|وين يعمل|مسماه|مسمي|الحاليه|وظيفته|عمله الحالي|دوره الحالي|current (?:job|role|position|work)|job title|where.{0,28}work/)) return 'current';
  if (has(/مسيره|محطات|التدرج|career (?:path|history|timeline)|positions held/)) return 'career';
  if (has(/سطرين|باختصار|two lines|in brief/)) return 'intro';
  if (has(/اداره (?:البرامج|المشاريع|المشروعات)|دعم فني|project management|technical support/)) return 'programmes';
  if (has(/انجاز|ارقام|ابرز اعمال|مشاريع|مشروعات|شواهد|نتايج|ماذا حقق|achievement|accomplish|track record|portfolio|projects?|biggest impact/)) return 'numbers';
  if (has(/مبرمج|برمجه|programmer|software engineer|developer/)) return 'system';
  if (has(/تخطيط|دعم القرار|prioriti|planning|decision support/)) return 'planning';
  if (has(/بدائل|بدايل|يفاضل|خيارات|يقارن|compar|alternatives|options/)) return 'alternatives';
  if (has(/مؤشر|موشر|تحليل البيانات|تقارير|قياس الاداء|data analys|performance|reporting/)) return 'performance';
  if (has(/اداريه|تنظيم العمل|حوكمه|administrative skills|governance/)) return 'organisation';
  if (has(/مهاراته التقنيه|تحليل النظم|تطوير الانظمه|تحليل الانظمه|تقنيه|متطلبات|technical skills|systems? (?:analysis|design|development)|requirements/)) return 'systems';
  if (has(/اداره (?:البرامج|المشاريع|المشروعات)|دعم فني|project management|support/)) return 'programmes';
  if (has(/مهار|كفاء|قدراته|اختصاصات|skills?|competenc|good at|areas? of expertise/)) return 'skills';
  if (digital && ai) return 'about';
  if (digital || has(/استفيد|استشار|مستشار|استعين|نستعين|يفيدنا|يساعد|لجهتنا|consult|advis|why hire|can he (?:do|help)/)) return 'consulting';
  if (has(/كيف يحول|تحليل الاعمال|الاجراءات|منهج|طريقته|يفكر|ابداع|business analysis|method|approach|creative|turn.{0,20}into|workflow/)) return 'methods';
  if (has(/خبر|دور|تخصص|اختصاص|مهن|وش يعرف|عرفني بنفس|وش عنده|تكلم عنه|احك لي عنه|طبيعه|عمل|شغل|يسوي|يشتغل|مهام|وظيف|مسار|من هو|من انت|نبذه|عرف|حدثني|مجال|سيرته|سيرتك|تعريف|خبير|عبدالرحم|expert|experience|career|who (?:is|are)|tell me about|introduc|what (?:do|does|did)|\brole\b|background|speciali|profession|abdulrahman|abdelrahman|bio(graphy)?\b/)) return 'about';
  return 'unknown';
}
