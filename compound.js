// SPDX-License-Identifier: MPL-2.0
// This Source Code Form is subject to the Mozilla Public License, v. 2.0.
// If a copy of the MPL was not distributed with this file, obtain one at https://mozilla.org/MPL/2.0/.
/* Offline multi-part assessment. Expressions are parsed, never evaluated as JavaScript. */
function createQuestCompound(){
 const own=(o,k)=>Object.hasOwn(o,k), ident=x=>typeof x==='string'&&/^[A-Za-z][A-Za-z0-9_]{0,23}$/.test(x)&&!['constructor','prototype'].includes(x);
 const text=(x,max=6000)=>typeof x==='string'&&x.length<=max;
 const required=x=>text(x)&&x.trim().length>0;
 const num=x=>typeof x==='number'&&Number.isFinite(x);
 const bounded=(x,a,b)=>num(x)&&x>=a&&x<=b;
 const numeric=x=>{const s=String(x??'').trim().replace('−','-').replace(',','.');return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(s)&&Number.isFinite(Number(s))?Number(s):null;};
 const normal=x=>String(x).trim().toLocaleUpperCase('el').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');
 const functions={sqrt:Math.sqrt,abs:Math.abs,sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,ln:Math.log,log:Math.log10,exp:Math.exp,round:Math.round,floor:Math.floor,ceil:Math.ceil};
 const reserved=x=>own(functions,x)||['pi','e'].includes(x);
 function parse(source){
  if(!text(source,500)||!source.trim())throw Error('Κενός ή πολύ μεγάλος τύπος');
  const tokens=[];let s=source.replaceAll('−','-').replaceAll('×','*').replaceAll('÷','/').replaceAll('π','pi').replace(/\s+/g,'');
  while(s.length){
   const m=s.match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|^[A-Za-z][A-Za-z0-9_]*|^[+\-*/^()]/);
   if(!m)throw Error('Μη έγκυρο σύμβολο στον τύπο: '+s.slice(0,12));
   tokens.push(m[0]);s=s.slice(m[0].length);
   if(tokens.length>180)throw Error('Πολύ μεγάλος τύπος');
  }
  let i=0;
  function primary(){
   const t=tokens[i++];if(t==='('){const a=add();if(tokens[i++]!==')')throw Error('Λείπει παρένθεση');return a;}
   if(t&&/^\d|^\./.test(t))return ['n',Number(t)];
   if(t&&ident(t)){
    if(tokens[i]==='('){if(!own(functions,t))throw Error('Άγνωστη συνάρτηση '+t);i++;const a=add();if(tokens[i++]!==')')throw Error('Λείπει παρένθεση');return ['f',t,a];}
    return ['v',t];
   }
   throw Error('Αναμενόταν αριθμός ή μεταβλητή');
  }
  function pow(){let a=primary();if(tokens[i]==='^'){i++;a=['b','^',a,unary()];}return a;}
  function unary(){if(tokens[i]==='+'||tokens[i]==='-'){const op=tokens[i++];return ['u',op,unary()];}return pow();}
  function mul(){let a=unary();while(['*','/'].includes(tokens[i])){const op=tokens[i++];a=['b',op,a,unary()];}return a;}
  function add(){let a=mul();while(['+','-'].includes(tokens[i])){const op=tokens[i++];a=['b',op,a,mul()];}return a;}
  const a=add();if(i!==tokens.length)throw Error('Μη έγκυρος τύπος');return a;
 }
 function refs(a){if(a[0]==='v')return ['pi','e'].includes(a[1])?[]:[a[1]];if(a[0]==='n')return [];return a[0]==='b'?[...refs(a[2]),...refs(a[3])]:refs(a[2]);}
 function calc(a,env){
  const [type,x,y,z]=a;let value;
  if(type==='n')value=x;
  else if(type==='v'){if(x==='pi')value=Math.PI;else if(x==='e')value=Math.E;else if(own(env,x))value=env[x];else throw Error('Άγνωστη μεταβλητή '+x);}
  else if(type==='u')value=x==='-'?-calc(y,env):calc(y,env);
  else if(type==='f')value=functions[x](calc(y,env));
  else {const l=calc(y,env),r=calc(z,env);value=x==='+'?l+r:x==='-'?l-r:x==='*'?l*r:x==='/'?l/r:l**r;}
  if(!Number.isFinite(value)||Math.abs(value)>1e100)throw Error('Μη πεπερασμένο αποτέλεσμα');return value;
 }
 const evaluate=(s,env={})=>calc(parse(s),env);
 function values(s){
  if(!text(s,500)||!s.trim())throw Error('Κενές τιμές παραμέτρου');
  const a=s.split(';').map(numeric);if(a.length>32||a.some(x=>x===null||Math.abs(x)>1e50))throw Error('Γράψε έως 32 αριθμούς με ;');
  return [...new Set(a)];
 }
 const isNumeric=q=>q.type==='number'||q.type==='setting';
 const fmt=v=>typeof v==='number'?String(Number(v.toPrecision(10))).replace('.',','):String(v);
 const interpolate=(s,env)=>String(s||'').replace(/\{([A-Za-z][A-Za-z0-9_]*)\}/g,(m,k)=>own(env,k)?fmt(env[k]):m);
 const alternative=q=>String(q.answer||'').split(';').map(x=>x.trim()).filter(Boolean);
 const equal=(n,expected,q)=>Math.abs(n-expected)<=Math.max(q.tolerance||0,Math.abs(expected)*(q.relative||0)/100)+Math.max(1,Math.abs(expected))*1e-12;
 function parameters(e){
  let rows=[Object.create(null)];
  for(const p of e.parameters){
   if(p.values.trim().startsWith('=')){
    const a=parse(p.values.trim().slice(1));rows=rows.map(r=>({...r,[p.id]:calc(a,r)}));
   }else{
    const vs=values(p.values);if(rows.length*vs.length>512)throw Error('Μέχρι 512 συνδυασμοί παραμέτρων ανά άσκηση');
    rows=rows.flatMap(r=>vs.map(v=>({...r,[p.id]:v})));
   }
  }
  return rows;
 }
 function check(s){
  const e=s.exercise;
  try{
   if(!e||!required(e.intro)||!Array.isArray(e.parameters)||e.parameters.length>8||!Array.isArray(e.questions)||!e.questions.length||e.questions.length>24||!['ordered','free'].includes(e.order))throw Error('Συμπλήρωσε δεδομένα, σειρά και 1–24 ερωτήματα');
   if(!text(e.caption??'')||e.image&&!/^data:image\/(?:png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(e.image)||e.image&&e.image.length>230000)throw Error('Μη έγκυρο σχήμα');
   const known=new Set(),numericIds=new Set(),ids=new Set();
   for(const p of e.parameters){
    if(!p||!ident(p.id)||reserved(p.id)||known.has(p.id)||!required(p.label)||!text(p.unit??'',100)||!required(p.values))throw Error('Μη έγκυρη ή διπλή παράμετρος');
    if(p.values.trim().startsWith('=')&&refs(parse(p.values.trim().slice(1))).some(x=>!known.has(x)))throw Error('Η παράμετρος '+p.id+' αναφέρεται σε άγνωστη ή μεταγενέστερη τιμή');
    known.add(p.id);
   }
   const variants=parameters(e);
   for(const q of e.questions){
    if(!q||!ident(q.id)||reserved(q.id)||known.has(q.id)||ids.has(q.id)||!required(q.title)||!required(q.prompt)||!['number','setting','choice','text','open'].includes(q.type)||!bounded(q.points,0,100)||!Number.isInteger(q.attempts)||!bounded(q.attempts,1,10)||!bounded(q.penalty??0,0,100)||!bounded(q.hintPenalty??0,0,100))throw Error('Μη έγκυρο ερώτημα '+(q?.title||''));
    if(!Array.isArray(q.depends)||new Set(q.depends).size!==q.depends.length||q.depends.some(x=>!ids.has(x)))throw Error(q.id+' · Τα προαπαιτούμενα πρέπει να προηγούνται');
    if(!Array.isArray(q.hints)||q.hints.length>3||!q.hints.every(x=>required(x))||!Array.isArray(q.rules)||q.rules.length>12||q.rules.some(r=>!r||!required(r.answer)||!required(r.code)||!required(r.feedback)))throw Error(q.id+' · Έλεγξε υποδείξεις και ανατροφοδότηση');
    if(!['unit','goal','feedback','book','section','url','rubric','caption','difficulty'].every(k=>text(q[k]??''))||q.url&&!/^https:\/\//.test(q.url)||q.url&&(()=>{try{const u=new URL(q.url);return !!(u.username||u.password||!u.hostname);}catch{return true;}})()||q.image&&(!/^data:image\/(?:png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(q.image)||q.image.length>230000))throw Error(q.id+' · Έλεγξε υλικό και σύνδεσμο');
    if(isNumeric(q)){
     if(!bounded(q.tolerance??0,0,1e50)||!bounded(q.relative??0,0,100)||!required(q.answer))throw Error(q.id+' · Έλεγξε τύπο/ανοχές');
     const allowed=new Set([...known,...q.depends.filter(x=>numericIds.has(x))]);
     const formulas=[q.answer,...q.rules.map(r=>r.answer)];
     for(const f of formulas)if(refs(parse(f)).some(x=>!allowed.has(x)))throw Error(q.id+' · Τύπος με άγνωστη μεταβλητή ή μη δηλωμένο προαπαιτούμενο');
     numericIds.add(q.id);
    }else if(q.type==='choice'){
     if(!Array.isArray(q.options)||q.options.length<2||q.options.length>12||!q.options.every(required)||new Set(q.options).size!==q.options.length||!q.options.includes(q.answer))throw Error(q.id+' · Έλεγξε επιλογές και σωστή απάντηση');
    }else if(q.type==='text'&&!alternative(q).length||q.type==='open'&&!required(q.rubric))throw Error(q.id+' · Συμπλήρωσε απάντηση ή κριτήρια');
    ids.add(q.id);
   }
   for(const env of variants){for(const q of e.questions){if(isNumeric(q)){const a=evaluate(q.answer,env);for(const r of q.rules)evaluate(r.answer,env);env[q.id]=a;}}}
   if(e.mechanism?.enabled){
    const m=e.mechanism;if(!required(m.label)||!required(m.success)||!Array.isArray(m.outputs)||!m.outputs.length||m.outputs.length>8||m.outputs.some(x=>!x||!numericIds.has(x.question)||!required(x.label))||new Set(m.outputs.map(x=>x.question)).size!==m.outputs.length)throw Error('Έλεγξε τις ρυθμίσεις του μηχανισμού');
   }
   return [];
  }catch(err){return ['Σύνθετη άσκηση · '+err.message];}
 }
 function hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;}
 function variant(s,seed){const rows=parameters(s.exercise),i=hash(s.id+':'+seed)%rows.length;return {index:i+1,total:rows.length,values:rows[i]};}
 function expected(s,seed){
  const env={...variant(s,seed).values},answers={};
  for(const q of s.exercise.questions)if(isNumeric(q)){const v=evaluate(q.answer,env);answers[q.id]=v;env[q.id]=v;}
  return answers;
 }
 const get=(state,s)=>state.compounds?.find(x=>x.id===s.id)||{id:s.id,parts:[],activated:false};
 const result=(w,id)=>w.parts.find(x=>x.id===id)||{id,status:'waiting',errors:0,roundErrors:0,hints:0,resets:0,links:0,answer:'',points:0};
 const complete=r=>r.status==='correct'||r.status==='pending';
 function available(s,w,q){
  const i=s.exercise.questions.indexOf(q);
  return q.depends.every(id=>complete(result(w,id)))&&(s.exercise.order!=='ordered'||s.exercise.questions.slice(0,i).every(x=>complete(result(w,x.id))));
 }
 function context(s,state,q){
  const env={...variant(s,state.seed).values},canonical=expected(s,state.seed),w=get(state,s);
  for(const id of q.depends)if(own(canonical,id)){const a=numeric(result(w,id).answer);env[id]=q.follow&&a!==null?a:canonical[id];}
  return env;
 }
 const done=(s,w)=>s.exercise.questions.every(q=>complete(result(w,q.id)));
 function transition(s,state,a){
  const w=get(state,s),e=s.exercise;
  const event=(kind,value,misconception='',question='')=>({kind,value:String(value??''),misconception,question});
  const save=()=>{state.compounds??=[];const i=state.compounds.findIndex(x=>x.id===s.id);if(i<0)state.compounds.push(w);else state.compounds[i]=w;};
  const finish=()=>{state.status='solved';state.completed=Math.max(state.completed,state.stage+1);state.message=e.mechanism?.enabled?e.mechanism.success:'Ολοκληρώθηκαν όλα τα ερωτήματα.';};
  if(a.type==='compoundActivate'){
   if(state.status!=='playing'||!e.mechanism?.enabled||w.activated||!done(s,w))return null;
   // Actual control values are checked against the student's accepted scientific results.
   if(!a.settings||e.mechanism.outputs.some(o=>{const q=e.questions.find(x=>x.id===o.question),v=numeric(a.settings[o.question]),target=numeric(result(w,o.question).answer);return v===null||target===null||!equal(v,target,q);})){
    state.message='Οι ρυθμίσεις δεν συμφωνούν με τα αποτελέσματά σου. Έλεγξε τις τιμές.';w.activationErrors=(w.activationErrors||0)+1;save();return event('error','Ρυθμίσεις μηχανισμού','Ασυμφωνία ρυθμίσεων');
   }
   w.activated=true;save();finish();return event('solved','Ενεργοποίηση μηχανισμού');
  }
  const q=e.questions.find(x=>x.id===a.question);if(!q||!available(s,w,q))return null;
  let r=result(w,q.id);const savePart=()=>{const i=w.parts.findIndex(x=>x.id===q.id);if(i<0)w.parts.push(r);else w.parts[i]=r;save();};
  if(a.type==='compoundLink'&&q.url&&a.value===q.url){r.links++;savePart();return event('link',q.url,'',q.id);}
  if(state.status!=='playing'||complete(r))return null;
  if(a.type==='compoundHint'&&r.hints<q.hints.length){state.message=interpolate(q.hints[r.hints++],context(s,state,q));savePart();return event('hint',state.message,'',q.id);}
  if(a.type==='compoundRetry'&&r.roundErrors>=q.attempts){r.roundErrors=0;r.resets++;savePart();state.message='Νέα προσπάθεια. Τα προηγούμενα λάθη παραμένουν στην αναφορά.';return event('restart','','',q.id);}
  if(a.type!=='compoundAnswer'||r.roundErrors>=q.attempts||typeof a.value!=='string'||!a.value.trim()||a.value.length>2000)return null;
  const answer=a.value.trim(),env=context(s,state,q);let ok=false;
  if(isNumeric(q)){const v=numeric(answer);if(v===null){state.message='Γράψε αριθμό, χωρίς μονάδα.';return null;}ok=equal(v,evaluate(q.answer,env),q);}
  else if(q.type==='choice'){if(!q.options.includes(answer))return null;ok=answer===q.answer;}
  else if(q.type==='text')ok=alternative(q).some(x=>normal(x)===normal(answer));
  else ok=true;
  r.answer=answer;
  if(!ok){
   r.errors++;r.roundErrors++;const rule=q.rules.find(x=>isNumeric(q)?equal(numeric(answer),evaluate(x.answer,env),q):normal(x.answer)===normal(answer));
   r.misconception=rule?.code||'';state.message=(rule?interpolate(rule.feedback,env):'Έλεγξε τον συλλογισμό σου.')+(r.roundErrors>=q.attempts?' Οι προσπάθειες του ερωτήματος εξαντλήθηκαν.':'');
   savePart();return event('error',answer,r.misconception,q.id);
  }
  r.status=q.type==='open'?'pending':'correct';r.points=q.type==='open'?0:Math.round(q.points*Math.max(0,1-(r.errors*(q.penalty||0)+r.hints*(q.hintPenalty||0))/100)*100)/100;
  state.message=q.type==='open'?'Αποθηκεύτηκε για αξιολόγηση από τον καθηγητή.':interpolate(q.feedback||'Σωστό αποτέλεσμα.',env);
  savePart();
  if(done(s,w)&&!e.mechanism?.enabled){finish();return event('solved',answer,'',q.id);}
  return event('step',answer,'',q.id);
 }
 function report(s,state){
  const w=get(state,s),v=variant(s,state.seed),canonical=expected(s,state.seed);
  return {variant:v.index,variants:v.total,parameters:s.exercise.parameters.map(p=>({id:p.id,label:p.label,value:v.values[p.id],unit:p.unit||''})),activated:!!w.activated,activationErrors:w.activationErrors||0,
   parts:s.exercise.questions.map(q=>{const r=result(w,q.id);return {id:q.id,title:q.title,type:q.type,goal:q.goal||'',difficulty:q.difficulty||'',status:r.status,answer:r.answer,expected:isNumeric(q)?fmt(evaluate(q.answer,context(s,state,q))):q.type==='open'?'':q.answer,canonical:isNumeric(q)?fmt(canonical[q.id]):'',unit:q.unit||'',points:r.points,max:q.points,errors:r.errors,hints:r.hints,links:r.links,resets:r.resets,rubric:q.rubric||'',book:q.book||'',section:q.section||''};})};
 }
 return {parse,refs,calc,evaluate,check,variant,expected,interpolate,fmt,isNumeric,numeric,get,result,available,context,done,transition,report};
}
if(typeof module!=='undefined')module.exports=createQuestCompound;
