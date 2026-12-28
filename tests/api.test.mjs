import test from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {launch} from '../api/main.mjs';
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
 const cat=(await call('/api/bootstrap')).body.certifications;assert.equal(cat.length,26);assert.equal(cat.reduce((n,c)=>n+c.questions.length,0),488);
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
 await call('/api/logout',{method:'POST',data:{}});assert.equal((await call('/api/bootstrap')).status,401);
 assert.equal((await call('/api/login',{method:'POST',data:{email:'a@example.com',password:'Testpassword1'}})).status,200);
 assert.equal((await call('/api/progress')).body.progress.notes.ccna,'test');
 }finally{if(app)await app.close();await db.close()}
});
