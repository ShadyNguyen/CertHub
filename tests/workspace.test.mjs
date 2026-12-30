import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {examCertifications} from '../content/exam-prep.mjs';

function createHarness(){
 const certs=JSON.parse(fs.readFileSync('content/catalog.json','utf8'));
 certs.push(JSON.parse(fs.readFileSync('content/clickhouse.json','utf8')));
 for(const cert of examCertifications(certs)){
  const index=certs.findIndex(x=>x.id===cert.id);certs[index]=cert;
 }
 const labs=JSON.parse(fs.readFileSync('content/practical-labs.json','utf8'));
 for(const c of certs){
  for(const [id,lab] of Object.entries(labs[c.id]||{})){
   const unit=c.curriculum?.lessons.find(l=>l.id===id)||c.lessons[Number(id.replace('topic-',''))];
   if(unit)unit.lab=lab;
  }
 }
 const listeners={},saved=[],answered=[];
 const root={innerHTML:'',addEventListener:(name,handler)=>{listeners[name]=handler},querySelector:()=>null};
 let view=null;
 const document={getElementById:id=>id==='app'||id==='academy-workspace'?root:null,documentElement:{},querySelector:()=>null};
 const window={scrollTo(){},crypto:{randomUUID:()=> 'test-id'},CertHubWorkspace:{mount(_host,v){view=v},unmount(){view=null}},
 HubAPI:{initial:{selected:'security'},user:{name:'Test',role:'learner'},status(){},saveProgress(v){saved.push(structuredClone(v));return Promise.resolve({ok:true})},answer(id,choice){answered.push({id,choice});const q=certs.flatMap(c=>c.questions).find(q=>q.id===id);return Promise.resolve({answer:{correct:choice===q.correct,option:choice}})}}};
 const context=vm.createContext({CERTS:certs,window,document,console,confirm:()=>true,setInterval:()=>1,clearInterval(){},setTimeout:()=>1,clearTimeout(){}});
 for(const f of ['studio.js','cli.js','missions.js','app.js'])vm.runInContext(fs.readFileSync('web/public/'+f,'utf8'),context);
 function click(dataset){listeners.click({target:{closest:()=>({dataset,disabled:false})}})}
 function change(id,value){listeners.change({target:{id,value,dataset:{}}})}
 return {certs,click,change,answered,saved,root,get view(){return view}};
}

test('workspace: all certification paths can open and show contextual activities',()=>{
 const h=createHarness();h.click({page:'studio'});
 for(const cert of h.certs){
  h.change('studio-cert',cert.id);
  assert.equal(h.view.cert.id,cert.id);
  assert.ok(h.view.unit.title.en);
  assert.equal(h.view.steps.length,4);
  assert.ok(h.view.body.includes('academy-scenario'));
  assert.ok(h.view.groups.some(g=>g.units.length));
 }
});

test('workspace: evidence validation and immediate knowledge check persist',()=>{
 const h=createHarness();h.click({page:'studio'});
 const unit=h.view.unit;assert.ok(unit.lab);
 h.click({action:'studio-tab',id:'practice'});
 h.click({action:'lab-decision',i:String(unit.lab.correct)});
 assert.equal(h.view.status.verified,true);
 h.click({action:'studio-mark-practice'});
 assert.equal(h.view.status.lab,true);
 const q=h.certs.find(c=>c.id==='security').questions.find(q=>q.id===unit.checks[0]);
 h.click({action:'studio-answer',i:String(q.correct)});
 assert.ok(h.view.body.includes('explain good'));
 assert.ok(!h.view.body.includes('studio-check-answer'));
 assert.equal(h.answered.length,1);
 assert.equal(h.saved.at(-1).studioSteps['security:'+unit.id+':evidence'],true);
});

test('practice feedback is instant while exam feedback remains hidden',()=>{
 const h=createHarness();
 h.click({action:'start-practice',id:'security'});
 assert.ok(h.root.innerHTML.includes('academy-answer-hint'));
 h.click({action:'choose',i:'0'});
 assert.match(h.root.innerHTML,/class="explain (good|bad)"/);
 assert.equal(h.answered.length,1);
 h.click({action:'choose',i:'1'});
 assert.equal(h.answered.length,1);
 h.click({action:'start-exam',id:'security'});
 h.click({action:'choose',i:'0'});
 assert.ok(!h.root.innerHTML.includes('class="explain '));
 assert.equal(h.answered.length,1);
});
