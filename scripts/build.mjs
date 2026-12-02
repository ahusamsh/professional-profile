import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const read = path => fs.readFileSync(path, 'utf8');
const json = path => JSON.parse(read(path));
const K = json('knowledge.json');
const graph = json('ai/manifest.json').graph;
const experience = json('scripts/experience.json');
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const outputs = [[false,false],[false,true],[true,false],[true,true]];
const file = (en, detailed) => (detailed ? 'details' : 'index') + (en ? '-en' : '') + '.html';
const button = (url, text, cls='button') => `<a class="${cls}" href="${escape(url)}">${escape(text)}</a>`;
const providers = [['ChatGPT','https://chatgpt.com/?q='],['Claude','https://claude.ai/new?q='],['Perplexity','https://www.perplexity.ai/search?q='],['Grok','https://grok.com/?q='],['Gemini','https://gemini.google.com/app']];
const raw = 'https://raw.githubusercontent.com/ahusamsh/professional-profile/main/';
const prefix = 'https://github.com/ahusamsh/professional-profile/blob/main/ai/interview-';
function build(en, detailed) {
  const tr = (a,b) => en ? b : a;
  const lang = tr('ar','en'), dir = tr('rtl','ltr');
  const pick = (row,i=0) => escape(row[i+Number(en)]);
  const home=file(en,false), full=file(en,true);
  const name=tr('عبدالرحمن حسام الدين الشيخ','Abdulrahman Husamuddin Al-Sheikh');
  const fields=tr('التخطيط الاستراتيجي والتطوير المؤسسي والتحول الرقمي','Strategic planning, institutional development and digital transformation');
  const ref = id => `<a class="ref" href="${detailed?'':full}#${id}" aria-label="${tr('مرجع','Source')} ${id}"><bdi>${id}</bdi></a>`;
  const refs = ids => ids.map(ref).join(' ');
  const sect = (id,title,body,cls='') => `<section id="${id}" class="section ${cls}"><h2>${title}</h2>${body}</section>`;
  const fold = (title,body,id='',cls='') => `<details ${id ? 'id="'+id+'"' : ''} class="fold ${cls}"><summary>${title}</summary><div class="fold-body">${body}</div></details>`;
  const caseLink=(i,label) => button((detailed?'':full)+'#case-'+K.cases[i][0],label,'ink-link');
  const kicker=tr('المدينة المنورة','Madinah, Saudi Arabia');
  const print=`<button class="quiet js-only" type="button" data-print>${tr('طباعة السيرة','Print profile')}</button>`;
  const heroText=tr('أعمل على تحويل الاحتياجات التعليمية والإدارية إلى إجراءات يستطيع الفريق تنفيذها وأنظمة تعينه على متابعتها. منذ 2015، امتد عملي في حلقات المسجد النبوي من القبول والاختبارات إلى تحليل الأنظمة وتطويرها في شعبة تقنية المعلومات.','I turn educational and administrative needs into procedures teams can follow and systems they can use. Since 2015, my work at the Prophet’s Mosque Quran circles has evolved from admissions and examinations to systems analysis and development in the Information Technology Section.');
  function hero() {
    if(detailed) return `<div id="top" class="detail-intro">${button(home,tr('الملف التنفيذي','Executive profile'),'ink-link')}<h1>${tr('السيرة المهنية التفصيلية','Full professional record')}</h1><p>${name} · ${kicker} · ${escape(K.identity['nationality_'+lang])}</p><div class="actions">${button('#assistant',tr('البحث في السيرة','Search the record'),'outline')}${print}</div></div>`;
    return `<div id="top" class="mast"><div class="mast-inner"><div class="signature"><span class="location">${kicker}</span><h1><img src="assets/signature.webp" width="1320" height="224" alt="" fetchpriority="high"><span class="${en?'latin-name':'sr'}">${name}</span></h1><p class="discipline">${fields}</p></div><div class="intro-copy"><p>${heroText}</p><div class="actions">${button('#portfolio',tr('استكشف الأعمال','Explore selected work'))}${button(full,tr('السيرة التفصيلية','Full profile'),'light-link')}</div></div></div></div>`;
  }
  const selects=[
    [0,tr('حلقات المسجد النبوي','Prophet’s Mosque Quran circles'),tr('من الزيارة الميدانية إلى تقرير المتابعة','From a supervisory visit to a follow-up report'),tr('حلّلت احتياجات الشؤون التعليمية وبنيت تطبيقات تربط أعمال الموجّهين والمعلمين والاختبارات. يسجل الموجّه زيارته، ويرد المعلم على الملاحظة، وتُجمع السجلات في تقارير المتابعة.','I analysed educational affairs requirements and built applications connecting supervisors, teachers and examinations. Supervisors record visits, teachers respond to observations and the records feed follow-up reports.'),'1,046',tr('سجل تقييم ومتابعة في تصدير يغطي سبتمبر 2023 إلى يوليو 2024.','evaluation and supervision records in an export covering September 2023 to July 2024.'),'E22'],
    [7,tr('جمعية مزن للإتقان','Muzn Association'),tr('تأسيس الإجازات والاختبارات','Establishing two educational departments'),tr('أسست قسمي الإجازات والاختبارات وطورت إجراءاتهما. في الإجازات نظّمت مسار الطالب من المقابلة إلى الإصدار، وفي الاختبارات بنيت نظامًا لإدخال الدرجات وتدقيقها وإصدار النتائج.','I established the Ijazah and examination departments and developed their procedures. I organised the path from interview to certification in Ijazah and built a system for recording, reviewing and publishing examination results.'),'3',tr('دورات نسّقتُها لتأهيل المختبرين وفق إفادة صاحب الملف. يتوافر تقريران لدورتين منها.','examiner preparation courses coordinated, according to the profile owner. Reports cover two of the three.'),'E07'],
    [2,tr('مسابقة قارئ المدينة','Qari Al Madinah competition'),tr('إدارة المسابقة من التسجيل إلى النتائج','Managing a competition from entry to results'),tr('شاركت في التخطيط والتنفيذ وبنيت النظام الذي يربط التسجيل والتصفيات والتحكيم وفرز النتائج. تغطي خطة المسابقة فروعًا تختلف في طبيعة التقييم.','I contributed to planning and delivery and built the system connecting registration, qualifying rounds, judging and results. The competition plan covers categories with different assessment requirements.'),'5',tr('فروع في خطة المسابقة لرمضان 1446هـ.','categories in the Ramadan 1446 AH competition plan.'),'E03']
  ];
  function selected() {
    return sect('portfolio',tr('أعمال مختارة','Selected work'),selects.map(([i,org,title,body,num,context,evid])=>
      `<article class="feature"><div><p class="org">${org}</p><h3>${title}</h3><p>${body}</p>${caseLink(i,tr('اقرأ تفاصيل العمل','Read the case record'))}</div><div class="stat"><strong dir="ltr">${num}</strong><p>${context}</p>${refs(i===7?['E06',evid]:[evid])}</div></article>`).join(''));
  }
  function career(compact) {
    const rows = (compact ? [0,1,3,5] : experience.map((_,i)=>i)).map(i=>{
      const [ar,eng,roleAr,roleEn,dateAr,dateEn,bullets,ids]=experience[i];
      const title=compact && i===1 ? tr('جمعية مزن للإتقان','Muzn Association') : tr(ar,eng);
      const role=compact && i===1 ? tr('تأسيس قسمي الإجازات والاختبارات','Established the Ijazah and examination departments') : tr(roleAr,roleEn);
      return `<article class="career-row" id="role-${i}"><div class="career-label"><h3>${escape(title)}</h3>${tr(dateAr,dateEn)?'<small>'+escape(tr(dateAr,dateEn))+'</small>':''}</div><div><p>${escape(role)}</p>${compact ? '' : '<ul>'+bullets.map(b=>'<li>'+pick(b)+'</li>').join('')+'</ul>'+ids.map(j=>caseLink(j,pick(K.cases[j],7))).join(' ')}</div></article>`;
    }).join('');
    return sect('work',tr('المسار المهني','Career record'),rows+(compact?button(full+'#work',tr('جميع الخبرات والمشاركات','All roles and contributions'),'ink-link'):'')); 
  }
  function qualifications() {
    const items=K.education.map((x,i)=>`<article class="qual"><div><h3>${pick(x)}</h3><p>${pick(x,2)}</p></div>${i===0?ref('E35'):''}</article>`).join('');
    const cmi=fold(tr('مزايا برنامج الماجستير لدى CMI','CMI benefits associated with the MBA'),`<p>${escape(K.sources.find(x=>x.id==='E36')['supports_'+lang])}</p><p>${escape(K.sources.find(x=>x.id==='E36')['limits_'+lang])} ${ref('E36')}</p>`);
    const certs=K.certs.map(x=>`<article class="training"><h4>${escape(x[en?0:1])}</h4><p>${[x[2],x[en?4:3]].filter(Boolean).map(escape).join(' · ')}</p></article>`).join('');
    return sect('credentials',tr('المؤهلات والتدريب','Education and training'),items+cmi+(detailed?fold(tr('الدورات والشهادات المهنية','Professional training and certificates'),certs,'training'):`<article class="qual"><div><h3>${tr('دبلوم القيادة','Leadership diploma')}</h3><p>${tr('مركز دراسات القيادة بالرياض','Leadership Studies Centre, Riyadh')}</p>${button(full+'#training',tr('الدورات والشهادات','Training and certificates'),'ink-link')}</div></article>`));
  }
  const portfolioEN=['HalaqatAI','Institutional management core','Quran Platform','Noor Al Qalam Centre','Talking Al-Qaida Al-Madaniyah','Product development governance','Midad','Areef','Meal distribution records','Inventory and invoicing','Educational transport reports','Assessment and research tools','PATH'];
  function projects() {
    return sect('portfolio',tr('المشاريع والمبادرات','Projects and initiatives'),K.portfolio.map((x,i)=>`<article class="project"><span class="org">${pick(x,1)}</span><h3>${escape(en?portfolioEN[i]:x[0])}</h3><p>${pick(x,3)}</p></article>`).join(''),'projects');
  }
  function cases() {
    return sect('cases',tr('ملفات الأعمال','Case records'),K.cases.map((x,i)=>fold(pick(x,7),`<p class="org">${pick(x,1)} · ${pick(x,5)}</p><h3>${tr('نطاق العمل','Scope')}</h3><p>${pick(x,9)}</p><h3>${tr('الدور والمساهمة','Role and contribution')}</h3><p>${pick(x,11)}</p><h3>${tr('التوثيق','Evidence')}</h3><p>${pick(x,13)}</p>${refs(graph.claims[i].evidence)}`,'case-'+x[0])).join(''));
  }
  function evidence() {
    const sources=K.sources.map(x=>fold(`<bdi>${x.id}</bdi> · ${escape(x[lang])}`,`<p>${escape(x['supports_'+lang])}</p><p>${escape(x['limits_'+lang])}</p>${x.url?button(x.url,tr('قراءة المصدر المنشور','Read published source'),'ink-link'):''}`,x.id)).join('');
    const metrics=K.metrics.map(x=>`<article class="metric"><h4><bdi>${escape(x.value)}</bdi> · ${escape(x[lang])}</h4><p>${escape(x['type_'+lang])} · ${escape(x['note_'+lang])} ${ref(x.source)}</p></article>`).join('');
    return sect('evidence',tr('المصادر ومؤشرات العمل','Sources and indicators'),`<p>${tr('يصف هذا الفهرس الشواهد التي يستند إليها الملف. لكل مرجع نطاق محدد، وتتاح روابط المواد المنشورة حيث تتوفر.','This catalogue describes the evidence used in the profile. Each entry explains its scope and links to published material where available.')}</p>`+fold(tr('فهرس المصادر','Evidence catalogue'),sources,'sources')+fold(tr('المؤشرات وتعريفاتها','Indicators and definitions'),metrics,'metrics')+fold(tr('ما يحتاج إلى توثيق إضافي','Areas needing more evidence'),K.gaps.map(x=>`<h3>${pick(x)}</h3><p>${pick(x,2)}</p>`).join('')));
  }
  const initURL=raw+'connect.txt', briefURL=prefix+lang+'.md';
  const prompt=tr('اقرأ الملف المهني العام ثم أجب بالعربية عن سؤالي مستشهدًا بمعرّفات الأدلة ذات الصلة.','Read the public profile, then answer my question in English using the relevant evidence IDs.');
  const prompts=[tr('كيف حوّل احتياجات الشؤون التعليمية إلى نظام عمل؟','How did he turn educational requirements into a working system?'),tr('ما الفرق بين دوره في الإجازات ودوره في الاختبارات؟','How did his roles in Ijazah and examinations differ?'),tr('ما الشواهد التي تساند ترشيحه لدور في التطوير المؤسسي؟','What evidence supports his fit for an institutional development role?')];
  function interview() {
    const intro=tr('ابدأ بسؤال عن عمل محدد. تُفتح المحادثة لدى المساعد الذي تختاره، ويعتمد جوابه على الملف العام الذي أعدّه صاحب السيرة.','Start with a question about a specific piece of work. The conversation opens in your chosen assistant and uses the public, owner-maintained profile.');
    const links=providers.map(([n,url])=>{const msg=prompt+'\n'+(n==='ChatGPT'?initURL+'\n':'')+briefURL+'\n'+prompts[0];return `<a data-provider="${n}" data-base="${escape(url)}" href="${escape(n==='Gemini'?url:url+encodeURIComponent(msg))}" target="_blank" rel="noopener noreferrer">${n}</a>`}).join('');
    return sect('ai-interview',tr('المقابلة المهنية','Professional interview'),`<p>${intro}</p><div class="interview"><label for="topic">${tr('سؤال البداية','Opening question')}</label><select id="topic" disabled>${prompts.map(x=>'<option>'+x+'</option>').join('')}</select><div class="providers">${links}</div><p class="hint">${tr('في Gemini الصق الرسالة المنسوخة. قد يطلب المساعد تسجيل الدخول أو تأكيد الإرسال.','Paste the copied message in Gemini. Your assistant may ask you to sign in or confirm sending.')}</p><div data-initializer="${initURL}" data-reference="${briefURL}" data-prompt="${prompt}" id="interview-config"></div><p id="copy-status" role="status"></p><textarea id="manual" hidden readonly aria-label="${tr('نص للنسخ','Text to copy')}"></textarea>${fold(tr('رسالة البدء والمرجع الكامل','Opening message and complete reference'),`<div class="utility js-only"><button data-copy="short">${tr('نسخ رسالة البدء','Copy opening message')}</button><button data-copy="direct">${tr('نسخ رسالة المرجع المباشر','Copy direct reference')}</button><button data-copy="full">${tr('نسخ الملف الكامل','Copy complete brief')}</button></div>${button('ai/profile-'+lang+'.html',tr('قراءة المرجع المهني','Read the professional reference'),'ink-link')}`)}<noscript><p>${tr('يمكنك فتح المرجع ونسخ محتواه إلى مساعدك.','Open the reference and copy its contents into your assistant.')}</p></noscript></div>`);
  }
  const search=sect('assistant',tr('البحث في السيرة','Search the record'),`<form id="search-form" class="js-only"><label for="question">${tr('ابحث بجهة أو مهارة أو رقم مرجع','Search by organisation, skill or evidence ID')}</label><div class="input-row"><input type="search" id="question" required><button class="button">${tr('بحث','Search')}</button></div><p role="status" id="count"></p><ul id="matches"></ul></form><noscript>${tr('استخدم البحث في الصفحة من قائمة المتصفح.','Use your browser’s find-in-page command.')}</noscript>`);
  const innovation=sect('development',tr('مشاريع قيد التطوير','Work in development'),`<div class="development"><div><h3>HalaqatAI</h3><p>${pick(K.portfolio[0],3)}</p></div><div><h3>${tr('القاعدة المدنية الناطقة','Talking Al-Qaida Al-Madaniyah')}</h3><p>${tr('إعداد مواصفات إصدار تعليمي ناطق يدعم تعلّم القراءة.','Specification work for a talking educational edition that supports reading instruction.')}</p></div></div>${button(full+'#portfolio',tr('استعرض محفظة المشاريع','View the project portfolio'),'ink-link')}`);
  const membership=sect('memberships',tr('العضويات والمشاركات','Memberships and contributions'),`<p>${tr('عضو مؤسس وعضو مجلس إدارة مدارس العالية المطورة في السودان. أسست نادي أصدقاء المكتبة بالجامعة الإسلامية بالمدينة المنورة وأدرت أنشطته، وشاركت في تنظيم معرض الكتاب والمعلومات في دورتيه 33 و34.','I am a founding member and board member of Al Aliya Schools in Sudan. I founded and directed the Friends of the Library Club at the Islamic University of Madinah and helped organise the 33rd and 34th Book and Information Fair.')}</p>`);
  const chronology=sect('journey',tr('التسلسل الزمني','Career chronology'),fold(tr('عرض المحطات الزمنية','View the timeline'),K.timeline.map(x=>`<article><h3>${pick(x)}</h3><p>${pick(x,2)}</p></article>`).join('')));
  const skills=sect('capabilities',tr('مجالات الكفاءة','Capabilities'),'<ul class="skills">'+K.skills.map(x=>`<li>${pick(x)}</li>`).join('')+'</ul>');
  const nav=(detailed?[['work','الخبرات','Experience'],['portfolio','المشاريع','Projects'],['credentials','المؤهلات','Education'],['assistant','البحث','Search']]:[['portfolio','الأعمال','Work'],['work','المسار','Career'],['credentials','المؤهلات','Education']]).concat([['ai-interview','المقابلة','Interview']]);
  const title=name+' | '+(detailed?tr('السيرة التفصيلية','Full professional record'):fields);
  const html=`<!doctype html>
<html lang="${lang}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${escape(heroText)}"><meta name="theme-color" content="#12352e"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(heroText)}"><meta property="og:type" content="profile"><meta property="og:site_name" content="AHUSAM"><meta property="og:locale" content="${en?'en_GB':'ar_SA'}"><link rel="canonical" href="https://ahusam.me/${file(en,detailed)==='index.html'?'':file(en,detailed)}"><link rel="alternate" hreflang="ar" href="https://ahusam.me/${file(false,detailed)}"><link rel="alternate" hreflang="en" href="https://ahusam.me/${file(true,detailed)}"><link rel="describedby" href="ai/manifest.json" type="application/json"><link rel="stylesheet" href="assets/site.css?v=30"><script defer src="app.js?v=30"></script></head>
<body data-view="${detailed?'details':'executive'}"><a class="skip" href="#main">${tr('انتقل إلى المحتوى','Skip to content')}</a><header><div class="nav"><a href="${home}" class="brand" dir="ltr">AHUSAM<span aria-hidden="true">.</span></a><nav aria-label="${tr('التنقل الرئيسي','Main navigation')}">${nav.map(([id,a,b])=>button('#'+id,tr(a,b),'nav-link')).join('')}</nav><a class="lang" hreflang="${tr('en','ar')}" lang="${tr('en','ar')}" href="${file(!en,detailed)}">${tr('English','العربية')}</a></div></header><main id="main" tabindex="-1">${hero()}<div class="wrap">${detailed?search+career(false)+cases()+chronology+projects()+qualifications()+skills+evidence()+interview():selected()+career(true)+innovation+qualifications()+membership+interview()}</div></main><footer><div><b dir="ltr">AHUSAM.</b><span>${name}</span></div><div>${button(detailed?home:full,detailed?tr('الملف التنفيذي','Executive profile'):tr('السيرة التفصيلية','Full profile'),'ink-link')}${print}</div></footer></body></html>\n`;
  fs.writeFileSync(file(en,detailed),html);
}
for(const [en,detailed] of outputs) build(en,detailed);

function referencePage(lang, title, body, alternate) {
  const ar=lang==='ar';
  const profile='../'+file(!ar,false);
  return `<!doctype html>
<html lang="${lang}" dir="${ar?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} | AHUSAM</title><link rel="stylesheet" href="../assets/site.css?v=30"></head><body><main class="reference"><div class="links">${button(profile,ar?'الملف التنفيذي':'Executive profile','ink-link')}${button(alternate,ar?'English':'العربية','ink-link')}</div><h1>${title}</h1>${body}</main></body></html>\n`;
}
for(const lang of ['ar','en']){
  const ar=lang==='ar', tr=(a,b)=>ar?a:b;
  const brief=read('ai/interview-'+lang+'.md').trim().split('\n');
  const contents=[], rows=[];
  for(const line of brief.slice(1)){
    if(!line.trim())continue;
    const heading=line.match(/^(#{2,6})\s+(.+)/);
    if(heading){
      const id='section-'+(contents.length+1), title=escape(heading[2]);
      contents.push(`<a href="#${id}">${title}</a>`);
      rows.push(`<h2 id="${id}">${title}</h2>`);
    }else{
      rows.push('<p>'+escape(line).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')+'</p>');
    }
  }
  const arch=ar?'architecture-ar.html':'architecture.html';
  const intro=`<p>${tr('مرجع المقابلة الذي أعدّه صاحب الملف.','The owner-maintained source for the professional interview.')} · <bdi>${K.version}</bdi></p><a class="ink-link" href="${arch}">${tr('استكشف الأدلة وافحص اتساق المرجع','Explore evidence and check consistency')}</a><details class="fold"><summary>${tr('فهرس المرجع','Contents')}</summary><div class="toc">${contents.join('')}</div></details>`;
  fs.writeFileSync('ai/profile-'+lang+'.html',referencePage(lang,tr('مرجع المقابلة المهنية','Professional interview reference'),intro+rows.join('\n'),'profile-'+(ar?'en':'ar')+'.html'));
  const archBody=`<p>${tr('تربط قاعدة المعرفة كل عمل بالمصادر التي يستند إليها. اختر عملًا للاطلاع على وصف شواهده وحدودها.','Each case in the knowledge base links to the evidence that supports it. Choose a case to inspect the scope and limits of its sources.')}</p><p id="counts">${graph.claims.length} ${tr('ملف عمل','cases')} · ${graph.sources.length} ${tr('مصدرًا','sources')} · ${graph.metrics.length} ${tr('مؤشرًا','indicators')}</p><h2>${tr('من العمل إلى الدليل','From case to evidence')}</h2><label for="claim">${tr('اختر ملف العمل','Choose a case')}</label><select id="claim">${graph.claims.map(c=>`<option value="${c.id}">${escape(c.title[lang])}</option>`).join('')}</select><div id="edges"></div><h2>${tr('كيف تبدأ المقابلة؟','How the interview starts')}</h2><ol><li>${tr('يختار الزائر سؤالًا ومساعدًا.','The visitor selects a question and an assistant.')}</li><li>${tr('تحيل رسالة البدء إلى مرجع اللغة المختارة.','The opening message points to the selected language reference.')}</li><li>${tr('يمكن نسخ المرجع كاملًا إذا تعذر فتح الروابط لدى المساعد.','The complete brief can be copied if the assistant cannot retrieve links.')}</li></ol><h2>${tr('اتساق النسخة','Release consistency')}</h2><p>${tr('يطابق الفحص معرّفات الأدلة والملفات المجمّعة مع بيانات الإصدار. التحقق من صحة الوقائع يتطلب الرجوع إلى أصول الشواهد.','The check compares evidence IDs, release data and bundled references. Verifying the underlying facts requires the original evidence.')}</p><button class="button" id="verify">${tr('فحص الاتساق','Run consistency checks')}</button><pre role="status" id="status"></pre><div class="links"><a href="manifest.json">Manifest</a><a href="../knowledge.json">${tr('البيانات المنظمة','Structured data')}</a><a href="evaluation.json">${tr('أسئلة التقييم','Evaluation questions')}</a></div><script defer src="architecture.js"></script>`;
  fs.writeFileSync('ai/'+arch,referencePage(lang,tr('دليل قاعدة المعرفة','Knowledge base guide'),archBody,ar?'architecture.html':'architecture-ar.html'));
}
