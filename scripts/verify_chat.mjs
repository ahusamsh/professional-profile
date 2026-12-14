// Exercise the local question matcher without a DOM or external AI provider.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read = path => fs.readFileSync(path,'utf8');
const js = read('assets/chat-shell.js');
const logic = js.slice(js.indexOf('  const norm ='),js.indexOf("  form.addEventListener('submit'"));
const evaluation=JSON.parse(read('ai/evaluation.json')).tests;
const data=JSON.parse(read('knowledge.json'));
const checks=[
  ['about','وش خبرتك؟','What is your experience?'],
  ['about','ما دورك؟','What is his role?'],
  ['about','ما طبيعة عمله؟','What does he do?'],
  ['about','اشرح خبرته دون فتح السيرة الكاملة','Explain his role without opening the full CV'],
  ['consulting','ماذا يمكنه أن يفعل لجهتنا؟','What can he do for us?'],
  ['consulting','ليش نستعين فيه؟','Why hire him?'],
  ['consulting','كيف يمكن أن يساعدنا؟','How can he help us?'],
  ['methods','كيف يحول الاحتياج إلى نظام؟','How does he turn a need into a system?'],
  ['other','هل خبرته محصورة في التعليم؟','Is his experience limited to education?'],
  ['other','وش سويت في المخزون؟','What did he build for inventory?'],
  ['haram','ما عمله الحالي؟','What is his current role?'],
  ['muzn','ما دوره في جمعية مزن؟','What did he do at Muzn?'],
  ['qari','ما مساهمته في مسابقة قارئ المدينة؟','What did he build for Qari Al Madinah?'],
  ['education','ما مؤهلاته؟','What are his qualifications?'],
  ['contact','كيف أتواصل معه؟','How do I contact him?']
];
for (const [s,lang] of ['ar','en'].entries()) {
  const html=read(s?'index-en.html':'index.html');
  const model=JSON.parse(html.split('id="chat-data">')[1].split('</script>')[0]);
  const topics=model.topics, byId=new Map(topics.map(t=>[t.id,t]));
  const ctx={topics,model,byId,isEnglish:Boolean(s),active:byId.get('about')};
  vm.runInNewContext(logic+'\nthis.match=matchTopic;',ctx);
  const ask=q=>{
    const r=ctx.match(q);
    assert.ok(r?.text && !r.full && byId.has(r.id),q);
    return r;
  };
  for (const row of checks) assert.equal(ask(row[s+1]).id,row[0],row[s+1]);
  for (const t of evaluation) ask(t['question_'+lang]);
  for (const item of topics) {
    assert.equal(ask(item.question).id,item.id);
    for (const f of item.followups) assert.equal(ask(f.question).text,f.answer??byId.get(f.topic_id).body,f.question);
  }
  const masters=ask(s?"What are his master's degrees?":"أين يدرس الماجستير؟").text;
  const lines=masters.split('\n\n');
  assert.equal(lines.length,3);
  for (const row of data.education.slice(0,3)) {
    assert.ok(lines.some(line=>line.includes(row[s]) && line.includes(row[s+2])),row[s]);
  }
  assert.equal(ask('IBAS').text.split('\n\n').length,2);
  assert.equal(ask(s?'MBA in Digital Transformation':'ماجستير إدارة الأعمال في التحول الرقمي').text,model.answers.digitalDegree);
  assert.equal(ask(s?'MBA in Artificial Intelligence':'ماجستير الذكاء الاصطناعي').text,model.answers.aiDegree);
  assert.equal(ctx.match(s?'Open the full CV':'افتح السيرة الكاملة').full,true);
  assert.equal(ctx.match('zzzzzzzzzzz'),null);
  ctx.active=byId.get('haram');
  assert.equal(ask(s?'And the exams?':'والاختبارات؟').id,'haram');
  assert.equal(ask(s?'And Muzn exams?':'واختبارات مزن؟').id,'muzn');
  console.log(lang,checks.length+' route assertions, '+evaluation.length+' scenario matches, menu and follow-ups, education and explicit CV request verified.');
}
