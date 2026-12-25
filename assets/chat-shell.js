import {normalise,route} from './match.mjs?v=dialog2';

const byId=id=>document.getElementById(id);
const model=JSON.parse(byId('chat-data').textContent);
const lang=model.lang;
model.short.current=model.short.career=model.short.scope;
model.short.impact=model.short.outcomes;
const tr=(ar,en)=>lang==='ar'?ar:en;
const locale=document.querySelector('.lang');
const params=new URLSearchParams(location.search);
if(params.get('lang')===locale.hreflang){
  const target=new URL(locale.href);
  target.hash=location.hash;
  location.replace(target);
}
const form=byId('compose-form'),input=byId('compose-input'),thread=byId('thread');
const pane=byId('conversation'),main=byId('main'),side=byId('sidebar'),menu=byId('menu');
const shade=document.querySelector('.shade'),dialog=byId('suggestions');
const more=byId('related'),latest=byId('latest'),instant=byId('instant'),send=byId('send');
const historyList=byId('history').querySelector('ol');
const mobile=matchMedia('(max-width:960px)');
const icon=name=>byId('reply-tools').content.querySelector('.i-'+name).cloneNode(true);
const element=(tag,cls='',value='')=>{
  const node=document.createElement(tag);
  node.className=cls;
  node.textContent=value;
  return node;
};
const exact=new Map(Object.entries(model.questions).map(([id,q])=>[normalise(q),id]));
let previous='',previousQuestion='',pending=null,sidebarOnDesktop=true;
function setSidebar(open,focus=false){
  side.hidden=!open;
  shade.hidden=!(open&&mobile.matches);
  menu.setAttribute('aria-expanded',String(open));
  main.inert=!shade.hidden;
  if(!mobile.matches) sidebarOnDesktop=open;
  if(focus) (open?byId('close-menu'):menu).focus({preventScroll:true});
}
menu.addEventListener('click',()=>setSidebar(side.hidden,mobile.matches));
const closeSide=()=>setSidebar(false,true);
byId('close-menu').addEventListener('click',closeSide);
shade.addEventListener('click',closeSide);
mobile.addEventListener('change',()=>setSidebar(!mobile.matches&&sidebarOnDesktop));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!shade.hidden)closeSide();
  if(e.key==='Tab'&&!shade.hidden){
    const items=side.querySelectorAll('a,button');
    const first=items[0],last=items[items.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
    if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
  }
});
byId('suggest').addEventListener('click',()=>{
  dialog.showModal();
  dialog.scrollTop=0;
});
byId('dismiss').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{
  if(e.target===dialog)dialog.close();
});

function layoutInput(){
  send.disabled=!input.value.trim();
  if(!CSS.supports('field-sizing','content')){
    input.style.height='auto';
    input.style.height=input.scrollHeight+2+'px';
  }
}
input.addEventListener('input',layoutInput);
input.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){
    e.preventDefault();
    if(input.value.trim())form.requestSubmit();
  }
});
function reflectScroll(){
  latest.hidden=pane.hidden||pane.scrollHeight-pane.scrollTop-pane.clientHeight<90;
}
pane.addEventListener('scroll',reflectScroll,{passive:true});
latest.addEventListener('click',()=>{pane.scrollTop=pane.scrollHeight;pane.focus({preventScroll:true})});
function focusTurn(entry){
  pane.scrollTop+=entry.getBoundingClientRect().top-pane.getBoundingClientRect().top-10;
  reflectScroll();
}
function scrollHistory(entry){
  pending?.();
  if(mobile.matches)closeSide();
  focusTurn(entry);
  entry.focus({preventScroll:true});
}
function remember(q,entry){
  const li=element('li'),btn=element('button'),label=element('span','',q);
  label.dir='auto';
  btn.title=q;
  btn.append(icon('chat'),label);
  btn.addEventListener('click',()=>scrollHistory(entry));
  li.append(btn);
  historyList.prepend(li);
  byId('history').hidden=false;
}
function renderAnswer(id,text){
  const body=element('div','reply');
  if(id==='full'||id==='contact'){
    for(const line of text.split('\n')){
      const a=element('a','',line);
      a.dir='auto';
      if(id==='full'){
        a.href=document.querySelector('.full').href;
        a.target='_blank';
        a.rel='noopener noreferrer';
      }else a.href=(line.includes('@')?'mailto:':'tel:')+line;
      body.append(a);
    }
    return body;
  }
  let list;
  for(const line of text.split('\n').filter(Boolean)){
    const bullet=line.startsWith('• ');
    if(!bullet)list=null;
    if(bullet&&!list){list=element('ul');body.append(list)}
    const row=element(bullet?'li':'p');
    // Keep values like 394,883 together when the surrounding text is RTL.
    for(const part of line.replace(/^• /,'').split(/(\b\d{1,3}(?:,\d{3})+\b)/g)){
      if(/^\d{1,3},/.test(part))row.append(element('strong','',part));
      else row.append(part);
    }
    (list||body).append(row);
  }
  return body;
}
function copyControl(text,body){
  const btn=element('button','copy');
  const label=tr('نسخ الرد','Copy answer'),done=tr('نُسخ الرد','Copied');
  btn.append(icon('copy'),label);
  btn.addEventListener('click',async()=>{
    try{
      await navigator.clipboard.writeText(text);
      btn.replaceChildren(icon('check'),done);
      byId('status').textContent=done;
      setTimeout(()=>btn.replaceChildren(icon('copy'),label),1600);
    }catch{
      const range=document.createRange();
      range.selectNodeContents(body);
      const selection=window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      byId('status').textContent=tr('حُدّد الرد لتنسخه يدويًا.','Answer selected for manual copying.');
    }
  });
  return btn;
}
// Prepare the current exchange locally. Only an explicit link click opens the provider.
function continueControls(question,text){
  const source='https://ahusam.me/ai/interview-'+lang+'.md';
  const prompt=[
    source,
    tr('السؤال: ','Question: ')+question,
    tr('الرد السابق: ','Previous answer: ')+text,
    tr('أكمل الإجابة اعتمادًا على المرجع والسياق أعلاه.','Continue the answer using the reference and context above.')
  ].join('\n\n');
  return [
    ['ChatGPT','https://chatgpt.com/','openai'],
    ['Claude','https://claude.ai/new','claude']
  ].map(([name,url,logo])=>{
    const link=element('a','continue-assistant');
    const img=element('img');
    img.src='assets/'+logo+'.svg';
    img.alt='';
    img.width=15;
    img.height=15;
    link.append(img,element('span','',tr('أكمل في '+name,'Continue in '+name)));
    const destination=new URL(url);
    destination.searchParams.set('q',prompt);
    link.href=destination.href;
    link.target='_blank';
    link.rel='noopener noreferrer';
    link.title=tr('فتح '+name+' مع السؤال والرد الحالي','Open '+name+' with the current question and answer');
    return link;
  });
}
const follow={
  about:['numbers','skills','education'],numbers:['impact','exam','muzn'],haram:['exam','volume','continuity'],
  exam:['cohorts','continuity','supervision'],volume:['exam','attendance','continuity'],data:['volume','exam'],
  scope:['haram','muzn','leadership'],muzn:['muznExam','ijazah','training'],muznExam:['workload','ijazah'],
  department:['muznExam','ijazah'],ijazah:['muznExam','training'],workload:['training','ijazah'],
  skills:['methods','ai','outcomes'],ai:['assistant','initiatives','aiDegree'],assistant:['aiDegree','initiatives'],
  strengths:['outcomes','leadership'],weaknesses:['strengths','leadership','outcomes'],
  leadership:['scope','muzn','strengths'],education:['aiDegree','certs'],aiDegree:['education','ai'],
  impact:['exam','continuity','muzn'],outcomes:['volume','continuity','muzn'],contact:['about','skills'],allProjects:['continuity','initiatives'],
  unknown:['about','skills','education'],initiatives:['assistant','aiDegree'],training:['certs','leadership']
};
function nextChoices(id){
  more.replaceChildren();
  const ids=follow[id]||['numbers','ai','skills'].filter(key=>key!==id);
  for(const key of ids){
    const b=element('button','',model.questions[key]);
    b.dataset.topic=key;
    more.append(b);
  }
  more.hidden=!more.childElementCount;
}
function ask(q,id,brief=false,sourceQuestion=q){
  if(!q)return;
  pending?.();
  if(dialog.open)dialog.close();
  if(mobile.matches&&!side.hidden)closeSide();
  if(!Object.hasOwn(model.answers,id))id='unknown';
  if(!['hello','thanks','unknown','privacy'].includes(id)){previous=id;previousQuestion=sourceQuestion;}
  main.classList.add('active');
  pane.hidden=false;
  more.hidden=true;
  input.placeholder=tr('اكتب سؤالًا آخر عن السيرة…','Ask a follow-up question…');
  const entry=element('section'),question=element('p','question'),label=element('span','',q);
  entry.tabIndex=-1;
  label.dir='auto';
  question.append(label);
  const tag=element('div','assistant-id');
  tag.append(icon('spark'),document.querySelector('.assistant-title').textContent);
  const text=brief?model.short[id]:model.answers[id],body=renderAnswer(id,text);
  const stream=element('div','stream');
  stream.setAttribute('aria-hidden','true');
  entry.append(question,tag,stream);
  thread.append(entry);
  remember(q,entry);
  document.querySelectorAll('.topics button').forEach(b=>b.setAttribute('aria-current',String(b.dataset.topic===id)));
  let frame=0,followNew=true;
  const pause=()=>{followNew=false};
  function position(){
    if(followNew)focusTurn(entry);
    else reflectScroll();
  }
  function finish(){
    cancelAnimationFrame(frame);
    for(const ev of ['wheel','touchstart','keydown'])pane.removeEventListener(ev,pause);
    pending=null;
    instant.hidden=true;
    stream.replaceWith(body);
    const actions=element('div','reply-actions');
    actions.append(copyControl(id==='full'?document.querySelector('.full').href:text,body));
    const short=model.short[id];
    if(short&&short.length+50<model.answers[id].length){
      const title=brief?tr('تفاصيل أكثر','More detail'):tr('اختصر الرد','Summarise');
      const toggle=element('button','variant',title);
      toggle.addEventListener('click',()=>{
        ask(title,id,!brief,sourceQuestion);
        pane.focus({preventScroll:true});
      });
      actions.append(toggle);
    }
    actions.append(...continueControls(sourceQuestion,text));
    entry.append(actions);
    nextChoices(id);
    position();
  }
  for(const ev of ['wheel','touchstart','keydown'])pane.addEventListener(ev,pause,{passive:true});
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||params.get('motion')==='off'||['contact','full'].includes(id)){
    finish();
  }else{
    // Reveal whole words to keep Arabic shaping intact. Only announce the final text.
    const words=text.match(/\S+\s*/gu)||[text];
    const start=performance.now(),duration=Math.min(1800,240+words.length*20);
    pending=finish;
    instant.hidden=false;
    position();
    let shown=0;
    function reveal(now){
      const progress=(now-start)/duration;
      if(progress>=1){finish();return}
      const count=Math.max(1,Math.ceil(words.length*progress));
      if(count!==shown){
        stream.textContent=words.slice(0,count).join('');
        shown=count;
        position();
      }
      frame=requestAnimationFrame(reveal);
    }
    frame=requestAnimationFrame(reveal);
  }
}
instant.addEventListener('click',()=>{pending?.();input.focus({preventScroll:true})});
form.addEventListener('submit',event=>{
  event.preventDefault();
  const q=input.value.trim();
  if(!q)return;
  input.value='';
  layoutInput();
  const key=normalise(q);
  const shorten=/^(?:ممكن |لو سمحت )?(?:اختصر(?:ها|ه| لي)?(?: الرد| الاجابه| الكلام| اكثر)?|باختصار|بالاختصار|في سطرين|لخص(?:ه|ها| لي)?|عطني الزبده|لخص الجواب|shorter|briefly|in brief|in short|summari[sz]e(?: it| that| the answer)?|make (?:that|it) shorter)(?: لو سمحت| please)?$/.test(key);
  if(shorten&&Object.hasOwn(model.short,previous))ask(q,previous,true,previousQuestion||q);
  else ask(q,exact.get(key)||route(q,previous));
  input.focus({preventScroll:true});
});
document.addEventListener('click',event=>{
  const btn=event.target.closest('[data-topic]');
  if(!btn)return;
  const id=btn.dataset.topic;
  ask(model.questions[id],id);
  if(mobile.matches)pane.focus({preventScroll:true});
  else input.focus({preventScroll:true});
});
function newChat(){
  pending?.();
  previous='';previousQuestion='';
  if(!shade.hidden)closeSide();
  thread.replaceChildren();
  historyList.replaceChildren();
  more.replaceChildren();
  byId('status').textContent='';
  pane.hidden=latest.hidden=byId('history').hidden=more.hidden=true;
  main.classList.remove('active');
  document.querySelectorAll('.topics button').forEach(b=>b.removeAttribute('aria-current'));
  input.value='';
  input.placeholder=firstPrompt;
  if(location.hash)history.replaceState(null,'',location.pathname+location.search);
  locale.hash='';
  layoutInput();
  input.focus();
}
// Some mobile browsers resize only the visual viewport when the keyboard opens.
const viewport=window.visualViewport;
function fitComposer(){
  if(viewport&&viewport.scale===1&&document.activeElement===input){
    document.querySelector('.shell').style.height=Math.round(viewport.height)+'px';
  }else document.querySelector('.shell').style.removeProperty('height');
  reflectScroll();
}
viewport?.addEventListener('resize',fitComposer);
input.addEventListener('focus',fitComposer);
input.addEventListener('blur',fitComposer);
new ResizeObserver(reflectScroll).observe(pane);
const firstPrompt=input.placeholder;
document.querySelectorAll('.reset,.mobile-reset').forEach(button=>button.addEventListener('click',newChat));
const alias={assistant:'ask',capabilities:'skills',featured:'numbers',journey:'scope',work:'scope',record:'numbers',cases:'numbers',
  'sample-0':'methods','sample-1':'systems','sample-2':'skills','sample-3':'scope','sample-4':'outcomes','sample-5':'scope','sample-6':'ai'};
function fromHash(){
  const hash=location.hash.slice(1);
  locale.hash=hash;
  const id=Object.hasOwn(alias,hash)?alias[hash]:hash;
  if(id==='ask')input.focus({preventScroll:true});
  else if(Object.hasOwn(model.questions,id))ask(model.questions[id],id);
  else if(Object.hasOwn(model.answers,id))ask(tr('من السيرة المهنية','From the professional profile'),id);
}
document.documentElement.classList.add('js');
setSidebar(!mobile.matches);
layoutInput();
window.addEventListener('hashchange',fromHash);
fromHash();
