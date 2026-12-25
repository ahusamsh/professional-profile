import {normalise} from './assets/match.mjs';

const doc=document;
const lang=doc.documentElement.lang;
const tr=(ar,en)=>lang==='ar'?ar:en;
const locale=doc.querySelector('a.lang');
const requested=new URLSearchParams(location.search).get('lang');
if (requested===locale.hreflang) {
  const target=new URL(locale.href);
  target.hash=location.hash;
  location.replace(target);
} else {
  doc.documentElement.classList.add('js');
  const samples=[...doc.querySelectorAll('.sample')];
  const tabs=[...doc.querySelectorAll('.tabs a')];
  const aliases={top:'main',about:'capabilities',featured:'work',journey:'work',cases:'work',record:'work',assistant:'search-form',
    'role-2':'case-16','role-3':'case-03','role-4':'case-07','role-5':'case-05','role-6':'case-06','role-7':'case-09',
    'role-8':'case-09','role-9':'case-10','role-10':'case-11','role-11':'case-12','other-achievements':'service',
    'other-skills':'capabilities','ai-interview':'external-assistants'};
  function show(which) {
    samples.forEach((el,i)=>{
      el.hidden=which!==i;
      tabs[i].setAttribute('aria-current',String(which===i));
    });
  }
  function reveal() {
    const id=location.hash.slice(1);
    locale.hash=id;
    const node=doc.getElementById(id) || doc.getElementById(aliases[id]||'');
    if (samples.length) show(Math.max(0,samples.indexOf(node)));
    if (!node) return;
    const group=node.closest('details');
    if (group) group.open=true;
    if (!samples.includes(node) || matchMedia('(max-width:940px)').matches) node.scrollIntoView({block:'start'});
  }
  window.addEventListener('hashchange',reveal);
  tabs.forEach((tab,i)=>tab.addEventListener('click',ev=>{
    if(ev.ctrlKey||ev.metaKey||ev.shiftKey) return;
    ev.preventDefault();
    history.replaceState(null,'',tab.hash);
    show(i);
    locale.hash=tab.hash;
    if (matchMedia('(max-width:940px)').matches) samples[i].scrollIntoView({block:'nearest'});
  }));
  reveal();
  doc.querySelector('[data-print]')?.addEventListener('click',async()=>{
    await doc.fonts.ready;
    await Promise.all([...doc.querySelectorAll('.print-only img')].map(el=>el.decode()));
    window.print();
  });
  const lookup=doc.getElementById('search-form');
  if(lookup){
    const input=doc.getElementById('question');
    const rows=[...doc.querySelectorAll('[data-record]')].map(el=>({
      text:normalise(el.textContent),title:el.querySelector('h3,h4').textContent,id:el.id
    }));
    const search=()=>{
      const words=normalise(input.value).split(' ').filter(Boolean);
      const records=words.length?rows.filter(r=>words.every(w=>r.text.includes(w))):[];
      const list=doc.getElementById('matches');
      list.replaceChildren();
      for(const r of records){
        const li=doc.createElement('li'), a=doc.createElement('a');
        a.href='#'+r.id;
        a.textContent=r.title;
        li.append(a);
        list.append(li);
      }
      doc.getElementById('count').textContent=!words.length?'':records.length?
        tr('عدد النتائج','Matches')+' · '+records.length:tr('لم نجد نتيجة.','No matches.');
    };
    input.addEventListener('input',search);
    lookup.onsubmit=e=>{e.preventDefault();search();doc.querySelector('#matches a')?.focus()};
  }
  const custom=doc.getElementById('custom-question');
  custom?.addEventListener('input',()=>{
    const q=custom.value.trim()||custom.defaultValue;
    for(const link of doc.querySelectorAll('[data-base]')) link.href=link.dataset.base+encodeURIComponent(custom.dataset.reference+'\n'+q);
  });
}
