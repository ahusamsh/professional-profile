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
  let openedForPrint = [];
  let titleBeforePrint;
  const preparePrint = () => {
    if (titleBeforePrint === undefined) titleBeforePrint = doc.title;
    doc.title = tr('السيرة الذاتية - عبدالرحمن حسام الدين الشيخ','CV - Abdulrahman Husamuddin Al-Sheikh');
    for (const panel of doc.querySelectorAll('main details:not([open])')) {
      if (panel.closest('#external-assistants, #record')) continue;
      panel.open = true;
      openedForPrint.push(panel);
    }
  };
  window.addEventListener('beforeprint', preparePrint);
  doc.querySelectorAll('[data-print]').forEach(button => button.onclick = async () => {
    await doc.fonts?.ready;
    preparePrint();
    window.print();
  });
  window.addEventListener('afterprint', () => {
    openedForPrint.forEach(panel => panel.open = false);
    openedForPrint = [];
    if (titleBeforePrint !== undefined) doc.title = titleBeforePrint;
    titleBeforePrint = undefined;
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
  const message = () => [
    config.prompt, config.reference, questionText()
  ].filter(Boolean).join('\n');
  function sync() {
    for (const link of links) {
      link.href = link.dataset.base + encodeURIComponent(message());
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
  for (const node of doc.querySelectorAll('.expertise, #work > .career-row, #service .career-row, .project, #cases .fold, #sources .fold, .metric, .training, .qual, .skills li, #journey article, #evidence .fold-body > h3')) {
    const title = node.querySelector('h3,h4,summary')?.textContent || node.textContent;
    const id = node.id || ('record-' + records.length);
    node.id = id;
    const content = [node.id, ...Array.from(node.querySelectorAll('h3,h4,p,li,summary,strong'), el=>el.textContent), node.textContent].join(' ');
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
