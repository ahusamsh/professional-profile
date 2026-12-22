// Exercise the local question matcher without a DOM or external AI provider.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read = path => fs.readFileSync(path,'utf8');
const js = read('assets/chat-shell.js');
const logic = js.slice(js.indexOf('  const norm ='),js.indexOf('  // Provider endpoints accept public CV questions only'));
const evaluation=JSON.parse(read('ai/evaluation.json')).tests;
const data=JSON.parse(read('knowledge.json'));
const checks=[
  ['skills','ما أبرز مهاراته؟','What are his main skills?'],
  ['skills','ما مهاراته الإدارية؟','What are his administrative skills?'],
  ['skills','ما خبرته في التخطيط؟','What is his experience in planning?'],
  ['skills','ما مهاراته في تحليل البيانات؟','What are his data analysis skills?'],
  ['skills','ما خبرته في إدارة المشروعات؟','What is his background in project management?'],
  ['skills','ما مهاراته القيادية؟','What are his leadership skills?'],
  ['skills','ما اختصاصه في تحليل النظم؟','How does he approach systems analysis?'],
  ['about','ما خبرته في التحول الرقمي وتوظيف الذكاء الاصطناعي؟','What is his experience in digital transformation and applied AI?'],
  ['consulting','ما خبرته في التحول الرقمي؟','What is his experience in digital transformation?'],
  ['initiatives','كيف يوظف الذكاء الاصطناعي؟','How does he apply artificial intelligence?'],
  ['consulting','كيف يفاضل بين البدائل؟','How does he compare options?'],
  ['career','ما أبرز محطات مسيرته المهنية؟','Describe his career path'],
  ['career','ما عضوياته؟','What board memberships does he hold?'],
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
  // General answers may cite concrete work without promotional language or artificial questions.
  assert.ok(model.welcome.length < 140);
  for (const title of topics.map(t=>t.question)) assert.doesNotMatch(title,/[؟?]/);
  const general = [model.welcome,...['about','skills','consulting','methods'].map(id=>byId.get(id).body)];
  for(const [,ar,en] of checks.filter(r=>['about','skills','consulting','methods'].includes(r[0]))) general.push(ask(s?en:ar).text);
  for(const text of general) assert.doesNotMatch(text,/يفيدك|جهتك|bring him in|915|1,046|[؟?]/i);
  assert.equal(ask(s?'How did he compare options at Muzn?':'ما البدائل التي درسها في مزن؟').text,model.answers.decision);
  assert.equal(ask(s?'What is his expertise in planning?':'ما خبرته في التخطيط؟').text,model.answers.planning);
  assert.equal(ask(s?'What are his technical skills?':'ما مهاراته التقنية؟').text,model.answers.systems);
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
  for(const q of s?['When did he start working at Muzn?','How long has he worked at Muzn?']:['متى بدأ العمل في جمعية مزن؟','كم مدة عمله في مزن؟']) {
    assert.equal(ask(q).id,'muzn');
    assert.equal(ask(q).text,model.answers.muznSince);
    assert.match(ask(q).text,s?/August 2024/:/أغسطس 2024/);
  }
  assert.match(ask(s?'What did he do at Muzn?':'ما دوره في مزن؟').text,s?/August 2024/:/أغسطس 2024/);
  assert.match(ask(s?'Describe his career path':'ما أبرز محطات مسيرته المهنية؟').text,s?/August 2024/:/أغسطس 2024/);
  assert.match(ask(s?'How long has he worked at the Prophet’s Mosque?':'منذ متى يعمل في المسجد النبوي؟').text,/2015/);
  console.log(lang,checks.length+' route assertions, '+evaluation.length+' scenario matches, menu and follow-ups, education and explicit CV request verified.');
}
