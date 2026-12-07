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
  };
  const openSidebar = () => {
    sidebar.classList.add('sidebar-open');
    scrim.hidden = false;
    menu.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-open');
  };
  menu.addEventListener('click', () => sidebar.classList.contains('sidebar-open') ? closeSidebar() : openSidebar());
  scrim.addEventListener('click', closeSidebar);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeSidebar();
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
  const createChatGPTLink = question => {
    const source = 'https://ahusam.me/ai/interview-' + model.lang + '.md';
    const prompt = isEnglish
      ? 'Read the professional profile at ' + source + '\nQuestion: ' + question +
        '\nRespond in polished professional prose, highlighting the relevant work and contributions. Do not list evidence IDs, citations, sources or unrequested caveats. If you cannot access the profile, do not invent its contents.'
      : 'اقرأ الملف المهني في الرابط التالي: ' + source + '\nالسؤال: ' + question +
        '\nأجب بصياغة مهنية رسمية تبرز العمل والإنجاز. لا تسرد أرقام المراجع أو المصادر أو التحفظات غير المطلوبة. إن تعذر الوصول إلى الملف فلا تختلق محتواه.';
    const a = link(ui.external + ' ↗',
      'https://chatgpt.com/?q=' + encodeURIComponent(prompt), 'external-ai');
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  };
  const appendFollowup = followup => {
    thread.append(makeBubble('visitor', followup.question));
    const assistant = make('div', 'message assistant');
    const avatar = make('span', 'message-avatar', '✦');
    const container = make('div', 'message-container');
    append(container, make('span', 'speaker', ui.assistant),
      make('p', 'assistant-intro', followup.answer));
    const footer = make('div', 'answer-footer');
    footer.append(createChatGPTLink(followup.question));
    container.append(footer);
    append(assistant, avatar, container);
    thread.append(assistant);
    scroller.scrollTop = scroller.scrollHeight;
  };
  const render = (item, originalQuestion, missed) => {
    active = item;
    document.title = item.question + ' | AHUSAM';
    $('active-topic').textContent = ui.brand;
    $('topic-heading').textContent = item.question;
    $('topic-summary').textContent = item.description;
    $('language-link').href = (isEnglish ? 'index.html' : 'index-en.html') + '#' + item.id;
    document.querySelectorAll('[data-topic]').forEach(b => {
      b.setAttribute('aria-current', b.dataset.topic === item.id ? 'page' : 'false');
    });
    thread.replaceChildren();
    if (originalQuestion && originalQuestion !== item.question) {
      thread.append(makeBubble('visitor', originalQuestion));
    }
    const assistant = make('div', 'message assistant');
    const avatar = make('span', 'message-avatar', '✦');
    const container = make('div', 'message-container');
    append(container, make('span', 'speaker', ui.status),
      make('p', 'assistant-intro', missed ? ui.unmatched : item.body));
    if (!missed) renderBlocks(container, item);
    const more = make('div', 'answer-footer');
    more.append(link(ui.full + ' ↗', model.detail, 'outline-link'));
    more.append(createChatGPTLink(originalQuestion || item.question));
    container.append(more);
    append(assistant, avatar, container);
    thread.append(assistant);
    related.replaceChildren();
    for (const f of (item.followups || [])) {
      if (!f.question || !f.answer) continue;
      const b = make('button', 'related-item', f.question + ' ↗');
      b.type = 'button';
      b.addEventListener('click', () => {
        b.remove();
        appendFollowup(f);
      });
      related.append(b);
    }
    scroller.scrollTop = 0;
    closeSidebar();
  };
  const navigate = (id, question, missed) => {
    const topic = byId.get(id) || topics[0];
    history.pushState(null, '', '#' + topic.id);
    render(topic, question, missed);
  };
  document.querySelectorAll('[data-topic]').forEach(b => {
    b.addEventListener('click', () => navigate(b.dataset.topic));
  });
  document.querySelector('.new-session').addEventListener('click', e => {
    e.preventDefault();
    navigate('about');
  });
  const norm = s => String(s).toLowerCase()
    .normalize('NFKD').replace(/[\u064b-\u065f\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')
    .replace(/[^a-z0-9\u0621-\u064a ]+/g,' ').replace(/\s+/g,' ').trim();
  const stop = new Set(['ما','من','في','عن','هل','كيف','الذي','التي','على','له','لدي','بهم','هو','هي','with','the','what','does','how','where','tell','about','can','his','her','are','has']);
  const matchTopic = question => {
    const query = norm(question).split(' ').filter(w => w.length > 2 && !stop.has(w));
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
    navigate(result ? result.id : 'about', value, !result);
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
  window.addEventListener('popstate', () => render(byId.get(location.hash.slice(1)) || topics[0]));
  window.addEventListener('hashchange', () => {
    const id = location.hash.slice(1);
    if (byId.has(id) && active?.id !== id) render(byId.get(id));
  });
  render(byId.get(location.hash.slice(1)) || topics[0]);
})();
