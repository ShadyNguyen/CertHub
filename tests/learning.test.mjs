import {test} from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import fs from 'node:fs';
import {examCertifications} from '../content/exam-prep.mjs';
test('all course lessons have original mission scenarios and live learning models',()=>{
const c=vm.createContext({console,CERTS:JSON.parse(fs.readFileSync('content/catalog.json','utf8'))});
for(const f of ['studio.js','cli.js','missions.js'])vm.runInContext(fs.readFileSync('web/public/'+f,'utf8'),c);
const r=vm.runInContext(`(()=>{let units=0,modes=new Set();for(const c of CERTS)for(const u of Studio.units(c)){units++;let mission=Missions.get(c,u);if(mission.length!==6||!mission.every(Boolean))throw Error(c.id+u.id);modes.add(Studio.kind(c,u));for(const lang of ['vi','en']){const esc=x=>String(x??''),tr=(v,e)=>esc(lang==='vi'?v:e),val=x=>esc(x[lang]);if(!Studio.render(c,u,{},{tr,esc,val}).includes('sim-workbench'))throw Error(c.id+u.id)}}return {units,modes:modes.size}})()`,c);
assert.equal(r.units,171);assert.equal(r.modes,31);
});

test('merged mock exams keep the new study paths and map every Security+ item',()=>{
 const seed=JSON.parse(fs.readFileSync('content/catalog.json','utf8'));
 seed.push(JSON.parse(fs.readFileSync('content/clickhouse.json','utf8')));
 const changes=examCertifications(seed);
 const clickhouse=changes.find(c=>c.id==='clickhouse');
 const security=changes.find(c=>c.id==='security');
 assert.equal(clickhouse.lessons.length,10);
 assert.equal(new Set(clickhouse.handsOn.tasks.flatMap(lab=>lab.objectives)).size,21);
 assert.ok(clickhouse.handsOn.tasks.every(lab=>lab.answer.en&&lab.answer.vi));
 assert.equal(security.questions.length,58);
 for(const lesson of security.curriculum.lessons){
  assert.ok(lesson.checks.every(id=>security.questions.find(q=>q.id===id)?.objective===lesson.objective));
 }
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

test('lesson cards preserve concepts and separate runnable lab commands',()=>{
 const c=vm.createContext({
  certs:JSON.parse(fs.readFileSync('content/catalog.json','utf8')),
  clickhouse:JSON.parse(fs.readFileSync('content/clickhouse.json','utf8'))
 });
 vm.runInContext(fs.readFileSync('web/public/studio.js','utf8'),c);
 const result=vm.runInContext(`(()=>{
  const security=certs.find(c=>c.id==='security');
  const lesson=Studio.units(security)[0];
  const cards=Studio.concepts(security,lesson);
  const lab=Studio.labBlocks(clickhouse.lessons[2].answer.en);
  return {
   paragraphs:cards.length,
   fullText:cards.map(card=>card.en).join('\\n\\n')===lesson.body.en,
   points:Studio.points('Use 192.0.2.20. Then check the route.','en'),
   formats:lab.map(block=>block.type),
   shell:lab[1].text.startsWith('Get-Content events.csv'),
   visualCount:Studio.units(clickhouse).filter(unit=>Studio.diagram(clickhouse,unit)).length
  };
 })()`,c);
 assert.equal(result.paragraphs,3);
 assert.equal(result.fullText,true);
 assert.deepEqual(Array.from(result.points),['Use 192.0.2.20.','Then check the route.']);
 assert.deepEqual(Array.from(result.formats),['SQL','PowerShell','SQL','']);
 assert.equal(result.shell,true);
 assert.equal(result.visualCount,10);
});
