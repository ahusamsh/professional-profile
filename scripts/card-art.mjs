// Card backgrounds: a dark face and a functional reverse QR column, without ornament.
import { writeFileSync } from 'node:fs';
const save=(name,body)=>writeFileSync(new URL('../assets/'+name+'.svg',import.meta.url),'<svg xmlns="http://www.w3.org/2000/svg" width="540" height="856" viewBox="0 0 540 856" fill="none">'+body+'</svg>\n');
const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
save('card-engraving',rect(0,0,540,856,'#14243B'));
save('card-portal',rect(0,0,540,856,'#F7F5EF')+rect(0,0,540,340,'#14243B'));
