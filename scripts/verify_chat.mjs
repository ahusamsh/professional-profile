import fs from 'node:fs';
import assert from 'node:assert/strict';
import {route} from '../assets/match.mjs';
const read=f=>fs.readFileSync(f,'utf8');
const {tests}=JSON.parse(read('ai/evaluation.json'));
const k=JSON.parse(read('knowledge.json'));
const jobs=Object.values(k.employment);
for(const lang of ['ar','en']){
  const page=read(lang==='ar'?'index.html':'index-en.html');
  const model=JSON.parse(page.split('id="chat-data">')[1].split('</script>')[0]);
  const a=model.answers;
  assert.equal(model.version,k.version);
  for(const [id,answer] of Object.entries(model.short)){
    assert.ok(a[id] && answer.trim(),id);
  }
  for(const row of k.education)assert.ok(model.short.education.includes(row.status[lang]));
  assert.equal(a.identity.includes(lang==='ar'?'لا تتصل':'without calling'),true);
  assert.equal(new Set(tests.map(t=>t.id)).size,tests.length);
  for(const row of tests){
    const question=row['question_'+lang],id=route(question);
    assert.equal(id,row.answer,question);
    assert.ok(a[id]?.trim(),id);
  }
  for(const [key,q] of Object.entries(model.questions)) {
    assert.ok(a[key]?.trim());
    assert.equal(route(q),key,q);
  }
  for(const id of ['numbers','scope','current','about','career']){
    let positions=jobs.map(j=>a[id].indexOf(j.since[lang].replace(/^Since /,'since ')));
    if(lang==='ar') positions=jobs.map(j=>a[id].indexOf(j.since.ar));
    assert.ok(positions[0]>=0 && positions[1]>positions[0],id);
    jobs.forEach(j=>assert.ok(a[id].includes(j.role[lang])));
  }
  for(const [key,fragments] of Object.entries({
    data:['394,883',lang==='ar'?'النشطين':'active'],exam:['35,000','2,200','1,548','1448'],
    volume:['394,883','50,000','57,000','6,000'],refresher:['1,548','1448'],numbers:['2015','2024','35,000'],
    leadership:[lang==='ar'?'مجلس الإدارة':'board',k.cases.find(c=>c.id==='05').title[lang]],
    allProjects:['HalaqatAI',k.projects[0].title[lang],k.projects[1].title[lang]],about:[k.name[lang],k.continuity[lang]],weaknesses:[lang==='ar'?'تقييمًا مباشرًا':'direct assessment'],outcomes:[k.continuity[lang],'35,000','1,548','6,000'],
    assistant:[lang==='ar'?'قيد الاختبار':'being tested'],ongoing:[k.continuity[lang]],muzn:[...jobs[1].cases.slice(0,4).map(id=>k.cases.find(c=>c.id===id).text[lang])],
    impact:['35,000','2,200','1,548','50,000','57,000','6,000'],pmp:['35','PMP'],workload:['476','439','351','358','266','336']
  })) for (const fragment of fragments) assert.ok(a[key].includes(fragment),key+' '+fragment);
  for(const [i,row] of k.education.entries()){
    for(const field of ['title','school','status']){
      assert.ok(a.education.includes(row[field][lang]));
      assert.ok(a[['aiDegree','digitalDegree','hadith','bachelor'][i]].includes(row[field][lang]));
    }
  }
  for(const [id,answer] of Object.entries(a)) if(id!=='full') assert.doesNotMatch(answer,/تصفح السيرة|full CV|details(-en)?\.html/i);
  assert.equal(route(lang==='ar'?'والاختبارات؟':'And exams?', 'haram'),'exam');
  assert.equal(route(lang==='ar'?'والاختبارات؟':'And exams?', 'muzn'),'muznExam');
  for(const [ar,en,previous,expected] of [
    ['ومتى؟','Since when?','muzn','muznSince'],
    ['وبالأرقام؟','In numbers?','haram','volume'],
    ['كم عددهم؟','How many?','muznExam','workload'],
    ['وفي الحرم؟','At the mosque?','muznExam','exam'],
    ['وفي مزن؟','And Muzn?','exam','muznExam'],
    ['هل ما زالت تعمل؟','Are they still running?','ongoing','continuity'],
    ['من يشغّلها؟','Who runs them?','exam','continuity'],
    ['أعطني مثالًا','Give me an example','skills','methods'],
    ['وهل تخرّج؟','Did he graduate?','aiDegree','graduated'],
    ['وهل هو مستخدم؟','Is it in production?','ai','assistant'],
    ['ممكن مثال؟','An example?','strengths','supervision'],
    ['كم عدد الطلاب؟','How many students?','haram','data']
  ]){
    const q=lang==='ar'?ar:en;
    assert.equal(route(q,previous),expected,q);
  }
  console.log(lang,tests.length,'scenario answers,',Object.keys(model.questions).length,'menu routes and content checks passed');
}
