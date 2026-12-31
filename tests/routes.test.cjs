// SPDX-License-Identifier: MPL-2.0
// This Source Code Form is subject to the Mozilla Public License, v. 2.0.
// If a copy of the MPL was not distributed with this file, obtain one at https://mozilla.org/MPL/2.0/.
const test=require('node:test'),assert=require('node:assert/strict'),E=require('../engine.js');
const demo=require('node:vm').runInNewContext(require('node:fs').readFileSync(__dirname+'/../adventure.js','utf8')+';lighthouse()');
test('unreachable endings and recipes',()=>{
 const p=E.copy(demo);assert.deepEqual(E.validate(p),[]);
 p.stages[3].route.need='Missing';assert.ok(E.validate(p).some(x=>x.includes('κατάληξη')));
 p.stages[3].route.need='Φανάρι';p.recipes[0].right='Unknown';assert.ok(E.validate(p).length);
});
test('locked visits, partial progress, crafting, optional stage and reload',()=>{
 const p=E.copy(demo);let s=E.initial(p);
 const act=(type,args)=>s=E.action(p,s,{type,...args});
 act('visit',{index:1});assert.equal(s.stage,0);
 act('continue');assert.equal(s.completed,0);act('choose',{index:0});
 act('visit',{index:1});act('pick',{value:'Σχοινί'});act('visit',{index:0});act('visit',{index:1});
 assert.equal(s.mistakes,1);act('pick',{value:'Λαμπτήρας'});
 act('mix',{left:'Λαμπτήρας',right:'Μπαταρία'});act('mix',{right:'Λαμπτήρας',left:'Μπαταρία'});
 assert.equal(s.bag.length,3);act('visit',{index:4});assert.equal(s.stage,1);
 act('visit',{index:3});act('continue');act('finish');assert.equal(s.status,'finished');assert.equal(s.completed,3);
 assert.deepEqual(E.load(p,{getItem:()=>JSON.stringify(s)}),E.copy(s));
});
