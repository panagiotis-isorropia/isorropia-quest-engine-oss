// SPDX-License-Identifier: MPL-2.0
// This Source Code Form is subject to the Mozilla Public License, v. 2.0.
// If a copy of the MPL was not distributed with this file, obtain one at https://mozilla.org/MPL/2.0/.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const E=require('../engine.js'),A=require('../analytics.js'),C=E.compound;
const make=()=>E.copy(vm.runInNewContext(fs.readFileSync(__dirname+'/../compound-editor.js','utf8')+';compoundPhysicsQuest()'));
const run=(p,s,type,extra={})=>E.action(p,s,{type,...extra,ms:1000});
const report=(p,s)=>({version:'0.10',project:p.title,code:'A07',game:E.storageKey(p),total:p.stages.length,completed:s.completed,rows:E.report(p,s)});
function enter(p){let s=E.initial(p);s.seed=42;s=run(p,s,'continue');return run(p,s,'visit',{index:1});}
function ans(p,s,id,value){return run(p,s,'compoundAnswer',{question:id,value:String(value)});}
test('safe arithmetic grammar, precedence and references',()=>{
 assert.equal(C.evaluate('-2^2'),-4);assert.equal(C.evaluate('2^-2'),.25);assert.equal(C.evaluate('2^3^2'),512);assert.equal(C.evaluate('sqrt(25)+abs(-4)'),9);
 for(const x of ['globalThis.alert(1)','constructor(1)','1/0','a[0]','2(3)','1;2','sqrt(-1)','alert(1)'])assert.throws(()=>C.evaluate(x));
});
test('all 12 physically consistent variants; bad data and undeclared links rejected',()=>{
 const p=make(),s=p.stages[1];assert.deepEqual(E.validate(p),[]);const variants=new Map();
 for(let seed=0;seed<500;seed++){const v=C.variant(s,seed),r=v.values,a=C.expected(s,seed);variants.set(v.index,r);assert.equal(v.total,12);assert.ok(Math.abs(a.v-r.m*r.u/(r.m+r.M))<1e-10);assert.ok(a.loss>0);assert.ok(Math.abs(a.A-a.v/5)<1e-10);assert.ok(Math.abs(a.F-r.k*a.A)<1e-10);}
 assert.equal(variants.size,12);
 const bad=E.copy(p);bad.stages[1].exercise.questions[1].depends=[];assert.ok(E.validate(bad).length);
 const div=E.copy(p);div.stages[1].exercise.parameters[0].values='0;1';div.stages[1].exercise.questions[0].answer='u/m';assert.ok(E.validate(div).length);
});
test('locked question, feedback, retry, penalties, hints, carry and activation',()=>{
 const p=make(),t=p.stages[1],q=t.exercise.questions[0];q.attempts=1;q.penalty=20;q.hintPenalty=10;
 let s=enter(p),correct=C.expected(t,s.seed);
 let a=ans(p,s,'loss',correct.loss);assert.deepEqual(a,s);
 s=ans(p,s,'v',C.variant(t,s.seed).values.u);assert.match(s.message,/κινούνται και τα δύο/);assert.equal(C.result(C.get(s,t),'v').errors,1);
 s=run(p,s,'compoundRetry',{question:'v'});s=run(p,s,'compoundHint',{question:'v'});s=ans(p,s,'v',correct.v+.004);
 assert.equal(C.result(C.get(s,t),'v').points,3.5);
 const loss=C.evaluate(t.exercise.questions[1].answer,C.context(t,s,t.exercise.questions[1]));s=ans(p,s,'loss',loss);
 const amplitude=C.evaluate(t.exercise.questions[2].answer,C.context(t,s,t.exercise.questions[2]));s=ans(p,s,'A',amplitude);
 const force=C.evaluate(t.exercise.questions[3].answer,C.context(t,s,t.exercise.questions[3]));s=ans(p,s,'F',force);
 assert.equal(s.status,'playing');assert.equal(run(p,s,'visit',{index:2}).stage,1);
 s=run(p,s,'compoundActivate',{settings:{A:'0',F:'0'}});assert.equal(s.status,'playing');
 s=run(p,s,'compoundActivate',{settings:{A:String(amplitude),F:String(force)}});assert.equal(s.status,'solved');assert.ok(s.bag.includes('Κωδικός θαλάμου'));
 const rep=A.parse(report(p,s)),r=rep.rows.find(x=>x.type==='compound');
 assert.equal(r.parts.length,4);assert.equal(r.parts[0].points,3.5);assert.equal(r.activationErrors,1);assert.equal(r.parts[0].hints,1);assert.equal(r.parts[1].expected,C.fmt(loss));assert.equal(A.tables([[rep]])['Σύνθετα ερωτήματα'].length,5);
});
test('resume same variant and partial answers across visit and storage',()=>{
 const p=make(),t=p.stages[1];let s=enter(p);const seed=s.seed,a=C.expected(t,seed);s=ans(p,s,'v',a.v);s=run(p,s,'visit',{index:0});s=run(p,s,'visit',{index:1});
 assert.equal(s.seed,seed);assert.equal(C.result(C.get(s,t),'v').status,'correct');
 const storage={getItem:()=>JSON.stringify(s)};assert.deepEqual(E.load(p,storage),s);
});
test('free order, text and choices, manual grade pending and preserved on subsequent report',()=>{
 const p=make(),t=p.stages[1];t.exercise.order='free';t.exercise.mechanism.enabled=false;
 const q=t.exercise.questions[0];t.exercise.questions=[
 {...q,id:'x',type:'text',answer:'ενέργεια;έργο',depends:[],rules:[],hints:[]},
 {...q,id:'y',type:'choice',answer:'Β',options:['Α','Β'],depends:[],rules:[],hints:[]},
 {...q,id:'z',type:'open',rubric:'Ορθός συλλογισμός',depends:['x'],rules:[],hints:[]}
 ];
 assert.deepEqual(E.validate(p),[]);let s=enter(p);s=ans(p,s,'y','Β');s=ans(p,s,'x','ΕΝΕΡΓΕΙΑ');s=ans(p,s,'z','Αναλυτική λύση');assert.equal(s.status,'solved');
 const rep=A.parse(report(p,s)),r=rep.rows.find(x=>x.type==='compound');assert.equal(r.parts[2].status,'pending');assert.equal(r.parts[2].points,0);r.parts[2].mark=4;r.parts[2].comment='Καλή λύση';
 const db={};A.merge(db,'Α1',rep);const newer=E.copy(rep);newer.ending='Επόμενη';delete newer.rows.find(x=>x.type==='compound').parts[2].mark;A.merge(db,'Α1',newer);
 assert.equal(newer.rows.find(x=>x.type==='compound').parts[2].mark,4);assert.equal(A.metrics(rep).filter(x=>x.type==='compound').length,0);
 const table=A.tables([[newer]])['Βαθμολογία σύνθετων'];assert.equal(table[1][6],4);
});
test('sequential game preserves compound state across next; malicious report blocked',()=>{
 const p=make();p.adventure=false;delete p.exploration;const t=p.stages[1];t.exercise.mechanism.enabled=false;
 let s=E.initial(p);s.seed=42;s=run(p,s,'continue');s=run(p,s,'next');for(const q of t.exercise.questions)s=ans(p,s,q.id,C.evaluate(q.answer,C.context(t,s,q)));
 assert.equal(s.status,'solved');s=run(p,s,'next');assert.equal(s.stage,2);assert.equal(C.get(s,t).parts.length,4);
 const d=report(p,s);A.parse(d);d.rows.find(x=>x.type==='compound').parts[0].points=101;assert.throws(()=>A.parse(d));
});
