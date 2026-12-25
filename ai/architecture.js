'use strict';
const lang=document.documentElement.lang;
const tr=(a,b)=>lang==='ar'?a:b;
const state=document.querySelector('#status');
async function readResource(path) {
  const response=await fetch(path);
  if (!response.ok) throw new Error(path+' · '+response.status);
  return response.text();
}
async function initialise() {
  const manifest=JSON.parse(await readResource('manifest.json'));
  const graph=manifest.graph;
  const catalogue=JSON.parse(await readResource('../knowledge.json'));
  const selector=document.querySelector('#claim');
  function draw() {
    const selected=graph.claims.find(item=>item.id===selector.value);
    const output=document.createDocumentFragment();
    const status=document.createElement('p');
    status.textContent=catalogue.cases.find(c=>'C'+c.id===selected.id).text[lang];
    output.append(status);
    for(const id of selected.evidence){
      const evidence=graph.sources.find(item=>item.id===id);
      const source=catalogue.sources.find(row=>row.id===id);
      const item=document.createElement('details');
      const summary=document.createElement('summary');
      summary.textContent=evidence.title[lang];
      item.append(summary);
      for(const key of ['scope','limit']){
        const p=document.createElement('p');
        p.textContent=source[key][lang];
        item.append(p);
      }
      if(source.url && new URL(source.url).protocol==='https:'){
        const link=document.createElement('a');
        link.href=source.url;
        link.textContent=tr('قراءة المصدر المنشور','Read published source');
        item.append(link);
      }
      output.append(item);
    }
    document.querySelector('#edges').replaceChildren(output);
  }
  draw();
  selector.onchange=draw;
  document.querySelector('#verify').onclick=async()=>{
    try {
      const [knowledge,ar,en,bundle]=await Promise.all(['../knowledge.json','interview-ar.md','interview-en.md','../llms-full.txt'].map(readResource));
      const data=JSON.parse(knowledge);
      const ids=new Set(data.sources.map(x=>x.id));
      const checks=[
        [tr('رقم النسخة','Release'),data.version===manifest.knowledge_release],
        [tr('ملفات الأعمال','Cases'),graph.claims.length===data.cases.length&&graph.claims.every((c,i)=>c.id==='C'+data.cases[i].id)],
        [tr('فهرس المصادر','Source catalogue'),graph.sources.length===ids.size&&graph.sources.every(s=>ids.has(s.id))],
        [tr('المؤشرات','Indicators'),graph.metrics.length===data.metrics.length&&data.metrics.every(m=>graph.metrics.some(g=>g.id===m.id&&g.evidence.includes(m.source)))],
        [tr('روابط الأدلة','Evidence links'),[...graph.claims,...graph.metrics].every(c=>c.evidence.length&&c.evidence.every(id=>ids.has(id)))],
        [tr('المرجع العربي','Arabic brief'),ar.includes(data.version)&&bundle.includes(ar.trim())],
        [tr('المرجع الإنجليزي','English brief'),en.includes(data.version)&&bundle.includes(en.trim())]
      ];
      state.textContent=checks.map(([label,ok])=>(ok?'✓':'×')+' '+label).join('\n');
    } catch(e){state.textContent=tr('تعذر الفحص','Check unavailable')+' · '+e.message;}
  };
}
initialise().catch(e=>{state.textContent=tr('تعذر تحميل الفهرس','Could not load catalogue')+' · '+e.message;});
