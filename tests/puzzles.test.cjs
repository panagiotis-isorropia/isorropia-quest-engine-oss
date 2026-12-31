// SPDX-License-Identifier: MPL-2.0
// This Source Code Form is subject to the Mozilla Public License, v. 2.0.
// If a copy of the MPL was not distributed with this file, obtain one at https://mozilla.org/MPL/2.0/.
const test=require('node:test'),assert=require('node:assert/strict'),E=require('../engine.js'),A=require('../analytics.js');
const vm=require('node:vm'),fs=require('node:fs');
const project=vm.runInNewContext(fs.readFileSync(__dirname+'/../adventure.js','utf8')+';signalQuest()',{E});
const p=E.copy(project);
const solutions={
 discover:[{type:'pick',value:'Πυξίδα'}],geo:['Δ2'],cipher:['φάρος'],
 timeline:['09:10 Αναχώρηση','10:00 Ομίχλη','10:15 Σιωπή'].map(value=>({type:'pick',value})),
 graph:['2'],choice:['Αμπέρ'],truth:['Λάθος'],
 lab:['8/4'],gap:['ΕΝΕΡΓΕΙΑ'],number:[{type:'answer',value:120}],decision:['Κλείνω τον διακόπτη'],open:['Λόγος V/R σταθερός']
};
test('demo configuration and all 15 activities',()=>{
 assert.deepEqual(E.validate(p),[]);assert.equal(p.stages.length,15);
 let state=E.initial(p);
 for(const s of p.stages){
  const actions=solutions[s.type]??s.pairs.map(({item,zone})=>({type:'place',item,zone}));
  for(const x of actions)state=E.action(p,state,typeof x==='string'?{type:'puzzle',value:x}:x);
  assert.equal(state.status,'solved',s.type);
  state=E.action(p,state,{type:'next'});
 }
 assert.equal(state.status,'finished');
 const report={version:'0.7',project:p.title,code:'X',game:E.storageKey(p),total:15,completed:15,rows:E.report(p,state)};
 assert.equal(A.metrics(A.parse(report)).length,14);
 assert.equal(report.rows.find(x=>x.type==='open').events.at(-1).value,'Λόγος V/R σταθερός');
});
test('incorrect selections, retry and invalid configuration',()=>{
 for(const t of ['geo','cipher','graph','choice','truth','lab','gap','decision']){
  const q=E.copy(p);q.stages=[q.stages.find(s=>s.type===t)];
  let s=E.initial(q), wrong=t==='truth'?'Σωστό':'wrong';
  for(let i=0;i<3;i++)s=E.action(q,s,{type:'puzzle',value:wrong});
  assert.equal(s.status,'retry',t);
  s=E.action(q,s,{type:'restart'});
  assert.equal(s.mistakes,0);
  assert.equal(E.report(q,s)[0].errors,3);
  assert.ok(E.validate({...q,stages:[{...q.stages[0],config:''}]}).length,t);
 }
});
test('manual comments persist across newer progress snapshots',()=>{
 const s=E.copy(p.stages.at(-1)),q={...p,stages:[s]};
 const state=E.action(q,E.initial(q),{type:'puzzle',value:'Απάντηση'});
 const d={version:'0.7',project:p.title,code:'X',game:E.storageKey(q),total:1,completed:1,rows:E.report(q,state)};
 const db={};A.merge(db,'A',d);
 d.rows[0].comment='Σχόλιο';d.rows[0].review='Μερική';
 const later=E.copy(d);delete later.rows[0].comment;delete later.rows[0].review;later.journey=['Νέο'];
 A.merge(db,'A',later);assert.equal(later.rows[0].review,'Μερική');
 assert.equal(A.metrics(later).length,0);
});
