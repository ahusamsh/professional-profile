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
  const createProviderLinks = question => {
    const source = 'https://ahusam.me/ai/interview-' + model.lang + '.md';
    const prompt = isEnglish
      ? 'Read ' + source + ' and answer this question based on its content:\n' + question
      : 'اقرأ ' + source + ' وأجب عن السؤال وفق محتواه:\n' + question;
    const buttons = make('div', 'provider-links');
    const providers = [
      {
        name: 'ChatGPT', icon: 'assets/openai.svg',
        href: 'https://chatgpt.com/?q=' + encodeURIComponent(prompt)
      },
      {
        name: 'Claude', icon: 'assets/claude.svg',
        href: 'https://claude.ai/new?q=' + encodeURIComponent(prompt)
      }
    ];
    for (const provider of providers) {
      const a = link((isEnglish ? 'Continue in ' : 'تابع في ') + provider.name,
        provider.href, 'provider-link');
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      const mark = make('span', 'provider-logo');
      const img = make('img', 'provider-icon');
      img.src = provider.icon;
      img.alt = '';
      img.width = 18;
      img.height = 18;
      img.setAttribute('aria-hidden', 'true');
      mark.append(img);
      a.prepend(mark);
      buttons.append(a);
    }
    return buttons;
  };
  const addReply = ({question, answerText, item, missed = false, userMessage = true,
                     detailsAllowed = false, topicId = null}) => {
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
    const promptQuestion = question || (item && item.question) || '';
    const links = createProviderLinks(promptQuestion);
    const fullRecord = link(ui.full + ' ↗', model.detail, 'outline-link');
    footer.append(detailToggle, fullRecord, links);
    append(container, answer, details, footer);
    append(assistant, avatar, container);
    thread.append(assistant);
    const play = () => {
      footer.hidden = true;
      details.hidden = true;
      detailToggle.setAttribute('aria-expanded', 'false');
      typeAnswer(answer, answerText, epoch).then(ok => {
        if (!ok) return;
        footer.hidden = false;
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
  const stop = new Set(['ما','من','في','عن','هل','كيف','الذي','التي','على','له','لدي','بهم','هو','هي','with','the','what','does','how','where','tell','about','can','his','her','are','has']);
  const matchTopic = question => {
    const normalized = norm(question);
    // Match common broad questions as whole utterances, not as keywords inside specific questions.
    const broad = [
      'من هو', 'من هو عبدالرحمن', 'من هو عبد الرحمن', 'من هو عبدالرحمن حسام الدين الشيخ', 'من هو عبد الرحمن حسام الدين الشيخ', 'من هو ابو حسام',
      'عرفني عنه', 'عرفني به', 'عرفني على عبدالرحمن', 'عرفني عن عبدالرحمن', 'نبذة عنه', 'اعطني نبذة عنه', 'حدثني عنه',
      'ما خبرته', 'ما هي خبرته', 'ما مجالات خبرته', 'ما هي مجالات خبرته', 'ما طبيعة عمله', 'ماذا يعمل', 'ما مساره المهني', 'ما خلفيته المهنية',
      'who is he', 'who is abdulrahman', 'who is abdulrahman husamuddin al sheikh', 'tell me about him', 'tell me about abdulrahman',
      'what does he do', 'what is his experience', 'what is his background', 'what is his professional background',
    ].map(norm);
    if (broad.includes(normalized)) return byId.get('about');
    const query = normalized.split(' ').filter(w => w.length > 2 && !stop.has(w));
    let best = null, score = 0;
    for (const topic of topics) {
      const title = norm(topic.question);
      const search = norm(topic.search + ' ' + topic.description);
      const body = norm(topic.body);
      let points = 0;
      query.forEach(word => {
        if (title.includes(word)) points += 4;
        else if (search.includes(word)) points += 3;
        else if (body.includes(word)) points += 1;
      });
      if (points > score) { score = points; best = topic; }
    }
    return score >= 3 ? best : null;
  };
  form.addEventListener('submit', e => {
    e.preventDefault();
    const value = input.value.trim();
    if (!value) return;
    const result = matchTopic(value);
    input.value = '';
    input.style.height = '';
    if (!active) {
      navigate(result ? result.id : 'about', value, !result);
      return;
    }
    addReply({
      question:value,
      answerText:result ? result.body : ui.unmatched,
      item:result, missed:!result, userMessage:true,
      detailsAllowed:Boolean(result && result.id !== 'about')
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
