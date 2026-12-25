import {normalise,route} from './match.mjs';
const get=id=>document.getElementById(id);
const model=JSON.parse(get('chat-data').textContent);
const form=get('compose-form'), input=get('compose-input'), log=get('thread');
const reset=document.querySelector('.reset');
const suggestions=document.querySelector('.question-list');
const lang=model.lang;
const choices=Object.keys(model.questions);
const exact=new Map(choices.map(id=>[normalise(model.questions[id]),id]));
let previous='';
function append(q,id) {
  previous=id;
  const entry=document.createElement('section'), heading=document.createElement('h3');
  heading.textContent=q;
  heading.dir='auto';
  entry.append(heading);
  const text=model.answers[id] || model.answers.unknown;
  if (id==='full'||id==='contact') {
    for(const line of text.split('\n')){
      const link=document.createElement('a');
      link.dir='auto';
      link.textContent=line;
      link.href=id==='full'?(lang==='ar'?'details.html':'details-en.html'):(line.includes('@')?'mailto:':'tel:')+line;
      entry.append(link,document.createElement('br'));
    }
  } else {
    const answer=document.createElement('p');
    answer.textContent=text;
    entry.append(answer);
  }
  reset.hidden=log.hidden=false;
  log.append(entry);
  log.scrollTop=Math.max(0,log.scrollHeight-entry.offsetHeight);
  const follow={haram:['exam','volume','muzn'],numbers:['volume','leadership','education'],scope:['haram','muzn','leadership'],
    muzn:['training','haram','skills'],skills:['strengths','numbers','leadership'],weaknesses:['strengths','leadership','numbers']};
  const next=follow[id]||choices.filter(key=>key!==id).slice(0,3);
  suggestions.querySelectorAll('button').forEach((button,i)=>{
    button.hidden=i>=next.length;
    if(button.hidden)return;
    button.dataset.topic=next[i];
    button.firstElementChild.textContent=model.questions[next[i]];
  });
  if (log.getBoundingClientRect().bottom>innerHeight || log.getBoundingClientRect().top<0) log.scrollIntoView({block:'nearest'});
}
form.addEventListener('submit',evt=>{
  evt.preventDefault();
  const q=input.value.trim();
  if(!q)return;
  input.value='';
  append(q,exact.get(normalise(q))||route(q,previous));
});
suggestions.addEventListener('click',evt=>{
  const id=evt.target.closest('button')?.dataset.topic;
  if(id)append(model.questions[id],id);
});
reset.addEventListener('click',()=>{
  previous='';
  form.reset();
  log.replaceChildren();
  log.hidden=reset.hidden=true;
  suggestions.querySelectorAll('button').forEach((button,i)=>{
    button.hidden=false;
    button.dataset.topic=choices[i];
    button.firstElementChild.textContent=model.questions[choices[i]];
  });
  input.focus();
});
function fromHash(){
  const id=location.hash.slice(1);
  if(Object.hasOwn(model.answers,id)&&!document.getElementById(id)){
    append(model.questions[id]||document.title,id);
    get('ask').scrollIntoView({block:'start'});
  }
}
window.addEventListener('hashchange',fromHash);
fromHash();
