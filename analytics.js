// SPDX-License-Identifier: MPL-2.0
// This Source Code Form is subject to the Mozilla Public License, v. 2.0.
// If a copy of the MPL was not distributed with this file, obtain one at https://mozilla.org/MPL/2.0/.
(function(root){
 const kinds={step:'Βήμα',error:'Λάθος',restart:'Επανάληψη',hint:'Υπόδειξη',link:'Σύνδεσμος',solved:'Λύση'};
 const valid=(x,n=500)=>typeof x==='string'&&x.length<=n;
 function parse(d){
  if(!['0.4','0.5','0.6','0.7','0.8','0.9','0.10'].includes(d?.version)||!valid(d.project)||!valid(d.code,24)||!d.code.trim()||!valid(d.game,80)||!/^isorropia-quest-v1-[a-f0-9]+$/.test(d.game)||!Number.isInteger(d.total)||d.total<1||!Number.isInteger(d.completed)||d.completed<0||d.completed>d.total||!Array.isArray(d.rows)||!d.rows.length||d.rows.length>d.total)throw Error();
  d.code=d.code.trim();
  const ids=new Set();
  for(const r of d.rows){
   if(!valid(r.id)||ids.has(r.id)||!valid(r.title)||!['phase','goal','unit','type'].every(k=>valid(r[k]??''))||!Array.isArray(r.events)||!r.events.length)throw Error();
   if(!valid(r.rubric??'',2000)||!valid(r.comment??'',3000)||!['','Επαρκής','Μερική','Χρειάζεται επανεξέταση'].includes(r.review??''))throw Error();
   if(r.type==='compound'){
    const finite=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max,integer=(v,min,max)=>Number.isInteger(v)&&finite(v,min,max);
    if(!Array.isArray(r.parts)||!r.parts.length||r.parts.length>24||new Set(r.parts.map(q=>q?.id)).size!==r.parts.length||!Array.isArray(r.parameters)||r.parameters.length>8||!integer(r.variant,1,512)||!integer(r.variants,r.variant,512)||typeof r.activated!=='boolean'||!integer(r.activationErrors,0,100000))throw Error();
    if(r.parameters.some(p=>!p||!valid(p.id,24)||!valid(p.label,6000)||!valid(p.unit,100)||!finite(p.value,-1e100,1e100)))throw Error();
    for(const q of r.parts){
     if(!q||!valid(q.id,24)||!valid(q.title,6000)||!['number','choice','text','setting','open'].includes(q.type)||!['waiting','correct','pending'].includes(q.status)||!['answer','expected','canonical','unit','goal','difficulty','rubric','book','section'].every(k=>valid(q[k]??'',6000))||!finite(q.max,0,100)||!finite(q.points,0,q.max)||!['errors','hints','links','resets'].every(k=>integer(q[k],0,100000))||q.type==='open'&&q.status==='correct'||q.type!=='open'&&q.status==='pending'||q.mark!=null&&(!finite(q.mark,0,q.max)||q.type!=='open'||q.status!=='pending')||!valid(q.comment??'',3000))throw Error();
    }
   }else if(r.parts!==undefined)throw Error();
   ids.add(r.id);
   let done=false;
   for(const e of r.events){
    if(e.id!==r.id||e.question&&(!r.parts||!r.parts.some(q=>q.id===e.question))||!Object.hasOwn(kinds,e.kind)||!valid(e.kind)||!valid(e.value,5000)||!valid(e.misconception,2000)||!Number.isSafeInteger(e.at)||e.at<=0||e.at>8e15||!Number.isSafeInteger(e.ms)||e.ms<0||(done&&e.kind!=='link'))throw Error();
    if(e.kind==='solved')done=true;
   }
  }
  return d;
 }
 const last=d=>Math.max(...d.rows.map(r=>r.events.reduce((t,e)=>Math.max(t,e.at),0)));
 function metrics(d){
  return d.rows.filter(r=>r.type!=='dialogue'&&r.type!=='open'&&!(r.type==='compound'&&r.parts?.some(q=>q.type==='open'))).map(r=>{
   const end=r.events.findIndex(e=>e.kind==='solved'),events=r.events.slice(0,end<0?undefined:end+1);
   const count=k=>events.filter(e=>e.kind===k).length;
   const errors=count('error'),hints=count('hint'),links=count('link'),solved=end>=0;
   return {...r,code:d.code,errors,hints,links,solved,first:solved&&!errors,solo:solved&&!links&&!hints,clean:solved&&!links&&!hints&&!errors,
    start:events[0].at,seconds:Math.round(events.reduce((n,e)=>n+e.ms,0)/1000)};
  });
 }
 function merge(db,group,d){
  const key=JSON.stringify([group,d.game,d.code]);
  const list=db[key]??=[];
  if(list.some(x=>x.ending===d.ending&&JSON.stringify(x.journey)===JSON.stringify(d.journey)&&JSON.stringify(x.rows.map(r=>r.events))===JSON.stringify(d.rows.map(r=>r.events))))return false;
  for(const r of d.rows.filter(r=>r.type==='open')){
    const response=r.events.find(e=>e.kind==='solved');
    const old=list.flatMap(x=>x.rows).find(x=>x.id===r.id&&x.type==='open'&&x.events.some(e=>e.kind==='solved'&&e.at===response?.at&&e.value===response?.value));
    if(old){r.comment=old.comment;r.review=old.review;}
  }
  for(const r of d.rows.filter(r=>r.type==='compound'))for(const q of r.parts.filter(q=>q.type==='open'&&q.status==='pending')){
    const event=r.events.find(e=>e.question===q.id&&['step','solved'].includes(e.kind)),old=list.flatMap(d=>d.rows).find(x=>x.id===r.id&&x.type==='compound'&&x.events.some(e=>e.question===q.id&&e.at===event?.at&&e.value===event?.value))?.parts.find(x=>x.id===q.id);
    if(old){if(old.mark!=null)q.mark=old.mark;q.comment=old.comment;}
  }
  list.push(d);list.sort((a,b)=>last(b)-last(a)||b.completed-a.completed);return true;
 }
 const sum=(rows,k)=>rows.reduce((v,r)=>v+Number(r[k]),0);
 const rate=(rs,k='clean')=>rs.length?Math.round(100*sum(rs,k)/rs.length)+'% ('+sum(rs,k)+'/'+rs.length+')':'—';
 function groups(rs,key){
  const m=new Map();for(const r of rs){const k=key(r);if(!m.has(k))m.set(k,[]);m.get(k).push(r);}return m;
 }
 const date=t=>new Date(t).toLocaleString('el-GR');
 function tables(lists){
  const rows=lists.flatMap(l=>metrics(l[0]));
  const result={};
  result['Μαθητές']=[['Κωδικός','Πρόοδος','Με την πρώτη','Χωρίς βοήθεια','Πρώτη χωρίς βοήθεια','Λάθη','Υποδείξεις','Σύνδεσμοι','Χρόνος ≈ s'],...lists.map(([d])=>{
   const rs=metrics(d);return [d.code,d.completed+'/'+d.total,rate(rs,'first'),rate(rs,'solo'),rate(rs),sum(rs,'errors'),sum(rs,'hints'),sum(rs,'links'),sum(rs,'seconds')];
  })];
  const goals=[...groups(rows,r=>r.goal||'Χωρίς στόχο')];
  const phase=(rs,p)=>rate(rs.filter(r=>r.phase===p));
  result['Στόχοι']=[['Στόχος','Μαθητές','Πρώτη χωρίς βοήθεια','Διαγνωστική','Ενδιάμεση','Τελική','Επανέλεγχος'],...goals.map(([g,rs])=>[g,new Set(rs.map(r=>r.code)).size,rate(rs),...['Διαγνωστική','Ενδιάμεση','Τελική','Επανέλεγχος'].map(p=>phase(rs,p))])];
  const changes=[['Κωδικός','Στόχος','Αρχική','Τελική','Επανέλεγχος','Ώρες έως επανέλεγχο']];
  for(const [g,rs] of goals)for(const [code,x] of groups(rs.filter(r=>r.goal),r=>r.code)){
   const a=x.find(r=>r.phase==='Διαγνωστική')||x[0],b=x.find(r=>r.phase==='Επανέλεγχος'&&r.start>a.start);
   changes.push([code,g,phase(x,'Διαγνωστική'),phase(x,'Τελική'),phase(x,'Επανέλεγχος'),b?Math.round((b.start-a.start)/36000)/100:'—']);
  }
  result['Εξέλιξη']=changes;
  const mistakes=rows.flatMap(r=>r.events.filter(e=>e.kind==='error').map(e=>({code:r.code,goal:r.goal||r.title,note:e.misconception||'Χωρίς χαρακτηρισμό'})));
  result['Πιθανές παρανοήσεις']=[['Στόχος','Παρατήρηση','Λάθη','Μαθητές'],...[...groups(mistakes,m=>JSON.stringify([m.goal,m.note])).values()].sort((a,b)=>b.length-a.length).map(x=>[x[0].goal,x[0].note,x.length,new Set(x.map(m=>m.code)).size])];
  result['Αποστολές']=[['Κωδικός','Αποστολή','Στόχος','Φάση','Έκβαση','Λάθη','Υποδείξεις','Σύνδεσμοι','Χρόνος ≈ s'],...rows.map(r=>[r.code,r.title,r.goal,r.phase,!r.solved?'Σε εξέλιξη':r.clean?'Πρώτη χωρίς βοήθεια':r.solo?'Αυτοδιόρθωση':'Με υποστήριξη',r.errors,r.hints,r.links,r.seconds])];
  const comp=lists.flatMap(([d])=>d.rows.filter(r=>r.type==='compound').map(r=>({code:d.code,r})));
  if(comp.length){
   const qs=[['Κωδικός','Αποστολή','Παραλλαγή','Ερώτημα','Στόχος','Δυσκολία','Κατάσταση','Απάντηση','Αναμενόμενη','Ακριβής θεωρητική','Μονάδα','Βαθμός','Μέγιστο','Λάθη','Υποδείξεις','Σύνδεσμοι','Επαναλήψεις','Χρόνος ≈ s','Βιβλίο / ενότητα','Σχόλιο καθηγητή']];
   const grades=[['Κωδικός','Αποστολή','Παραλλαγή','Δεδομένα','Αυτόματοι βαθμοί','Μέγιστο αυτόματο','Χειροκίνητοι βαθμοί','Μέγιστο χειροκίνητο','Εκκρεμή','Σύνολο (μέχρι τώρα)','Μέγιστο','Ρύθμιση μηχανισμού','Λάθη ρύθμισης']];
   const mis=[['Κωδικός','Αποστολή','Ερώτημα','Μαθησιακός στόχος','Απάντηση','Πιθανή παρανόηση']];
   for(const {code,r} of comp){
    const auto=r.parts.filter(q=>q.type!=='open'),manual=r.parts.filter(q=>q.type==='open'),earned=sum(auto,'points'),manualScore=manual.reduce((n,q)=>n+(q.mark??0),0),max=sum(r.parts,'max');
    grades.push([code,r.title,r.variant+'/'+r.variants,r.parameters.map(x=>x.id+'='+x.value+' '+x.unit).join('; '),earned,sum(auto,'max'),manualScore,sum(manual,'max'),manual.filter(q=>q.mark==null).length,earned+manualScore,max,r.activated?'Ενεργός':'—',r.activationErrors]);
    for(const q of r.parts){qs.push([code,r.title,r.variant,q.title,q.goal,q.difficulty,q.status==='correct'?'Σωστό':q.status==='pending'?(q.mark!=null?'Αξιολογήθηκε':'Εκκρεμεί αξιολόγηση'):'Σε εξέλιξη',q.answer,q.expected,q.canonical,q.unit,q.type==='open'?q.mark??'—':q.points,q.max,q.errors,q.hints,q.links,q.resets,Math.round(r.events.filter(e=>e.question===q.id).reduce((n,e)=>n+e.ms,0)/1000),[q.book,q.section].filter(Boolean).join(' · '),q.comment||'']);
     for(const e of r.events.filter(e=>e.question===q.id&&e.kind==='error'))mis.push([code,r.title,q.title,q.goal,e.value,e.misconception||'Χωρίς χαρακτηρισμό']);}
   }
   result['Βαθμολογία σύνθετων']=grades;result['Σύνθετα ερωτήματα']=qs;result['Λάθη ανά ερώτημα']=mis;
  }
  result['Ιστορικό']=[['Κωδικός','Τελευταία ενέργεια','Πρόοδος','Πρώτη χωρίς βοήθεια'],...lists.flatMap(l=>l.map(d=>[d.code,date(last(d)),d.completed+'/'+d.total,rate(metrics(d))]))];
  if(lists.some(l=>Array.isArray(l[0].journey)))result['Διαδρομή']=[['Κωδικός','Διαδοχή','Κατάληξη'],...lists.flatMap(([d])=>Array.isArray(d.journey)?d.journey.filter(x=>valid(x,5000)).map(x=>[d.code,x,valid(d.ending)?d.ending:'—']):[])];
  const seen=new Set(),log=[];
  for(const l of lists)for(const d of l)for(const r of d.rows)r.events.forEach((e,i)=>{
   const key=JSON.stringify([d.code,r.id,i,e.at,e.kind,e.value]);if(seen.has(key))return;seen.add(key);
   log.push([d.code,date(e.at),r.title,e.question||'',kinds[e.kind],e.value,e.misconception,e.source||'',e.ms]);
  });
  result['Ενέργειες']=[['Κωδικός','Χρόνος','Αποστολή','Ερώτημα','Ενέργεια','Απάντηση','Πιθανή παρανόηση','Πηγή','Διάστημα ms'],...log];
  return result;
 }
 if(typeof module!=='undefined'){module.exports={parse,merge,tables,metrics};return;}
 const key='quest-analytics-v05',area=$('analytics'),view=$('results'),msg=$('notice');
 let db={},current=[],sheets={},busy=false,sizes=new Map();
 try{sizes=new Map(JSON.parse(localStorage.getItem(key+'-sizes')||'[]'));}catch{}
 $('roster').onchange=()=>{
  const n=Number($('roster').value);
  if(Number.isInteger(n)&&n>0&&n<=999)sizes.set(group(),n);else sizes.delete(group());
  try{localStorage.setItem(key+'-sizes',JSON.stringify([...sizes]));}catch{msg.textContent='Δεν αποθηκεύτηκε το μέγεθος.';}
  render();
 };
 try{const data=JSON.parse(localStorage.getItem(key)||'{}');for(const l of Object.values(data))l.forEach(parse);db=data;}catch{msg.textContent='Δεν φορτώθηκε το τοπικό αρχείο.';}
 const group=()=>$('group').value.trim()||'Α1';
 function save(){
  try{localStorage.setItem(key,JSON.stringify(db));}catch{msg.textContent+=' Δεν αποθηκεύτηκαν οι αλλαγές στη συσκευή. Κράτησε τα πρωτότυπα αρχεία.';}
 }
 function choices(id,items,preferred){
  const node=$(id);node.replaceChildren(...items.map(([v,t])=>new Option(t,v)));
  if(items.some(([v])=>v===preferred))node.value=preferred;
 }
 function render(preferred){
  $('roster').value=sizes.get(group())||'';
  const entries=Object.entries(db).filter(([k])=>JSON.parse(k)[0]===group());
  $('known').replaceChildren(...Array.from(new Set(Object.keys(db).map(k=>JSON.parse(k)[0])),x=>new Option(x,x)));
  choices('gameList',[...new Map(entries.map(([,l])=>[l[0].game,l[0].project+' · '+l[0].game.split("-").pop()]) )],preferred||$('gameList').value);
  const all=entries.filter(([,l])=>l[0].game===$('gameList').value);
  choices('student',[['','Όλο το τμήμα'],...all.map(([,l])=>[l[0].code,l[0].code])],$('student').value);
  current=all.filter(([,l])=>!$('student').value||$('student').value===l[0].code);
  view.replaceChildren();
  for(const id of ['excel','printReport','removeReports'])$(id).disabled=!current.length;
  if(!current.length){view.append(el('p','Επίλεξε τμήμα και φόρτωσε ένα ή περισσότερα αρχεία quest-progress.json από τους μαθητές.'));return;}
  const lists=current.map(([,l])=>l),rows=lists.flatMap(l=>metrics(l[0]));
  view.append(el('h2',group()+' · '+lists[0][0].project+' · '+($('student').value||'Όλο το τμήμα')));
  const stats=el('div');stats.className='metrics';
  for(const [label,value] of [['Κωδικοί μαθητών',lists.length],['Με την πρώτη',rate(rows,'first')],['Χωρίς βοήθεια',rate(rows,'solo')],['Πρώτη χωρίς βοήθεια',rate(rows)]]){
   const card=el('div');card.append(el('small',label),el('strong',value));stats.append(card);
  }
  view.append(stats,el('p','Οι ελεύθερες απαντήσεις και οι σύνθετες αποστολές με χειροκίνητα ερωτήματα δεν συμμετέχουν στα συνολικά αυτόματα ποσοστά. Οι βαθμοί ανά ερώτημα εμφανίζονται χωριστά. Οι δείκτες αφορούν τους γρίφους που ξεκίνησαν στην τελευταία αναφορά κάθε μαθητή. Οι ανολοκλήρωτοι περιλαμβάνονται. Η πρώτη προσπάθεια μπορεί να περιλαμβάνει βοήθεια. Ως βοήθεια μετρά υπόδειξη ή πάτημα συνδέσμου πριν τη λύση. Οι φάσεις δείχνουν πρώτη επιτυχία χωρίς βοήθεια. Οι χρόνοι περιλαμβάνουν παύσεις.'));
  sheets=tables(lists);
  const manual=[['Κωδικός','Δραστηριότητα','Απάντηση','Κριτήρια','Αξιολόγηση','Σχόλιο καθηγητή']];
  for(const [d] of lists)for(const r of d.rows.filter(r=>r.type==='open')){
    const response=r.events.find(e=>e.kind==='solved');if(!response)continue;
    const row=[d.code,r.title,response.value,r.rubric||'',r.review||'Εκκρεμεί',r.comment||''];manual.push(row);
    const label=el('label',d.code+' · '+r.title+' — '+response.value);
    label.append(el('small',r.rubric||''));
    const review=el('select');review.setAttribute('aria-label','Αξιολόγηση απάντησης');
    for(const v of ['','Επαρκής','Μερική','Χρειάζεται επανεξέταση'])review.append(new Option(v||'Εκκρεμεί',v));
    review.value=r.review||'';review.onchange=()=>{r.review=review.value;row[4]=review.value||'Εκκρεμεί';save();};label.append(review);
    const note=el('textarea');note.maxLength=3000;note.placeholder='Σχόλιο καθηγητή';note.value=r.comment||'';
    note.oninput=()=>{r.comment=note.value;row[5]=note.value;save();};label.append(note);view.append(label);
  }
  if(manual.length>1)sheets['Χειροκίνητη αξιολόγηση']=manual;
  for(const [d] of lists)for(const r of d.rows.filter(r=>r.type==='compound'))for(const q of r.parts.filter(q=>q.type==='open'&&q.status==='pending')){
   const card=el('div');card.className='compound-card';card.append(el('strong',d.code+' · '+r.title+' · '+q.title),el('p',q.answer),el('small',q.rubric));
   const label=el('label','Βαθμός (0–'+q.max+')'),mark=el('input');mark.type='number';mark.min=0;mark.max=q.max;mark.step='any';mark.value=q.mark??'';mark.setAttribute('aria-label','Βαθμός '+q.id);
   mark.onchange=()=>{const v=mark.value.trim();if(v==='')delete q.mark;else if(Number.isFinite(Number(v))&&Number(v)>=0&&Number(v)<=q.max)q.mark=Number(v);else{mark.value=q.mark??'';msg.textContent='Ο βαθμός πρέπει να είναι μεταξύ 0 και '+q.max;return;}save();render();};label.append(mark);card.append(label);
   const note=el('textarea');note.placeholder='Σχόλιο για το ερώτημα';note.maxLength=3000;note.value=q.comment||'';note.onchange=()=>{q.comment=note.value;save();render();};card.append(note);view.append(card);
  }

  if(!$('student').value){
   const n=sizes.get(group());
   const coverage=!n?'Δεν δηλώθηκε μέγεθος τμήματος':n<lists.length?'Έλεγξε το μέγεθος τμήματος και τους κωδικούς':lists.length+' / '+n+' ('+Math.round(100*lists.length/n)+'%)';
   view.append(el('p','Αποστολή προόδου · '+coverage));
   sheets['Συμμετοχή']=[['Κωδικοί','Μέγεθος','Αποστολή προόδου'],[lists.length,n||'—',coverage]];
  }
  const recurring=sheets['Πιθανές παρανοήσεις'].slice(1).find(x=>x[2]>1&&x[1]!=='Χωρίς χαρακτηρισμό');
  if(recurring)view.append(el('p','Για συζήτηση · '+recurring[0]+' — '+recurring[1]+' ('+recurring[2]+' λάθη από '+recurring[3]+' μαθητές). Έλεγξε τον συλλογισμό με διαφορετικό παράδειγμα.'));
  
  for(const [name,[head,...data]] of Object.entries(sheets)){
   const section=el('details');section.open=['Μαθητές','Στόχοι','Πιθανές παρανοήσεις','Βαθμολογία σύνθετων','Σύνθετα ερωτήματα'].includes(name);
   section.append(el('summary',name+' · '+data.length));
   const scroll=el('div'),table=el('table');scroll.className='reportScroll';
   for(const [i,row] of [head,...data].entries()){
    const tr=el('tr');for(const x of row)tr.append(el(i?'td':'th',x??'—'));table.append(tr);
   }
   if(data.length){scroll.append(table);section.append(scroll);}else section.append(el('p','Δεν υπάρχουν καταγραφές.'));
   view.append(section);
  }
 }
 $('reports').onclick=()=>{
  area.hidden=!area.hidden;$('editor').hidden=!area.hidden;
  $('reports').textContent=area.hidden?'Αναφορές καθηγητή':'Επιστροφή στο Studio';
  document.querySelector('.actions').classList.toggle('reportMode',!area.hidden);
  if(!area.hidden)render();
 };
 $('group').oninput=()=>{$('student').value='';render();};
 $('gameList').onchange=()=>{$('student').value='';render();};
 $('student').onchange=()=>render();
 $('loadReports').onclick=()=>$('reportsFile').click();
 $('reportsFile').onchange=async e=>{
  if(busy)return;
  const files=[...e.target.files],target=group();e.target.value='';busy=true;
  const bad=[];let ok=0,dupes=0,first;
  for(const f of files)try{
   if(f.size>5000000)throw Error();
   const d=parse(JSON.parse(await f.text()));for(const r of d.rows){delete r.comment;delete r.review;for(const q of r.parts||[]){delete q.comment;delete q.mark;}}
   if(merge(db,target,d))ok++;else dupes++;
   first??=d.game;
  }catch{bad.push(f.name);}
  busy=false;
  msg.textContent=target+' · Νέα αρχεία '+ok+' · Διπλότυπα '+dupes+(bad.length?' · Απορρίφθηκαν '+bad.join(', '):'');
  save();$('student').value='';render(first);
 };
 $('removeReports').onclick=()=>{
  if(!busy&&confirm('Διαγραφή όλων των αναφορών για '+group()+' / '+$('gameList').selectedOptions[0].text+' / '+($('student').value||'όλο το τμήμα')+' από τη συσκευή;')){
   for(const [k] of current)delete db[k];msg.textContent='Διαγράφηκαν οι επιλεγμένες αναφορές.';save();render();
  }
 };
 $('printReport').onclick=()=>{
  const closed=[...view.querySelectorAll('details:not([open])')];closed.forEach(d=>d.open=true);
  window.addEventListener('afterprint',()=>closed.forEach(d=>d.open=false),{once:true});window.print();
 };
 $('excel').onclick=()=>download('Quest-Analytics.xlsx',workbook({'Αναφορά':[['Τμήμα','Παιχνίδι','Επιλογή'],[group(),current[0][1][0].project,$('student').value||'Όλοι']],...sheets}),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
})(globalThis);
