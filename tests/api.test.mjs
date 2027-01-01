import test from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {launch} from '../api/main.mjs';
import {initialize} from '../api/database.mjs';
test('PostgreSQL schema and NestJS API: accounts, isolation, quiz, import, resume',async()=>{
 const engine=new PGlite(),db={query:(s,p=[])=>engine.query(s,p),tx:fn=>engine.transaction(fn),close:()=>engine.close()};
 let app;
 try{
 app=await launch(db,0);
 const base=await app.getUrl();let cookies={};
 async function call(path,{method='GET',data,user='a'}={}){const res=await fetch(base+path,{method,headers:{...(data!==undefined?{'Content-Type':'application/json'}:{}),...(cookies[user]?{Cookie:cookies[user]}:{})},body:data===undefined?undefined:JSON.stringify(data)});const cookie=res.headers.get('set-cookie');if(cookie)cookies[user]=cookie.split(';')[0];return {status:res.status,body:await res.json()}}
 assert.equal((await call('/api/health')).body.database,'postgresql');
 assert.equal((await call('/api/bootstrap')).status,401);
 for(const user of ['a','b']){const r=await call('/api/register',{method:'POST',data:{email:user+'@example.com',name:user,password:'Testpassword1'},user});assert.equal(r.status,201);assert.equal(r.body.user.role,user==='a'?'admin':'learner')}
 const cat=(await call('/api/bootstrap')).body.certifications;assert.equal(cat.length,30);
 assert.equal(cat.reduce((n,c)=>n+c.questions.length,0),675);
 const scenarioCounts={awsdea:4,awssaa:3,awsdva:3};
 for(const [id,count] of Object.entries(scenarioCounts)){
  const cert=cat.find(c=>c.id===id);
  const scenarios=cert.questions.filter(q=>q.id.startsWith(id+'-scenario-'));
  assert.equal(scenarios.length,count*2);
  for(const [index,lesson] of cert.lessons.slice(-count).entries()){
   const topic=cert.lessons.length-count+index;
   const items=scenarios.filter(q=>q.topic===topic);
   assert.equal(items.length,2);
   assert.ok(['en','vi'].every(lang=>lesson.task[lang]&&lesson.answer[lang]));
   assert.ok(items.every(q=>q.cert===id&&q.options.length===4&&q.options[q.correct]&&['en','vi'].every(lang=>q.question[lang]&&q.explanation[lang]&&q.options.every(o=>o[lang]))));
  }
 }
 const engineer=cat.find(c=>c.id==='awsdea');
 assert.equal(engineer.code,'DEA-C01');
 assert.equal(cat.find(c=>c.id==='awsdva').code,'DVA-C03');
 assert.equal((await call('/api/questions?cert=awsdea&topic=0')).body.total,2);
 const newQuestions=engineer.questions.map(q=>({id:q.id,choice:q.correct}));
 assert.equal((await call('/api/quiz/submit',{method:'POST',user:'b',data:{id:'awsdea-mock',mode:'exam',items:newQuestions}})).body.correct,8);
 const security=cat.find(c=>c.id==='security');
 assert.equal(security.curriculum.lessons.length,27);
 assert.ok(security.curriculum.lessons.every(l=>l.lab.objective===l.objective&&l.checks.every(id=>security.questions.some(q=>q.id===id&&q.lesson===l.id))));
 const byId=id=>security.questions.find(q=>q.id===id);
 const rto=byId('sy0801-3-4-q2-r2');
 assert.match(rto.options[rto.correct].en,/RTO/);
 assert.match(byId('sy0801-2-4-q2-r2').options[byId('sy0801-2-4-q2-r2').correct].en,/authorization/);
 const archivedId='sy0801-2-4-q2';
 await db.query('INSERT INTO questions VALUES($1,$2,$3,$4,$5)',[archivedId,'security',6,0,JSON.stringify({...rto,id:archivedId})]);
 await call('/api/answer',{method:'POST',data:{questionId:archivedId,choice:rto.correct}});
 const labCounts=Object.fromEntries(['ccna','security','networkplus','cysa','clickhouse'].map(id=>{
  const cert=cat.find(c=>c.id===id);
  return [id,(cert.curriculum?.lessons||cert.lessons).filter(l=>l.lab).length];
 }));
 assert.deepEqual(labCounts,{ccna:6,security:27,networkplus:6,cysa:6,clickhouse:4});
 const clickhouse=cat.find(c=>c.id==='clickhouse');
 assert.equal(clickhouse.lessons.length,10);
 assert.equal(clickhouse.questions.length,12);
 assert.equal(clickhouse.handsOn.minutes,120);
 assert.equal(clickhouse.handsOn.tasks.length,11);
 assert.equal(cat.find(c=>c.id==='ccna').examProfile.minutes,120);
 assert.equal(cat.find(c=>c.id==='networkplus').questions.length,40);
 assert.equal(cat.find(c=>c.id==='cysa').examProfile.minutes,165);
 assert.ok(clickhouse.lessons.every(l=>l.task.en&&l.answer.vi));
 const clickhouseQuestion=clickhouse.questions[0];
 assert.equal((await call('/api/answer',{method:'POST',data:{questionId:clickhouseQuestion.id,choice:clickhouseQuestion.correct}})).body.answer.correct,true);
 for(const id of ['ccna','security','networkplus','cysa','clickhouse','oradba1','oradba2']){
  const cert=cat.find(c=>c.id===id);
  const items=cert.questions.filter(q=>q.id.startsWith(id+'-evidence-'));
  assert.equal(items.length,2);
  for(const item of items){
   const lesson=item.lesson?cert.curriculum.lessons.find(l=>l.id===item.lesson):cert.lessons[item.topic];
   assert.equal(lesson.lab.evidence.length,3);
   assert.ok(lesson.lab.answer.en&&lesson.lab.answer.vi);
   assert.equal(lesson.lab.question,undefined);
   assert.ok(item.options[item.correct].en&&item.explanation.vi);
   if(item.lesson)assert.ok(lesson.checks.includes(item.id));
  }
 }
 const oracle=cat.find(c=>c.id==="oradba1");
 assert.equal(oracle.code,"1Z0-082");
 assert.equal(oracle.lessons.length,11);
 assert.ok(oracle.lessons.every(l=>l.exercise?.task.en && l.exercise?.answer.vi));
 assert.equal(cat.find(c=>c.id==="cysa").code,"CS0-004");
 assert.ok(cat.find(c=>c.id==="oradba2").lessons.some(l=>l.title.en==="RMAN backup and validation"));
 for(const cert of cat.filter(c=>!c.curriculum&&c.id!=='clickhouse')){
  for(const [topic,lesson] of cert.lessons.entries()){
   if(!lesson.task)continue;
   for(const lang of ["en","vi"])for(const field of ["title","body","chapter","task","answer"])assert.ok(lesson[field][lang]);
   assert.ok(cert.questions.some(q=>q.topic===topic&&(lesson.domain!==undefined||q.id.startsWith(cert.id+'-scenario-')||q.question.en===lesson.task.en&&q.options[q.correct].vi===lesson.answer.vi)));
  }
 }
 const itemOracle=oracle.questions[0];
 assert.equal((await call("/api/quiz/submit",{method:"POST",user:"b",data:{id:"oracle-mock",mode:"exam",items:[{id:itemOracle.id,choice:itemOracle.correct}]}})).body.correct,1);
 const q=cat.find(c=>c.id==='ccna').questions[0];
 let r=await call('/api/answer',{method:'POST',data:{questionId:q.id,choice:q.correct}});assert.equal(r.body.answer.correct,true);
 await call('/api/progress',{method:'PUT',data:{selected:'ccna',lang:'both',notes:{ccna:'test'},studioSteps:{'ccna:ipv4:mission:0':true},studioResume:{ccna:{id:'ipv4',tab:'practice',concept:0,check:0}}}});
 assert.equal((await call('/api/progress')).body.progress.notes.ccna,'test');
 assert.equal((await call('/api/progress',{user:'b'})).body.progress.notes?.ccna,undefined);
 let quiz={id:'test-quiz',mode:'exam',items:[{id:q.id,choice:q.correct}],label:'Test',duration:15};
 r=await call('/api/quiz/submit',{method:'POST',data:quiz});assert.equal(r.body.correct,1);await call('/api/quiz/submit',{method:'POST',data:quiz});assert.equal((await call('/api/progress')).body.progress.history.length,1);
 const item={cert:'aws',topic:0,question:{vi:'Câu hỏi mẫu?',en:'Sample question?'},options:[{vi:'A',en:'A'},{vi:'B',en:'B'}],correct:0,explanation:{vi:'Giải thích',en:'Explanation'}};
 assert.equal((await call('/api/admin/questions/import',{method:'POST',data:{questions:[item]},user:'b'})).status,403);
 assert.equal((await call('/api/admin/questions/import',{method:'POST',data:{questions:[item]}})).status,201);
 assert.equal((await call('/api/questions?cert=aws&size=5&page=1')).body.items.length,5);
 await initialize(db);
 const refreshed=(await call("/api/bootstrap")).body;
 assert.equal(refreshed.certifications.flatMap(c=>c.questions).length,676);
 assert.equal(refreshed.certifications.find(c=>c.id==='awsdea').questions.length,8);
 assert.equal(refreshed.progress.answers[archivedId].correct,true);
 const refreshedSecurity=refreshed.certifications.find(c=>c.id==='security');
 assert.equal(refreshedSecurity.questions.filter(q=>q.id.startsWith('security-evidence-')).length,2);
 assert.equal(refreshedSecurity.curriculum.lessons.find(l=>l.id==='sy0801-3-4').checks.filter(id=>id==='security-evidence-recovery-release').length,1);
 assert.equal((await call('/api/questions?cert=security&size=100')).body.total,60);
 assert.equal(refreshed.progress.answers[clickhouseQuestion.id].correct,true);
 assert.equal(refreshed.progress.answers[q.id].correct,true);
 assert.equal(refreshed.progress.notes.ccna,"test");
 const practice=cat.find(c=>c.id==='ccna').questions.find(q=>q.id==='ccna-exam-prep-1');
 await db.query('DELETE FROM questions WHERE id=$1',[practice.id]);
 assert.equal((await call('/api/admin/questions/import',{method:'POST',data:{questions:[practice]}})).status,201);
 const imported=(await call('/api/certifications/ccna')).body.questions.find(q=>q.question.en===practice.question.en);
 await initialize(db);
 const candidates=(await call('/api/certifications/ccna')).body.questions.filter(q=>q.question.en===practice.question.en);
 assert.equal(candidates.length,1);
 assert.equal(candidates[0].id,imported.id);
 assert.deepEqual(candidates[0].v2,practice.v2);
 await call('/api/logout',{method:'POST',data:{}});assert.equal((await call('/api/bootstrap')).status,401);
 assert.equal((await call('/api/login',{method:'POST',data:{email:'a@example.com',password:'Testpassword1'}})).status,200);
 assert.equal((await call('/api/progress')).body.progress.notes.ccna,'test');
 }finally{if(app)await app.close();await db.close()}
});
