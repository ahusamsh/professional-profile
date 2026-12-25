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
const outputs = [[false,true],[true,true]];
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
  const copy=key=>K.profile[key][Number(en)];
  const fields=copy('role');
  const sect = (id,title,body,cls='') => `<section id="${id}" class="section ${cls}"><h2>${title}</h2>${body}</section>`;
  const fold = (title,body,id='',cls='') => `<details ${id ? 'id="'+id+'"' : ''} class="fold ${cls}"><summary>${title}</summary><div class="fold-body">${body}</div></details>`;
  const caseLink=(i,label) => button((detailed?'':full)+'#case-'+K.cases[i][0],label,'ink-link');
  const publicInfo=K.public_contact;
  const contactEmail='me@ahusam.me';
  const contactLabel=tr('للتواصل','Contact');
  const contactLink=button('#contact',contactLabel,'contact-link');
  const contact=sect('contact',contactLabel,
   '<div class="contact-content">'+
   '<a class="contact-email" href="mailto:'+contactEmail+'" dir="ltr">'+contactEmail+'</a>'+
   '<p><a href="tel:'+publicInfo.phone+'" dir="ltr">'+publicInfo.phone+'</a></p></div>','contact-section');
  const print=`<button class="quiet js-only" type="button" data-print>${tr('طباعة السيرة PDF','Print CV as PDF')}</button>`;
  const heroText=K.identity[lang];
  const printLinks = [
    ['site','https://ahusam.me/',tr('الموقع','Website'),'ahusam.me'],
    ['chatgpt','https://ahusam.me/g/','ChatGPT','ahusam.me/g/'],
    ['claude','https://ahusam.me/c/','Claude','ahusam.me/c/']
  ];
  const printBand = `<aside class="cv-print-links" aria-label="${tr('روابط السيرة','CV links')}">${printLinks.map(([id,url,label,short])=>`<a class="cv-print-qr" href="${url}"><img src="assets/cv-qr-${id}.svg" width="76" height="76" alt=""><span><strong>${escape(label)}</strong><bdi dir="ltr">${short}</bdi></span></a>`).join('')}</aside>`;
  const printItem = (title,description) => `<div class="cv-print-item"><h3>${escape(title)}</h3><p>${escape(description)}</p></div>`;
  const printAchievement = i => printItem(K.achievements[i][Number(en)],K.achievements[i][2+Number(en)]);
  const shortEducation=K.education.slice(0,3).map((row,i)=>{
    const school=i<2?tr('International Business Academy of Switzerland (IBAS)، سويسرا','International Business Academy of Switzerland (IBAS), Switzerland'):tr('جامعة أم درمان الإسلامية','Omdurman Islamic University');
    return printItem(row[Number(en)],school+' · '+tr('قيد الدراسة','In progress'));
  }).join('');
  const printName = `<div class="cv-print-name"><img class="cv-print-signature" src="assets/identity-signature.png" alt="" width="2096" height="380"><h2>${name}</h2><p>${escape(fields)}</p></div>`;
  const printContact = `<div class="cv-print-contact" aria-label="${contactLabel}"><a href="https://ahusam.me/" dir="ltr">ahusam.me</a><a href="mailto:${contactEmail}" dir="ltr">${contactEmail}</a><a href="tel:${publicInfo.phone}" dir="ltr">${publicInfo.phone}</a></div>`;
  const printSummary = `<div class="cv-print-summary" aria-label="${tr('مختصر السيرة الذاتية','CV summary')}">
     <section class="cv-print-page">
       ${printName}${printContact}
       <h2 class="cv-print-section-title">${tr('حلقات المسجد النبوي','Prophet’s Mosque Quran circles')}</h2>
       <p class="cv-print-lead">${tr('العمل في حلقات المسجد النبوي منذ 2015.','Has worked with the Prophet’s Mosque Quran circles since 2015.')}</p>
       ${[0,1,2].map(printAchievement).join('')}
       <div class="cv-print-end">${printBand}<div class="cv-print-folio"><span>${name}</span><span>01 / 02</span></div></div>
     </section>
     <section class="cv-print-page">
       <div class="cv-print-kicker">${name}</div>
       <h2 class="cv-print-section-title">${tr('جمعية مزن للإتقان','Muzn Association')} <span class="cv-print-employment-date">· ${escape(copy('muznDates'))}</span></h2>
       ${printItem(tr('تأسيس قسمَي الاختبارات والإجازات','Establishment of the Examinations and Ijazah departments'),tr('وضع آلية عمل قسم الاختبارات وتنظيم متابعة احتياجات حلقات الإقراء.','Established procedures for examinations and organised oversight of recitation circles.'))}
       ${printAchievement(5)}${printAchievement(6)}
       <h2 class="cv-print-section-title">${tr('أعمال أخرى','Other work')}</h2>
       ${[7,8].map(printAchievement).join('')}
       <h2 class="cv-print-section-title">${tr('المؤهلات','Education')}</h2>${shortEducation}
       <div class="cv-print-end"><div class="cv-print-folio"><a href="https://ahusam.me/" dir="ltr">ahusam.me</a><span>02 / 02</span></div></div>
     </section>
   </div>`;
  function hero() {
    return `<div id="top" class="detail-intro">${button(home,tr('العودة إلى المحادثة','Back to conversation'),'ink-link')}<h1>${name}</h1>
      <p class="professional-title">${escape(fields)}</p>
      <p>${escape(copy('lead'))}</p>
      <div class="actions">${button('#work',tr('المسار المهني','Career'),'outline')}${button('#credentials',tr('المؤهلات','Education'),'outline')}${contactLink}${print}</div></div>`;
  }
  function expertise() {
    const fields=K.profile.disciplines.map(row=>
      `<article class="expertise" id="skill-${row[0]}"><h3>${pick(row,1)}</h3><p>${pick(row,3)}</p></article>`).join('');
    return sect('capabilities',tr('مجالات الاختصاص','Areas of expertise'),
      '<div class="expertise-list" id="about">'+fields+'</div>');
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
  function career() {
    const role=(i,org,summary,details='')=>{
      const [ar,english,roleAr,roleEn,dateAr,dateEn]=experience[i];
      const date=tr(dateAr,dateEn);
      return `<article class="career-row" id="role-${i}"><div class="career-label"><h3>${escape(org||tr(ar,english))}</h3>${date?'<small>'+escape(date)+'</small>':''}</div><div><p>${escape(summary||tr(roleAr,roleEn))}</p>${details}</div></article>`;
    };
    function responsibilities(...indices) {
      const rows=indices.map(i=>{
        const [, ,a,b, , ,bullets,ids]=experience[i];
        const heading=indices.length>1?'<h4 id="'+(i===indices[0]?'duties-':'role-')+i+'">'+escape(tr(a,b))+'</h4>':'';
        return heading+'<ul>'+bullets.map(b=>'<li>'+pick(b)+'</li>').join('')+'</ul>'+ids.map(j=>caseLink(j,pick(K.cases[j],7))).join(' ');
      });
      return fold(tr('تفصيل المسؤوليات','Responsibilities in detail'),rows.join(''));
    }
    const rows=[
      role(0,null,tr('في شعبة تقنية المعلومات، يحوّل إجراءات الشؤون التعليمية إلى مسارات رقمية مترابطة؛ من القبول والترشيح إلى الاختبارات والشهادات، ومن الزيارة الميدانية إلى متابعة ملاحظاتها.','In the IT Section, he connects education workflows digitally, from admissions and nominations to exams and certificates, and from site visits to follow-up on supervisors’ findings.'),responsibilities(0)),
      role(1,tr('جمعية مزن للإتقان','Muzn Association'),tr('مسمّاه الوظيفي الحالي إداري. أسّس قسمي الإجازات والاختبارات وطوّر مسارين رقميين: الأول يتابع الطالب من طلب الالتحاق إلى إصدار الإجازة، والثاني يربط عمل المختبرين بتسجيل الدرجات ومراجعة النتائج.','His current job title is Administrator. He established the Ijazah and Examinations departments and developed two digital workflows: one tracks applicants through recitation certification; the other connects exam operations with marking and results review.'),responsibilities(1,2,4)),
      role(5,null,tr('عضو مؤسّس وعضو مجلس الإدارة.','Founding member and member of the board of directors.'),responsibilities(5)),
      role(3,null,tr('تطوير نظام يربط التسجيل والتصفيات والتحكيم وفرز النتائج، وشارك في تخطيط عمل اللجان وتنفيذه.','He developed a system connecting registration, qualifying rounds, judging and results, and helped plan and coordinate the committees’ work.'),responsibilities(3))
    ].join('');
    const service=fold(tr('المشاركات والأنشطة الأخرى','Other appointments and activities'),
      [6,7,8,9,10,11].map(i=>role(i,null,null,'<ul>'+experience[i][6].map(b=>'<li>'+pick(b)+'</li>').join('')+'</ul>')).join(''),'service');
    return sect('work',tr('المسؤوليات والعضويات','Roles and board membership'),rows+service);
  }
  function qualifications() {
    const items=[0,1,2,3].map(i=>{
      const x=K.education[i];
      const [institution,status]=x[2+Number(en)].split(' | ');
      const academy='International Business Academy of Switzerland (IBAS)';
      const school=escape(institution).replace(academy,'<bdi dir="ltr" lang="en">'+academy+'</bdi>');
      return `<article class="qual"><div><h3>${pick(x)}</h3><p>${school}</p><strong>${escape(status)}</strong></div></article>`;
    }).join('');
    const certs=K.certs.map(x=>`<article class="training"><h4>${escape(x[en?0:1])}</h4><p>${[x[2],x[en?4:3]].filter(Boolean).map(escape).join(' · ')}</p></article>`).join('');
    return sect('credentials',tr('المؤهلات والتدريب','Education and training'),items+fold(tr('الدورات والشهادات المهنية','Professional training and certificates'),certs,'training'));
  }
  function featured() {
    const ai=[0,6].map(i=>K.portfolio[i]);
    const supplemental=fold(tr('أعمال أخرى','Other achievements'),K.secondary_achievements.map(x=>'<p><strong>'+pick(x)+'</strong> · '+pick(x,2)+'</p>').join(''),'other-achievements');
    const entries=[
      ...K.achievements.map(entry=>[pick(entry),pick(entry,2)]),
      [tr('عريف','Areef'),tr('مشروعه التجاري قيد التطوير ويستخدم الذكاء الاصطناعي.','His commercial project in development uses AI.')],
      [en?K.portfolio_titles_en[0]:ai[0][0],pick(ai[0],3)+' '+tr('المشروع قيد التطوير.','The project is in development.')],
      [en?K.portfolio_titles_en[6]:ai[1][0],pick(ai[1],3)+' '+tr('المشروع قيد التطوير.','The project is in development.')],
    ];
    return sect('featured',tr('أعمال مختارة','Selected work'),'<div class="projects">'+entries.map(([title,description])=>'<article class="project"><h3>'+escape(title)+'</h3><p>'+escape(description)+'</p></article>').join('')+'</div>'+supplemental);
  }
  function projects() {
    const filter=`<div class="project-filter js-only"><label for="project-search">${tr('بحث المشاريع','Search projects')}</label><input id="project-search" type="search"><p id="project-count" role="status"></p></div>`;
    const items=K.portfolio.map((x,i)=>`<article class="project"><h3>${escape(en?K.portfolio_titles_en[i]:x[0])}</h3><p>${escape(String(x[3+Number(en)]).split('[E')[0].trim())}</p></article>`).join('');
    return fold(tr('المشروعات وحالة تطويرها','Projects and development status'),filter+'<div class="projects">'+items+'</div>','portfolio');
  }
  // The public case studies foreground work rather than the audit trail.
  const roleSummary = row => escape(String(row[11 + Number(en)]).split('[E')[0]
    .replace(/وفق السيرة السابقة/g,'').replace(/according to the earlier CV/g,'')
    .replace(/وفق إفادة صاحب الملف/g,'').replace(/according to the owner/g,'').trim());
  function cases() {
    const items=K.cases.map(x=>fold(pick(x,7),
      '<h3>'+tr('المهمة','The task')+'</h3><p>'+pick(x,9)+'</p>'+
      '<h3>'+tr('مساهمته','His contribution')+'</h3><p>'+roleSummary(x)+'</p><p>'+pick(x,1)+'</p>',
      'case-'+x[0])).join('');
    return fold(tr('الأعمال والمسؤوليات التفصيلية','Selected work and responsibilities'),items,'cases');
  }
  const initURL=raw+'connect.txt', briefURL=prefix+lang+'.md';
  const prompt=tr('اقرأ السيرة وأجب بالعربية عن السؤال مباشرة بصياغة رسمية موجزة. ركّز على الاختصاص والمهارات، واذكر تفاصيل الأعمال عند السؤال عنها.','Read the biography and answer directly in formal, concise English. Focus on expertise and skills. Give project details when asked.');
  const prompts=[tr('ما أبرز إنجازات عبدالرحمن في حلقات المسجد النبوي، ومنذ متى يعمل فيها؟','What are Abdulrahman’s main achievements at the Prophet’s Mosque Quran circles, and when did he start there?'),tr('ما مجالات اختصاصه الاستشاري؟','What are his areas of advisory expertise?'),tr('ما منهجه في دراسة البدائل؟','How does he assess alternative courses of action?')];
  function interview() {
    const heading=tr('الاستفسار عن السيرة','Questions about the biography');
    const links=providers.map(([n,url])=>{
      const msg=[prompt,n==='ChatGPT'?initURL:'',briefURL,prompts[0]].filter(Boolean).join('\n');
      return `<a data-provider="${n}" data-base="${escape(url)}" href="${escape(url+encodeURIComponent(msg))}" target="_blank" rel="noopener noreferrer"><img src="assets/${n==='ChatGPT'?'openai':n.toLowerCase()}.svg" width="20" height="20" alt="">${n}</a>`;
    }).join('');
    const label=tr('سؤالك','Your question');
    return `<section id="ai-interview" class="interview-desk"><div class="interview-intro"><p class="interview-kicker" dir="ltr">AH / INTERVIEW</p><h2>${heading}</h2><p>${tr('يفتح المساعد المختار السؤال ورابط السيرة في نافذة جديدة.','The selected assistant opens the question and the biography link in a new tab.')}</p></div><div class="interview-controls"><div class="compose js-only"><label for="custom-question">${label}</label><input id="custom-question" maxlength="1200" placeholder="${tr('ما أبرز مجالات اختصاصه؟','What are his areas of expertise?')}" type="text"></div><div class="providers">${links}</div><div data-initializer="${initURL}" data-reference="${briefURL}" data-prompt="${prompt}" id="interview-config"></div><div class="suggested"><label for="topic">${tr('أو اختر سؤالًا','Or choose a question')}</label><select id="topic" disabled>${prompts.map(x=>'<option>'+x+'</option>').join('')}</select></div><noscript><p>${tr('تفتح الروابط سؤالًا جاهزًا. يمكنك تنزيل المرجع ونسخه إلى مساعدك.','Links open a suggested question. You can download and paste the reference into your assistant.')}</p></noscript></div></section>`;

  }
  const search=sect('assistant',tr('البحث في السيرة','Search the record'),`<form id="search-form" class="js-only"><label for="question">${tr('ابحث باسم جهة أو مشروع أو مهارة','Search by organisation, project or skill')}</label><div class="input-row"><input type="search" id="question" required><button class="button">${tr('بحث','Search')}</button></div><p role="status" id="count"></p><ul id="matches"></ul></form><noscript>${tr('استخدم البحث في الصفحة من قائمة المتصفح.','Use your browser’s find-in-page command.')}</noscript>`);
  const chronology=fold(tr('التسلسل الزمني','Career chronology'),K.timeline.map(x=>`<article><h3>${pick(x)}</h3><p>${pick(x,2)}</p></article>`).join(''),'journey');
  const skills=fold(tr('مهارات أخرى ولغات','Additional skills and languages'),'<ul class="skills">'+K.skills.slice(K.profile.disciplines.length).map(x=>`<li>${pick(x)}</li>`).join('')+'</ul>','other-skills');
  const additional=sect('record',tr('السجل التفصيلي','Detailed record'),chronology+cases()+projects()+skills);
  const nav=[['capabilities','الاختصاصات','Expertise'],['featured','أعمال مختارة','Selected work'],['work','المسؤوليات','Roles'],['credentials','المؤهلات','Education'],['record','السجل','Record'],['assistant','البحث','Search'],['contact','للتواصل','Contact']];
  const title=name+' | '+tr('السيرة المهنية الكاملة','Full professional CV');
  const html=`<!doctype html>
<html lang="${lang}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${escape(heroText)}"><meta name="theme-color" content="#14243B"><script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"Person","@id":"https://ahusam.me/#person","name":name,"alternateName":"AHUSAM","url":"https://ahusam.me/","jobTitle":fields,"description":heroText,"knowsAbout":en?["Business analysis","Process improvement","Systems development"]:["تحليل الأعمال","تطوير الإجراءات","تطوير الأنظمة"]})}</script><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(heroText)}"><meta property="og:type" content="profile"><meta property="og:site_name" content="AHUSAM"><meta property="og:locale" content="${en?'en_GB':'ar_SA'}"><link rel="canonical" href="https://ahusam.me/${file(en,detailed)==='index.html'?'':file(en,detailed)}"><link rel="alternate" hreflang="ar" href="https://ahusam.me/${file(false,detailed)}"><link rel="alternate" hreflang="en" href="https://ahusam.me/${file(true,detailed)}"><link rel="describedby" href="ai/manifest.json" type="application/json"><link rel="stylesheet" href="assets/site.css?v=43"><link rel="stylesheet" href="assets/identity.css?v=3"><link rel="stylesheet" href="assets/cv-print.css?v=3"><script defer src="app.js?v=42"></script></head>
<body data-view="${detailed?'details':'executive'}"><a class="skip" href="#main">${tr('انتقل إلى المحتوى','Skip to content')}</a><header><div class="nav"><a href="${home}" class="brand detail-brand" aria-label="${name}"><img src="assets/identity-signature.png" width="2096" height="380" alt="${name}"></a><nav aria-label="${tr('التنقل الرئيسي','Main navigation')}">${nav.map(([id,a,b])=>button('#'+id,tr(a,b),'nav-link')).join('')}</nav><a class="lang" hreflang="${tr('en','ar')}" lang="${tr('en','ar')}" href="${file(!en,detailed)}">${tr('English','العربية')}</a></div></header><main id="main" tabindex="-1">${hero()}${printSummary}<div class="wrap">${featured()+expertise()+career()+qualifications()+additional+personalDetails()+contact+search+fold(tr('الاستفسار عبر مساعد خارجي','Ask an external assistant'),interview(),'external-assistants')}</div></main><footer><div><span>${name}</span></div><div>${button(home,tr('العودة إلى المحادثة','Back to conversation'),'ink-link')}${print}</div></footer></body></html>\n`;
  fs.writeFileSync(file(en,detailed),html);
}
for(const [en,detailed] of outputs) build(en,detailed);

function referencePage(lang, title, body, alternate) {
  const ar=lang==='ar';
  const profile='../'+file(!ar,false);
  return `<!doctype html>
<html lang="${lang}" dir="${ar?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} | AHUSAM</title><link rel="stylesheet" href="../assets/site.css?v=43"><link rel="stylesheet" href="../assets/identity.css?v=3"></head><body><main class="reference"><header class="identity-reference-header"><a class="identity-reference-brand" href="${profile}"><img class="identity-signature" src="../assets/identity-signature.png" alt="${escape(ar?'عبدالرحمن حسام الدين الشيخ':'Abdulrahman Husamuddin Al-Sheikh')}" width="2096" height="380"></a><div class="links">${button(profile,ar?'محادثة السيرة':'Profile conversation','ink-link')}${button(alternate,ar?'English':'العربية','ink-link')}</div></header><h1>${title}</h1>${body}</main></body></html>\n`;
}
for(const lang of ['ar','en']){
  const ar=lang==='ar', tr=(a,b)=>ar?a:b;
  const brief=read('ai/interview-'+lang+'.md').split('\n<!-- interview guidance -->')[0].trim().split('\n');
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
  const intro=`<p>${escape(K.profile.role[Number(!ar)])} · <bdi>${K.version}</bdi></p><a class="ink-link" href="${arch}">${tr('الاطلاع على البيانات التفصيلية','View detailed background')}</a><details class="fold"><summary>${tr('فهرس المرجع','Contents')}</summary><div class="toc">${contents.join('')}</div></details>`;
  fs.writeFileSync('ai/profile-'+lang+'.html',referencePage(lang,tr('عبدالرحمن حسام الدين الشيخ','Abdulrahman Husamuddin Al-Sheikh'),intro+rows.join('\n'),'profile-'+(ar?'en':'ar')+'.html'));
  const archBody=`<p>${tr('تربط قاعدة المعرفة كل عمل بالمصادر التي يستند إليها. اختر عملًا للاطلاع على وصف شواهده وحدودها.','Each case in the knowledge base links to the evidence that supports it. Choose a case to inspect the scope and limits of its sources.')}</p><p id="counts">${graph.claims.length} ${tr('عملًا','cases')} · ${graph.sources.length} ${tr('مصدرًا','sources')} · ${graph.metrics.length} ${tr('مؤشرًا','indicators')}</p><h2>${tr('من العمل إلى الدليل','From case to evidence')}</h2><label for="claim">${tr('اختر ملف العمل','Choose a case')}</label><select id="claim">${graph.claims.map(c=>`<option value="${c.id}">${escape(c.title[lang])}</option>`).join('')}</select><div id="edges"></div><h2>${tr('كيف تستكشف الخبرة؟','Explore the profile')}</h2><ol><li>${tr('اطرح سؤالك في محادثة السيرة لقراءة الجواب مباشرة.','Ask a question in the profile conversation for a direct answer.')}</li><li>${tr('اختر أحد الأعمال لمراجعة ما أنجزه عبدالرحمن وما تغطّيه الشواهد.','Choose a project to review his role and the evidence behind it.')}</li><li>${tr('للمتابعة مع مساعد خارجي، اختره من السيرة الكاملة.','To continue with an external assistant, choose one from the full CV.')}</li></ol><h2>${tr('اتساق النسخة','Release consistency')}</h2><p>${tr('يطابق الفحص معرّفات الأدلة والملفات المجمّعة مع بيانات الإصدار. التحقق من صحة الوقائع يتطلب الرجوع إلى أصول الشواهد.','The check compares evidence IDs, release data and bundled references. Verifying the underlying facts requires the original evidence.')}</p><button class="button" id="verify">${tr('فحص الاتساق','Run consistency checks')}</button><pre role="status" id="status"></pre><div class="links"><a href="manifest.json">${tr('فهرس الشواهد','Evidence index')}</a><a href="../knowledge.json">${tr('البيانات المنظمة','Structured data')}</a><a href="evaluation.json">${tr('أسئلة التقييم','Evaluation questions')}</a></div><script defer src="architecture.js?v=2"></script>`;
  fs.writeFileSync('ai/'+arch,referencePage(lang,tr('دليل قاعدة المعرفة','Knowledge base guide'),archBody,ar?'architecture.html':'architecture-ar.html'));
}

// Keep the two entry points in sync with the language-specific references.
const briefs=['ar','en'].map(lang=>read('ai/interview-'+lang+'.md').trim());
const archive=['ar','en'].map(lang=>read('ai/background-'+lang+'.md').trim());
const pack='skills/ahusam-professional-advisor/SKILL.md';
const header=read(pack).split('# AHUSAM |')[0].trim();
fs.writeFileSync(pack,[header,briefs[1],briefs[0]].join('\n\n')+'\n');
fs.writeFileSync('llms-full.txt',[read('connect.txt').trim(),...briefs,'# Extended evidence for verification requests',...archive].join('\n\n')+'\n');

// The conversational home pages are generated from the same evidence catalogue.
execFileSync(process.platform === 'win32' ? 'python' : 'python3', ['scripts/build_chat.py'], {stdio:'inherit'});
