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
  setupStories();
  reveal();
}
function setupInterview() {
  const config = doc.querySelector('#interview-config').dataset;
  const topic = doc.querySelector('#topic');
  topic.disabled = false;
  const custom = doc.querySelector('#custom-question');
  const questionText = () => custom.value.trim() || topic.value;
  const links = Array.from(doc.querySelectorAll('[data-provider]'));
  const status = doc.querySelector('#copy-status');
  const manual = doc.querySelector('#manual');
  const message = (initializer = false) => [
    config.prompt, initializer ? config.initializer : '', config.reference, questionText()
  ].filter(Boolean).join('\n');
  function sync() {
    for (const link of links) {
      if (link.dataset.provider !== 'Gemini') link.href = link.dataset.base + encodeURIComponent(message(link.dataset.provider === 'ChatGPT'));
    }
    manual.hidden = true;
    status.textContent = '';
  }
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      manual.hidden = true;
      status.textContent = tr('تم النسخ. الصق النص في محادثتك.','Copied. Paste the text into your conversation.');
    } catch {
      manual.hidden = false;
      manual.value = text;
      manual.focus();
      manual.select();
      status.textContent = tr('النص محدد وجاهز للنسخ اليدوي.','The text is selected for manual copying.');
    }
  }
  custom.addEventListener('input', sync);
  topic.addEventListener('change', () => {
    custom.value = topic.value;
    sync();
  });
  sync();
  doc.querySelector('[data-provider="Gemini"]').onclick = () => { void copy(message()); };
  for (const btn of doc.querySelectorAll('[data-copy]')) {
    btn.onclick = async () => {
      if (btn.dataset.copy !== 'full') return copy(message(btn.dataset.copy === 'short'));
      const question = questionText();
      try {
        const response = await fetch('ai/interview-' + doc.documentElement.lang + '.md');
        if (!response.ok) throw new Error();
        const brief = await response.text();
        if (!brief.startsWith('# AHUSAM')) throw new Error();
        await copy(brief + '\n\n' + question);
      } catch {
        status.textContent = tr('تعذر تحميل الملف. افتح رابط المرجع المهني لقراءته أو نسخه.','Could not load the brief. Open the professional reference to read or copy it.');
      }
    };
  }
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

function setupStories() {
  const switcher=doc.querySelector('.story-switcher');
  if (!switcher) return;
  const choices=Array.from(switcher.querySelectorAll('[data-story-choice]'));
  const panels=choices.map(choice=>doc.getElementById(choice.hash.slice(1)));
  switcher.setAttribute('role','tablist');
  function select(index) {
    choices.forEach((tab,i)=>{
      tab.setAttribute('aria-selected',String(index===i));
      tab.tabIndex=index===i?0:-1;
      panels[i].hidden=index!==i;
    });
  }
  choices.forEach((tab,i)=>{
    const panel=panels[i];
    tab.setAttribute('role','tab');
    tab.setAttribute('aria-controls',panel.id);
    panel.setAttribute('role','tabpanel');
    panel.setAttribute('aria-labelledby',tab.id);
    tab.onclick=event=>{
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(i);
      history.replaceState(null,'',tab.hash);
      doc.querySelector('.lang').hash=tab.hash;
    };
    tab.onkeydown=e=>{
      const dir=doc.documentElement.dir==='rtl'?-1:1;
      const next={ArrowRight:i+dir,ArrowLeft:i-dir,Home:0,End:choices.length-1}[e.key];
      if(next===undefined)return;
      e.preventDefault();
      const target=choices[(next+choices.length)%choices.length];
      target.focus();
      target.click();
    };
    const ask=panel.querySelector('[data-story-question]');
    ask.onclick=()=>{
      const input=doc.querySelector('#custom-question');
      input.value=ask.dataset.storyQuestion;
      input.dispatchEvent(new Event('input'));
      location.hash='ai-interview';
      input.focus({preventScroll:true});
    };
  });
  function restore() {
    const i=choices.findIndex(tab=>tab.hash===location.hash);
    if(i>=0){ select(i); panels[i].scrollIntoView({block:'nearest'}); }
  }
  select(0);
  restore();
  window.addEventListener('hashchange',restore);
}
