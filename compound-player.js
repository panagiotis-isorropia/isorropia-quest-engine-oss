// SPDX-License-Identifier: MPL-2.0
// This Source Code Form is subject to the Mozilla Public License, v. 2.0.
// If a copy of the MPL was not distributed with this file, obtain one at https://mozilla.org/MPL/2.0/.
/* Native MathML, plain text and raster figures. All assessment work stays in the local game. */
function renderQuestCompound(board,s,state,engine,send,chosen,onSelect){
 const C=engine.compound,e=s.exercise,w=C.get(state,s),v=C.variant(s,state.seed);
 const el=(tag,cls,t)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(t!==undefined)n.textContent=t;return n;};
 const b=(name,fn,cls='quest-button')=>{const n=el('button',cls,name);n.type='button';n.onclick=fn;return n;};
 const ns='http://www.w3.org/1998/Math/MathML';
 const math=(tag,...children)=>{const n=document.createElementNS(ns,tag);for(const c of children)n.append(c);return n;};
 function ast(a){
  const [t,x,y,z]=a;
  if(t==='n')return math('mn',String(x));if(t==='v')return math('mi',x==='pi'?'π':x==='omega'?'ω':x);
  if(t==='u')return math('mrow',math('mo',x==='-'?'−':x),ast(y));
  if(t==='f')return x==='sqrt'?math('msqrt',ast(y)):math('mrow',math('mi',x),math('mo','('),ast(y),math('mo',')'));
  if(x==='/')return math('mfrac',ast(y),ast(z));if(x==='^')return math('msup',y[0]==='b'?math('mrow',math('mo','('),ast(y),math('mo',')')):ast(y),ast(z));
  const child=a=>x==='*'&&a[0]==='b'&&['+','-'].includes(a[1])?math('mrow',math('mo','('),ast(a),math('mo',')')):x==='-'&&a===z&&a[0]==='b'&&['+','-'].includes(a[1])?math('mrow',math('mo','('),ast(a),math('mo',')')):ast(a);
  return math('mrow',child(y),math('mo',x==='*'?'·':x==='-'?'−':x),child(z));
 }
 function prose(t,env,cls='compound-prose'){
  const p=el('div',cls);const formatted=C.interpolate(t,env);
  for(const part of formatted.split(/(\[\[[\s\S]*?\]\])/g)){
   if(part.startsWith('[[')&&part.endsWith(']]')){
    try{const expr=part.slice(2,-2),eq=expr.split('=');const root=math('math');root.setAttribute('aria-label',expr);for(const [i,x] of eq.entries()){if(i)root.append(math('mo','='));root.append(ast(C.parse(x)));}p.append(root);}catch{p.append(part.slice(2,-2));}
   }else p.append(part);
  }return p;
 }
 function figure(owner){
  if(!owner.image)return;
  const f=el('figure','compound-figure'),img=el('img');img.src=owner.image;img.alt=owner.caption||'Σχήμα άσκησης';f.append(img);
  if(owner.caption)f.append(el('figcaption','',owner.caption));return f;
 }
 const pane=el('section','compound-work');board.append(pane);
 const brief=el('details','compound-brief');brief.open=!w.parts.length;brief.append(el('summary','','Εκφώνηση και δεδομένα'),prose(e.intro,v.values));
 if(v.total>1)brief.append(el('small','','Παραλλαγή '+v.index+' από '+v.total));
 const data=el('dl','compound-data');for(const p of e.parameters)data.append(el('dt','',p.label),el('dd','',p.id+' = '+C.fmt(v.values[p.id])+(p.unit?' '+p.unit:'')));if(e.parameters.length)brief.append(data);
 if(e.image)brief.append(figure(e));pane.append(brief);
 const nav=el('nav','compound-nav');nav.setAttribute('aria-label','Ερωτήματα');
 const available=e.questions.filter(q=>C.available(s,w,q)),next=available.find(q=>!['correct','pending'].includes(C.result(w,q.id).status));
 // Keep the selected question after hints/errors, advance to the next unresolved one on submission.
 let q=available.find(q=>q.id===chosen)||next||available[available.length-1];
 if(q&&['correct','pending'].includes(C.result(w,q.id).status)&&next&&chosen!==q.id)q=next;
 for(const [i,x] of e.questions.entries()){
  const st=C.result(w,x.id).status,node=b(String(i+1)+(st==='correct'?' ✓':st==='pending'?' •':''),()=>onSelect(x.id),'compound-tab');
  node.setAttribute('aria-label','Ερώτημα '+(i+1)+' · '+x.title);node.title=x.title;node.disabled=!C.available(s,w,x);node.setAttribute('aria-pressed',String(q===x));nav.append(node);
 }
 pane.append(nav);
 const completed=e.questions.filter(x=>['correct','pending'].includes(C.result(w,x.id).status)).length;pane.append(el('small','compound-progress',completed+' / '+e.questions.length+' ερωτήματα καταχωρίστηκαν'));
 if(q){
  const r=C.result(w,q.id),env={...v.values};for(const id of q.depends){const value=C.numeric(C.result(w,id).answer);if(value!==null)env[id]=value;}
  const card=el('article','compound-part');card.append(el('div','compound-part-head',q.title),prose(q.prompt,env));
  if(q.depends.length){const prior=q.depends.map(id=>{const prev=e.questions.find(x=>x.id===id);return prev.title+': '+C.result(w,id).answer+(prev.unit?' '+prev.unit:'');});card.append(el('div','compound-reference','Προηγούμενα αποτελέσματα: '+prior.join(' · ')));}
  if(q.image)card.append(figure(q));
  if(q.book||q.section||q.url){const theory=el('details','compound-theory');theory.append(el('summary','','Σχολικό βιβλίο και θεωρία'),el('p','',[q.book,q.section].filter(Boolean).join(' · ')));if(q.url&&engine.safeLink(q.url)){const link=el('a','','Άνοιξε τη θεωρία');link.href=q.url;link.target='_blank';link.rel='noopener noreferrer';link.onclick=()=>send({type:'compoundLink',question:q.id,value:q.url});theory.append(link);}card.append(theory);}
  if(r.status==='correct'||r.status==='pending'){
   card.append(el('div','compound-answer-ok',r.status==='pending'?'Καταχωρίστηκε · εκκρεμεί αξιολόγηση':'✓ Αποδεκτό αποτέλεσμα: '+r.answer+(q.unit?' '+q.unit:'')+' · '+r.points+'/'+q.points+' μ.'));
   if(next&&next.id!==q.id)card.append(b('Επόμενο ερώτημα',()=>onSelect(next.id)));
  }else if(r.roundErrors>=q.attempts){
   card.append(el('p','','Οι προσπάθειες για το συγκεκριμένο ερώτημα εξαντλήθηκαν. Η καταγραφή δεν χάνεται.'),b('Νέα προσπάθεια ερωτήματος',()=>send({type:'compoundRetry',question:q.id})));
  }else{
   const form=el('form','compound-response');let input;
   if(q.type==='choice'){
    input=el('select');input.append(new Option('Επίλεξε απάντηση',''));for(const x of [...q.options].sort((a,b)=>a.localeCompare(b,'el')))input.append(new Option(x,x));
   }else {input=el(q.type==='open'?'textarea':'input');input.maxLength=2000;if(C.isNumeric(q)){input.inputMode='decimal';input.placeholder='Αριθμητική τιμή';}else input.placeholder=q.type==='open'?'Τεκμηρίωσε τη λύση σου':'Γράψε την απάντηση';}
   input.setAttribute('aria-label','Απάντηση '+q.id);input.required=true;
   const field=el('label','',q.type==='setting'?'Ρύθμιση οργάνου':q.unit?'Αποτέλεσμα σε '+q.unit:'Η απάντησή σου');field.append(input);
   if(q.type==='setting')form.classList.add('compound-dial');
   const submit=el('button','quest-button',q.type==='open'?'Παράδωσε τη λύση':q.type==='setting'?'Καταχώρισε ρύθμιση':'Έλεγξε το αποτέλεσμα');submit.type='submit';form.append(field,submit);form.onsubmit=event=>{event.preventDefault();send({type:'compoundAnswer',question:q.id,value:input.value});};card.append(form);
   const tools=el('div','compound-actions');tools.append(el('small','','Προσπάθειες '+(q.attempts-r.roundErrors)+'/'+q.attempts+' · '+q.points+' μ.'));const hint=b('Υπόδειξη '+r.hints+'/'+q.hints.length,()=>send({type:'compoundHint',question:q.id}),'quest-secondary');hint.disabled=r.hints>=q.hints.length;tools.append(hint);card.append(tools);
  }
  if(state.message){const msg=el('p','compound-feedback',state.message);msg.setAttribute('role','status');card.append(msg);}
  if(r.hints){const h=el('details','compound-hints');h.open=true;h.append(el('summary','','Υποδείξεις που άνοιξες'));for(const x of q.hints.slice(0,r.hints))h.append(prose(x,env));card.append(h);}
  pane.append(card);
 }
 if(C.done(s,w)&&e.mechanism?.enabled&&!w.activated){
  const m=e.mechanism,form=el('form','compound-machine'),head=el('div','compound-machine-head');head.append(el('span','compound-lamp','●'),el('strong','','Πίνακας ρυθμίσεων'));form.append(head,el('p','','Μετέφερε τις τιμές που υπολόγισες στις αντίστοιχες ρυθμίσεις. Οι υπόλοιπες τοποθεσίες θα ανοίξουν μετά την ενεργοποίηση.'));
  const inputs={};for(const o of m.outputs){const q=e.questions.find(q=>q.id===o.question),label=el('label','',o.label+(q.unit?' ('+q.unit+')':'')),input=el('input');input.type='text';input.inputMode='decimal';input.required=true;input.setAttribute('aria-label',o.label);label.append(input);inputs[o.question]=input;form.append(label);}
  const submit=el('button','quest-button',m.label);submit.type='submit';form.append(submit);form.onsubmit=event=>{event.preventDefault();send({type:'compoundActivate',settings:Object.fromEntries(Object.entries(inputs).map(([id,input])=>[id,input.value]))});};pane.append(form);
 }
}
