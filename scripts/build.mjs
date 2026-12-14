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
  const contactLabel=tr('التواصل المهني','Contact');
  const contactLink=button('#contact',contactLabel,'contact-link');
  const contact=sect('contact',contactLabel,
   '<div class="contact-content"><p>'+copy('contact')+'</p>'+
   '<a class="contact-email" href="mailto:'+contactEmail+'" dir="ltr">'+contactEmail+'</a>'+
   '<p><a href="tel:'+publicInfo.phone+'" dir="ltr">'+publicInfo.phone+'</a> · '+publicInfo['location_'+lang]+'</p></div>','contact-section');
  const print=`<button class="quiet js-only" type="button" data-print>${tr('طباعة السيرة','Print profile')}</button>`;
  const heroText=K.identity[lang];
  function hero() {
    return `<div id="top" class="detail-intro">${button(home,tr('العودة إلى المحادثة','Back to conversation'),'ink-link')}<h1>${name}</h1>
      <p class="professional-title">${escape(fields)}</p>
      <p>${tr('يساعد الجهات على تشخيص أسباب التعطّل، والمفاضلة بين البدائل، وتحديد مسؤولية كل فريق وبناء الأنظمة التي تترجم القرار إلى عمل يومي.','He helps organisations identify why work stalls, compare options, define who is responsible and build systems that put decisions into practice.')}</p>
      <div class="actions">${button('#work',tr('المسار المهني','Experience'),'outline')}${button('#credentials',tr('المؤهلات','Education'),'outline')}${contactLink}${print}</div></div>`;
  }
  function selected() {
    const examples=[
      [7,tr('المفاضلة بين بدائل التشغيل','Weighing operating options'), 'decision','delivery'],
      [0,tr('متابعة الطلب بين عدّة مسؤولين','Tracking a request across teams'),null,'supervision'],
      [12,tr('التحقّق من الجرد والتسليم','Checking stock and deliveries'),'operations',null]
    ];
    const items=examples.map(([i,label,a,b])=>{
      const primary=a?copy(a):tr('في حلقات المسجد النبوي، ربط ترشيح الطالب واعتماده بحجز الموعد وتسجيل الدرجات وتدقيق النتيجة وإصدار الشهادة.','At the Prophet’s Mosque, he connected student nomination and approval with booking, grading, review and certification.');
      const secondary=b==='supervision'?tr('وفي المتابعة ربط تقرير الزيارة بردّ المعلّم وتعليق الموجّه. يضمّ أرشيف التقييم والمتابعة 1,046 سجلًا بين سبتمبر 2023 ويوليو 2024.','He also linked visit reports with teachers’ responses and supervisors’ comments. The supervision archive contains 1,046 records from September 2023 to July 2024.'):b?copy(b):'';
      return `<article class="decision-example"><h3>${label}</h3><p>${escape(primary)}</p>${secondary?`<p>${escape(secondary)}</p>`:''}${caseLink(i,pick(K.cases[i],7))}${i===12?' · '+caseLink(11,pick(K.cases[11],7)):''}</article>`;
    }).join('');
    return sect('about',tr('من الاستشارة إلى التطبيق','From advice to implementation'),items);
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
    const rows=experience.map(([ar,eng,roleAr,roleEn,dateAr,dateEn,bullets,ids],i)=>{
      const date=tr(dateAr,dateEn);
      return `<article class="career-row" id="role-${i}"><div class="career-label"><h3>${escape(tr(ar,eng))}</h3>${date?'<small>'+escape(date)+'</small>':''}</div><div><p>${escape(tr(roleAr,roleEn))}</p><ul>${bullets.map(b=>'<li>'+pick(b)+'</li>').join('')}</ul>${ids.map(j=>caseLink(j,pick(K.cases[j],7))).join(' ')}</div></article>`;
    }).join('');
    return sect('work',tr('المسار المهني','Career history'),rows);
  }
  function qualifications() {
    const items=[2,0,1,3].map(i=>{
      const x=K.education[i];
      const [institution,status]=x[2+Number(en)].split(' | ');
      const academy='International Business Academy of Switzerland (IBAS)';
      const school=escape(institution).replace(academy,'<bdi dir="ltr" lang="en">'+academy+'</bdi>');
      return `<article class="qual"><div><h3>${pick(x)}</h3><p>${school}</p><strong>${escape(status)}</strong></div></article>`;
    }).join('');
    const cmi=fold(tr('شروط العضوية المنتسبة في CMI','CMI affiliate membership terms'),
      '<p>'+tr('تتضمن شروط الدراسة عضوية منتسبة في Chartered Management Institute بالمملكة المتحدة. وتشترط شهادة الاعتراف التخرّج وسداد الرسوم. لم يتأكّد تفعيل العضوية أو صدور الشهادة باسمه.','The terms include affiliate membership of the UK’s Chartered Management Institute. A certificate of recognition is conditional on graduation and payment of fees. Personal membership activation and certificate issuance remain unconfirmed.')+'</p>');
    const certs=K.certs.map(x=>`<article class="training"><h4>${escape(x[en?0:1])}</h4><p>${[x[2],x[en?4:3]].filter(Boolean).map(escape).join(' · ')}</p></article>`).join('');
    return sect('credentials',tr('المؤهلات والتدريب','Education and training'),items+fold(tr('الدورات والشهادات المهنية','Professional training and certificates'),certs,'training')+cmi);
  }
  function projects() {
    const filter=`<div class="project-filter js-only"><label for="project-search">${tr('بحث المشاريع','Search projects')}</label><input id="project-search" type="search"><p id="project-count" role="status"></p></div>`;
    const items=K.portfolio.map((x,i)=>`<article class="project"><span class="org">${pick(x,1)}</span><h3>${escape(en?K.portfolio_titles_en[i]:x[0])}</h3><p>${escape(String(x[3+Number(en)]).split('[E')[0].trim())}</p></article>`).join('');
    return sect('portfolio',tr('المشاريع وحالة تطويرها','Projects and development status'),filter+items,'projects');
  }
  // The public case studies foreground work rather than the audit trail.
  const roleSummary = row => escape(String(row[11 + Number(en)]).split('[E')[0]
    .replace(/وفق السيرة السابقة/g,'').replace(/according to the earlier CV/g,'')
    .replace(/وفق إفادة صاحب الملف/g,'').replace(/according to the owner/g,'').trim());
  function cases() {
    const items=K.cases.map(x=>fold(pick(x,7),
      '<p class="org">'+pick(x,1)+' / '+pick(x,5)+'</p>'+
      '<h3>'+tr('المهمة','The task')+'</h3><p>'+pick(x,9)+'</p>'+
      '<h3>'+tr('مساهمته','His contribution')+'</h3><p>'+roleSummary(x)+'</p>',
      'case-'+x[0])).join('');
    return sect('cases',tr('تفاصيل الأعمال','Project details'),items);
  }
  const initURL=raw+'connect.txt', briefURL=prefix+lang+'.md';
  const prompt=tr('اقرأ الملف المهني وأجب بالعربية عن السؤال مباشرة مع مثال من عمله.','Read the professional profile and answer the question directly in English with a relevant example.');
  const prompts=[tr('متى تحتاج جهة إلى استشارته، وكيف يساعدها على اتّخاذ القرار؟','When would you bring him in, and how does he help a team decide?'),tr('كيف قارن بين خيارات التشغيل في مزن؟','How did he compare operating options at Muzn?'),tr('كيف ربط تقارير النقل بقرارات المشرفين؟','How did he connect transport reports to supervisors’ decisions?')];
  function interview() {
    const heading=tr('تابع الحوار مع مساعدك','Continue with your AI assistant');
    const links=providers.map(([n,url])=>{
      const msg=[prompt,n==='ChatGPT'?initURL:'',briefURL,prompts[0]].filter(Boolean).join('\n');
      return `<a data-provider="${n}" data-base="${escape(url)}" href="${escape(url+encodeURIComponent(msg))}" target="_blank" rel="noopener noreferrer"><img src="assets/${n==='ChatGPT'?'openai':n.toLowerCase()}.svg" width="20" height="20" alt="">${n}</a>`;
    }).join('');
    const label=tr('سؤالك','Your question');
    return `<section id="ai-interview" class="interview-desk"><div class="interview-intro"><p class="interview-kicker" dir="ltr">AH / INTERVIEW</p><h2>${heading}</h2><p>${tr('هذا خيار إضافي. اكتب سؤالك أو اختر سؤالًا مقترحًا، ثم اختر مساعدًا لفتح السؤال ورابط الملف المهني في نافذة جديدة.','To ask a follow-up elsewhere, enter a question or choose a suggestion. Select an assistant to open the question and profile link in a new tab.')}</p></div><div class="interview-controls"><div class="compose js-only"><label for="custom-question">${label}</label><input id="custom-question" maxlength="1200" placeholder="${tr('كيف يشخّص سبب تأخّر الطلبات؟','How does he diagnose delays?')}" type="text"></div><div class="providers">${links}</div><div data-initializer="${initURL}" data-reference="${briefURL}" data-prompt="${prompt}" id="interview-config"></div><div class="suggested"><label for="topic">${tr('أو اختر سؤالًا','Or choose a question')}</label><select id="topic" disabled>${prompts.map(x=>'<option>'+x+'</option>').join('')}</select></div><noscript><p>${tr('تفتح الروابط سؤالًا جاهزًا. يمكنك تنزيل المرجع ونسخه إلى مساعدك.','Links open a suggested question. You can download and paste the reference into your assistant.')}</p></noscript></div></section>`;

  }
  const search=sect('assistant',tr('البحث في السيرة','Search the record'),`<form id="search-form" class="js-only"><label for="question">${tr('ابحث باسم جهة أو مشروع أو مهارة','Search by organisation, project or skill')}</label><div class="input-row"><input type="search" id="question" required><button class="button">${tr('بحث','Search')}</button></div><p role="status" id="count"></p><ul id="matches"></ul></form><noscript>${tr('استخدم البحث في الصفحة من قائمة المتصفح.','Use your browser’s find-in-page command.')}</noscript>`);
  const chronology=sect('journey',tr('التسلسل الزمني','Career chronology'),fold(tr('عرض المحطات الزمنية','View the timeline'),K.timeline.map(x=>`<article><h3>${pick(x)}</h3><p>${pick(x,2)}</p></article>`).join('')));
  const skills=sect('capabilities',tr('مجالات الخبرة','Areas of expertise'),'<ul class="skills">'+K.skills.map(x=>`<li>${pick(x)}</li>`).join('')+'</ul>');
  const nav=[['about','الاستشارات','Consulting'],['work','الخبرات','Experience'],['portfolio','المشاريع','Projects'],['credentials','المؤهلات','Education'],['assistant','البحث','Search'],['contact','التواصل','Contact']];
  const title=name+' | '+tr('السيرة المهنية الكاملة','Full professional CV');
  const html=`<!doctype html>
<html lang="${lang}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${escape(heroText)}"><meta name="theme-color" content="#f7f5ef"><script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"Person","@id":"https://ahusam.me/#person","name":name,"alternateName":"AHUSAM","url":"https://ahusam.me/","jobTitle":fields,"description":heroText,"knowsAbout":en?["Business analysis","Process improvement","Systems development"]:["تحليل الأعمال","تطوير الإجراءات","تطوير الأنظمة"]})}</script><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(heroText)}"><meta property="og:type" content="profile"><meta property="og:site_name" content="AHUSAM"><meta property="og:locale" content="${en?'en_GB':'ar_SA'}"><link rel="canonical" href="https://ahusam.me/${file(en,detailed)==='index.html'?'':file(en,detailed)}"><link rel="alternate" hreflang="ar" href="https://ahusam.me/${file(false,detailed)}"><link rel="alternate" hreflang="en" href="https://ahusam.me/${file(true,detailed)}"><link rel="describedby" href="ai/manifest.json" type="application/json"><link rel="stylesheet" href="assets/site.css?v=42"><script defer src="app.js?v=39"></script></head>
<body data-view="${detailed?'details':'executive'}"><a class="skip" href="#main">${tr('انتقل إلى المحتوى','Skip to content')}</a><header><div class="nav"><a href="${home}" class="brand detail-brand" aria-label="${name}"><img src="assets/name-thuluth.png" width="2300" height="400" alt="${name}"></a><nav aria-label="${tr('التنقل الرئيسي','Main navigation')}">${nav.map(([id,a,b])=>button('#'+id,tr(a,b),'nav-link')).join('')}</nav><a class="lang" hreflang="${tr('en','ar')}" lang="${tr('en','ar')}" href="${file(!en,detailed)}">${tr('English','العربية')}</a></div></header><main id="main" tabindex="-1">${hero()}<div class="wrap">${selected()+search+career()+cases()+chronology+projects()+qualifications()+skills+personalDetails()+interview()}${contact}</div></main><footer><div><span>${name}</span></div><div>${button(home,tr('العودة إلى المحادثة','Back to conversation'),'ink-link')}${print}</div></footer></body></html>\n`;
  fs.writeFileSync(file(en,detailed),html);
}
for(const [en,detailed] of outputs) build(en,detailed);

function referencePage(lang, title, body, alternate) {
  const ar=lang==='ar';
  const profile='../'+file(!ar,false);
  return `<!doctype html>
<html lang="${lang}" dir="${ar?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} | AHUSAM</title><link rel="stylesheet" href="../assets/site.css?v=42"></head><body><main class="reference"><div class="links">${button(profile,ar?'محادثة السيرة':'Profile conversation','ink-link')}${button(alternate,ar?'English':'العربية','ink-link')}</div><h1>${title}</h1>${body}</main></body></html>\n`;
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
