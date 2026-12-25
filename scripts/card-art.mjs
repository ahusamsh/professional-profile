// Units are tenths of a millimetre. Keep all engraving outside the QR quiet zones.
import { writeFileSync } from 'node:fs';
const save=(name,svg)=>writeFileSync(new URL('../assets/'+name+'.svg',import.meta.url),svg+'\n');
const steps=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('\n');
const round=x=>+x.toFixed(2);
const group=(attrs,children)=>'<g '+attrs+'>\n'+children+'\n</g>';
const path=(d,attrs='')=>'<path d="'+d+'" '+attrs+'/>';
const document=(width,height,children)=>'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'" fill="none">\n'+children+'\n</svg>';
const use=(id,t)=>'<use xlink:href="#'+id+'" transform="'+t+'"/>';
// The linework comes from one eight-pointed form, rotated and nested.
function flower(n,inner,outer,phase=0){
  const polar=(r,a)=>round(r*Math.cos(a))+' '+round(r*Math.sin(a));
  const sector=Math.PI/n;
  let d='M'+polar(inner,phase);
  for(let i=0;i<n;i++){
    const a=i*sector*2+phase, m=a+sector,b=a+sector*2;
    d+='C'+polar(inner,a+.51*sector)+' '+polar(outer,m-.41*sector)+' '+polar(outer,m)
      +'C'+polar(outer,m+.41*sector)+' '+polar(inner,b-.51*sector)+' '+polar(inner,b);
  }
  return d+'Z';
}
const tile=path(flower(8,128,241),'id="bloom"')+path(flower(8,88,169,Math.PI/8),'id="heart"');
const repeats=group('id="engraving" stroke="#567ba8" stroke-width="1.1"',
  steps(20,i=>use('bloom','rotate('+round(i*1.125)+') scale('+round(1.03-i*.013)+')'))+
  group('stroke="#be9261" stroke-width="1.3"',steps(8,i=>use('heart','rotate('+round(-i*1.9)+') scale('+round(1.04-i*.021)+')')))+
  group('stroke="#edcb93" stroke-width="1.8"',use('bloom','rotate(-1) scale(1.08)')+use('heart','rotate(3) scale(1.09)'))+
  group('stroke="#385577" stroke-width="1.8"',steps(12,i=>use('heart','rotate('+round(i*1.875)+') scale('+round(.67-i*.016)+')'))));
// The small seal is used on both sides of the card.
const seal=group('id="seal"',group('stroke="#e8bc83" stroke-width="5.3"',use('bloom','rotate(22.5) scale(.85)')+
  steps(5,i=>use('heart','rotate('+round(i*11.25)+') scale('+round(.91-i*.08)+')')))+
  path('M-38 0L0 -38L38 0L0 38Z','fill="#efc88f"'));
const double=group('id="trace"',steps(14,i=>{
 const t=i/13;
 return path('M-15 '+round(310-147*t)+' C'+round(191-137*t)+' '+round(103+92*t)+' '+round(141+28*t)+' '+round(-12+85*t)+' '+round(428+126*t)+' -14', 'stroke="'+([0,13].includes(i)?'#dfb37b':'#4c6b94')+'" stroke-width="'+([0,13].includes(i)?1.55:1.05)+'"')
}));
const defs='<defs>'+tile+repeats+double+seal+'</defs>';
const paper=path('M0 0H856V540H0z','fill="#152745"');
const arc=group('id="edge"',use('trace','translate(-18 -6) scale(.92 .89)')+use('engraving','translate(-22 -26) rotate(4) scale(.82 .75)'));
save('card-engraving',document(856,540,defs+paper+arc+use('edge','translate(856 540) rotate(180)')+use('seal','translate(428 67) scale(.15)')));
// Reverse. A continuous curve keeps the primary route distinct from the assistant marks.
const sweep=d=>'M'+d+' 0 C'+(d+98)+' 73 '+(d+78)+' 189 '+(d+154)+' 270 C'+(d+78)+' 351 '+(d+98)+' 467 '+d+' 540';
const lining=steps(5,i=>path(sweep(227-6*i),'stroke="'+(i===0||i===4?'#cca16d':'#4c6b8c')+'" stroke-width="'+(i===0?2.8:1.1)+'"'));
const flip=path('M0 0H856V540H0z','fill="#faf5eb"')+path(sweep(229)+'H0V0z','fill="#152745"')+lining+
  use('engraving','translate(-59 -40) scale(.69)')+
  use('engraving','translate(-59 580) rotate(180) scale(.69)')+
  use('seal','translate(166 60) scale(.117)')+
  path('M443 374H584 M622 374H763','stroke="#b48b57" stroke-width="1.6"')+
  path('M595 374L603 366L611 374L603 382Z','fill="#ad5935"');
save('card-portal',document(856,540,defs+flip));
