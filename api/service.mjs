import {randomBytes,randomUUID,createHash,scryptSync,timingSafeEqual} from 'node:crypto';
import {catalog,getQuestion,getProgress} from './database.mjs';
const cookieName='certhub_session',age=604800,hash=x=>createHash('sha256').update(x).digest('hex'),pw=(x,s=randomBytes(16).toString('hex'))=>s+':'+scryptSync(x,s,64).toString('hex');
const error=(status,message)=>Object.assign(new Error(message),{status}),plain=x=>x&&typeof x==='object'&&!Array.isArray(x);
const validBilingual=(v,max=4000)=>plain(v)&&['vi','en'].every(k=>typeof v[k]==='string'&&v[k].trim()&&v[k].length<=max);
const safe=u=>({id:u.id,email:u.email,name:u.name,role:u.role});
const token=req=>(req.headers.cookie||'').match(/(?:^|;\s*)certhub_session=([A-Za-z0-9_-]+)/)?.[1];
const send=(res,status,value)=>{res.setHeader('Cache-Control','no-store');res.status(status).json(value)};
const clock=()=>Date.now();
const cookies=(res,t,max)=>res.setHeader('Set-Cookie',cookieName+'='+t+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+max+(process.env.COOKIE_SECURE==='1'?'; Secure':''));
async function input(req,limit=2*1024*1024){
 if(!String(req.headers['content-type']||'').startsWith('application/json'))throw error(415,'Content-Type application/json required');
 let len=0,body=[];for await(const b of req){len+=b.length;if(len>limit)throw error(413,'Request body too large');body.push(b)}
 try{const x=JSON.parse(Buffer.concat(body).toString('utf8')||'{}');if(!plain(x))throw Error();return x}catch{throw error(400,'Invalid JSON object')}
}
const one=async(db,s,p=[])=> (await db.query(s,p)).rows[0];
function sameOrigin(req){
 if(['GET','HEAD','OPTIONS'].includes(req.method))return;
 const origins=(process.env.APP_ORIGIN||'http://localhost:3000,http://127.0.0.1:3000').split(',');
 if(req.headers['sec-fetch-site']==='cross-site'||req.headers.origin&&!origins.includes(req.headers.origin))throw error(403,'Cross-origin requests are not allowed');
}
async function session(db,res,id){const t=randomBytes(32).toString('base64url');await db.query('DELETE FROM sessions WHERE expires_at<=$1',[clock()]);await db.query('INSERT INTO sessions VALUES($1,$2,$3)',[hash(t),id,clock()+age*1000]);cookies(res,t,age)}
async function upsert(db,user,q,choice){const answer={option:choice,correct:choice===q.correct,at:clock()};await db.query('INSERT INTO answers VALUES($1,$2,$3,$4,$5) ON CONFLICT(user_id,question_id) DO UPDATE SET choice=EXCLUDED.choice,correct=EXCLUDED.correct,updated_at=EXCLUDED.updated_at',[user,q.id,choice,answer.correct,answer.at]);return answer;}
async function cleanState(db,x){
 const available=new Set((await db.query('SELECT id FROM certifications')).rows.map(r=>r.id)),state={lang:['vi','en','both'].includes(x.lang)?x.lang:'both',selected:available.has(x.selected)?x.selected:'ccna',courseVersion:x.courseVersion==='v1'?'v1':'v2'};
 for(const f of ['lessons','courseRead','courseLab','flash','lessonActivity','studioSteps'])state[f]=Object.fromEntries(Object.entries(plain(x[f])?x[f]:{}).slice(0,5000).filter(([k,v])=>/^[a-zA-Z0-9:_-]{1,100}$/.test(k)&&v===true));
 state.notes=Object.fromEntries(Object.entries(plain(x.notes)?x.notes:{}).slice(0,100).filter(([k,v])=>available.has(k)&&typeof v==='string').map(([k,v])=>[k,v.slice(0,30000)]));
 state.studioResume=Object.fromEntries(Object.entries(plain(x.studioResume)?x.studioResume:{}).filter(([k,v])=>available.has(k)&&plain(v)&&typeof v.id==='string'&&/^[a-z0-9_-]{1,80}$/.test(v.id)&&['learn','practice','check','summary'].includes(v.tab)).map(([k,v])=>[k,{id:v.id,tab:v.tab,concept:Math.min(100,Math.max(0,parseInt(v.concept)||0)),check:Math.min(1000,Math.max(0,parseInt(v.check)||0))}]));
 const p=x.plan;state.plan=plain(p)&&available.has(p.cert)&&[15,30,45,60,90].includes(p.minutes)&&Array.isArray(p.done)?{cert:p.cert,minutes:p.minutes,done:Array.from({length:7},(_,i)=>p.done[i]===true)}:null;
 return state;
}
export function createHandler(db){
 const attempts=new Map();
 function limit(req,kind){const now=clock(),key=(req.ip||req.socket.remoteAddress)+':'+kind;let r=attempts.get(key);if(!r||r.until<now)r={n:0,until:now+900000};r.n++;attempts.set(key,r);if(attempts.size>10000)for(const [k,v] of attempts)if(v.until<now)attempts.delete(k);if(r.n>15)throw error(429,'Too many attempts');return key;}
 return async(req,res)=>{
 try{
 const url=new URL(req.originalUrl||req.url,'http://localhost'),p=url.pathname,m=req.method;
 if(p==='/api/health'&&m==='GET'){await db.query('SELECT 1');return send(res,200,{ok:true,version:'5.0.0',database:'postgresql'});}
 sameOrigin(req);
 if(p==='/api/register'&&m==='POST'){
  let k=limit(req,'register'),x=await input(req,15000),email=String(x.email||'').trim().toLowerCase(),name=String(x.name||'').trim(),password=String(x.password||'');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||name.length<1||name.length>80||password.length<8||password.length>128)throw error(400,'Use a valid email, name, and password of 8–128 characters.');
  const user=await db.tx(async tx=>{await tx.query('SELECT pg_advisory_xact_lock(843027)');if(await one(tx,'SELECT id FROM users WHERE email=$1',[email]))throw error(409,'This email is already registered.');const id=randomUUID(),role=Number((await one(tx,'SELECT count(*) AS n FROM users')).n)===0?'admin':'learner';await tx.query('INSERT INTO users VALUES($1,$2,$3,$4,$5,$6)',[id,email,name,pw(password),role,clock()]);return {id,email,name,role}});
  await session(db,res,user.id);attempts.delete(k);return send(res,201,{user});
 }
 if(p==='/api/login'&&m==='POST'){
  let k=limit(req,'login'),x=await input(req,15000),password=String(x.password||''),u=await one(db,'SELECT * FROM users WHERE email=$1',[String(x.email||'').trim().toLowerCase()]);
  if(password.length>128)throw error(401,'Incorrect email or password.');
  const [salt,digest]=(u?.password_hash||'missing:'+('0'.repeat(128))).split(':');
  if(!timingSafeEqual(Buffer.from(digest,'hex'),Buffer.from(pw(password,salt).split(':')[1],'hex'))||!u)throw error(401,'Incorrect email or password.');
  await session(db,res,u.id);attempts.delete(k);return send(res,200,{user:safe(u)});
 }
 if(p==='/api/logout'&&m==='POST'){if(token(req))await db.query('DELETE FROM sessions WHERE token_hash=$1',[hash(token(req))]);cookies(res,'',0);return send(res,200,{ok:true})}
 const t=token(req),u=t&&await one(db,'SELECT u.* FROM users u JOIN sessions s ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>$2',[hash(t),clock()]);
 if(!u)throw error(401,'Sign in required');
 if(p==='/api/me'&&m==='GET')return send(res,200,{user:safe(u)});
 if(p==='/api/bootstrap'&&m==='GET')return send(res,200,{user:safe(u),certifications:await catalog(db),progress:await getProgress(db,u.id)});
 if(p==='/api/certifications'&&m==='GET')return send(res,200,{items:(await catalog(db)).map(c=>({id:c.id,code:c.code,name:c.name,vendor:c.vendor,category:c.category,level:c.level,desc:c.desc,lessonCount:c.curriculum?.lessons.length||c.lessons.length,questionCount:c.questions.length,flashcardCount:c.flashcards.length}))});
 if(p.startsWith('/api/certifications/')&&m==='GET'){const c=(await catalog(db)).find(c=>c.id===decodeURIComponent(p.slice('/api/certifications/'.length)));if(!c)throw error(404,'Certification not found');return send(res,200,c);}
 if(p==='/api/questions'&&m==='GET'){
  const cert=url.searchParams.get('cert'),topic=url.searchParams.get('topic'),search=url.searchParams.get('q')?.slice(0,150),page=Math.min(100000,Math.max(1,parseInt(url.searchParams.get('page'))||1)),size=Math.min(100,Math.max(1,parseInt(url.searchParams.get('size'))||20)),args=[],clauses=[];
  const add=(sql,value)=>{args.push(value);clauses.push(sql.replace('?', '$'+args.length))};
  if(cert)add('cert_id=?',cert);if(topic!==null&&/^\d{1,6}$/.test(topic))add('topic=?',Number(topic));if(search)add('position(lower(?) in lower(json::text))>0',search);
  const where=" WHERE COALESCE(json->>'archived','false')<>'true'"+(clauses.length?' AND '+clauses.join(' AND '):''),total=Number((await one(db,'SELECT count(*) AS n FROM questions'+where,args)).n);
  const rows=(await db.query('SELECT json FROM questions'+where+' ORDER BY cert_id,sort LIMIT $'+(args.length+1)+' OFFSET $'+(args.length+2),[...args,size,(page-1)*size])).rows;
  return send(res,200,{items:rows.map(x=>x.json),total,page,size});
 }
 if(p==='/api/progress'&&m==='GET')return send(res,200,{progress:await getProgress(db,u.id)});
 if(p==='/api/progress'&&m==='PUT'){const state=await cleanState(db,await input(req));await db.query('INSERT INTO progress VALUES($1,$2,$3) ON CONFLICT(user_id) DO UPDATE SET json=EXCLUDED.json,updated_at=EXCLUDED.updated_at',[u.id,JSON.stringify(state),clock()]);return send(res,200,{ok:true})}
 if(p==='/api/answer'&&m==='POST'){const x=await input(req,20000),q=typeof x.questionId==='string'?await getQuestion(db,x.questionId):null;if(!q||!Number.isInteger(x.choice)||x.choice<0||x.choice>=q.options.length)throw error(400,'Invalid question or answer.');return send(res,200,{answer:await upsert(db,u.id,q,x.choice),correctChoice:q.correct,explanation:q.explanation})}
 if(p==='/api/quiz/submit'&&m==='POST'){
  const x=await input(req),id=String(x.id||'');if(!/^[a-zA-Z0-9_-]{1,100}$/.test(id)||!Array.isArray(x.items)||!x.items.length||x.items.length>500)throw error(400,'Invalid quiz submission.');
  const result=await db.tx(async tx=>{
   await tx.query('SELECT id FROM users WHERE id=$1 FOR UPDATE',[u.id]);
   const old=await one(tx,'SELECT result FROM quiz_history WHERE user_id=$1 AND id=$2',[u.id,id]);if(old)return old.result;
   let correct=0,ids=new Set();
   for(const i of x.items){if(!plain(i)||typeof i.id!=='string'||ids.has(i.id))throw error(400,'Duplicate or invalid question.');ids.add(i.id);const q=await getQuestion(tx,i.id);if(!q||i.choice!==null&&(!Number.isInteger(i.choice)||i.choice<0||i.choice>=q.options.length))throw error(400,'Invalid answer.');if(i.choice===q.correct)correct++;if(i.choice!==null)await upsert(tx,u.id,q,i.choice)}
   const score={correct,total:x.items.length,id};await tx.query('INSERT INTO quiz_history VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)',[id,u.id,String(x.label||'Practice').slice(0,180),x.mode==='exam'?'exam':'practice',correct,x.items.length,Math.min(86400,Math.max(1,parseInt(x.duration)||1)),clock(),JSON.stringify(score)]);return score;
  });return send(res,200,{...result,progress:await getProgress(db,u.id)});
 }
 if(p==='/api/admin/questions/import'&&m==='POST'){
  if(u.role!=='admin')throw error(403,'Administrator access required.');
  const x=await input(req,4*1024*1024),arr=x.questions;if(!Array.isArray(arr)||!arr.length||arr.length>1000)throw error(400,'Provide 1–1000 questions.');
  const certs=new Map((await catalog(db)).map(c=>[c.id,c]));
  const validated=arr.map((q,i)=>{if(!plain(q)||!certs.has(q.cert)||!Number.isInteger(q.topic)||q.topic<0||q.topic>=certs.get(q.cert).lessons.length||!validBilingual(q.question)||!validBilingual(q.explanation)||!Array.isArray(q.options)||q.options.length<2||q.options.length>6||!q.options.every(o=>validBilingual(o,2000))||!Number.isInteger(q.correct)||q.correct<0||q.correct>=q.options.length)throw error(400,'Invalid bilingual question at row '+(i+1));return {id:'import-'+randomUUID(),cert:q.cert,topic:q.topic,question:q.question,options:q.options,correct:q.correct,explanation:q.explanation}});
  await db.tx(async tx=>{await tx.query('SELECT pg_advisory_xact_lock(843028)');for(const q of validated){const n=Number((await one(tx,'SELECT COALESCE(max(sort),-1) AS n FROM questions WHERE cert_id=$1',[q.cert])).n)+1;await tx.query('INSERT INTO questions VALUES($1,$2,$3,$4,$5)',[q.id,q.cert,q.topic,n,JSON.stringify(q)])}});return send(res,201,{imported:arr.length});
 }
 throw error(404,'API endpoint not found');
 }catch(e){if(!res.headersSent){if(!e.status)console.error(e);send(res,e.status||500,{error:e.status?e.message:'Internal server error'})}}
 };
}
