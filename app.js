'use strict';
const doc = document;
const en = doc.documentElement.lang === 'en';
const tr = (ar, english) => en ? english : ar;
const normalize = str => str.toLowerCase().normalize('NFKC').replace(/[\u064b-\u065f\u0670ـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');
const requested = new URLSearchParams(location.search).get('lang');
if (['en', 'ar'].includes(requested) && requested !== doc.documentElement.lang) {
  const target = new URL(doc.querySelector('.lang').href);
  target.search = location.search;
  target.hash = location.hash;
  location.replace(target);
} else {
  doc.documentElement.classList.add('js');
  const language = doc.querySelector('.lang');
  const reveal = () => {
    const el = doc.getElementById(location.hash.slice(1));
    language.hash = el && doc.body.dataset.view === 'details' ? location.hash : (el ? el.id : '');
    if (!el) return;
    for (let node = el; node; node = node.parentElement) {
      if (node.tagName === 'DETAILS') node.open = true;
    }
    el.scrollIntoView({block:'start'});
  };
  window.addEventListener('hashchange', reveal);
  doc.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link && link.hash && link.hash === location.hash) reveal();
  });
  doc.querySelectorAll('[data-print]').forEach(button => button.onclick = () => window.print());
  let openedForPrint = [];
  window.addEventListener('beforeprint', () => {
    for (const panel of doc.querySelectorAll('#training:not([open]), #journey details:not([open])')) {
      panel.open = true;
      openedForPrint.push(panel);
    }
  });
  window.addEventListener('afterprint', () => {
    openedForPrint.forEach(panel => panel.open = false);
    openedForPrint = [];
  });
  setupInterview();
  setupSearch();
  setupProjectFilter();
  reveal();
}
function setupInterview() {
  const config = doc.querySelector('#interview-config').dataset;
  const topic = doc.querySelector('#topic');
  topic.disabled = false;
  const custom = doc.querySelector('#custom-question');
  const questionText = () => custom.value.trim() || topic.value;
  const links = Array.from(doc.querySelectorAll('[data-provider]'));
  const message = (initializer = false) => [
    config.prompt, initializer ? config.initializer : '', config.reference, questionText()
  ].filter(Boolean).join('\n');
  function sync() {
    for (const link of links) {
      link.href = link.dataset.base + encodeURIComponent(message(link.dataset.provider === 'ChatGPT'));
    }
  }
  custom.addEventListener('input', sync);
  topic.addEventListener('change', () => {
    custom.value = topic.value;
    sync();
  });
  sync();
}

function setupProjectFilter() {
  const input = doc.querySelector('#project-search');
  if (!input) return;
  const projects = Array.from(doc.querySelectorAll('.project'));
  function filter() {
    const terms = normalize(input.value.trim()).split(/\s+/).filter(Boolean);
    let count = 0;
    for (const item of projects) {
      const content = normalize(item.textContent);
      item.hidden = terms.some(term => !content.includes(term));
      if (!item.hidden) count++;
    }
    doc.querySelector('#project-count').textContent = terms.length ? tr('المشاريع المطابقة','Matching projects')+' · '+count : '';
  }
  input.addEventListener('input',filter);
  window.addEventListener('hashchange', () => {
    const target=doc.getElementById(location.hash.slice(1));
    if (target?.closest('.project[hidden]')) { input.value=''; filter(); target.scrollIntoView(); }
  });
}
function setupSearch() {
  const form = doc.querySelector('#search-form');
  if (!form) return;

  const records = [];
  for (const node of doc.querySelectorAll('.career-row, .project, #cases .fold, #sources .fold, .metric, .training, .qual, .skills li, #journey article, #evidence .fold-body > h3')) {
    const title = node.querySelector('h3,h4,summary')?.textContent || node.textContent;
    const id = node.id || ('record-' + records.length);
    node.id = id;
    const content=node.matches('#evidence .fold-body > h3') ? node.textContent+' '+(node.nextElementSibling?.textContent||'') : node.textContent;
    records.push({id, title, heading:normalize(title), text:normalize(content)});
  }
  form.onsubmit = event => {
    event.preventDefault();
    const words = normalize(doc.querySelector('#question').value.trim()).split(/\s+/).filter(Boolean);
    const matches = words.length ? records.filter(row => words.every(word => row.text.includes(word))) : [];
    matches.sort((a,b) => Number(words.every(w=>b.heading.includes(w))) - Number(words.every(w=>a.heading.includes(w))));
    const list = doc.querySelector('#matches');
    list.replaceChildren();
    for (const row of matches) {
      const li=doc.createElement('li'), link=doc.createElement('a');
      link.href='#'+row.id;
      link.textContent=row.title;
      li.append(link);
      list.append(li);
    }
    doc.querySelector('#count').textContent = matches.length ? tr('عدد النتائج','Results')+' · '+matches.length : tr('لم نجد نتيجة. جرّب اسم الجهة أو كلمة أقصر.','No matches. Try an organisation name or a shorter term.');
  };
}
