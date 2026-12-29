import {test} from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import fs from 'node:fs';
import {examCertifications,reviewSecurity} from '../content/exam-prep.mjs';
test('all course lessons have original mission scenarios and live learning models',()=>{
const seed=JSON.parse(fs.readFileSync('content/catalog.json','utf8'));
const updates=new Map(examCertifications(seed).map(cert=>[cert.id,cert]));
const CERTS=seed.map(cert=>updates.get(cert.id)??cert).concat(updates.get('clickhouse'));
const c=vm.createContext({console,CERTS});
for(const f of ['studio.js','cli.js','missions.js'])vm.runInContext(fs.readFileSync('web/public/'+f,'utf8'),c);
const r=vm.runInContext(`(()=>{let units=0,modes=new Set();for(const c of CERTS)for(const u of Studio.units(c)){units++;let mission=Missions.get(c,u);if(mission.length!==6||!mission.every(Boolean))throw Error(c.id+u.id);modes.add(Studio.kind(c,u));for(const lang of ['vi','en']){const esc=x=>String(x??''),tr=(v,e)=>esc(lang==='vi'?v:e),val=x=>esc(x[lang]);if(!Studio.render(c,u,{},{tr,esc,val}).includes('sim-workbench'))throw Error(c.id+u.id)}}return {units,modes:modes.size}})()`,c);
assert.equal(r.units,CERTS.reduce((n,cert)=>n+(cert.curriculum?.lessons.length??cert.lessons.length),0));assert.equal(r.modes,31);
});

test('updated Security+ objectives and ClickHouse labs have usable exam content',()=>{
const seed=JSON.parse(fs.readFileSync('content/catalog.json','utf8'));
const changes=examCertifications(seed);
const security=changes.find(c=>c.id==='security');
const clickhouse=changes.find(c=>c.id==='clickhouse');
assert.equal(security.questions.length,58);
assert.deepEqual(reviewSecurity(security).questions,security.questions);
for(const lesson of security.curriculum.lessons){
 assert.ok(lesson.checks.length>=2);
 assert.ok(lesson.checks.every(id=>security.questions.find(q=>q.id===id)?.objective===lesson.objective));
}
for(const [id,expected] of [
 ['sy0801-1-2-q1','A tested backout plan'],
 ['sy0801-1-3-q2',"The message's digital signature"],
 ['sy0801-2-4-q2','Quishing']
]){
 const q=security.questions.find(q=>q.id===id);
 assert.equal(q.options[q.correct].en,expected);
}
assert.equal(clickhouse.handsOn.tasks.length,11);
assert.ok(clickhouse.handsOn.tasks.every(lab=>lab.answer.en&&lab.answer.vi));
assert.equal(new Set(clickhouse.handsOn.tasks.flatMap(lab=>lab.objectives)).size,21);
for(const cert of changes){
 assert.equal(new Set(cert.questions.map(q=>q.id)).size,cert.questions.length);
 for(const q of cert.questions){
  assert.ok(cert.lessons[q.topic]);
  assert.ok(q.options[q.correct]?.en);
  assert.ok(q.explanation.vi);
  assert.equal(new Set(q.options.map(o=>o.en)).size,q.options.length);
 }
}
});
