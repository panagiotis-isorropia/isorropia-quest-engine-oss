// SPDX-License-Identifier: MPL-2.0
// This Source Code Form is subject to the Mozilla Public License, v. 2.0.
// If a copy of the MPL was not distributed with this file, obtain one at https://mozilla.org/MPL/2.0/.
'use strict';
const E=createQuestEngine(), $=id=>document.getElementById(id);
const labels={compound:'Συνδυαστική άσκηση',timeline:'Χρονογραμμή',match:'Αντιστοίχιση',assembly:'Συναρμολόγηση',...Object.fromEntries(Object.entries(E.kit).map(([k,v])=>[k,v[0]])),dialogue:'Διάλογος',discover:'Ανακάλυψη αντικειμένων',sequence:'Σωστή ακολουθία',place:'Τοποθέτηση αντικειμένων',number:'Αριθμητική απάντηση'};
const demo={version:1,title:'Δοκιμή βασικών μηχανισμών',subject:'Γεωγραφία & Μαθηματικά',language:'el',stages:[
{id:'intro',location:'Αναγνωστήριο',title:'Το μήνυμα',type:'dialogue',story:'Δοκιμή δραστηριότητας.',prompt:'Ακολούθησε τα ίχνη του εξερευνητή.',hints:[],attempts:3,feedback:'Ο χάρτης ανοίγει.'},
{id:'discover',theme:'coast',location:'Δωμάτιο του χάρτη',title:'Βρες τα στοιχεία',type:'discover',story:'Δοκιμή δραστηριότητας.',prompt:'Εντόπισε δύο εργαλεία που βοηθούν στον προσανατολισμό.',items:['Πυξίδα','Χάρτης','Κύπελλο','Κλειδί'],targets:['Πυξίδα','Χάρτης'],hints:['Ένα εργαλείο δείχνει τον βορρά.','Ένα αναπαριστά το έδαφος.'],attempts:3,feedback:'Έχεις ό,τι χρειάζεσαι για το ταξίδι.'},
{id:'sequence',location:'Γέφυρα',title:'Ο κύκλος του νερού',type:'sequence',story:'Δοκιμή δραστηριότητας.',prompt:'Διάλεξε τα στάδια ένα προς ένα.',items:['Εξάτμιση','Συμπύκνωση','Βροχόπτωση','Συλλογή'],hints:['Ο ήλιος θερμαίνει πρώτα το νερό.'],attempts:3,feedback:'Η γέφυρα ενεργοποιήθηκε!'},
{id:'place',location:'Αποθήκη',title:'Ταξινόμησε τα ευρήματα',type:'place',story:'Δοκιμή δραστηριότητας.',prompt:'Τοποθέτησε κάθε αντικείμενο στη σωστή κατηγορία.',pairs:[{item:'Βελανίδι',zone:'Φυσικό'},{item:'Γυάλινο βάζο',zone:'Κατασκευασμένο'},{item:'Βότσαλο',zone:'Φυσικό'}],hints:['Το γυαλί έχει υποστεί επεξεργασία από τον άνθρωπο.'],attempts:3,feedback:'Η αποθήκη τακτοποιήθηκε.'},
{id:'number',location:'Παρατηρητήριο',title:'Η απόσταση',type:'number',story:'Δοκιμή δραστηριότητας.',prompt:'Κάθε 1 cm αντιστοιχεί σε 2 km. Η διαδρομή έχει μήκος 6 cm. Πόσα χιλιόμετρα είναι;',answer:12,tolerance:0,hints:['Πολλαπλασίασε το μήκος στον χάρτη με 2.'],attempts:3,feedback:'Βρήκες το τελικό σημείο του χάρτη.'}]};
demo.plot='Τεχνικό παράδειγμα λειτουργιών του Engine.';
demo.ending='Η δοκιμή ολοκληρώθηκε.';
demo.cast=[{id:'guide',name:'Οδηγός',role:'Φύλακας του αρχείου'}];
demo.chapters=[{id:'port',name:'Το λιμάνι',intro:''},{id:'trail',name:'Το μονοπάτι',intro:''}];
demo.stages.forEach((s,i)=>s.chapter=i<2?'port':'trail');
demo.stages[0].speaker='guide';
demo.stages[4].lesson={grade:'Α΄ Γυμνασίου',unit:'Χάρτες',goal:'Υπολογίζω πραγματική απόσταση από κλίμακα',phase:'Ενδιάμεση',difficulty:'Μέτρια',bloom:'Εφαρμογή',rules:'3 | Αντιστροφή αναλογίας | Κάθε εκατοστό αντιστοιχεί σε δύο χιλιόμετρα. Πώς αλλάζει η απόσταση όσο μεγαλώνει η διαδρομή;',book:'Γεωλογία – Γεωγραφία Α΄ Γυμνασίου',chapter:'Α1',paragraph:'Α1.3 Η χρήση των χαρτών στην καθημερινή ζωή',url:'https://ebooks.edu.gr/ebooks/v/html/8547/2286/Geografia_A-Gymnasiou_html-empl/matA1_3.html',notes:'Σύγκρινε τις κλίμακες των δύο χαρτών της Πάρνηθας.'};
const key='isorropia-quest-oss-draft-v1';
let project=E.copy(demo),idx=0;
try{const p=JSON.parse(localStorage.getItem(key));if(p&&p.version===1&&Array.isArray(p.stages)&&p.stages.length&&p.stages.every(s=>s&&typeof s==='object'))project=p;}catch{}
function blank(){return {id:'stage-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7),location:'Νέα τοποθεσία',title:'Νέα αποστολή',type:'dialogue',story:'',prompt:'Συνέχισε την αποστολή.',hints:[],attempts:3,feedback:''};}
const lines=x=>String(x).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
const pairs=x=>lines(x).map(row=>{const [item,...rest]=row.split('|');return {item:item.trim(),zone:rest.join('|').trim()};});
function report(message){$('status').textContent=message;}
function persist(){try{localStorage.setItem(key,JSON.stringify(project));return true;}catch{return false;}}
function dirty(){const saved=persist();const errors=E.validate(project);report(errors.length?errors.join(' · '):(saved?'Το πρόχειρο αποθηκεύτηκε σε αυτή τη συσκευή.':'Η τοπική αποθήκευση δεν είναι διαθέσιμη. Κάνε λήψη του έργου.')+' Πάτησε «Ανανέωση προεπισκόπησης» για να δοκιμάσεις τις αλλαγές.');updateList();}
function el(tag,txt){let e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;return e;}
function updateList(){const list=$('stage-list');list.replaceChildren();project.stages.forEach((stage,i)=>{if(project.stages[i-1]?.chapter!==stage.chapter){
  const heading=el('li',project.chapters.find(c=>c.id===stage.chapter)?.name);heading.className='chapter-heading';list.append(heading);
}const li=el('li'),b=el('button',String(i+1).padStart(2,'0')+'  '+(stage.title||'Χωρίς τίτλο'));b.type='button';b.setAttribute('aria-current',String(i===idx));const detail=el('span',labels[stage.type]||stage.type);detail.className='stage-type';b.append(detail);b.onclick=()=>{idx=i;renderFields();updateList();};li.append(b);list.append(li);});$('up').disabled=project.stages[idx-1]?.chapter!==project.stages[idx].chapter;$('down').disabled=project.stages[idx+1]?.chapter!==project.stages[idx].chapter;$('remove').disabled=project.stages.length===1;$('stage-index').textContent=(idx+1)+' / '+project.stages.length;}
function field(parent,name,value,change,opt={}){
  const l=el('label',name);let input;
  if(opt.options){input=el('select');opt.options.forEach(([v,t])=>{const o=el('option',t);o.value=v;input.append(o);});}else input=el(opt.area?'textarea':'input');
  if(opt.type)input.type=opt.type;if(opt.min!==undefined)input.min=String(opt.min);if(opt.max!==undefined)input.max=String(opt.max);if(opt.step)input.step=opt.step;
  input.value=value??'';input.addEventListener(opt.options?'change':'input',()=>{change(input.value);dirty();});
  l.append(input);if(opt.note){const n=el('span',opt.note);n.className='field-note';l.append(n);}parent.append(l);return input;
}
function renderFields(){
  const s=project.stages[idx],f=$('fields');f.replaceChildren();
  field(f,'Τύπος δραστηριότητας',s.type,v=>{s.type=v;if(v==='compound')s.exercise??=newCompoundExercise();if(Object.hasOwn(E.kit,v))s.config=E.kit[v][2];if(v==='discover'){s.items??=['Αντικείμενο Α','Αντικείμενο Β'];s.targets??=[s.items[0]];}if(['sequence','timeline'].includes(v))s.items??=['Πρώτο','Δεύτερο'];if(['place','match','assembly'].includes(v))s.pairs??=[{item:'Α',zone:'Θέση 1'},{item:'Β',zone:'Θέση 2'}];if(v==='number'){s.answer??=0;s.tolerance??=0;}renderFields();},{options:Object.entries(labels)});
  field(f,'Κεφάλαιο',s.chapter,v=>{s.chapter=v;sortStages();},{options:project.chapters.map(c=>[c.id,c.name])});
  field(f,'Ομιλητής',s.speaker||'',v=>{s.speaker=v;renderFields();},{options:[['','Αφηγητής'],...project.cast.map(c=>[c.id,c.name])]});
  field(f,'Τίτλος αποστολής',s.title,v=>s.title=v);
  field(f,'Τοποθεσία',s.location,v=>s.location=v);
  field(f,'Ιστορία / διάλογος',s.story,v=>s.story=v,{area:true});
  field(f,'Οδηγία προς τον μαθητή',s.prompt,v=>s.prompt=v,{area:true});
  if(s.type==='discover'||['sequence','timeline'].includes(s.type))field(f,['sequence','timeline'].includes(s.type)?'Αντικείμενα στη σωστή σειρά':'Αντικείμενα προς επιλογή',(s.items||[]).join('\n'),v=>{s.items=lines(v);s.points=[];f.querySelector('.scene')?.parentElement.replaceChildren('Πάτησε Σχεδιασμός θέσεων για ανανέωση.');},{area:true,note:'Ένα αντικείμενο ανά γραμμή. Η εμφάνιση στο παιχνίδι ταξινομείται αλφαβητικά.'});
  if(s.type==='discover')field(f,'Σωστά αντικείμενα',(s.targets||[]).join('\n'),v=>s.targets=lines(v),{area:true,note:'Ίδια ακριβώς ονομασία με τα αντικείμενα.'});
  if(['place','match','assembly'].includes(s.type))field(f,'Αντικείμενο | Προορισμός',(s.pairs||[]).map(x=>x.item+' | '+x.zone).join('\n'),v=>s.pairs=pairs(v),{area:true,note:'Ένα ζεύγος ανά γραμμή, π.χ. Φύλλο | Φυτό.'});
  if(s.type==='compound')compoundEditor(f,s);
  if(Object.hasOwn(E.kit,s.type))field(f,E.kit[s.type][1],s.config,v=>s.config=v,s.type==='truth'?{options:[['Σωστό','Σωστό'],['Λάθος','Λάθος']]}:{area:true});
  if(s.type==='number'){
    field(f,'Σωστή αριθμητική τιμή',s.answer??'',v=>s.answer=v.trim()===''?null:Number(v),{type:'number',step:'any'});
    field(f,'Αποδεκτή απόκλιση',s.tolerance??'',v=>s.tolerance=v.trim()===''?null:Number(v),{type:'number',min:0,step:'any'});
  }
  if(s.type==='discover'||['sequence','timeline'].includes(s.type)){
    field(f,'Σκηνικό',s.theme||'none',v=>{s.theme=v;renderFields();},{options:[['none','Κάρτες'],['coast','Ακτή'],['forest','Δάσος'],['night','Νυχτερινή λίμνη']]});
    if((s.theme&&s.theme!=='none')||s.visual?.world||s.visual?.image){
      const adjust=el('button','Σχεδιασμός θέσεων');
      const area=el('div');
      adjust.onclick=()=>{
        area.replaceChildren();
        if(s.items.length<2||s.items.length>9){area.append('Χρειάζονται 2–9 αντικείμενα.');return;}
        area.append('Διάλεξε αριθμό και άγγιξε τη νέα του θέση. Οι αλλαγές αποθηκεύονται αυτόματα.');
        drawScene(area,s,[],dirty,true,{project});
      };
      f.append(adjust,area);adjust.click();
    }
  }
  field(f,'Υποδείξεις',(s.hints||[]).join('\n'),v=>s.hints=lines(v),{area:true,note:'Έως 3 υποδείξεις, μία ανά γραμμή.'});
  field(f,'Μέγιστες προσπάθειες',s.attempts,v=>s.attempts=v.trim()===''?null:Number(v),{type:'number',min:1,max:10});
  field(f,'Μήνυμα επιτυχίας',s.feedback,v=>s.feedback=v,{area:true});
  function section(title){
    const d=el('details');d.className='lesson';d.append(el('summary',title));f.append(d);return d;
  }
  function add(d,k,label,note,options){
    return field(d,label,s.lesson?.[k],v=>{(s.lesson??={})[k]=v.trim();},{
      note,area:['rules','error','notes','prior'].includes(k),
      options:options&&['',...options].map(x=>[x,x||'Χωρίς επιλογή'])});
  }
  if(s.type!=='dialogue'){
    const d=section('Μαθησιακός στόχος και αξιολόγηση');
    add(d,'grade','Τάξη');add(d,'unit','Διδακτική ενότητα');
    const goal=add(d,'goal','Μαθησιακός στόχος','Χρησιμοποίησε τον ίδιο στόχο σε διαφορετικό γρίφο για επανέλεγχο.');
    const list=el('datalist');list.id='goals';goal.setAttribute('list',list.id);d.append(list);
    for(const g of new Set(project.stages.map(t=>t.lesson?.goal).filter(Boolean))){const o=el('option');o.value=g;list.append(o);}
    add(d,'phase','Φάση',null,['Διαγνωστική','Ενδιάμεση','Τελική','Επανέλεγχος']);
    add(d,'prior','Προαπαιτούμενα');
    add(d,'difficulty','Δυσκολία',null,['Χαμηλή','Μέτρια','Υψηλή']);
    add(d,'bloom','Δεξιότητα Bloom',null,['Ανάκληση','Κατανόηση','Εφαρμογή','Ανάλυση','Αξιολόγηση','Δημιουργία']);
    if(s.type==='number')add(d,'alts','Εναλλακτικές σωστές τιμές','Χώρισε τις ισοδύναμες τιμές με ;');
    add(d,'error','Γενική βοήθεια σε λάθος');
    add(d,'rules','Ανατροφοδότηση ανά λάθος','Μία γραμμή ανά απάντηση. '+(['place','match','assembly'].includes(s.type)?'Αντικείμενο → Ζώνη':'Απάντηση')+' | Πιθανή παρανόηση | Μήνυμα μαθητή');
  }
  const b=section('Σχολικό βιβλίο και Ημερολόγιο');
  add(b,'book','Τίτλος βιβλίου και τάξη');add(b,'chapter','Κεφάλαιο βιβλίου');
  add(b,'paragraph','Παράγραφος');add(b,'pages','Σελίδες');
  add(b,'url','Σύνδεσμος θεωρίας','Επικόλλησε το HTTPS της συγκεκριμένης ενότητας.');
  add(b,'extra','Συμπληρωματικός σύνδεσμος');
  add(b,'notes','Σημείωση για τον μαθητή','Διαθέσιμη και εκτός σύνδεσης.');
  visualEditor().sceneEditor(f,s);
  adventureFields(f,s);
}
function preview(){
  const errors=E.validate(project);$('preview').replaceChildren();if(errors.length){const p=el('p',errors.join(' · '));p.className='field-error';$('preview').append(p);return;}
  mountQuestPlayer($('preview'),E.copy(project),E,{persist:false});
}
function renderAll(){initStory();storyPanels();['title','subject','language'].forEach(k=>$(k).value=project[k]|| (k==='language'?'el':''));updateList();renderFields();preview();}
['title','subject','language'].forEach(k=>$(k).addEventListener('input',()=>{project[k]=$(k).value;dirty();}));
$('refresh').onclick=preview;
$('add').onclick=()=>addMission(project.stages[idx].chapter);
$('up').onclick=()=>{if(idx>0){[project.stages[idx-1],project.stages[idx]]=[project.stages[idx],project.stages[idx-1]];idx--;dirty();}};
$('down').onclick=()=>{if(idx<project.stages.length-1){[project.stages[idx+1],project.stages[idx]]=[project.stages[idx],project.stages[idx+1]];idx++;dirty();}};
$('remove').onclick=()=>{if(project.stages.length>1&&confirm('Διαγραφή αυτής της αποστολής από το πρόχειρο;')){project.stages.splice(idx,1);idx=Math.min(idx,project.stages.length-1);renderFields();dirty();}};
$('new').onclick=()=>{if(confirm('Νέο έργο; Κάνε πρώτα λήψη του υπάρχοντος, αν θέλεις να το κρατήσεις.')){project={version:1,title:'Νέα περιπέτεια',subject:'',language:'el',stages:[blank()]};idx=0;renderAll();dirty();}};
$('import').onclick=()=>$('file').click();
$('file').onchange=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;try{if(file.size>8e6)throw Error('Μέγιστο μέγεθος 8 MB');const p=JSON.parse(await file.text()),errors=E.validate(p);if(errors.length)throw Error(errors.join(' · '));if(!confirm('Να αντικατασταθεί το τρέχον πρόχειρο;'))return;project=p;idx=0;renderAll();dirty();}catch(err){report('Αποτυχία εισαγωγής: '+err.message);}};
function download(name,data,type){const url=URL.createObjectURL(new Blob([data],{type})),a=el('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function basename(){return (project.title||'quest').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'')||'quest';}
$('save').onclick=()=>download(basename()+'.json',JSON.stringify(project,null,2),'application/json');
$('export').onclick=()=>{const errors=E.validate(project);if(errors.length){report('Διόρθωσε πριν την εξαγωγή: '+errors.join(' · '));return;}
  const safe=JSON.stringify(project).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
  const end='</'+'script>';
  const html='<!doctype html><html lang="el"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Quest</title><!-- Engine source: MPL-2.0. https://github.com/panagiotis-isorropia/isorropia-quest-engine-oss . User project data is separate and not licensed by this notice. --><style>'+QUEST_EXPORT_STYLE+'</style><body><main class="export-shell" id="game"></main><script>'+createQuestCompound.toString()+';const engine=('+createQuestEngine.toString()+')();'+getQuestArt.toString()+questVisual.toString()+drawScene.toString()+mountQuestExploration.toString()+renderQuestCompound.toString()+mountQuestPlayer.toString()+end+'<script>const project='+safe+';document.title=project.title;mountQuestPlayer(document.getElementById("game"),project,engine);'+end+'</body></html>';
  download(basename()+'.html',html,'text/html');report('Το αυτόνομο παιχνίδι εξήχθη. Δεν απαιτείται σύνδεση στο διαδίκτυο.');};
renderAll();report('Δοκιμαστικό έργο — μπορείς να το αλλάξεις ή να δημιουργήσεις νέο.');

$('playCurrent').onclick=()=>{const errors=E.validate(project);if(errors.length){report(errors.join(' · '));return;}mountQuestPlayer($('demoHost'),E.copy(project),E);$('playDemo').showModal();};
$('tryDemo').onclick=()=>{mountQuestPlayer($('demoHost'),lighthouse(),E);$('playDemo').showModal();};
$('backStudio').onclick=()=>$('playDemo').close();
$('template').onclick=()=>{if(confirm('Αντικατάσταση πρόχειρου με το πρότυπο του φάρου; Αποθήκευσε πρώτα το έργο σου.')){project=lighthouse();idx=0;renderAll();dirty();}};
$('playSignal').onclick=()=>{mountQuestPlayer($('demoHost'),signalQuest(),E);$('playDemo').showModal();};
$('editSignal').onclick=()=>{if(confirm('Αντικατάσταση πρόχειρου με το πρότυπο 15 γρίφων;')){project=signalQuest();idx=0;renderAll();dirty();}};

$('editCompound').onclick=()=>{if(confirm('Να φορτωθεί το πρότυπο κρούσης–ταλάντωσης; Κάνε πρώτα λήψη του πρόχειρου αν το χρειάζεσαι.')){project=compoundPhysicsQuest();idx=1;renderAll();dirty();}};
$('playCompound').onclick=()=>{mountQuestPlayer($('demoHost'),compoundPhysicsQuest(),E);$('playDemo').showModal();};
