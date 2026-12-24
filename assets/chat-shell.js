'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const model = JSON.parse($('chat-data').textContent);
  const ui = model.ui;
  const isEnglish = model.lang === 'en';
  const topics = model.topics;
  const requested = new URLSearchParams(location.search).get('lang');
  if (['ar','en'].includes(requested) && requested !== model.lang) {
    const destination = new URL($('language-link').href);
    destination.search = location.search;
    destination.hash = location.hash;
    location.replace(destination);
    return;
  }
  const byId = new Map(topics.map(x => [x.id, x]));
  const thread = $('thread-messages');
  const related = $('related-list');
  const scroller = $('chat-scroll');
  const input = $('compose-input');
  const form = $('compose-form');
  const sidebar = $('sidebar');
  const scrim = $('scrim');
  const menu = $('menu-toggle');
  let active = null;
  let renderEpoch = 0;
  const typeAnswer = (target, content, epoch) => new Promise(resolve => {
    const full = String(content ?? '');
    target.replaceChildren();
    // This profile's requested conversational reveal runs automatically.
    // A direct ?motion=off URL remains available for users who opt out.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(window.location.search).get('motion') === 'off' || !full) {
      target.textContent = full;
      resolve(epoch === renderEpoch);
      return;
    }
    const glyphs = Array.from(full);
    const status = make('span', 'thinking-dots');
    status.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 3; i++) status.append(make('i'));
    const node = document.createTextNode('');
    const cursor = make('span', 'typing-cursor');
    cursor.setAttribute('aria-hidden', 'true');
    target.classList.add('is-typing');
    target.setAttribute('aria-hidden', 'true');
    target.append(status);
    const duration = Math.max(650, Math.min(3400, glyphs.length * 10));
    const settle = (complete) => {
      target.classList.remove('is-typing');
      target.removeAttribute('aria-hidden');
      cursor.remove();
      status.remove();
      resolve(complete);
    };
    let begunAt = null;
    let lastIndex = 0;
    const tick = time => {
      if (epoch !== renderEpoch || !target.isConnected) return settle(false);
      if (begunAt === null) begunAt = time;
      const elapsed = time - begunAt;
      if (elapsed < 450) return requestAnimationFrame(tick);
      if (status.isConnected) {
        status.remove();
        target.append(node, cursor);
      }
      const progress = Math.min(1, (elapsed - 450) / duration);
      const nextIndex = Math.max(lastIndex, Math.floor(progress * glyphs.length));
      if (nextIndex > lastIndex) {
        node.textContent += glyphs.slice(lastIndex, nextIndex).join('');
        lastIndex = nextIndex;
      }
      if (progress < 1) requestAnimationFrame(tick);
      else settle(true);
    };
    requestAnimationFrame(tick);
  });
  const make = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined && text !== null) e.textContent = text;
    return e;
  };
  const append = (parent, ...nodes) => nodes.forEach(n => parent.append(n));
  const link = (label, href, cls) => {
    const a = make('a', cls, label);
    a.href = href;
    return a;
  };
  const detailUrl = anchor => model.detail + '#' + anchor;
  const closeSidebar = () => {
    sidebar.classList.remove('sidebar-open');
    scrim.hidden = true;
    menu.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');
    if (!mobileLayout?.matches) menu?.setAttribute('aria-expanded', String(!shell?.classList.contains('sidebar-collapsed')));
  };
  const openSidebar = () => {
    sidebar.classList.add('sidebar-open');
    scrim.hidden = false;
    menu.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-open');
  };
  const shell = document.querySelector('.site-shell');
  const preview = $('document-preview');
  const previewFrame = $('preview-frame');
  const previewClose = $('preview-close');
  const previewNewTab = $('preview-new-tab');
  let previewReturnFocus = null;
  const mobileLayout = window.matchMedia('(max-width:760px)');
  const updateMenuState = () => {
    const expanded = mobileLayout.matches
      ? sidebar.classList.contains('sidebar-open')
      : !shell.classList.contains('sidebar-collapsed');
    menu.setAttribute('aria-expanded', String(expanded));
    menu.setAttribute('aria-label', isEnglish
      ? (expanded ? 'Hide conversations' : 'Show conversations')
      : (expanded ? 'إخفاء المحادثات' : 'إظهار المحادثات'));
  };
  const toggleSidebar = () => {
    if (mobileLayout.matches) {
      if (sidebar.classList.contains('sidebar-open')) closeSidebar();
      else openSidebar();
    } else {
      shell.classList.toggle('sidebar-collapsed');
    }
    updateMenuState();
  };
  menu.addEventListener('click', toggleSidebar);
  mobileLayout.addEventListener('change', () => {
    closeSidebar();
    updateMenuState();
  });
  updateMenuState();
  const previewTarget = href => {
    const uri = new URL(href, window.location.href);
    if (uri.origin !== window.location.origin) return null;
    if (!['details.html','details-en.html'].includes(uri.pathname.split('/').pop())) return null;
    return uri;
  };
  const openPreview = (href, invokingLink) => {
    const uri = previewTarget(href);
    if (!uri) return;
    previewReturnFocus = invokingLink || document.activeElement;
    closeSidebar();
    previewFrame.src = uri.href;
    previewNewTab.href = uri.href;
    preview.hidden = false;
    shell.classList.add('preview-open');
    document.body.classList.add('document-open');
    previewClose.focus();
  };
  const closePreview = () => {
    if (preview.hidden) return;
    shell.classList.remove('preview-open');
    document.body.classList.remove('document-open');
    preview.hidden = true;
    previewFrame.removeAttribute('src');
    if (previewReturnFocus && previewReturnFocus.isConnected) previewReturnFocus.focus();
    else menu.focus();
    previewReturnFocus = null;
  };
  previewClose.addEventListener('click', closePreview);
  document.addEventListener('click', event => {
    const anchor = event.target.closest('a[href]');
    if (!anchor || anchor.target === '_blank' || event.defaultPrevented ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!previewTarget(anchor.href)) return;
    event.preventDefault();
    openPreview(anchor.href, anchor);
  });
  scrim.addEventListener('click', closeSidebar);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!preview.hidden) closePreview();
      else closeSidebar();
    }
  });
  const renderBlocks = (container, item) => {
    for (const block of item.blocks) {
      if (block.kind === 'personal') {
        const section = make('section', 'profile-ledger');
        section.append(make('h2', '', isEnglish ? 'Personal details' : 'بيانات التعريف'));
        const grid = make('dl','profile-fields');
        for (const fact of block.items) {
          if (!fact.value) continue;
          const item = make('div', 'profile-field');
          item.append(make('dt', '', fact.label));
          const dd = make('dd');
          if (fact.href) {
            const a=link(fact.value, fact.href, 'profile-field-link');
            if (fact.href.startsWith('tel:')) a.dir='ltr';
            dd.append(a);
          }
          else dd.textContent = fact.value;
          item.append(dd);
          grid.append(item);
        }
        section.append(grid);
        container.append(section);
      } else if (block.kind === 'case') {
        const box = make('section', 'work-card');
        const head = make('div', 'work-card-head');
        append(head, make('span', 'work-index', block.id), make('span', 'work-org', block.organisation));
        append(box, head, make('h3', '', block.title), make('p', 'case-text', block.text));
        const foot = make('div', 'work-card-footer');
        append(foot, make('span', 'case-status', block.status),
          link(ui.link + ' ↗', detailUrl('case-' + block.id), 'case-link'));
        box.append(foot);
        container.append(box);
      } else if (block.kind === 'metric') {
        const row = make('div', 'metric-card');
        const info = make('div', 'metric-info');
        append(info, make('strong', '', String(block.value)), make('span', '', block.title));
        append(row, info, make('p', '', block.text));
        container.append(row);
      } else if (block.kind === 'education') {
        const box = make('div', 'education-item');
        append(box, make('h3', '', block.title), make('p', '', block.text));
        container.append(box);
      } else if (block.kind === 'project') {
        const box = make('div', 'education-item project-item');
        append(box, make('span', 'project-category', block.organisation),
          make('h3', '', block.title), make('p', '', block.text));
        container.append(box);
      } else if (block.kind === 'contact') {
        const box = make('div', 'contact-line');
        append(box, link(block.email, 'mailto:' + block.email, 'contact-address'));
        container.append(box);
      } else if (block.kind === 'links') {
        const row = make('div', 'answer-links');
        block.topics.forEach(id => {
          const t = byId.get(id);
          if (!t) return;
          const b = make('button', 'text-action', t.question + ' ↗');
          b.type = 'button';
          b.addEventListener('click', () => navigate(id));
          row.append(b);
        });
        container.append(row);
      }
    }
  };
  const makeBubble = (role, text) => {
    const row = make('div', 'message ' + role);
    const icon = make('span', 'message-avatar', role === 'assistant' ? '✦' : '↳');
    const bubble = make('div', 'message-container');
    bubble.dir = 'auto';
    bubble.append(make('div', 'bubble', text));
    append(row, icon, bubble);
    return row;
  };
  // Use only editorial questions already in the public CV, never typed visitor text.
  const makeHandoff = (item, publicQuestion = '') => {
    const generic = isEnglish ? "What are Abdulrahman's main professional achievements?"
      : 'ما أبرز إنجازات عبدالرحمن المهنية؟';
    const prompt = isEnglish
      ? 'Read the public CV and answer in concise English. For general questions, lead with the work at the Prophet’s Mosque. Use only information supported by the CV.'
      : 'اقرأ السيرة العامة وأجب بالعربية بإيجاز. قدّم أعمال حلقات المسجد النبوي عند السؤال العام. لا تذكر إلا ما تدعمه السيرة.';
    const safeTopic = item && !['contact','personal'].includes(item.id) ? item.question : '';
    const reference = 'https://ahusam.me/ai/interview-' + (isEnglish ? 'en' : 'ar') + '.md';
    const row = make('div','continue-in');
    row.append(make('span','continue-label',isEnglish ? 'Continue in' : 'المتابعة في'));
    for(const [name,base,asset] of [['ChatGPT','https://chatgpt.com/','openai'],['Claude','https://claude.ai/new','claude']]){
      const url = new URL(base);
      url.searchParams.set('q',[prompt,reference,publicQuestion || safeTopic || generic].join('\n'));
      const anchor = link('',url.href,'continue-provider');
      anchor.setAttribute('aria-label',name);
      anchor.title=name;anchor.target='_blank';anchor.rel='noopener noreferrer';
      anchor.referrerPolicy='no-referrer';
      const logo = make('img','continue-logo');
      logo.src='assets/'+asset+'.svg';logo.alt='';logo.width=18;logo.height=18;
      anchor.append(logo);row.append(anchor);
    }
    row.append(link(isEnglish ? 'Another assistant' : 'مساعد آخر',model.detail+'#external-assistants','continue-other'));
    return row;
  };
  const addReply = ({question, answerText, item, missed = false, userMessage = true,
                     detailsAllowed = false, full = false, publicQuestion = ''}) => {
    const epoch = renderEpoch;
    if (userMessage) thread.append(makeBubble('visitor', question));
    const assistant = make('div', 'message assistant');
    const avatar = make('span', 'message-avatar', '✦');
    const container = make('div', 'message-container');
    if (!userMessage) container.append(make('h2','profile-role',ui.brand));
    const answer = make('p', 'assistant-intro');
    const details = make('div', 'response-details');
    const footer = make('div', 'answer-footer');
    footer.hidden = true;
    details.hidden = true;
    if (detailsAllowed && item && !missed) renderBlocks(details, item);
    const toggleLabel = isEnglish ? 'Show details' : 'عرض التفاصيل';
    const detailToggle = make('button', 'detail-toggle', toggleLabel);
    detailToggle.type = 'button';
    detailToggle.hidden = !details.childNodes.length;
    detailToggle.setAttribute('aria-expanded', 'false');
    detailToggle.addEventListener('click', () => {
      const expanded = details.hidden;
      details.hidden = !expanded;
      detailToggle.setAttribute('aria-expanded', String(expanded));
      detailToggle.textContent = expanded
        ? (isEnglish ? 'Hide details' : 'إخفاء التفاصيل')
        : toggleLabel;
    });
    if (!detailToggle.hidden) footer.append(detailToggle);
    if (full) footer.append(link(ui.record + ' ↗', model.detail, 'outline-link'));
    if (missed) {
      const choices = make('div', 'answer-links');
      for (const id of ['skills','consulting','methods','career','education']) {
        const button = make('button', 'text-action', byId.get(id).question);
        button.type = 'button';
        button.addEventListener('click', () => navigate(id));
        choices.append(button);
      }
      footer.append(choices);
    }
    footer.append(makeHandoff(item,publicQuestion));
    append(container, answer, details, footer);
    append(assistant, avatar, container);
    thread.append(assistant);
    const alignReply = () => {
      if (!userMessage || assistant !== thread.lastElementChild || !assistant.isConnected) return;
      // Keep the start of a long answer visible above the suggestion buttons.
      const start = assistant.previousElementSibling.getBoundingClientRect().top;
      const delta = start - scroller.getBoundingClientRect().top - 16;
      scroller.scrollTop += delta;
    };
    const play = () => {
      footer.hidden = true;
      details.hidden = true;
      detailToggle.setAttribute('aria-expanded', 'false');
      typeAnswer(answer, answerText, epoch).then(ok => {
        if (!ok) return;
        footer.hidden = !footer.childNodes.length;
        if (item?.id === 'contact' || answerText.includes('me@ahusam.me')) {
          const phone = model.answers.phone;
          const email = model.answers.email;
          answer.replaceChildren();
          for (const line of answerText.split('\n')) {
            const part = make('span','contact-part');
            if (line === phone || line.endsWith(email)) {
              const tel = line === phone;
              const label = tel ? phone : email;
              part.append(line.slice(0,-label.length));
              const a = link(label,(tel ? 'tel:' : 'mailto:') + label,'direct-contact');
              a.dir = 'ltr';
              part.append(a);
            } else part.textContent = line;
            answer.append(part);
          }
        } else if (answerText.includes('International Business Academy') || answerText.includes('جامعة أم درمان') || answerText.includes('Omdurman Islamic University') || answerText.includes('1441')) {
          answer.replaceChildren();
          for (const row of answerText.split('\n\n')) {
            const [title, ...info] = row.split('\n');
            const line = make('span','degree-line');
            line.append(make('strong','',title));
            for (const value of info) {
              const detail = make('span');
              const academy = 'International Business Academy of Switzerland (IBAS)';
              if (!isEnglish && value.startsWith(academy)) {
                const institute = make('bdi','',academy);
                institute.lang='en';
                institute.dir='ltr';
                detail.append(institute, value.slice(academy.length));
              } else detail.textContent = value;
              line.append(detail);
            }
            answer.append(line);
          }
        }
        alignReply();
      });
    };
    play();
    return assistant;
  };
  const appendFollowup = followup => {
    if (followup.topic_id) {
      navigate(followup.topic_id);
      return;
    }
    addReply({question:followup.question,answerText:followup.answer,userMessage:false,publicQuestion:followup.question});
    scroller.scrollTop = scroller.scrollHeight;
  };
  const setActiveTopic = item => {
    active = item;
    document.title = ui.identity + ' | ' + (item.id === 'about' ? ui.brand : item.question);
    $('language-link').href = (isEnglish ? 'index.html' : 'index-en.html') + '#' + item.id;
    document.querySelectorAll('[data-topic]').forEach(button => {
      button.setAttribute('aria-current', button.dataset.topic === item.id ? 'page' : 'false');
    });
  };
  const renderSuggestions = item => {
    related.replaceChildren();
    const suggestions = document.querySelector('.related-threads');
    suggestions.hidden = !(item.followups || []).length;
    for (const followup of (item.followups || [])) {
      if (!followup.question || (!followup.answer && !followup.topic_id)) continue;
      const button = make('button', 'related-item', followup.question);
      button.type = 'button';
      button.addEventListener('click', () => {
        button.remove();
        appendFollowup(followup);
      });
      related.append(button);
    }
  };
  const render = (item, originalQuestion, missed) => {
    ++renderEpoch;
    setActiveTopic(item);
    $('topic-heading').textContent = ui.identity;
    $('topic-summary').hidden = true;
    thread.replaceChildren();
    const welcome = item.id === 'about' && !originalQuestion && !missed;
    document.body.dataset.viewMode = welcome ? 'welcome' : 'conversation';
    $('topic-summary').hidden = !welcome;
    if (!welcome) addReply({
      question:originalQuestion || item.question,
      answerText:welcome ? model.welcome : missed ? ui.unmatched : item.body,
      item,missed,userMessage:false,detailsAllowed:!welcome
    });
    renderSuggestions(item);
    scroller.scrollTop = 0;
    closeSidebar();
  };
  const navigate = (id, question, missed) => {
    const topic = byId.get(id) || topics[0];
    history.pushState({topic:topic.id}, '', '#' + topic.id);
    if (!active) {
      render(topic, question, missed);
      return;
    }
    setActiveTopic(topic);
    document.body.dataset.viewMode = 'conversation';
    addReply({
      question:question || topic.question,
      answerText:missed ? ui.unmatched : topic.body,
      item:topic, missed:Boolean(missed),
      userMessage:Boolean(question), detailsAllowed:!missed && topic.id !== 'about'
    });
    renderSuggestions(topic);
    closeSidebar();
    scroller.scrollTop = scroller.scrollHeight;
  };
  document.querySelectorAll('[data-topic]').forEach(button => {
    button.addEventListener('click', () => navigate(button.dataset.topic));
  });
  document.querySelector('.new-session').addEventListener('click', e => {
    e.preventDefault();
    history.pushState({topic:'about'}, '', '#about');
    closePreview();
    render(byId.get('about'));
  });
  const norm = s => String(s).toLowerCase().normalize('NFKD')
    .replace(/[\u0300-\u036f\u0640\u064b-\u065f\u0670]/g,'')
    .replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')
    .replace(/[^a-z0-9\u0621-\u064a ]+/g,' ').replace(/\s+/g,' ').trim();

  const matchTopic = question => {
    const q = norm(question);
    const has = re => re.test(q);
    const say = (id,text) => ({id,text});
    const answer = (id,key) => say(id,model.answers[key]);
    const topic = id => say(id,byId.get(id).body);
    const tr = (ar,en) => isEnglish ? en : ar;
    // Typed menu questions and chips must behave just like clicks.
    for (const item of topics) {
      if (norm(item.question) === q) return topic(item.id);
      for (const f of item.followups) {
        if (norm(f.question) === q) return f.topic_id ? topic(f.topic_id) : say(item.id,f.answer);
      }
    }
    const mosque = has(/الحرم|المسجد|النبوي|الحلقات|حلقات|الشوون التعليميه|mosque|haram|qur an circles|quran circles/);
    const muzn = has(/مزن|muzn/);
    const qari = has(/(?:^| )(?:ال)?قار[يءئ](?: |$)|مسابق|تحكيم|qari|competition|judging/);
    const where = muzn ? 'muzn' : qari ? 'qari' : mosque ? 'haram' : null;
    const context = where || active?.id;
    if ((muzn || (!where && context==='muzn')) && has(/متي|منذ|كم (?:سن|له)|(?:مده|تاريخ|بدايه).{0,20}(?:عمل|انضم|التحق)|when (?:did|has)|since when|how long|years of|how many years|start date|date of (?:joining|employment)/)) return answer('muzn','muznSince');
    const count = has(/كم|عدد|حجم|ارقام|احصا|how many|how (?:large|big)|volum|scale|figures|numbers|statistics/);
    if (has(/خارج.{0,20}(تعليم|اختبار)|غير التعليم|فقط في التعليم|التعليم فقط|قطاع اخر|القطاعات|ينحصر|تقتصر|مقتصر|محصور|(?:beyond|outside|other than|apart from|limited to|only in).{0,24}(?:education|teaching|exam)|other sectors|non educational/)) return answer('other','scope');
    const education = has(/ماجست|ماستر|مؤهل|موهل|يدرس|تدرس|دراست|الدراسه|تعليمه|تخصصه الجامعي|درجاته العلميه|شهاداته|جامع|اكاديميه|سويسرا|^تعليم$|\b(?:mba|mbas|ibas|degrees?|education|schooling)\b|universit|master|postgrad|qualifica|stud(?:y|ies|ied)|switzerland/);
    if (has(/(?:^| )(?:السيره (?:الذاتيه )?(?:الكامله|التفصيليه)|المرجع الكامل|full (?:cv|record|resume)|detailed (?:cv|record)|(?:اريد|هات|افتح|اعرض|ورني) (?:لي )?(?:السيره|سيرته)|(?:show|open|view|read|see) (?:his |the |your )?(?:resume|cv))(?: |$)|^(?:cv|resume|السيره الذاتيه)$/)
        && !has(/خبر|دور|استشر|بدون|دون |لا (?:تفتح|تح|اريد)|without|experience|role|expertise|don t/)) {
      return {id:null,full:true,text:tr('تضم السيرة الكاملة مجالات الاختصاص والمسؤوليات والعضويات والمؤهلات والسجل التفصيلي للأعمال.','The full CV covers his areas of expertise, appointments, qualifications and selected work.')};
    }
    if (has(/جنسي|سوداني|بريطاني|nationalit|citizen/)) return answer('personal','nationality');
    if (has(/مواليد|ولد |ميلاد|عمره|عمرك|birth|born|how old/)) return answer('personal','birth');
    if (has(/متزوج|اطفال|اولاد|الاجتماعيه|الاسريه|married|marital|children|family/)) return answer('personal','family');
    if (has(/يسكن|يقيم|اقامته|وين ساكن|فين ساكن|where.{0,18}(?:based|live)|residen/)) return answer('personal','location');
    if (has(/تواصل|اتواصل|البريد|ايميل|جوال|الهاتف|رقمه|رقمك|واتس|e ?mail|contact|phone|whatsapp|reach (?:him|you)|get in touch/)) return topic('contact');
    if (has(/(?:الاداره|اداره) الاستراتيجيه للموارد البشريه|الموارد البشريه الاستراتيجيه|strategic human resource management|edyou.{0,25}(?:hr|الموارد البشريه)/)) return answer('education','edyouHR');
    if (has(/\bcmi\b|تشارترد/)) return say('education',tr('لا توجد عضوية أو شهادة موثّقة في السيرة.','The CV does not list a verified membership or certificate.'));
    if (has(/pmp|تدريب اداره المشاريع|project management training/)) return say('education',tr('أتمّ تدريبًا في إدارة المشاريع مدته 35 ساعة في أغسطس 2020. ولا توثّق السيرة حصوله على شهادة PMP.','He completed 35 hours of project management training in August 2020. The record does not establish PMP certification.'));
    if (has(/بحث.{0,12}اكاديمي|validated academic|research (?:study|results)/)) return say('initiatives',model.answers.research+' '+tr('الموثّق هنا تطوير الأدوات، وتحتاج نتائج البحث إلى توثيق مستقل.','Research findings would require separate validation.'));
    if (has(/بكالور|تخرج من|undergraduate|bachelor|completed degree/) && !has(/ماجست|master|mba/)) return answer('education','bachelor');
    if (has(/ام درمان|ماجستير الحديث|(?:يدرس|تدرس) الحديث|hadith|omdurman/) && !has(/اداره الاعمال|mba|بكالور|bachelor/)) return answer('education','hadith');
    if (education || has(/اداره الاعمال|business administration|business academy/)) {
      const ai = has(/الذكاء|ذكاء اصطناعي|artificial intelligence|\bai\b/);
      const digital = has(/تحول رقمي|التحول الرقمي|digital transformation/);
      if (ai !== digital && !has(/حديث|hadith/)) return answer('education',ai?'aiDegree':'digitalDegree');
      if (has(/ibas|mbas?|سويسر|اكاديميه|اداره الاعمال|business (?:academy|administration)/) && !has(/حديث|hadith/)) return answer('education','mba');
      if (has(/ماجست|ماستر|master|postgrad|يدرس|تدرس/) && !has(/بكالور|bachelor/)) return answer('education','masters');
      return topic('education');
    }
    if (has(/وفر|توفير|خفض التكلف|وفرها|مدي التحسن|saving|saved?|reduc(?:ed|tion)|return on investment/)) return answer('numbers','impact');
    if (has(/ميزاني|مدير مالي|budget|finance director|cfo/)) return say('methods',tr('درس تكلفة المختبرين عند مقارنة بدائل الجدولة في مزن، وطوّر تقارير مبسطة للمخزون والفواتير. لا يتوافر ما يثبت تولّيه إدارة ميزانية كبيرة أو منصب مدير مالي.','He compared examiner costs at Muzn and built basic stock and invoice reports. The available record does not establish large-budget responsibility or a finance director appointment.'));
    if (has(/ضعف|سلبيات|عيوب|نواقص|weakness|shortcoming|limitation/)) return say('numbers',tr('تظهر قوّته في تحليل الإجراءات وبناء الأنظمة. ولتقييم الأثر طويل المدى، يفيد استكمال قياسات زمن الإنجاز والتكلفة قبل التطبيق وبعده، وتوثيق نطاق مسؤوليته عن الفرق والميزانيات في كل مشروع.','His strongest evidence is in workflow analysis and systems delivery. A fuller assessment would benefit from before-and-after time and cost measures and a clearer account of team and budget responsibility on each project.'));
    if (has(/خبير عالمي|رئيس تنفيذي|معايير الدوليه|مدير تحول|مستشار اول|افضل شخص|sfia|senior consultant|transformation manag|professional seniority|accredited global|\bceo\b|best person/)) return say('consulting',tr('خبرته الاستشارية في تحليل الأعمال وتطوير الإجراءات والأنظمة تظهر في تأسيس أقسام مزن وتصميم مسارات العمل. ويتطلب تقدير ملاءمته لمنصب قيادي معرفة حجم الفريق والميزانية والصلاحيات المطلوبة. ولا يثبت السجل رتبة دولية معتمدة أو منصب رئيس تنفيذي.','His consulting expertise is evident in the departments and systems he established at Muzn. Assessing a leadership role requires its team, budget and decision scope. The profile establishes neither a formal international rank nor a CEO appointment.'));
    if (has(/سجلات الطلاب|مستخدمين|student record|unique student|active users/) && has(/appsheet|القاعده|قاعده|workbook|سجل|record/)) return answer('haram','data');
    if (has(/(?:41|عدد|كم).{0,22}(?:معرف|تطبيق|نظام|اطلق)|appsheet|app ids|products has|how many (?:apps|systems|products)/)) return say('numbers',tr('يتضمن الملف أعمالًا مختارة؛ لا ينشر جرد التطبيقات الداخلية.','The profile presents selected work, not an inventory of internal apps.'));
    if (has(/80 ?000|80 الف|٨٠ الف|٨٠ ألف/)) return say('haram',tr('يمثّل رقم 80 ألفًا عدد الدارسين يوميًا في برامج الحلقات في إحصاء يوليو 2026 على مستوى الجهة. لا يحدّد هذا الإحصاء عدد مستخدمي تطبيقاته.','The July 2026 figure of over 80,000 daily learners covers the whole institution. It does not measure users of his applications.'));
    if (has(/200 خاتم|200 quran/)) return say('muzn',tr('ورد العدد في التخطيط للاختبارات. لا يثبت ذلك أنه تولّى إدارة هذا العدد فعليًا.','The figure appears in planning. It does not establish that he personally managed that many candidates.'));
    // Expertise questions stand on their own. Specific projects and evidence have separate answers.
    if (!where && !has(/مثال|شواهد|تطبيق عملي|مشروع محدد|example|illustrat|case stud/)) {
      if (has(/(?:تاريخ|مسار|مسيره|محطات).{0,15}(?:مهني|وظيف)|تدرج|مناصبه|الجهات التي|career (?:history|path|progression|timeline)|appointments|positions held/)) return topic('career');
      if (has(/سطرين|باختصار|تعريف موجز|نبذه مختصره|two lines|brief (?:intro|bio)|in brief/)) return answer('about','intro');
      if (has(/اداره (?:الفرق|فرق العمل)|قياد[هي]|اشراف علي الفرق|الاداريه والقياديه|قياديه|leadership|team management|leading teams/)) return answer('skills','team');
      if (has(/مهار.{0,20}(?:اداري|تنظيم)|خبر.{0,12}التنظيم|administrative skills|organi[sz]ational skills/)) return answer('skills','organisation');
      if (has(/تخطيط|دعم القرار|prioriti|planning|decision support/) && !has(/مقارنه البد|مفاضل|بدائل|بدايل|alternatives|options/)) return answer('skills','planning');
      if (has(/بدايل|يفاضل|مفاضل|خيارات|يقارن|ترجيح|apprais|weigh|compar|alternatives|options|trade offs?/)) return answer('consulting','alternatives');
      if (has(/تقويم الاداء|تقييم الاداء|قياس الاداء|مؤشرات الاداء|موشرات الاداء|تحليل البيانات|لوحات|اعداد التقارير|data analys|data analyt|performance (?:review|measure|evalua|indicat)|dashboard|reporting/)) return answer('skills','performance');
      if (has(/التنظيم الاداري|تنظيم العمل|توزيع (?:الصلاحيات|المسووليات|الاختصاصات)|حوكمه|هياكل|هيكل تنظيمي|organisational design|organizational design|delegation|governance/)) return answer('skills','organisation');
      if (has(/اداره (?:البرامج|المشاريع|المشروعات|المبادرات)|(?:program(?:me)?|project) management|manage (?:projects|programmes)/)) return answer('skills','programmes');
      if (has(/صياغه المتطلبات|متطلبات (?:النظام|الانظمه)|system requirements|requirements (?:analysis|gathering)/)) return answer('methods','requirements');
      if (has(/مهاراته التقنيه|مهاراتك التقنيه|الخبره التقنيه|تحليل النظم|تطوير الانظمه|تحليل الانظمه|technical (?:skills|expertise)|systems? (?:analysis|design|development)/)) return answer('skills','systems');
      if (has(/تحليل الاعمال|تحليل العمليات|تحسين الاجراءات|تطوير الاجراءات|business analysis|process improvement/)) return topic('methods');
      if (has(/مهار|كفاءات|كفايات|يجيد|يتقن|اختصاصاته|تخصصاته|مجالات (?:اختصاص|خبر|التخصص)|نقاط القوه|قدراته|skills?|competenc|good at|strengths|areas? of (?:expertise|speciali)|capabilities/)) return topic('skills');
      if (has(/استشار|مستشار|consulting|consultant|advisory/)) return topic('consulting');
    }
    if (has(/مخزون|جرد|فواتير|stock|inventory|invoic/)) return answer('other','inventory');
    if (has(/افطار|وجبات|توزيع الوجبات|meals?|iftar/)) return answer('other','meals');
    if (has(/النقل|حافل|سائق|تقارير تفاعليه|لوح.{0,8}مؤشر|transport|bus(es)?\b|dashboard|drill down|reporting/)) return answer('methods','transport');
    if (has(/مدارس العاليه|مجلس ادار|مجالس الادار|عضويات|al aliya|alaliya|board member|board service|directorship/)) return answer('career','board');
    if (has(/اصدقاء المكتبه|معرض الكتاب|book fair|library/)) return answer('other','club');
    if (has(/درب.{0,20}(?:رحلات|ايرادات)|darb.{0,25}(?:revenue|trips)/)) return say('initiatives',model.answers.path+' '+tr('لا تتوافر هنا أرقام عن رحلات منفّذة أو إيرادات محققة.','There are no confirmed trip or revenue figures here.'));
    if (has(/(?:^| )درب(?: |$)|\bdarb\b|\bpath\b/)) return answer('initiatives','path');
    if (has(/تدريب|دورات|دوره (?:قدم|تدريب)|مختبرين|رافد|training|courses?|examiners|rafed/)) {
      if (mosque) return answer('haram','adoption');
      if (has(/تحسن|اثر|improve|impact/)) return say('muzn',tr('تسجّل تقارير خمسة برامج 35 حالة حضور. قياس تحسّن أداء الموظفين يحتاج إلى تقييم مستقل بعد التدريب.','The five programme reports document 35 attendances. Establishing performance improvement would require a follow-up assessment.'));
      return answer('muzn','training');
    }
    if (!where && has(/التحول الرقمي|تحول رقمي|digital transformation/) && has(/ذكاء|artificial intelligence|\bai\b/) && !has(/مثال|مشروع|example|project/)) return topic('about');
    if (!where && has(/التحول الرقمي|تحول رقمي|digital transformation/) && !has(/ذكاء|artificial intelligence|\bai\b|مثال|مشروع|example|project/)) return topic('consulting');
    if (has(/halaqat ?ai|مساعد.{0,10}(?:الحلقات|ذكي)|الذكاء الاصطناعي|artificial intelligence|\bai\b/)) return answer('initiatives',has(/halaqat ?ai|مساعد/) ? 'assistant':'ai');
    if (has(/(?:مبادرات|مشاريع|مشروعات).{0,20}(?:حالي|تطوير|يعمل|جديد)|قيد التطوير|developing|in development|current projects|prototypes?/)) return topic('initiatives');
    if (has(/جدول[هة] الاختبار|اختبارات فصلي|term based exams|exam schedul/) ||
        muzn && has(/بدايل|جدول[هة]|فصلي|مستمره|قارن|يفاضل|مفاضل|خيارات|قرار|compar|alternatives|schedule|options|trade offs?/)) return answer('muzn','decision');
    if (qari || context==='qari' && has(/فروع|فرع|فائز|نهائيه|winners|categories|final results/)) {
      if (has(/الفائز|نهائيه|متسابقين|مشاركين|contestants|winners|final results|how many partic/)) return answer('qari','finals');
      if (has(/فروع|فرع|categories/)) return answer('qari','branches');
      return topic('qari');
    }
    if (has(/اجاز(?:ه|ات|ت)|ijaz/)&&!has(/اختبار|exam/)) return answer('muzn','ijazah');
    if (has(/ترشيح|اجتاز|نجاح|ناجح|حضور|نتايج|nomination|passes|attendances?|passed/) && context!=='haram' && (count||context==='muzn')) return answer('muzn','workload');
    if (has(/اختبار|امتحان|\bexam(?:s|ination|inations)?\b|grades/)) {
      if (context==='haram') return answer('haram',count?'data':'mosqueExam');
      return answer('muzn',count?'workload':'exam');
    }
    if (has(/(?:اين|وين|فين).{0,15}(?:يعمل|يشتغل|تعمل|تشتغل)|(?:يعمل|يشتغل|تعمل|تشتغل) (?:فين|وين|اين)|(?:دور|وظيف|عمل|منصب|مسم).{0,8}(?:الحالي|حاليا|الان)|current (?:job|role|position|work)|where (?:does he|do you|is he|are you).{0,15}work|work now/)&&!muzn) return answer('haram','current');
    if (has(/بدايه|متي بدا|منذ متي|كم سن|سنوات|عدد سنوات|how long|years of|how many years|start(?:ed)? (?:his|your|there)|career path/)) return answer('career','since');
    if (has(/زيار|الموجهين|المتابعه|تقييم المعلم|supervision|evaluations?|visits?/)) return answer('haram','supervision');
    if (mosque && count || has(/قاعده البيانات|حجم البيانات|عدد السجلات|data volume|database|records are/)) return answer('haram','data');
    if (muzn && count) return answer('muzn','workload');
    if (where) return topic(where);
    if (has(/هناك|فيها|فيه تحديدا|في الجمعيه|المشروع ده|في هذا المشروع|that project|there\b|in that role|at the association/) && ['qari','muzn','haram','other'].includes(context)) return topic(context);
    if (has(/مثال|مثلا|امثله|example|case study/)) {
      if (has(/بيانات|نقل|تقرير|report|data/)) return answer('methods','transport');
      const examples = {haram:'mosqueExam',muzn:'decision',qari:'competition',methods:'decision',other:'inventory',consulting:'decision',skills:'decision'};
      return examples[context] ? answer(context,examples[context]) : answer('numbers','portfolio');
    }
    if (has(/مبرمج|يبرمج|برمجه|دوره التقني|مطور|programmer|code\b|developer|software engineer|technical role/)) return answer('methods','system');
    if (!has(/خبر|دور|استشار|expertise|role|experience/) && has(/مشاريع|مشروعات|ابرز اعمال|نماذج من|projects?|portfolio|case studies|built|delivered|examples of his work/)) return answer('numbers','portfolio');
    if (has(/ماذا عن خبرته|حدثني عن خبر|مجال عمله|طبيعه عمله|مهامه|خبرته المهنيه|responsibilities|professional background/)) return topic('about');
    if (has(/انجاز|نتايج|نتائج|شواهد|اثبات|موثق|ارقام|حجم|مؤشرات|ادله|اثر|حقق|وايش قدم|ماذا حقق|proof|evidence|metrics|outcome|results|numbers|impact|track record|achievement|accomplish|scale/)) return topic('numbers');
    if (has(/استعين|نستعين|استشير|نستشير|استشار|اختاره|نوظف|التعاقد|اتعاقد|تحتاج|نحتاج|يفيد|تفيد|تساعد|يساعد|قيمه|قيمت|يضيف|تضيف|تقدم|يقدم|يميز|تميز|قوته|نقاط القوه|مشكله|مشكلتنا|تتعطل|تعطل|نعاني|تاخر|تتأخر|متاخر|موافقات|استفيد|نستفيد|ليش|لماذا|يستفيد|تستفيد|يستعين|تستعين|يمكنه.{0,14}(?:يفعل|فعله|عمله)|يقدر.{0,12}(?:يسوي|يعمل)|can (?:he|you) do|worth|why|hire|engage|bring.{0,10}in|help|benefit|offer|provide|bring to|value|differentiat|stand out|strength|advise|services?|consulting|bottleneck|delays?|approval/)) return topic('consulting');
    if (has(/كيف|منهج|اسلوب|طريق|تشخيص|حل مشكل|تصميم|تحويل|احتياج|يحلل|يحول|يفكر|ابداع|عمليات|خطوات|how (?:do|would)|method|approach|diagnos|creativ|workflow|turn.{0,20}into|process analysis/)) return topic('methods');
    if (has(/خبر|دور|تخصص|اختصاص|مهن|تفعل|ماهي خدمات|طبيعه وظيف|ايش عند|ما الذي يجيد|عمل|شغل|يسوي|يفعل|يشتغل|تشتغل|تقدر|مهام|وظيف|مسار|من هو|من انت|من يكون|مين|نبذه|عرف|حدثني|كلمني|مجال|مهار|سيرته|سيرتك|تعريف|ماذا يفعل|وش يسوي|وش تسوي|ايش تسوي|مستشار|خبير|سوي|عبدالرحم|انظمه|تحليل الاعمال|الاجراءات|good at|what can|expert|experience|career|who (?:is|are)|tell me about|introduct|introduce|what (?:do|does|did)|\brole\b|background|speciali|consultant|profession|skills?|business analys|systems development|process improvement|abdulrahman|bio(graphy)?\b/)) return topic('about');
    return null;
  };
  // Provider endpoints accept public CV questions only; no key is delivered to the browser.
  const cvLiveURL = 'https://lpyczfbiaoyaxuhnuacn.supabase.co/functions/v1/cv-public-assistant';
  const sendButton = form.querySelector('button[type=submit]');
  const msg = (ar,en) => isEnglish ? en : ar;
  let liveBusy = false;
  const liveFetch = async (payload, timeout=9000) => {
    const response = await fetch(cvLiveURL,{method:'POST',headers:{'content-type':'application/json'},
      credentials:'omit',cache:'no-store',body:JSON.stringify(payload),signal:AbortSignal.timeout(timeout)});
    const result = await response.json();
    if (!response.ok) throw Error(result?.error||'unavailable');
    return result;
  };
  const liveReply=async(question)=>{
    if(liveBusy)return;
    liveBusy=true;sendButton.disabled=true;
    document.body.dataset.viewMode='conversation';
    related.replaceChildren(); document.querySelector('.related-threads').hidden = true;
    thread.append(makeBubble('visitor',question));
    const pending=makeBubble('assistant',msg('لحظة…','One moment…'));
    thread.append(pending);
    const out=pending.querySelector('.bubble');
    scroller.scrollTop=scroller.scrollHeight;
    try{
      const hi=await liveFetch({action:'status'},5500);
      for(const chosen of ['local','openai']){
        if(!pending.isConnected)return;
        if(hi[chosen]!==true)continue;
        try{
          out.textContent=chosen==='local'?msg('أسأل النموذج المحلي…','Asking the local model…'):msg('أسأل OpenAI…','Asking OpenAI…');
          let result=await liveFetch({action:'ask',provider:chosen,lang:model.lang,question},chosen==='openai'?23000:9000);
          if(chosen==='local'){
            if(!result.ticket)throw Error('no_job');
            const ticket=result.ticket, end=Date.now()+40000;
            do{
              await new Promise(resolve=>setTimeout(resolve,2500));
              if(!pending.isConnected)return;
              result=await liveFetch({action:'result',ticket},5500);
              if(result.state==='failed')throw Error('local_failed');
            }while(result.state!=='done' && Date.now()<end);
          }
          if(!pending.isConnected)return;
          if(typeof result.answer!=='string'||!result.answer.trim())throw Error('empty_answer');
          const label=chosen==='openai'?'OpenAI':msg('النموذج المحلي','Local model');
          out.parentNode.insertBefore(make('small','provider-reply-label',label),out);
          out.textContent=result.answer;
          return;
        }catch{if(!pending.isConnected)return;}
      }
      if(pending.isConnected)out.textContent=ui.unmatched;
    }catch{if(pending.isConnected)out.textContent=ui.unmatched;}
    finally{
      if(pending.isConnected)out.parentNode.append(makeHandoff(null));
      liveBusy=false;sendButton.disabled=false;
    }
  };
  form.addEventListener('submit', e => {
    e.preventDefault();
    const value = input.value.trim();
    if (!value || liveBusy) return;
    const result = matchTopic(value);
    input.value = '';
    input.style.height = '';
    if (!result) { liveReply(value); return; }
    const topic = result?.id ? byId.get(result.id) : null;
    if (topic) { setActiveTopic(topic); renderSuggestions(topic); }
    else { related.replaceChildren(); document.querySelector('.related-threads').hidden = true; }
    document.body.dataset.viewMode = 'conversation';
    addReply({
      question:value,answerText:result?.text || ui.unmatched,
      item:topic,missed:!result,userMessage:true,full:Boolean(result?.full),
      detailsAllowed:Boolean(topic && topic.id!=='about' && !['contact','personal'].includes(topic.id))
    });
    scroller.scrollTop = scroller.scrollHeight;
  });
  input.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 116) + 'px';
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      form.requestSubmit();
    }
  });
  const followUrlTopic = () => {
    const id = location.hash.slice(1);
    const topic = byId.get(id);
    if (!topic || active?.id === id) return;
    setActiveTopic(topic);
    document.body.dataset.viewMode = 'conversation';
    addReply({question:topic.question,answerText:topic.body,item:topic,
      userMessage:false,detailsAllowed:topic.id !== 'about'});
    renderSuggestions(topic);
    closeSidebar();
    scroller.scrollTop = scroller.scrollHeight;
  };
  window.addEventListener('popstate', followUrlTopic);
  window.addEventListener('hashchange', followUrlTopic);
  render(byId.get(location.hash.slice(1)) || topics[0]);
})();
