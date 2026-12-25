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
  if(!e.target.closest('a')&&!window.getSelection()?.toString()) flip();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')showBack(false)});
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
root.classList.add('js');
showBack(location.hash==='#reverse');
