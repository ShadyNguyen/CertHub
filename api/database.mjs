import pg from 'pg';
import {examCertifications} from '../content/exam-prep.mjs';
import {readFile} from 'node:fs/promises';
const schemaUrl=new URL('./migrations/001_init.sql',import.meta.url), catalogUrl=new URL('../content/catalog.json',import.meta.url);
export const createPg=()=>{
 if(!process.env.DATABASE_URL)throw new Error('DATABASE_URL is required. Copy .env.example to .env and start PostgreSQL.');
 const pool=new pg.Pool({connectionString:process.env.DATABASE_URL,max:10,connectionTimeoutMillis:5000});
 return {query:(s,p=[])=>pool.query(s,p),async tx(work){const client=await pool.connect();try{await client.query('BEGIN');const r=await work(client);await client.query('COMMIT');return r}catch(e){await client.query('ROLLBACK');throw e}finally{client.release()}},close:()=>pool.end()};
};
export async function initialize(db){
 const schema=await readFile(schemaUrl,'utf8'),seed=JSON.parse(await readFile(catalogUrl,'utf8'));
 seed.push(JSON.parse(await readFile(new URL('../content/clickhouse.json',import.meta.url),'utf8')));
 const practicalLabs=JSON.parse(await readFile(new URL('../content/practical-labs.json',import.meta.url),'utf8'));
 const advancedLabs=JSON.parse(await readFile(new URL('../content/advanced-labs.json',import.meta.url),'utf8'));
 for(const [cert,labs] of Object.entries(advancedLabs))practicalLabs[cert]={...practicalLabs[cert],...labs};
 await db.tx(async tx=>{
  // Lock only during initialization, safe with multiple API instances.
  await tx.query("SELECT pg_advisory_xact_lock(843026)");
  for(const sql of schema.split(';').map(x=>x.trim()).filter(Boolean))await tx.query(sql);
  const firstSeed=(await tx.query("SELECT value FROM metadata WHERE key='seed-v5'")).rows.length===0;
  for(const [i,c] of seed.entries()){
   if(!firstSeed&&c.id!=='clickhouse')continue;
   const {lessons,questions,flashcards,curriculum,...meta}=c;
   await tx.query('INSERT INTO certifications VALUES($1,$2,$3) ON CONFLICT DO NOTHING',[c.id,i,JSON.stringify(meta)]);
   for(const [n,l] of lessons.entries())await tx.query('INSERT INTO lessons VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING',[c.id+'-'+n,c.id,n,JSON.stringify(l)]);
   for(const [n,q] of questions.entries())await tx.query('INSERT INTO questions VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING',[q.id,c.id,q.topic,n,JSON.stringify(q)]);
   for(const [n,f] of flashcards.entries())await tx.query('INSERT INTO flashcards VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING',[f.id,c.id,n,JSON.stringify(f)]);
   if(curriculum){const {lessons:course,...rest}=curriculum;await tx.query('INSERT INTO curriculum VALUES($1,$2) ON CONFLICT DO NOTHING',[c.id,JSON.stringify(rest)]);for(const [n,l] of course.entries())await tx.query('INSERT INTO course_lessons VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING',[c.id+':'+l.id,c.id,n,JSON.stringify(l)])}
  }
  const additions = Object.assign({}, ...await Promise.all(["oracle-dba", "networking", "foundations"].map(async name => JSON.parse(await readFile(new URL("../content/"+name+".json", import.meta.url), "utf8")))));
  for (const [id, entry] of Object.entries(additions)) {
   const base = seed.find(c => c.id === id);
   if (entry.exam) await tx.query("UPDATE certifications SET json=json || $2::jsonb WHERE id=$1 AND NOT (json @> $2::jsonb)", [id, JSON.stringify(entry.exam)]);
   if (entry.cert) await tx.query("INSERT INTO certifications VALUES($1,$2,$3) ON CONFLICT(id) DO UPDATE SET json=EXCLUDED.json WHERE certifications.json IS DISTINCT FROM EXCLUDED.json", [id, entry.cert.order - 2, JSON.stringify(entry.cert.meta)]);
   let sort = base?.questions.length ?? 0;
   for (const [index, {key, alternative, questions, ...lesson}] of entry.units.entries()) {
    const topic = (base?.lessons.length || 0) + index;
    await tx.query("INSERT INTO lessons VALUES($1,$2,$3,$4) ON CONFLICT(id) DO UPDATE SET json=EXCLUDED.json WHERE lessons.json IS DISTINCT FROM EXCLUDED.json", [id+"-"+topic, id, topic, JSON.stringify(lesson)]);
    for (const question of questions ?? [{id:key, question:lesson.task, options:[lesson.answer, alternative], correct:0, explanation:lesson.body}]) {
     const stored = {...question, cert:id, topic};
     await tx.query("INSERT INTO questions VALUES($1,$2,$3,$4,$5) ON CONFLICT(id) DO UPDATE SET json=EXCLUDED.json WHERE questions.json IS DISTINCT FROM EXCLUDED.json", [question.id, id, topic, sort++, JSON.stringify(stored)]);
    }
   }
  }
  // Keep seed updates and admin imports serialized without replacing their question IDs.
  await tx.query('SELECT pg_advisory_xact_lock(843028)');
  for (const cert of examCertifications(seed)) {
   const {id, lessons, questions, flashcards, curriculum, ...metadata}=cert;
   const sort=seed.findIndex(item=>item.id===id);
   await tx.query('INSERT INTO certifications VALUES($1,CASE WHEN $2::int < 0 THEN (SELECT COALESCE(max(sort)+1,0) FROM certifications) ELSE $2 END,$3) ON CONFLICT(id) DO UPDATE SET json=certifications.json || EXCLUDED.json',[id,sort,JSON.stringify({id,...metadata})]);
   for (const [n,lesson] of lessons.entries()) {
    await tx.query('INSERT INTO lessons VALUES($1,$2,$3,$4) ON CONFLICT(id) DO UPDATE SET sort=EXCLUDED.sort,json=lessons.json || EXCLUDED.json',[id+'-'+n,id,n,JSON.stringify(lesson)]);
   }
   if (curriculum) {
    const {lessons:course,...details}=curriculum;
    await tx.query('INSERT INTO curriculum VALUES($1,$2) ON CONFLICT(cert_id) DO UPDATE SET json=EXCLUDED.json',[id,JSON.stringify(details)]);
    for (const [n,lesson] of course.entries()) {
     await tx.query('INSERT INTO course_lessons VALUES($1,$2,$3,$4) ON CONFLICT(id) DO UPDATE SET sort=EXCLUDED.sort,json=EXCLUDED.json',[id+':'+lesson.id,id,n,JSON.stringify(lesson)]);
    }
   }
   if (id==='security') {
    await tx.query("UPDATE questions SET json=jsonb_set(json,'{archived}','true'::jsonb,true) WHERE cert_id='security' AND id NOT LIKE 'import-%' AND id <> ALL($1::text[]) AND COALESCE(json->>'archived','false')<>'true'",[[...questions.map(q=>q.id),...Object.values(advancedLabs.security).map(lab=>lab.question.id)]]);
   }
   if (id==='clickhouse') {
    await tx.query("UPDATE questions SET json=jsonb_set(json,'{archived}','true'::jsonb,true) WHERE cert_id='clickhouse' AND id LIKE 'clickhouse-check-%' AND COALESCE(json->>'archived','false')<>'true'");
    await tx.query("UPDATE lessons SET json=jsonb_set(json,'{archived}','true'::jsonb,true) WHERE cert_id='clickhouse' AND id='clickhouse-10' AND json->>'id'='collapse' AND COALESCE(json->>'archived','false')<>'true'");
    await tx.query("UPDATE curriculum SET json=jsonb_set(json,'{archived}','true'::jsonb,true) WHERE cert_id='clickhouse' AND COALESCE(json->>'archived','false')<>'true'");
   }
   for (const [n,question] of questions.entries()) {
    let questionId=question.id;
    if (id!=='security' && questionId.includes('-exam-prep-')) {
     const existing=await tx.query("SELECT id FROM questions WHERE cert_id=$1 AND json->'question'->>'en'=$2 AND id LIKE 'import-%' ORDER BY sort,id LIMIT 1",[id,question.question.en]);
     questionId=existing.rows[0]?.id ?? questionId;
    }
    await tx.query('INSERT INTO questions VALUES($1,$2,$3,$4,$5) ON CONFLICT(id) DO UPDATE SET topic=EXCLUDED.topic,sort=EXCLUDED.sort,json=EXCLUDED.json',[questionId,id,question.topic,n,JSON.stringify({...question,id:questionId})]);
   }
  }
  for(const [cert,labs] of Object.entries(practicalLabs)){
   const table=seed.find(c=>c.id===cert)?.curriculum?'course_lessons':'lessons';
   for(const [unit,{question,...lab}] of Object.entries(labs)){
    const detailed=table==='course_lessons';
    const id=detailed?cert+':'+unit:cert+'-'+unit.replace(/^topic-/,'');
    const result=await tx.query('UPDATE '+table+' SET json=json || $2::jsonb WHERE id=$1 AND cert_id=$3 RETURNING json',[id,JSON.stringify({lab}),cert]);
    const lesson=result.rows[0]?.json;
    if(!lesson)throw Error('Missing lesson for practical lab '+cert+'/'+unit);
    if(!question)continue;
    const {v1,v2,objective}=lesson;
    const item={...question,cert,...(detailed?{lesson:unit,v1,v2,objective}:{})};
    await tx.query(
     'INSERT INTO questions SELECT $1,$2,$3,COALESCE(MAX(sort)+1,0),$4 FROM questions WHERE cert_id=$2 ON CONFLICT(id) DO UPDATE SET json=EXCLUDED.json WHERE questions.json IS DISTINCT FROM EXCLUDED.json',
     [item.id,cert,item.topic,JSON.stringify(item)]
    );
    if(detailed&&!lesson.checks.includes(item.id)){
     await tx.query('UPDATE course_lessons SET json=json || $2::jsonb WHERE id=$1',[id,JSON.stringify({checks:[...lesson.checks,item.id]})]);
    }
   }
  }
  await tx.query("INSERT INTO metadata VALUES('seed-v5','1') ON CONFLICT DO NOTHING");
 });
}
const unpack=r=>r.rows.map(x=>x.json);
export const getQuestion=async(db,id)=>(await db.query('SELECT json FROM questions WHERE id=$1',[id])).rows[0]?.json||null;
export async function catalog(db){
 const [certs,lessons,questions,flashcards,curriculum,course]=await Promise.all(['certifications','lessons','questions','flashcards','curriculum','course_lessons'].map(t=>db.query('SELECT * FROM '+t+
  (['lessons','questions','curriculum'].includes(t)?" WHERE COALESCE(json->>'archived','false')<>'true'":'')+
  (t==='curriculum'?'':' ORDER BY sort'))));
 const group=r=>{const m=new Map();for(const row of r.rows){if(!m.has(row.cert_id))m.set(row.cert_id,[]);m.get(row.cert_id).push(row.json)}return m};
 const L=group(lessons),Q=group(questions),F=group(flashcards),C=group(course),R=new Map(curriculum.rows.map(r=>[r.cert_id,r.json]));
 return unpack(certs).map(c=>({...c,lessons:L.get(c.id)||[],questions:Q.get(c.id)||[],flashcards:F.get(c.id)||[],...(R.has(c.id)?{curriculum:{...R.get(c.id),lessons:C.get(c.id)||[]}}:{})}));
}
export async function getProgress(db,id){
 const [p,a,h]=await Promise.all([db.query('SELECT json FROM progress WHERE user_id=$1',[id]),db.query('SELECT question_id,choice,correct,updated_at FROM answers WHERE user_id=$1',[id]),db.query('SELECT label,mode,correct,total,duration,created_at FROM quiz_history WHERE user_id=$1 ORDER BY created_at DESC LIMIT 100',[id])]);
 return {...(p.rows[0]?.json||{}),answers:Object.fromEntries(a.rows.map(r=>[r.question_id,{option:r.choice,correct:r.correct,at:Number(r.updated_at)}])),history:h.rows.map(r=>({label:r.label,mode:r.mode,correct:r.correct,total:r.total,duration:r.duration,date:Number(r.created_at)}))};
}
