import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import './creator-quiz-logic.js';
const levels=JSON.parse(readFileSync(new URL('../index.html',import.meta.url),'utf8').match(/id="kubiq-recommendation-data">([\s\S]*?)<\/script>/)[1]);
const {recommend}=globalThis.KubiqQuizLogic;
test('nivel validado se conserva en su propia ruta sin reemplazar intereses distintos',()=>{
 for(const program of ['scratch','roblox','python','ia']){
  const r=recommend(levels,{project:{weights:{[program]:8}}},{confirmed:{program}},10);
  assert.equal(r.confirmed,true);assert.equal(r.level.program,program);assert.notEqual(r.level.eligibility,'initial');
 }
});
test('recomendación combina las perspectivas y respeta la edad y requisitos',()=>{
 const child={project:{weights:{python:3}},challenge:{weights:{python:2}}};
 const parent={goal:{weights:{ia:3}},observed:{weights:{python:2}}};
 assert.equal(recommend(levels,child,parent,15).level.title,'Python Inicial');
 assert.equal(recommend(levels,{project:{weights:{ia:3}}},{confirmed:{value:'ia-passed'}},15).level.title,'IA Creadores');
 assert.notEqual(recommend(levels,child,parent,10).level?.title,'Python Inicial');
 assert.equal(recommend(levels,{}, {},10).level,null);
 const distinct=recommend(levels,{project:{weights:{scratch:3}}},{confirmed:{program:'roblox'}},10);
 assert.equal(distinct.level.title,'Scratch Inicial');assert.equal(distinct.confirmedOther.title,'Roblox Studio Avanzado');
});
