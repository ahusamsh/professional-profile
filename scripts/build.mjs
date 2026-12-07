import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const read = path => fs.readFileSync(path, 'utf8');
const json = path => JSON.parse(read(path));
const K = json('knowledge.json');
const graph = json('ai/manifest.json').graph;
const experience = json('scripts/experience.json');
const escape = value => String(value).replace(/\[[^\]]*\bE\d+[^\]]*\]/g, '').replace(/\bE\d+(?:[–-]E\d+)?\b/g, /[\u0600-\u06ff]/.test(String(value)) ? 'المصدر المرتبط' : 'the related source').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const outputs = [[false,false],[false,true],[true,false],[true,true]];
const file = (en, detailed) => (detailed ? 'details' : 'index') + (en ? '-en' : '') + '.html';
const button = (url, text, cls='button') => `<a class="${cls}" href="${escape(url)}">${escape(text)}</a>`;
const providers = [['ChatGPT','https://chatgpt.com/?q='],['Claude','https://claude.ai/new?q='],['Perplexity','https://www.perplexity.ai/search?q='],['Grok','https://grok.com/?q=']];
const raw = 'https://ahusam.me/';
const prefix = 'https://ahusam.me/ai/interview-';
function build(en, detailed) {
  const tr = (a,b) => en ? b : a;
  const lang = tr('ar','en'), dir = tr('rtl','ltr');
  const pick = (row,i=0) => escape(String(row[i+Number(en)]).replace(/وفق السيرة السابقة|بحسب السيرة السابقة/g, '').replace(/according to the earlier CV|according to the previous CV/g,'').trim());
  const home=file(en,false), full=file(en,true);
  const name=tr('عبدالرحمن حسام الدين الشيخ','Abdulrahman Husamuddin Al-Sheikh');
  const fields=tr('الإدارة والتخطيط وتطوير الأنظمة','Administration, planning and systems development');
  const ref = () => '';
  const refs = ids => ids.map(ref).join(' ');
  const sect = (id,title,body,cls='') => `<section id="${id}" class="section ${cls}"><h2>${title}</h2>${body}</section>`;
  const fold = (title,body,id='',cls='') => `<details ${id ? 'id="'+id+'"' : ''} class="fold ${cls}"><summary>${title}</summary><div class="fold-body">${body}</div></details>`;
  const caseLink=(i,label) => button((detailed?'':full)+'#case-'+K.cases[i][0],label,'ink-link');
  const kicker=tr('المدينة المنورة','Madinah, Saudi Arabia');
  const publicInfo=K.public_contact;
  const contactEmail='me@ahusam.me';
  const contactLabel=tr('التواصل','Contact');
  const contactLink=button('#contact',contactLabel,'contact-link');
  const lead=tr('خبرة في أعمال التعليم، وتنظيم الإجراءات، وبناء التطبيقات الإلكترونية.','Experience in educational administration, organising procedures and building applications.');
  const contact=sect('contact',contactLabel,
   '<div class="contact-content"><p>'+tr('للتواصل بشأن الفرص المهنية والمشاريع والتعاون.','For professional opportunities, projects and collaboration.')+'</p>'+
   '<a class="contact-email" href="mailto:'+contactEmail+'" dir="ltr">'+contactEmail+'</a>'+
   '<p><a href="tel:'+publicInfo.phone+'" dir="ltr">'+publicInfo.phone+'</a> · '+publicInfo['location_'+lang]+'</p></div>','contact-section');
  const print=`<button class="quiet js-only" type="button" data-print>${tr('طباعة السيرة','Print profile')}</button>`;
  const heroText=tr('بدأ عبدالرحمن حسام الدين الشيخ مساره المهني في حلقات المسجد النبوي عام 2015، وعمل في القبول والتسجيل والاختبارات والشؤون التعليمية، ويعمل حاليًا في شعبة تقنية المعلومات. شارك في إعداد الخطط والبرامج التعليمية، وبنى أنظمة وتطبيقات لإدارة أعمال الحلقات والمعلمين والطلاب والاختبارات والتوجيه والمتابعة.','Abdulrahman Husamuddin Al-Sheikh began his career in the Prophet’s Mosque Quran circles in 2015. He worked in admissions, registration, examinations and educational affairs, and currently works in the Information Technology Section. He contributed to educational plans and programmes and built systems and applications for circles, teachers, students, examinations, guidance and supervision.');
  function hero() {
    if (detailed) return `<div id="top" class="detail-intro">${button(home,tr('السيرة الذاتية','Biography'),'ink-link')}<h1>${tr('السيرة المهنية التفصيلية','Full professional record')}</h1><p>${name} · ${kicker} · ${escape(K.identity['nationality_'+lang])}</p><div class="actions">${button('#assistant',tr('البحث في السيرة','Search the record'),'outline')}${contactLink}${print}</div></div>`;
    const profileActions = button('#portfolio',tr('مختارات من الأعمال','Selected work'),'intro-link') + button(full,tr('السيرة التفصيلية','Full biography'),'contact-link') + contactLink + print;
    return `<div class="profile-cover" id="top"><div class="cover-inner"><div class="identity"><p class="cover-meta"><span class="edition" dir="ltr">AH / PROFILE</span><span class="cover-meta-rule" aria-hidden="true"></span>${tr('السيرة الذاتية','Curriculum vitae')}</p><h1 class=\"hero-real-name\">${name}</h1><img class=\"hero-signature\" src=\"assets/signature.webp\" width=\"1320\" height=\"224\" alt=\"\" aria-hidden=\"true\"><p class="cover-fields">${fields}</p><p class="cover-lead">${lead}</p><div class="cover-actions">${profileActions}</div></div><aside class="cover-aside" aria-label="${tr('بيانات المسار المهني','Career information')}"><div class="career-since"><p>${tr('بداية المسار المهني','Career began')}</p><strong dir="ltr">2015</strong><span>${tr('حلقات المسجد النبوي','Prophet’s Mosque Quran circles')}</span></div><div class="cover-aside-location"><span>${tr('المدينة المنورة، المملكة العربية السعودية','Madinah, Saudi Arabia')}</span><a href="mailto:${contactEmail}" dir="ltr">${contactEmail}</a></div></aside></div></div>`;

  }
  function personalDetails() {
    const rows=[
      [tr('الجنسية','Nationality'),publicInfo['nationality_'+lang]],
      [tr('تاريخ الميلاد','Date of birth'),publicInfo['birth_'+lang]],
      [tr('الجوال','Telephone'),'<a href="tel:'+publicInfo.phone+'" dir="ltr">'+publicInfo.phone+'</a>'],
      [tr('الموقع','Location'),publicInfo['location_'+lang]]
    ];
    if(publicInfo['marital_status_'+lang]) rows.push([tr('الحالة الاجتماعية','Marital status'),publicInfo['marital_status_'+lang]]);
    return sect('personal',tr('بيانات التعريف','Personal details'),
      '<dl class="personal-grid">'+rows.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>','personal-section');
  }
  function biography() {
    const second=tr('أسّس في جمعية مزن للإتقان قسمي الإجازات والاختبارات وطوّر إجراءاتهما وأنظمتهما. وشارك في التخطيط لمسابقة قارئ المدينة وتنفيذها، وبنى نظامها الإلكتروني من التسجيل إلى إصدار النتائج.','At Muzn Association, he established the Ijazah and Examination departments and developed their procedures and systems. He also contributed to planning and delivering the Qari Al Madinah competition and built its electronic system, from registration through to publication of results.');
    return sect('about',tr('نبذة','Biography'),`<div class="bio-prose"><p>${heroText}</p><p>${second}</p></div>`);
  }
  function selected() {
    const entries=[
      [0,tr('منظومة الشؤون التعليمية بحلقات المسجد النبوي','Educational affairs system, Prophet’s Mosque Quran circles'),tr('بناء منظومة مترابطة لأعمال المعلمين والتوجيه والاختبارات، وأتمتة الإجراءات والتقارير ضمن بيئة عمل الشؤون التعليمية.','Built an integrated system for teacher administration, supervision and examinations, automating procedures and reporting within educational affairs.')],
      [1,tr('تأسيس الأقسام وتطوير نظام الإجازات بجمعية مزن','Department establishment and Ijazah system development, Muzn Association'),tr('تأسيس قسمي الإجازات والاختبارات، وتطوير إجراءات الإجازات من طلب الالتحاق والمقابلة إلى متابعة الطالب وإصدار الإجازة.','Established the Ijazah and Examination departments, and developed Ijazah workflows from application and interview through to student follow-up and certification.')],
      [2,tr('النظام الإلكتروني لمسابقة قارئ المدينة','Qari Al Madinah competition system'),tr('المشاركة في التخطيط والتنفيذ، وبناء النظام الإلكتروني لإدارة التسجيل والتصفيات والتحكيم وفرز النتائج.','Contributed to planning and delivery, and built the electronic system for registration, qualifying rounds, judging and results.')]
    ];
    const works=entries.map(([i,title,body])=>`<li>${caseLink(i,title)}<p>${body}</p>${i===0?`<p>${tr("قاعدة مركزية تضم أكثر من 439 ألف سجل بمعرّف طالب وأكثر من 57 ألف سجل حصاد وأكثر من 50 ألف سجل تحضير معلم.","Central workbook with over 439,000 student-ID records, over 57,000 harvest records and over 50,000 teacher check-in records.")} ${ref("E37")}</p><p>${tr("سجلات تاريخية؛ لا تمثل أعداد المستخدمين أو الأشخاص.","Historical record volumes, not user or person counts.")}</p>`:""}</li>`).join('');
    return sect('portfolio',tr('أعمال مختارة','Selected work'),`<div><ol class="work-list">${works}</ol><p id="development">${button(full+'#portfolio',tr('المشاريع والمبادرات قيد التطوير','Projects and initiatives in development'),'ink-link')}</p></div>`);
  }
  function areas() {
    const groups=[
      ['إعداد الخطط والبرامج','Planning and programme preparation',[1,2,4,5]],
      ['تأسيس الأقسام وتنظيم العمل','Department establishment and administration',[1,4,5,3]],
      ['بناء الأنظمة وأتمتة الإجراءات','Systems and procedure automation',[0,2,3,1]],
      ['إدارة المشاريع','Project management',[2,5,1,0]]
    ];
    const list=groups.map(([ar,eng,ids])=>fold(tr(ar,eng),'<ul class="area-cases">'+ids.map(i=>'<li>'+caseLink(i,pick(K.cases[i],7))+'</li>').join('')+'</ul>')).join('');
    return sect('roles',tr('الخبرات بحسب المجال','Experience by field'),`<div>${list}</div>`);
  }
  function career(compact) {
    const rows = (compact ? [0,1,3,5] : experience.map((_,i)=>i)).map(i=>{
      const [ar,eng,roleAr,roleEn,dateAr,dateEn,bullets,ids]=experience[i];
      const title=compact && i===1 ? tr('جمعية مزن للإتقان','Muzn Association') : tr(ar,eng);
      const role=compact && i===0 ? tr('القبول والتسجيل وتنسيق الاختبارات، ثم العمل في شعبة تقنية المعلومات.','Admissions, registration and examination coordination, followed by work in the Information Technology Section.') : compact && i===1 ? tr('تأسيس قسمي الإجازات والاختبارات','Established the Ijazah and examination departments') : tr(roleAr,roleEn);
      return `<article class="career-row" id="role-${i}"><div class="career-label"><h3>${escape(title)}</h3>${tr(dateAr,dateEn)?'<small>'+escape(tr(dateAr,dateEn))+'</small>':''}</div><div><p>${escape(role)}</p>${compact ? '' : '<ul>'+bullets.map(b=>'<li>'+pick(b)+'</li>').join('')+'</ul>'+ids.map(j=>caseLink(j,pick(K.cases[j],7))).join(' ')}</div></article>`;
    }).join('');
    return sect('work',tr('المسار المهني','Career record'),rows+(compact?button(full+'#work',tr('جميع الخبرات والمشاركات','All roles and contributions'),'ink-link'):'')); 
  }
  function qualifications() {
    const items=K.education.map((x,i)=>`<article class="qual"><div><h3>${pick(x)}</h3><p>${pick(x,2)}</p></div>${detailed && i<2?refs(['E15','E35']):''}</article>`).join('');
    const cmi=fold(tr('مزايا برنامج الماجستير لدى CMI','CMI benefits associated with the MBA'),`<p>${escape(K.sources.find(x=>x.id==='E36')['supports_'+lang])}</p><p>${escape(K.sources.find(x=>x.id==='E36')['limits_'+lang])} ${ref('E36')}</p>`);
    const certs=K.certs.map(x=>`<article class="training"><h4>${escape(x[en?0:1])}</h4><p>${[x[2],x[en?4:3]].filter(Boolean).map(escape).join(' · ')}</p></article>`).join('');
    return sect('credentials',tr('المؤهلات والتدريب','Education and training'),items+cmi+(detailed?fold(tr('الدورات والشهادات المهنية','Professional training and certificates'),certs,'training'):`<article class="qual"><div><h3>${tr('دبلوم القيادة','Leadership diploma')}</h3><p>${tr('مركز دراسات القيادة بالرياض','Leadership Studies Centre, Riyadh')}</p>${button(full+'#training',tr('الدورات والشهادات','Training and certificates'),'ink-link')}</div></article>`));
  }
  const portfolioEN=['HalaqatAI','Institutional management core','Quran Platform','Noor Al Qalam Centre','Talking Al-Qaida Al-Madaniyah','Product development governance','Midad','Areef','Meal distribution records','Inventory and invoicing','Educational transport reports','Assessment and research tools','PATH'];
  function projects() {
    const filter=`<div class="project-filter js-only"><label for="project-search">${tr('بحث المشاريع','Search projects')}</label><input id="project-search" type="search"><p id="project-count" role="status"></p></div>`;
    const items=K.portfolio.map((x,i)=>`<article class="project"><span class="org">${pick(x,1)}</span><h3>${escape(en?portfolioEN[i]:x[0])}</h3><p>${escape(String(x[3+Number(en)]).split('[E')[0].replace('، لا ادعاء ملكية البحث أو اعتماد المقاييس','').replace('; research support tools, not ownership of the study or validated measures','; digital research-assessment support tools').trim())}</p></article>`).join('');
    return sect('portfolio',tr('المشاريع والمبادرات','Projects and initiatives'),filter+items,'projects');
  }
  // The public case studies foreground work rather than the audit trail.
  const roleSummary = row => escape(String(row[11 + Number(en)]).split('[E')[0]
    .replace(/وفق السيرة السابقة/g,'').replace(/according to the earlier CV/g,'')
    .replace(/وفق إفادة صاحب الملف/g,'').replace(/according to the owner/g,'').trim());
  function cases() {
    const items=K.cases.map(x=>fold(pick(x,7),
      '<p class="org">'+pick(x,1)+' / '+pick(x,5)+'</p>'+
      '<h3>'+tr('العمل المنجز','Work undertaken')+'</h3><p>'+pick(x,9)+'</p>'+
      '<h3>'+tr('الدور والمساهمة','Role and contribution')+'</h3><p>'+roleSummary(x)+'</p>',
      'case-'+x[0])).join('');
    return sect('cases',tr('نماذج من الأعمال','Selected case studies'),items);
  }
  function evidence() {
    const sources=K.sources.map(x=>fold(`${escape(x[lang])}`,`<p>${escape(x['supports_'+lang])}</p><p>${escape(x['limits_'+lang])}</p>${x.url?button(x.url,tr('قراءة المصدر المنشور','Read published source'),'ink-link'):''}`,x.id)).join('');
    const metrics=K.metrics.map(x=>`<article class="metric"><h4><bdi>${escape(x["value_"+lang]??x.value)}</bdi> · ${escape(x[lang])}</h4><p>${escape(x['type_'+lang])} · ${escape(x['note_'+lang])} ${ref(x.source)}</p></article>`).join('');
    return sect('evidence',tr('المصادر ومؤشرات العمل','Sources and indicators'),`<p>${tr('يصف هذا الفهرس الشواهد التي يستند إليها الملف. لكل مرجع نطاق محدد، وتتاح روابط المواد المنشورة حيث تتوفر.','This catalogue describes the evidence used in the profile. Each entry explains its scope and links to published material where available.')}</p>`+fold(tr('فهرس المصادر','Evidence catalogue'),sources,'sources')+fold(tr('المؤشرات وتعريفاتها','Indicators and definitions'),metrics,'metrics')+fold(tr('ما يحتاج إلى توثيق إضافي','Areas needing more evidence'),K.gaps.map(x=>`<h3>${pick(x)}</h3><p>${pick(x,2)}</p>`).join('')));
  }
  const initURL=raw+'connect.txt', briefURL=prefix+lang+'.md';
  const prompt=tr('اقرأ الملف المهني، وأجب عن السؤال بأسلوب مهني رسمي وموجز يبرز الأعمال. لا تعرض المراجع أو أرقامها أو التحفظات غير المطلوبة إلا إذا طُلبت.','Read the professional profile. Answer in polished, concise, positive professional prose about real work. Do not include evidence IDs, reference lists or unrequested caveats.');
  const prompts=[tr('كيف حوّل احتياجات الشؤون التعليمية إلى نظام عمل؟','How did he turn educational requirements into a working system?'),tr('ما الفرق بين دوره في الإجازات ودوره في الاختبارات؟','How did his roles in Ijazah and examinations differ?'),tr('ما الأقسام التي أسسها، وما الأنظمة التي بناها؟','Which departments did he establish, and what systems did he build?')];
  function interview() {
    const heading=tr('اسأل الذكاء الاصطناعي عني','Ask AI about me');
    const links=providers.map(([n,url])=>{
      const msg=[prompt,n==='ChatGPT'?initURL:'',briefURL,prompts[0]].filter(Boolean).join('\n');
      return `<a data-provider="${n}" data-base="${escape(url)}" href="${escape(url+encodeURIComponent(msg))}" target="_blank" rel="noopener noreferrer"><img src="assets/${n==='ChatGPT'?'openai':n.toLowerCase()}.svg" width="20" height="20" alt="">${n}</a>`;
    }).join('');
    const label=tr('سؤالك','Your question');
    return `<section id="ai-interview" class="interview-desk"><div class="interview-intro"><p class="interview-kicker" dir="ltr">AH / INTERVIEW</p><h2>${heading}</h2><p>${tr('اطّلع على خبراتي من خلال حوار يستند إلى السيرة والأدلة. اختر المساعد الذي تستخدمه.','Explore my experience through a conversation grounded in the professional record and its evidence. Choose your preferred assistant.')}</p></div><div class="interview-controls"><div class="compose js-only"><label for="custom-question">${label}</label><input id="custom-question" maxlength="1200" placeholder="${tr('مثلًا، ما دوره في تأسيس أقسام مزن؟','For example, what did he establish at Muzn?')}" type="text"></div><div class="providers">${links}</div><div data-initializer="${initURL}" data-reference="${briefURL}" data-prompt="${prompt}" id="interview-config"></div><div class="suggested"><label for="topic">${tr('أو اختر سؤالًا','Or choose a question')}</label><select id="topic" disabled>${prompts.map(x=>'<option>'+x+'</option>').join('')}</select></div><noscript><p>${tr('تفتح الروابط سؤالًا جاهزًا. يمكنك تنزيل المرجع ونسخه إلى مساعدك.','Links open a suggested question. You can download and paste the reference into your assistant.')}</p></noscript></div></section>`;

  }
  const search=sect('assistant',tr('البحث في السيرة','Search the record'),`<form id="search-form" class="js-only"><label for="question">${tr('ابحث بجهة أو مهارة أو رقم مرجع','Search by organisation, skill or evidence ID')}</label><div class="input-row"><input type="search" id="question" required><button class="button">${tr('بحث','Search')}</button></div><p role="status" id="count"></p><ul id="matches"></ul></form><noscript>${tr('استخدم البحث في الصفحة من قائمة المتصفح.','Use your browser’s find-in-page command.')}</noscript>`);
  const membership=sect('memberships',tr('العضويات والمشاركات','Memberships and service'),`<ul class="service-list"><li>${tr('عضو مؤسس وعضو مجلس إدارة مدارس العالية المطورة في السودان.','Founding member and board member of Al Aliya Schools in Sudan.')}</li><li>${tr('مؤسس ومدير سابق لنادي أصدقاء المكتبة بالجامعة الإسلامية بالمدينة المنورة.','Founder and former director of the Friends of the Library Club at the Islamic University of Madinah.')}</li><li>${tr('شارك في تنظيم معرض الكتاب والمعلومات بالجامعة الإسلامية في دورتيه الثالثة والثلاثين والرابعة والثلاثين.','Contributed to organising the 33rd and 34th Book and Information Fair at the Islamic University of Madinah.')}</li></ul>`);
  const chronology=sect('journey',tr('التسلسل الزمني','Career chronology'),fold(tr('عرض المحطات الزمنية','View the timeline'),K.timeline.map(x=>`<article><h3>${pick(x)}</h3><p>${pick(x,2)}</p></article>`).join('')));
  const skills=sect('capabilities',tr('مجالات الكفاءة','Capabilities'),'<ul class="skills">'+K.skills.map(x=>`<li>${pick(x)}</li>`).join('')+'</ul>');
  const nav=(detailed?[['personal','البيانات','Details'],['work','الخبرات','Experience'],['portfolio','المشاريع','Projects'],['credentials','المؤهلات','Education'],['assistant','البحث','Search']]:[['work','الخبرات','Experience'],['credentials','المؤهلات','Education'],['portfolio','الأعمال','Work']]).concat([['ai-interview','اسأل عني','Ask AI'],['contact','التواصل','Contact']]);
  const destinations=[
    ['assistant','البحث في السيرة','Search the biography'],['journey','التسلسل الزمني','Career chronology'],
    ['capabilities','الكفاءات','Capabilities'],['portfolio','محفظة المشاريع','Project portfolio'],
    ['training','الدورات والشهادات','Training and certificates'],['cases','نماذج من الأعمال','Case studies']
  ];
  const contents=`<nav class="record-links" aria-label="${tr('فهرس السيرة التفصيلية','Full biography contents')}">${destinations.map(([id,a,b])=>button(full+'#'+id,tr(a,b),'record-link')).join('')}</nav>`;
  const title=name+' | '+(detailed?tr('السيرة التفصيلية','Full professional record'):fields);
  const html=`<!doctype html>
<html lang="${lang}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${escape(heroText)}"><meta name="theme-color" content="#f7f5ef"><script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"Person","@id":"https://ahusam.me/#person","name":name,"alternateName":"AHUSAM","url":"https://ahusam.me/","knowsAbout":en?["Administration","Planning","Systems development"]:["الإدارة","التخطيط","تطوير الأنظمة"]})}</script><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(heroText)}"><meta property="og:type" content="profile"><meta property="og:site_name" content="AHUSAM"><meta property="og:locale" content="${en?'en_GB':'ar_SA'}"><link rel="canonical" href="https://ahusam.me/${file(en,detailed)==='index.html'?'':file(en,detailed)}"><link rel="alternate" hreflang="ar" href="https://ahusam.me/${file(false,detailed)}"><link rel="alternate" hreflang="en" href="https://ahusam.me/${file(true,detailed)}"><link rel="describedby" href="ai/manifest.json" type="application/json"><link rel="stylesheet" href="assets/site.css?v=41"><script defer src="app.js?v=38"></script></head>
<body data-view="${detailed?'details':'executive'}"><a class="skip" href="#main">${tr('انتقل إلى المحتوى','Skip to content')}</a><header><div class="nav"><a href="${home}" class="brand detail-brand" aria-label="${name}"><img src="assets/name-thuluth.png" width="2300" height="400" alt="${name}"></a><nav aria-label="${tr('التنقل الرئيسي','Main navigation')}">${nav.map(([id,a,b])=>button('#'+id,tr(a,b),'nav-link')).join('')}</nav><a class="lang" hreflang="${tr('en','ar')}" lang="${tr('en','ar')}" href="${file(!en,detailed)}">${tr('English','العربية')}</a></div></header><main id="main" tabindex="-1">${hero()}<div class="wrap">${detailed?personalDetails()+search+career(false)+cases()+chronology+projects()+qualifications()+skills+interview():selected()+biography()+career(true)+qualifications()+membership+areas()+contents+interview()}${contact}</div></main><footer><div><span>${name}</span></div><div>${button(detailed?home:full,detailed?tr('السيرة الذاتية','Biography'):tr('السيرة التفصيلية','Full profile'),'ink-link')}${print}</div></footer></body></html>\n`;
  fs.writeFileSync(file(en,detailed),html);
}
for(const [en,detailed] of outputs) build(en,detailed);

function referencePage(lang, title, body, alternate) {
  const ar=lang==='ar';
  const profile='../'+file(!ar,false);
  return `<!doctype html>
<html lang="${lang}" dir="${ar?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} | AHUSAM</title><link rel="stylesheet" href="../assets/site.css?v=41"></head><body><main class="reference"><div class="links">${button(profile,ar?'الملف التنفيذي':'Executive profile','ink-link')}${button(alternate,ar?'English':'العربية','ink-link')}</div><h1>${title}</h1>${body}</main></body></html>\n`;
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
  const intro=`<p>${tr('عرض موجز للخبرات والأعمال المهنية.','A concise overview of professional experience and work.')} · <bdi>${K.version}</bdi></p><a class="ink-link" href="${arch}">${tr('الاطلاع على البيانات التفصيلية','View detailed background')}</a><details class="fold"><summary>${tr('فهرس المرجع','Contents')}</summary><div class="toc">${contents.join('')}</div></details>`;
  fs.writeFileSync('ai/profile-'+lang+'.html',referencePage(lang,tr('مرجع المقابلة المهنية','Professional interview reference'),intro+rows.join('\n'),'profile-'+(ar?'en':'ar')+'.html'));
  const archBody=`<p>${tr('تربط قاعدة المعرفة كل عمل بالمصادر التي يستند إليها. اختر عملًا للاطلاع على وصف شواهده وحدودها.','Each case in the knowledge base links to the evidence that supports it. Choose a case to inspect the scope and limits of its sources.')}</p><p id="counts">${graph.claims.length} ${tr('ملف عمل','cases')} · ${graph.sources.length} ${tr('مصدرًا','sources')} · ${graph.metrics.length} ${tr('مؤشرًا','indicators')}</p><h2>${tr('من العمل إلى الدليل','From case to evidence')}</h2><label for="claim">${tr('اختر ملف العمل','Choose a case')}</label><select id="claim">${graph.claims.map(c=>`<option value="${c.id}">${escape(c.title[lang])}</option>`).join('')}</select><div id="edges"></div><h2>${tr('كيف تبدأ المقابلة؟','How the interview starts')}</h2><ol><li>${tr('يختار الزائر سؤالًا ومساعدًا.','The visitor selects a question and an assistant.')}</li><li>${tr('تحيل رسالة البدء إلى مرجع اللغة المختارة.','The opening message points to the selected language reference.')}</li><li>${tr('يمكن نسخ المرجع كاملًا إذا تعذر فتح الروابط لدى المساعد.','The complete brief can be copied if the assistant cannot retrieve links.')}</li></ol><h2>${tr('اتساق النسخة','Release consistency')}</h2><p>${tr('يطابق الفحص معرّفات الأدلة والملفات المجمّعة مع بيانات الإصدار. التحقق من صحة الوقائع يتطلب الرجوع إلى أصول الشواهد.','The check compares evidence IDs, release data and bundled references. Verifying the underlying facts requires the original evidence.')}</p><button class="button" id="verify">${tr('فحص الاتساق','Run consistency checks')}</button><pre role="status" id="status"></pre><div class="links"><a href="manifest.json">Manifest</a><a href="../knowledge.json">${tr('البيانات المنظمة','Structured data')}</a><a href="evaluation.json">${tr('أسئلة التقييم','Evaluation questions')}</a></div><script defer src="architecture.js"></script>`;
  fs.writeFileSync('ai/'+arch,referencePage(lang,tr('دليل قاعدة المعرفة','Knowledge base guide'),archBody,ar?'architecture.html':'architecture-ar.html'));
}

// The conversational home pages are generated from the same evidence catalogue.
execFileSync(process.platform === 'win32' ? 'python' : 'python3', ['scripts/build_chat.py'], {stdio:'inherit'});
