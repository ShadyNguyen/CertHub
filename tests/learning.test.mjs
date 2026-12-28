import {test} from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import fs from 'node:fs';
test('all course lessons have original mission scenarios and live learning models',()=>{
const c=vm.createContext({console,CERTS:JSON.parse(fs.readFileSync('content/catalog.json','utf8'))});
for(const f of ['studio.js','cli.js','missions.js'])vm.runInContext(fs.readFileSync('web/public/'+f,'utf8'),c);
const r=vm.runInContext(`(()=>{let units=0,modes=new Set();for(const c of CERTS)for(const u of Studio.units(c)){units++;let mission=Missions.get(c,u);if(mission.length!==6||!mission.every(Boolean))throw Error(c.id+u.id);modes.add(Studio.kind(c,u));for(const lang of ['vi','en']){const esc=x=>String(x??''),tr=(v,e)=>esc(lang==='vi'?v:e),val=x=>esc(x[lang]);if(!Studio.render(c,u,{},{tr,esc,val}).includes('sim-workbench'))throw Error(c.id+u.id)}}return {units,modes:modes.size}})()`,c);
assert.equal(r.units,148);assert.equal(r.modes,31);
});
