'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const model = JSON.parse($('chat-data').textContent);
  const ui = model.ui;
  const isEnglish = model.lang === 'en';
  const topics = model.topics;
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
    if (new URLSearchParams(window.location.search).get('motion') === 'off' || !full) {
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
    const duration = Math.max(2150, Math.min(4700, glyphs.length * 13));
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
    if (role === 'assistant') bubble.append(make('span', 'speaker', ui.assistant));
    bubble.append(make('div', 'bubble', text));
    append(row, icon, bubble);
    return row;
  };
  const addReply = ({question, answerText, item, missed = false, userMessage = true,
                     detailsAllowed = false, full = false}) => {
    const epoch = renderEpoch;
    if (userMessage) thread.append(makeBubble('visitor', question));
    const assistant = make('div', 'message assistant');
    const avatar = make('span', 'message-avatar', '✦');
    const container = make('div', 'message-container');
    container.append(make('span', 'speaker', ui.assistant));
    const answer = make('p', 'assistant-intro');
    const details = make('div', 'response-details');
    const footer = make('div', 'answer-footer');
    footer.hidden = true;
    details.hidden = true;
    if (detailsAllowed && item && !missed) renderBlocks(details, item);
    const detailToggle = make('button', 'detail-toggle',
      isEnglish ? 'Show related work' : 'عرض تفاصيل الأعمال');
    detailToggle.type = 'button';
    detailToggle.hidden = !details.childNodes.length;
    detailToggle.setAttribute('aria-expanded', 'false');
    detailToggle.addEventListener('click', () => {
      const expanded = details.hidden;
      details.hidden = !expanded;
      detailToggle.setAttribute('aria-expanded', String(expanded));
      detailToggle.textContent = expanded
        ? (isEnglish ? 'Hide details' : 'إخفاء التفاصيل')
        : (isEnglish ? 'Show related work' : 'عرض تفاصيل الأعمال');
    });
    if (!detailToggle.hidden) footer.append(detailToggle);
    if (full) footer.append(link(ui.record + ' ↗', model.detail, 'outline-link'));
    if (missed) {
      const choices = make('div', 'answer-links');
      for (const id of ['haram','muzn','education','contact']) {
        const button = make('button', 'text-action', byId.get(id).question);
        button.type = 'button';
        button.addEventListener('click', () => navigate(id));
        choices.append(button);
      }
      footer.append(choices);
    }
    append(container, answer, details, footer);
    append(assistant, avatar, container);
    thread.append(assistant);
    const play = () => {
      footer.hidden = true;
      details.hidden = true;
      detailToggle.setAttribute('aria-expanded', 'false');
      typeAnswer(answer, answerText, epoch).then(ok => {
        if (!ok) return;
        footer.hidden = !footer.childNodes.length;
        if (thread.contains(assistant) && userMessage) scroller.scrollTop = Math.max(scroller.scrollTop, scroller.scrollHeight - scroller.clientHeight);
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
    addReply({question:followup.question,answerText:followup.answer,userMessage:true});
    scroller.scrollTop = scroller.scrollHeight;
  };
  const setActiveTopic = item => {
    active = item;
    document.title = item.question + ' | AHUSAM';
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
    $('topic-heading').textContent = isEnglish ? 'Professional assistant' : 'مساعد الملف المهني';
    $('topic-summary').hidden = true;
    thread.replaceChildren();
    const welcome = item.id === 'about' && !originalQuestion && !missed;
    document.body.dataset.viewMode = welcome ? 'welcome' : 'conversation';
    addReply({
      question:originalQuestion || item.question,
      answerText:missed ? ui.unmatched : item.body,
      item,missed,userMessage:!welcome,detailsAllowed:!welcome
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
      userMessage:true, detailsAllowed:!missed && topic.id !== 'about'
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
  const norm = s => String(s).toLowerCase()
    .normalize('NFKD').replace(/[\u064b-\u065f\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')
    .replace(/[^a-z0-9\u0621-\u064a ]+/g,' ').replace(/\s+/g,' ').trim();

  const matches = (value,re) => re.test(value);
  const reply = (id,ar,en) => ({id,text:isEnglish ? en : ar});
  const directAnswer = question => {
    const q = norm(question);
    const has = re => matches(q,re);
    const topic = id => ({id,text:byId.get(id).body});
    if (has(/(?:السيره (?:الكامله|التفصيليه)|المرجع الكامل|full (?:cv|record|resume)|detailed (?:cv|record))/)) return {
      id:null,full:true,text:isEnglish ? 'You can open the detailed CV here. It covers his roles, selected work, and qualifications.' : 'يمكنك فتح السيرة التفصيلية هنا. تشمل الأدوار المهنية، ونماذج الأعمال، والمؤهلات.'
    };
    if (has(/(?:جنسي|سوداني|بريطاني|nationalit|citizen)/)) return reply('personal','يحمل الجنسيتين السودانية والبريطانية.','He holds Sudanese and British nationality.');
    if (has(/(?:ولد|مواليد|الميلاد|عمره|birth|born|how old)/)) return reply('personal','وُلد عام ١٩٩٥م، الموافق ١٤١٦هـ.','He was born in 1995 (1416 AH).');
    if (has(/(?:يسكن|يقيم|اقامته|مكانه|وين ساكن|فين ساكن|where.{0,18}(?:based|live)|residen)/)) return reply('personal','يقيم في المدينة المنورة، المملكة العربية السعودية.','He is based in Madinah, Saudi Arabia.');
    if (has(/(?:تواصل|البريد|ايميل|ايملى|ايميله|الجوال|الهاتف|رقمه|واتساب|email|contact|phone|whatsapp)/)) {
      if (has(/(?:الجوال|الهاتف|رقمه|واتساب|phone|whatsapp)/)) {
        const facts = byId.get('personal')?.blocks?.find(x=>x.kind==='personal')?.items ?? [];
        const phone = facts.find(x=>String(x.href).startsWith('tel:'))?.value;
        if (phone) return reply('personal','رقم التواصل المهني: '+phone+'.','Professional contact number: '+phone+'.');
      }
      return topic('contact');
    }
    if (has(/(?:(?:وين|فين|اين|مكان).{0,18}(?:يشتغل|يعمل)|(?:يشتغل|يعمل) (?:فين|وين|اين)|عمله الحالي|وظيفته الحاليه|current (?:job|role)|where does he work)/)) return reply('haram','يعمل في شعبة تقنية المعلومات بحلقات القرآن الكريم والمتون العلمية بالمسجد النبوي، في تحليل الأنظمة وتطوير التطبيقات وربط البيانات.','He works in the Information Technology Section of the Prophet’s Mosque Quran and scholarly texts circles, focusing on systems analysis, applications, and data integration.');
    if (has(/(?:بكالور|تخرج من|undergraduate|bachelor|completed degree)/)) return reply('education','حاصل على بكالوريوس الحديث من الجامعة الإسلامية بالمدينة المنورة عام ٢٠١٩.','He holds a bachelor’s degree in Hadith from the Islamic University of Madinah, awarded in 2019.');
    if (has(/(?:جامعه ام درمان|ماجستير الحديث|hadith.{0,25}master|master.{0,25}hadith|omdurman)/)) return reply('education','يدرس ماجستير الحديث الشريف وعلومه في قسم الحديث، كلية الدعوة وأصول الدين، بجامعة أم درمان الإسلامية. الدراسة قيد الإنجاز.','He is pursuing a master’s in Hadith and its sciences at Omdurman Islamic University, in the Department of Hadith, Faculty of Dawah and Fundamentals of Religion.');
    if (has(/(?:\bibas\b|\bmba\b|ماجستير اداره الاعمال|business academy|business administration)/)) return reply('education','يدرس برنامجَي ماجستير إدارة الأعمال في الذكاء الاصطناعي والتحول الرقمي لدى الأكاديمية الدولية للأعمال في سويسرا (IBAS). البرنامجان قيد الدراسة.','He is pursuing two MBA programmes at the International Business Academy of Switzerland (IBAS), in Artificial Intelligence and Digital Transformation. Both are in progress.');
    if (has(/(?:ماجست|ماستر|يدرس|دراسته|مؤهل|شهادته|qualifica|master|postgraduate|where.{0,18}stud)/)) return topic('education');
    if (has(/(?:ترشيح|nomination)/) && has(/(?:كم|عدد|how many|count|number)/)) return reply('numbers','وثّقت تقارير اختبارات مزن ٩١٥ ترشيحًا عبر فترتين. هذا عدد الترشيحات، وليس عدد أشخاص فريدين.','Muzn examination reports logged 915 nominations across two periods. This counts nominations, not distinct people.');
    if (has(/(?:^| )(?:(?:ال)?(?:دورات|مختبرين|تدريب)|assessors?|training|courses?)(?= |$)/) && !has(/(?:الحرم|المسجد|النبي|mosque)/)) return reply('muzn','نسّق ثلاث دورات لتأهيل المختبرين في مزن. وقدّم، بصورة منفصلة، دورات للإداريين والمعلمين على خدمات Google ونظام رافد.','He coordinated three assessor-training courses at Muzn. Separately, he delivered training for administrators and teachers on Google tools and the Rafed system.');
    if (has(/(?:هل.{0,20}مبرمج|يبرمج|دوره التقني|is he a programmer|does he code)/)) return reply('methods','مجاله الأساسي تحليل الأعمال وتطوير الأنظمة. يحلّل الإجراء ويحدد متطلباته، وله خبرة عملية في بناء التطبيقات وربط البيانات ومتابعة تشغيلها.','His main focus is business analysis and systems development. He defines process requirements and has practical experience building applications, integrating data and following implementation.');
    if (has(/(?:قار[ئءي] المدينه|القار[ئءي]|قار[ئءي]|qari|recit.{0,18}competition)/)) {
      if (has(/(?:نتائج.{0,18}نهائيه|الفائز|winners|verified.{0,15}results|final results)/)) return reply('qari','يشمل نظام المسابقة فرز النتائج وإعداد التقارير. لا تتوفّر في هذه السيرة قائمة موثقة بالفائزين أو الحصيلة النهائية.','The system covers results processing and reporting. This CV does not include a verified list of winners or final competition totals.');
      return topic('qari');
    }
    if (has(/(?:اجاز(?:ه|ات|ت)|ijaz)/)) return reply('muzn','أسّس قسم الإجازات في جمعية مزن، ونظّم الالتحاق والمقابلات وتوزيع الطلاب على الحلقات والمجيزين، ثم متابعة الختمات وإصدار الإجازات.','He established Muzn’s Ijazah department and organised application, interview, placement with reciters, completion tracking, and certificate issuance.');
    if (has(/(?:اختبار|امتحان|exam|assessment|grades)/)) {
      if (has(/(?:الحرم|المسجد|النبي|mosque)/) || (active?.id==='haram' && !has(/(?:مزن|muzn)/))) return reply('haram','في حلقات المسجد النبوي، ربط ترشيح الخاتمين واعتمادهم بحجز الاختبار وإدخال الدرجات وتدقيق النتائج وإصدار الشهادات.','At the Prophet’s Mosque Quran circles, he linked nominations and approval with examination booking, grading, results review and certificate issuance.');
      return reply('muzn','أسّس قسم الاختبارات في مزن ووضع إجراءات تشغيله. شمل النظام إدخال الدرجات وتدقيقها وإصدار النتائج، إلى جانب تنظيم العمل الميداني وتأهيل المختبرين.','He established Muzn’s Examinations department and its procedures. Its system covers grade entry, results review and publication, along with field operations and assessor training.');
    }
    if (has(/(?:مزن|muzn)/)) return topic('muzn');
    if (has(/(?:عاليه المطو|مدارس العاليه|al aliya|library club|اصدقاء المكتبه|معرض الكتاب)/)) {
      if(has(/(?:عاليه|al aliya)/)) return reply('other','هو عضو مؤسس وعضو مجلس إدارة مدارس العالية المطوّرة في السودان، وساهم في بناء هويتها البصرية والمشاركة في قرارات مجلس الإدارة.','He is a founding member and board member of Al Aliya Schools in Sudan. He contributed to the schools’ visual identity and board decisions.');
      return reply('other','أسّس نادي أصدقاء المكتبة في الجامعة الإسلامية بالمدينة المنورة وأدار أنشطته، وشارك في تنظيم معرض الكتاب والمعلومات في دورتين.','He founded and managed the Friends of the Library Club at the Islamic University of Madinah and helped organise two Book and Information Fairs.');
    }
    if (has(/(?:halaqat\s*ai|مساعد (?:ذكي|نظام|الحلقات)|مشاريع.{0,15}(?:الحالي|التطوير)|projects?.{0,20}development)/)) return topic('initiatives');
    if (has(/(?:المسجد النبوي|الحرم|حلقات القران|الشؤون التعليميه|الشقون التعليميه|الشوون التعليميه|الشعون التعليميه|حلقات الزوار|mosque|quran circles)/)) return topic('haram');
    if (has(/(?:كيف.{0,15}(?:يحلل|يحول|ينظم|يطور)|تحليل الاعمال|منهج|طريقه العمل|turn.{0,30}(?:needs|systems)|method|approach)/)) return topic('methods');
    if (has(/(?:حجم |بالارقام|انجازاته|ابرز اعماله|track record|achievements|scale)/)) return topic('numbers');
    if (has(/(?:^من هو|عرفني|حدثني عنه|نبذه|^ما خبرته|وش خبرته|ايش خبرته|ماذا يعمل|مساره المهني|^who is|tell me about|what does he do|professional background)/)) return topic('about');
    return null;
  };

  const stop = new Set(['ما','من','في','عن','هل','كيف','الذي','التي','على','له','هو','هي','ماذا','وين','ايش','وش','the','what','does','how','where','tell','about','can','his','her','are','has']);
  const tokens = text => norm(text).split(' ').filter(w=>w.length>2&&!stop.has(w));
  const matchTopic = question => {
    const d = directAnswer(question);
    if (d) return d;
    const query = tokens(question);
    if (query.length<2) return null;
    const rank = topics.map(topic => {
      const keys = new Set(tokens(topic.question+' '+topic.search+' '+topic.description));
      const unique = new Set(query.filter(word=>keys.has(word)));
      return {topic,n:unique.size};
    }).sort((a,b)=>b.n-a.n);
    return rank[0].n>=2 && rank[0].n>rank[1].n ? {id:rank[0].topic.id,text:rank[0].topic.body} : null;
  };
  form.addEventListener('submit', e => {
    e.preventDefault();
    const value = input.value.trim();
    if (!value) return;
    const result = matchTopic(value);
    input.value = '';
    input.style.height = '';
    const topic = result?.id ? byId.get(result.id) : null;
    if (topic) { setActiveTopic(topic); renderSuggestions(topic); }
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
      userMessage:true,detailsAllowed:topic.id !== 'about'});
    renderSuggestions(topic);
    closeSidebar();
    scroller.scrollTop = scroller.scrollHeight;
  };
  window.addEventListener('popstate', followUrlTopic);
  window.addEventListener('hashchange', followUrlTopic);
  render(byId.get(location.hash.slice(1)) || topics[0]);
})();
