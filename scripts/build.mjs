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
  const heroText=tr('بدأ عبدالرحمن حسام الدين الشيخ عمله الإداري في حلقات المسجد النبوي عام 2015، وعمل في القبول والتسجيل وتنسيق الاختبارات. ويعمل حاليًا في شعبة تقنية المعلومات، حيث يُعنى بتحليل الأنظمة وتطوير أعمال الشؤون التعليمية.','Abdulrahman Husamuddin Al-Sheikh began his administrative career with the Prophet’s Mosque Quran circles in 2015, working in admissions, registration and examination coordination. He now works in the Information Technology Section, with a focus on systems analysis and educational administration.');
  function hero() {
    if (detailed) return `<div id="top" class="detail-intro">${button(home,tr('السيرة الذاتية','Biography'),'ink-link')}<h1>${tr('السيرة المهنية التفصيلية','Full professional record')}</h1><p>${name} · ${kicker} · ${escape(K.identity['nationality_'+lang])}</p><div class="actions">${button('#assistant',tr('البحث في السيرة','Search the record'),'outline')}${print}</div></div>`;
    const profileActions = button(full,tr('السيرة التفصيلية','Full biography'),'intro-link') + print;
    const source="https://commons.wikimedia.org/wiki/File:Umbrellas_at_Prophet%27s_Mosque_in_Medina.jpg";
    const credit=`<details class="photo-credit"><summary>${tr('الصورة','Photo credit')}</summary><p>${tr('مظلات المسجد النبوي، تصوير أحمد سعدون، 2014. جرى اقتصاص الصورة وضغطها للعرض.','Courtyard umbrellas, photographed by Ahmed Sadoon, 2014. Cropped and compressed for display.')} <a href="${source}">${tr('الأصل','Original')}</a> · <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a></p></details>`;
    return `<div class="city-cover" id="top"><picture><source media="(max-width:600px)" srcset="assets/madinah-600.webp"><img class="city-photo" src="assets/madinah-1120.webp" width="1120" height="586" fetchpriority="high" alt="${tr('مظلات ساحات المسجد النبوي في المدينة المنورة','Courtyard umbrellas at the Prophet’s Mosque in Madinah')}"></picture><div class="city-inner"><div class="identity"><p class="cover-meta">${kicker}</p><h1><img src="assets/signature.webp" width="1320" height="224" alt=""><span class="${en?'cover-name':'sr'}">${name}</span></h1><p class="cover-fields">${fields}</p><div class="cover-actions">${profileActions}</div></div></div>${credit}</div><div class="interview-band">${interview()}</div>`;


  }
  function biography() {
    const second=tr('أسّس في جمعية مزن للإتقان قسمي الإجازات والاختبارات وطوّر إجراءاتهما وأنظمتهما. وشارك في التخطيط لمسابقة قارئ المدينة وتنفيذها، وبنى نظامها الإلكتروني من التسجيل إلى إصدار النتائج.','At Muzn Association, he established the Ijazah and Examination departments and developed their procedures and systems. He also contributed to planning and delivering the Qari Al Madinah competition and built its electronic system, from registration through to publication of results.');
    return sect('about',tr('نبذة','Biography'),`<div class="bio-prose"><p>${heroText}</p><p>${second}</p></div>`);
  }
  function selected() {
    const entries=[
      {id:'haram',i:0,place:tr('حلقات المسجد النبوي','Prophet’s Mosque circles'),title:tr('كيف تتحول الزيارة إلى متابعة؟','What happens after a supervisory visit?'),body:tr('يسجّل الموجّه ملاحظته في الزيارة، ثم يردّ المعلم عليها. في منظومة الشؤون التعليمية التي بنيتُها، يجتمع السجل والرد في تقرير يرجع إليه فريق المتابعة.','A supervisor records an observation and the teacher responds. In the educational affairs system I built, the record and response are brought together in a report for the supervision team.'),steps:tr(['زيارة الموجّه','ردّ المعلم','تقرير المتابعة'],['Supervisory visit','Teacher response','Follow-up report']),question:tr('ما دور عبدالرحمن في بناء منظومة المتابعة، وما الذي يوثقه سجل التقييم؟','What was Abdulrahman’s role in building the supervision system, and what do the evaluation records establish?')},
      {id:'muzn',i:1,place:tr('جمعية مزن للإتقان','Muzn Association'),title:tr('رحلة الطالب إلى الإجازة','A student’s path to an Ijazah'),body:tr('عند تأسيس قسم الإجازات، كان من مهامي تنظيم ما يحدث بعد تقديم الطلب. طوّرتُ النظام لمتابعة المقابلة وتوجيه الطالب إلى المجيز، ثم متابعة إنجازه حتى إصدار الإجازة.','When I established the Ijazah department, my responsibilities included organising what happened after an application. I developed the system to track interviews, assign students to authorised instructors and follow their progress through certification.'),steps:tr(['طلب ومقابلة','توجيه ومتابعة','إصدار الإجازة'],['Application and interview','Assignment and follow-up','Certification']),question:tr('كيف أسّس عبدالرحمن قسم الإجازات وطوّر نظامه في جمعية مزن؟','How did Abdulrahman establish the Ijazah department and develop its system at Muzn?')},
      {id:'qari',i:2,place:tr('قارئ المدينة','Qari Al Madinah'),title:tr('من التسجيل إلى منصة التكريم','From registration to the awards ceremony'),body:tr('شاركتُ في التخطيط للمسابقة وتنفيذها، وبنيتُ النظام الذي يربط التسجيل والتصفيات بعمل لجان التحكيم. وفي نهاية المسار تُفرز النتائج وتُعدّ التقارير.','I helped plan and deliver the competition and built the system connecting registration and qualifying rounds with the judges’ work. The workflow concludes with ranking results and preparing reports.'),steps:tr(['تسجيل وتصفيات','تحكيم','فرز النتائج'],['Registration and qualifiers','Judging','Results']),question:tr('ما الذي تولاه عبدالرحمن في تخطيط مسابقة قارئ المدينة، وما الذي بناه بنفسه؟','Which parts of Qari Al Madinah did Abdulrahman help plan and what did he build himself?')}
    ];
    const choices=entries.map(x=>`<a id="choose-${x.id}" href="#story-${x.id}" data-story-choice="${x.id}">${x.place}</a>`).join('');
    const panels=entries.map(x=>`<article class="story-panel" id="story-${x.id}"><div><h3>${x.title}</h3><p>${x.body}</p><div class="story-actions">${caseLink(x.i,tr('ملف العمل وشواهده','Read the case and evidence'))}<button type="button" class="js-only" data-story-question="${escape(x.question)}">${tr('اسأل عن هذا العمل','Ask about this work')}</button></div></div><ol class="story-steps">${x.steps.map(step=>'<li>'+escape(step)+'</li>').join('')}</ol></article>`).join('');
    return sect('portfolio',tr('من دفتر العمل','From my work'),`<div class="story-switcher" aria-label="${tr('اختر عملًا','Choose a case')}">${choices}</div><div class="story-panels">${panels}</div><p id="development">${button(full+'#portfolio',tr('المشاريع والمبادرات قيد التطوير','Projects and initiatives in development'),'ink-link')}</p>`,'casebook');
  }
  function areas() {
    const groups=[
      ['التخطيط والاستراتيجية','Strategy and planning',[1,2,4,5]],
      ['التطوير المؤسسي','Institutional development',[1,4,5,3]],
      ['التحول الرقمي','Digital transformation',[0,2,3,1]],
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
    const items=K.portfolio.map((x,i)=>`<article class="project"><span class="org">${pick(x,1)}</span><h3>${escape(en?portfolioEN[i]:x[0])}</h3><p>${pick(x,3)}</p></article>`).join('');
    return sect('portfolio',tr('المشاريع والمبادرات','Projects and initiatives'),filter+items,'projects');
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
    const heading=tr('اسأل الذكاء الاصطناعي عني','Ask AI about me');
    const links=providers.map(([n,url])=>{
      const msg=[prompt,n==='ChatGPT'?initURL:'',briefURL,prompts[0]].filter(Boolean).join('\n');
      return `<a data-provider="${n}" data-base="${escape(url)}" href="${escape(n==='Gemini'?url:url+encodeURIComponent(msg))}" target="_blank" rel="noopener noreferrer">${n}</a>`;
    }).join('');
    const recovery=`<div class="utility js-only"><button data-copy="short">${tr('نسخ رسالة البدء','Copy opening message')}</button><button data-copy="direct">${tr('نسخ المرجع والسؤال','Copy reference and question')}</button><button data-copy="full">${tr('نسخ الملف الكامل','Copy full brief')}</button></div><div class="file-links">${button('ai/profile-'+lang+'.html',tr('قراءة المرجع','Read reference'),'ink-link')}<a href="ai/interview-${lang}.md" download>${tr('تنزيل ملف المقابلة','Download interview brief')}</a><a href="skills/ahusam-professional-advisor/SKILL.md" download="SKILL.md">${tr('تنزيل ملف المهارة','Download assistant skill')}</a></div>`;
    const label=tr('سؤالك','Your question');
    return `<section id="ai-interview" class="interview-desk"><div class="interview-heading"><h2>${heading}</h2><p>${tr('اكتب سؤالك، ثم اختر المساعد لفتح محادثة تستند إلى سيرتي.','Write a question, then choose an assistant to discuss my professional record.')}</p></div><div class="interview-controls"><div class="compose js-only"><label for="custom-question">${label}</label><input id="custom-question" maxlength="1200" placeholder="${tr('مثلًا، ما دوره في تأسيس أقسام مزن؟','For example, what did he establish at Muzn?')}" type="text"></div><div class="providers">${links}</div><p class="hint">${tr('في Gemini، الصق الرسالة بعد فتح المحادثة.','For Gemini, paste the message after the conversation opens.')}</p><div data-initializer="${initURL}" data-reference="${briefURL}" data-prompt="${prompt}" id="interview-config"></div><p id="copy-status" role="status"></p><textarea id="manual" hidden readonly aria-label="${tr('نص للنسخ','Text to copy')}"></textarea><div class="suggested"><label for="topic">${tr('أو اختر سؤالًا','Or choose a question')}</label><select id="topic" disabled>${prompts.map(x=>'<option>'+x+'</option>').join('')}</select></div>${fold(tr('نسخ الرسالة وتنزيل المرجع','Copy the message or download the reference'),recovery)}<noscript><p>${tr('تفتح الروابط سؤالًا جاهزًا. يمكنك تنزيل المرجع ونسخه إلى مساعدك.','Links open a suggested question. You can download and paste the reference into your assistant.')}</p></noscript></div></section>`;

  }
  const search=sect('assistant',tr('البحث في السيرة','Search the record'),`<form id="search-form" class="js-only"><label for="question">${tr('ابحث بجهة أو مهارة أو رقم مرجع','Search by organisation, skill or evidence ID')}</label><div class="input-row"><input type="search" id="question" required><button class="button">${tr('بحث','Search')}</button></div><p role="status" id="count"></p><ul id="matches"></ul></form><noscript>${tr('استخدم البحث في الصفحة من قائمة المتصفح.','Use your browser’s find-in-page command.')}</noscript>`);
  const membership=sect('memberships',tr('العضويات والمشاركات','Memberships and service'),`<ul class="service-list"><li>${tr('مالك مشارك وعضو مؤسس وعضو مجلس إدارة مدارس العالية المطورة في السودان.','Co-owner, founding member and board member of Al Aliya Schools in Sudan.')}</li><li>${tr('مؤسس ومدير سابق لنادي أصدقاء المكتبة بالجامعة الإسلامية بالمدينة المنورة.','Founder and former director of the Friends of the Library Club at the Islamic University of Madinah.')}</li><li>${tr('شارك في تنظيم معرض الكتاب والمعلومات بالجامعة الإسلامية في دورتيه الثالثة والثلاثين والرابعة والثلاثين.','Contributed to organising the 33rd and 34th Book and Information Fair at the Islamic University of Madinah.')}</li></ul>`);
  const chronology=sect('journey',tr('التسلسل الزمني','Career chronology'),fold(tr('عرض المحطات الزمنية','View the timeline'),K.timeline.map(x=>`<article><h3>${pick(x)}</h3><p>${pick(x,2)}</p></article>`).join('')));
  const skills=sect('capabilities',tr('مجالات الكفاءة','Capabilities'),'<ul class="skills">'+K.skills.map(x=>`<li>${pick(x)}</li>`).join('')+'</ul>');
  const nav=(detailed?[['work','الخبرات','Experience'],['portfolio','المشاريع','Projects'],['credentials','المؤهلات','Education'],['assistant','البحث','Search']]:[['work','الخبرات','Experience'],['credentials','المؤهلات','Education'],['portfolio','الأعمال','Work']]).concat([['ai-interview','اسأل عني','Ask AI']]);
  const destinations=[
    ['assistant','البحث في السيرة','Search the biography'],['journey','التسلسل الزمني','Career chronology'],
    ['capabilities','الكفاءات','Capabilities'],['portfolio','محفظة المشاريع','Project portfolio'],
    ['training','الدورات والشهادات','Training and certificates'],['evidence','الشواهد والمؤشرات','Evidence and indicators']
  ];
  const contents=`<nav class="record-links" aria-label="${tr('فهرس السيرة التفصيلية','Full biography contents')}">${destinations.map(([id,a,b])=>button(full+'#'+id,tr(a,b),'record-link')).join('')}</nav>`;
  const title=name+' | '+(detailed?tr('السيرة التفصيلية','Full professional record'):fields);
  const html=`<!doctype html>
<html lang="${lang}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${escape(heroText)}"><meta name="theme-color" content="#12352e"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(heroText)}"><meta property="og:type" content="profile"><meta property="og:site_name" content="AHUSAM"><meta property="og:locale" content="${en?'en_GB':'ar_SA'}"><link rel="canonical" href="https://ahusam.me/${file(en,detailed)==='index.html'?'':file(en,detailed)}"><link rel="alternate" hreflang="ar" href="https://ahusam.me/${file(false,detailed)}"><link rel="alternate" hreflang="en" href="https://ahusam.me/${file(true,detailed)}"><link rel="describedby" href="ai/manifest.json" type="application/json"><link rel="stylesheet" href="assets/site.css?v=33"><script defer src="app.js?v=33"></script></head>
<body data-view="${detailed?'details':'executive'}"><a class="skip" href="#main">${tr('انتقل إلى المحتوى','Skip to content')}</a><header><div class="nav"><a href="${home}" class="brand" dir="ltr">AHUSAM</a><nav aria-label="${tr('التنقل الرئيسي','Main navigation')}">${nav.map(([id,a,b])=>button('#'+id,tr(a,b),'nav-link')).join('')}</nav><a class="lang" hreflang="${tr('en','ar')}" lang="${tr('en','ar')}" href="${file(!en,detailed)}">${tr('English','العربية')}</a></div></header><main id="main" tabindex="-1">${hero()}<div class="wrap">${detailed?search+career(false)+cases()+chronology+projects()+qualifications()+skills+evidence()+interview():biography()+selected()+career(true)+qualifications()+membership+areas()+contents}</div></main><footer><div><b dir="ltr">AHUSAM</b><span>${name}</span></div><div>${button(detailed?home:full,detailed?tr('السيرة الذاتية','Biography'):tr('السيرة التفصيلية','Full profile'),'ink-link')}${print}</div></footer></body></html>\n`;
  fs.writeFileSync(file(en,detailed),html);
}
for(const [en,detailed] of outputs) build(en,detailed);

function referencePage(lang, title, body, alternate) {
  const ar=lang==='ar';
  const profile='../'+file(!ar,false);
  return `<!doctype html>
<html lang="${lang}" dir="${ar?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} | AHUSAM</title><link rel="stylesheet" href="../assets/site.css?v=33"></head><body><main class="reference"><div class="links">${button(profile,ar?'الملف التنفيذي':'Executive profile','ink-link')}${button(alternate,ar?'English':'العربية','ink-link')}</div><h1>${title}</h1>${body}</main></body></html>\n`;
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
