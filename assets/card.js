const root=document.documentElement;
const card=document.querySelector('.business-card');
const turn=document.getElementById('turn');
const share=document.getElementById('share');
const notice=document.getElementById('notice');
const recto=card.querySelector('.recto'),verso=card.querySelector('.verso');
const text=(ar,en)=>root.lang==='ar'?ar:en;
function showBack(back) {
  if (card.contains(document.activeElement)) turn.focus({preventScroll:true});
  card.classList.toggle('turned',back);
  recto.inert=back;
  verso.inert=!back;
  turn.setAttribute('aria-pressed',String(back));
  turn.querySelector('span').textContent=back?text('العودة إلى الوجه الأول','Show front'):text('اقلب البطاقة','Flip card');
  notice.textContent='';
}
const flip=()=>showBack(!card.classList.contains('turned'));
turn.addEventListener('click',flip);
card.addEventListener('click',e=>{
  if(!e.target.closest('a,button')&&!window.getSelection()?.toString()) flip();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open)showBack(false)});
share.addEventListener('click',async()=>{
  const url=new URL(location.pathname,location.origin).href;
  try {
    if(navigator.share){
      await navigator.share({title:document.title,url});
    } else {
      await navigator.clipboard.writeText(url);
      notice.textContent=text('نُسخ رابط البطاقة','Card link copied');
    }
  } catch (error) {
    if(error.name!=='AbortError') notice.textContent=url;
  }
});
// Read the approved artwork and destination from the corresponding printed link.
const dialog=document.getElementById('show-qr');
const present=document.querySelector('.present');
const choices=[...dialog.querySelectorAll('.qr-choices button')];
const links=verso.querySelectorAll('.principal,.assistant');
const enlarged=dialog.querySelector('.qr-link');
function selectCode(index) {
  const link=links[index];
  choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  enlarged.setAttribute('href',link.getAttribute('href'));
  enlarged.querySelector('img').setAttribute('src',link.querySelector('.code').getAttribute('src'));
  enlarged.querySelector('span').textContent=link.querySelector('strong').textContent;
}
choices.forEach((button,i)=>button.addEventListener('click',()=>selectCode(i)));
present.addEventListener('click',()=>{
  selectCode(0);
  dialog.showModal();
  choices[0].focus();
});
document.getElementById('dismiss').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return;
  const box=dialog.getBoundingClientRect();
  if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)dialog.close();
});
if(typeof dialog.showModal!=='function')present.hidden=true;
root.classList.add('js');
showBack(location.hash==='#reverse');
