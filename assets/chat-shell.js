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
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const typeAnswer = (target, content, epoch) => new Promise(resolve => {
    const full = String(content ?? '');
    target.textContent = '';
    if (reduceMotion.matches || !full) {
      target.textContent = full;
      resolve(epoch === renderEpoch);
      return;
    }
    const glyphs = Array.from(full);
    const cursor = make('span', 'typing-cursor');
    cursor.setAttribute('aria-hidden', 'true');
    target.classList.add('is-typing');
    target.setAttribute('aria-hidden', 'true');
    const textNode = document.createTextNode('');
    target.append(textNode, cursor);
    let index = 0;
    let previous = 0;
    const stride = glyphs.length > 600 ? 12 : glyphs.length > 250 ? 6 : 3;
    const tick = now => {
      if (epoch !== renderEpoch || !target.isConnected) {
        target.classList.remove('is-typing');
        target.removeAttribute('aria-hidden');
        resolve(false);
        return;
      }
      if (now - previous >= 16) {
        index = Math.min(index + stride, glyphs.length);
        textNode.textContent = glyphs.slice(0, index).join('');
        previous = now;
      }
      if (index < glyphs.length) {
        requestAnimationFrame(tick);
      } else {
        cursor.remove();
        target.classList.remove('is-typing');
        target.removeAttribute('aria-hidden');
        resolve(true);
      }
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
  const appendFollowup = followup => {
    const epoch = renderEpoch;
    thread.append(makeBubble('visitor', followup.question));
    const assistant = make('div', 'message assistant');
    const avatar = make('span', 'message-avatar', isEnglish ? 'A' : 'ع');
    const container = make('div', 'message-container');
    container.append(make('span', 'speaker', ui.assistant));
    const answer = make('p', 'assistant-intro');
    const footer = make('div', 'answer-footer');
    footer.hidden = true;
    append(container, answer, footer);
    append(assistant, avatar, container);
    thread.append(assistant);
    scroller.scrollTop = scroller.scrollHeight;
    typeAnswer(answer, followup.answer, epoch).then(complete => {
      if (!complete) return;
      footer.append(createProviderLinks(followup.question));
      footer.hidden = false;
      scroller.scrollTop = scroller.scrollHeight;
    });
  };
  const render = (item, originalQuestion, missed) => {
    active = item;
    const epoch = ++renderEpoch;
    document.title = item.question + ' | AHUSAM';
    $('topic-heading').textContent = isEnglish ? 'Conversation' : 'المحادثة';
    $('topic-summary').textContent = '';
    $('topic-summary').hidden = true;
    $('language-link').href = (isEnglish ? 'index.html' : 'index-en.html') + '#' + item.id;
    document.querySelectorAll('[data-topic]').forEach(b => {
      b.setAttribute('aria-current', b.dataset.topic === item.id ? 'page' : 'false');
    });
    thread.replaceChildren();
    thread.append(makeBubble('visitor', originalQuestion || item.question));
    const assistant = make('div', 'message assistant');
    const avatar = make('span', 'message-avatar', '✦');
    const container = make('div', 'message-container');
    container.append(make('span', 'speaker', ui.assistant));
    const answer = make('p', 'assistant-intro');
    const details = make('div', 'response-details');
    const more = make('div', 'answer-footer');
    details.hidden = true;
    more.hidden = true;
    if (!missed) renderBlocks(details, item);
    more.append(link(ui.full + ' ↗', model.detail, 'outline-link'));
    more.append(createProviderLinks(originalQuestion || item.question));
    append(container, answer, details, more);
    append(assistant, avatar, container);
    thread.append(assistant);
    related.replaceChildren();
    const suggestions = document.querySelector('.related-threads');
    suggestions.hidden = true;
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
    typeAnswer(answer, missed ? ui.unmatched : item.body, epoch).then(complete => {
      if (!complete) return;
      details.hidden = Boolean(missed || !item.blocks.length);
      more.hidden = false;
      suggestions.hidden = false;
    });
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
