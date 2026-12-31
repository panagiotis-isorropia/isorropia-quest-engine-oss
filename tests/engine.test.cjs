// SPDX-License-Identifier: MPL-2.0
// This Source Code Form is subject to the Mozilla Public License, v. 2.0.
// If a copy of the MPL was not distributed with this file, obtain one at https://mozilla.org/MPL/2.0/.
const test=require('node:test'), assert=require('node:assert/strict'),E=require('../engine.js');
const stage=(id,type,extra={})=>({id,type,title:id,location:'Room',prompt:'Task',hints:['one','two'],attempts:2,...extra});
const p=(...stages)=>({version:1,title:'Test',stages});
const step=(p,s,type,extra={})=>E.action(p,s,{type,...extra});
test('schema and unique IDs',()=>{assert.equal(E.validate(p(stage('a','dialogue'))).length,0);assert.ok(E.validate(p(stage('a','dialogue'),stage('a','dialogue'))).length);assert.ok(E.validate(p(stage('a','discover',{items:['a','b'],targets:['c']}))).length);assert.ok(E.validate(p(stage('a','number',{answer:null,tolerance:0}))).length);});
test('sequential locking and finish',()=>{const q=p(stage('a','dialogue'),stage('b','dialogue'));let s=E.initial(q);assert.equal(step(q,s,'next').stage,0);s=step(q,s,'continue');assert.equal(s.status,'solved');assert.equal(s.completed,1);s=step(q,s,'next');assert.equal(s.stage,1);s=step(q,s,'continue');s=step(q,s,'next');assert.equal(s.status,'finished');assert.equal(s.completed,2);});
test('discover rejects wrong objects, duplicate is harmless',()=>{const q=p(stage('a','discover',{items:['a','b','c'],targets:['a','b']}));let s=E.initial(q);s=step(q,s,'pick',{value:'c'});assert.equal(s.mistakes,1);s=step(q,s,'pick',{value:'a'});s=step(q,s,'pick',{value:'a'});assert.equal(s.found.length,1);s=step(q,s,'pick',{value:'b'});assert.equal(s.status,'solved');});
test('sequence retry resets mistakes and choices',()=>{const q=p(stage('a','sequence',{items:['z','a']}));let s=E.initial(q);s=step(q,s,'pick',{value:'a'});s=step(q,s,'pick',{value:'a'});assert.equal(s.status,'retry');s=step(q,s,'restart');assert.equal(s.mistakes,0);s=step(q,s,'pick',{value:'z'});s=step(q,s,'pick',{value:'a'});assert.equal(s.status,'solved');});
test('place supports repeated zones and validates matching',()=>{const q=p(stage('a','place',{pairs:[{item:'a',zone:'1'},{item:'b',zone:'1'},{item:'c',zone:'2'}]}));let s=E.initial(q);s=step(q,s,'place',{item:'a',zone:'2'});assert.equal(s.mistakes,1);for(const x of q.stages[0].pairs)s=step(q,s,'place',x);assert.equal(s.status,'solved');});
test('number blank is not counted, Greek decimal and tolerance',()=>{const q=p(stage('a','number',{answer:1.5,tolerance:.1}));let s=E.initial(q);s=step(q,s,'answer',{value:''});assert.equal(s.mistakes,0);s=step(q,s,'answer',{value:'1,55'});assert.equal(s.status,'solved');});
test('hints bounded, persistence isolated by project content',()=>{const q=p(stage('a','dialogue'));let s=E.initial(q);for(let i=0;i<5;i++)s=step(q,s,'hint');assert.equal(s.hints,2);const m=new Map(),storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};assert.ok(E.save(q,s,storage));assert.deepEqual(E.load(q,storage),s);assert.equal(E.load({...q,title:'other'},storage).hints,0);});
test('scene positions and limits',()=>{
 const scene=stage('s','discover',{theme:'night',items:['a','b'],targets:['a'],points:[null,[30,60]]});
 assert.deepEqual(E.validate(p(scene)),[]);
 for(const patch of [{points:[[Infinity,20]]},{theme:'invalid'},{items:'abcdefghij'.split('')}])assert.ok(E.validate(p({...scene,...patch})).length);
});
test('lesson retry, misconception, link, alternative and reassessment',()=>{
 const first=stage('a','number',{attempts:1,answer:4,tolerance:0,lesson:{goal:'scale',phase:'Διαγνωστική',url:'https://ebooks.edu.gr/',alts:'4,01;4.02',rules:'2 | inverse | Review'}});
 const second=stage('b','number',{answer:6,tolerance:0,lesson:{goal:'scale',phase:'Επανέλεγχος'}});
 const game=p(first,second);
 assert.ok(E.validate(game).length);
 second.prompt='Another task';assert.deepEqual(E.validate(game),[]);
 let state=E.initial(game);
 const act=(type,value)=>state=E.action(game,state,{type,value,key:'url',resourceId:'a',ms:1000});
 act('answer',2);assert.match(state.message,/Review/);act('restart');act('hint');act('resource');act('answer','4,01');act('next');act('answer',6);act('next');
 const [a,b]=E.report(game,state);
 assert.equal(a.errors,1);assert.equal(a.events[0].misconception,'inverse');assert.equal(a.hints,1);
 assert.equal(a.links,1);assert.equal(a.seconds,5);assert.ok(a.solved&&!a.firstTry&&!a.independent);
 assert.ok(b.firstTry&&b.independent);
 first.lesson.url='javascript:alert(1)';assert.ok(E.validate(game).length);
});
