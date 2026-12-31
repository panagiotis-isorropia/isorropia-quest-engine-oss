// SPDX-License-Identifier: MPL-2.0
// This Source Code Form is subject to the Mozilla Public License, v. 2.0.
// If a copy of the MPL was not distributed with this file, obtain one at https://mozilla.org/MPL/2.0/.
function newCompoundQuestion(id='q1'){
 return {id,title:'Νέο ερώτημα',prompt:'Συμπλήρωσε την εκφώνηση.',type:'number',answer:'1',unit:'',tolerance:0.01,relative:0,points:5,attempts:3,penalty:0,hintPenalty:0,depends:[],follow:false,hints:[],rules:[],goal:'',difficulty:'Μέτρια',feedback:'',book:'',section:'',url:'',rubric:'',options:['Επιλογή Α','Επιλογή Β']};
}
function newCompoundExercise(){
 return {intro:'Διάβασε τα δεδομένα και λύσε τα ερωτήματα στο χαρτί σου.',order:'ordered',parameters:[],questions:[newCompoundQuestion()],mechanism:{enabled:false,label:'Ενεργοποίησε τον μηχανισμό',success:'Ο μηχανισμός ενεργοποιήθηκε.',outputs:[]}};
}
function compoundPhysicsExercise(){
 const question=(id,title,prompt,answer,unit,depends,more={})=>({...newCompoundQuestion(id),title,prompt,answer,unit,depends,points:5,tolerance:.01,difficulty:'Υψηλή',book:'Φυσική Γ΄ Λυκείου',...more});
 return {
  intro:'Στο εργαστήριο υπάρχει οριζόντιο λείο δάπεδο. Σώμα μάζας m κινείται με ταχύτητα u προς ακίνητο σώμα μάζας M που ισορροπεί δεμένο σε ιδανικό οριζόντιο ελατήριο σταθεράς k. Τα σώματα συγκρούονται πλαστικά και το συσσωμάτωμα εκτελεί ΑΑΤ. Θεώρησε αμελητέα τη διάρκεια της κρούσης. Θετική φορά: η φορά της αρχικής ταχύτητας. Υπολόγισε στο χαρτί και ρύθμισε τον μηχανισμό ώστε να αντέχει τη μέγιστη μετατόπιση και δύναμη.',
  order:'ordered',
  parameters:[{id:'m',label:'Μάζα κινούμενου σώματος m',values:'1;2',unit:'kg'},{id:'M',label:'Μάζα σώματος M',values:'2;3',unit:'kg'},{id:'u',label:'Αρχική ταχύτητα u',values:'6;8;12',unit:'m/s'},{id:'k',label:'Σταθερά ελατηρίου k',values:'=25*(m+M)',unit:'N/m'}],
  questions:[
   question('v','Ταχύτητα αμέσως μετά την κρούση','Προσδιόρισε την ταχύτητα του συσσωματώματος αμέσως μετά την κρούση.','m*u/(m+M)','m/s',[],{goal:'Διατήρηση ορμής στην πλαστική κρούση',section:'§5.2 Κρούσεις – ορμή και κινητική ενέργεια',url:'https://ebooks.edu.gr/ebooks/v/html/8547/2728/Fysiki-G-Lykeiou-ThSp_html-apli/index5_2.html',hints:['Στη διάρκεια της κρούσης διατηρείται η συνολική ορμή του συστήματος.'],rules:[{answer:'u',code:'Αγνόηση δεύτερης μάζας',feedback:'Μετά την κρούση κινούνται και τα δύο σώματα μαζί.'},{answer:'m*u/M',code:'Λάθος μάζα συσσωματώματος',feedback:'Στην τελική ορμή πρέπει να χρησιμοποιήσεις τη συνολική μάζα.'}],feedback:'Καταχώριση ταχύτητας στο όργανο μέτρησης.'}),
   question('loss','Απώλεια κινητικής ενέργειας','Υπολόγισε πόση κινητική ενέργεια χάνεται κατά την πλαστική κρούση.','m*u^2/2-(m+M)*v^2/2','J',['v'],{goal:'Ενεργειακό ισοζύγιο κρούσης',section:'§5.2 Κρούσεις – ορμή και κινητική ενέργεια',url:'https://ebooks.edu.gr/ebooks/v/html/8547/2728/Fysiki-G-Lykeiou-ThSp_html-apli/index5_2.html',follow:true,tolerance:.08,hints:['Υπολόγισε χωριστά την κινητική ενέργεια πριν και αμέσως μετά.'],rules:[{answer:'0',code:'Σύγχυση ελαστικής και πλαστικής κρούσης',feedback:'Σε πλαστική κρούση δεν διατηρείται η κινητική ενέργεια.'},{answer:'(m+M)*v^2/2',code:'Τελική ενέργεια αντί απώλειας',feedback:'Ζητείται η διαφορά αρχικής και τελικής κινητικής ενέργειας.'}]}),
   question('A','Πλάτος ταλάντωσης','Η κρούση γίνεται στη θέση ισορροπίας. Υπολόγισε το πλάτος της ταλάντωσης του συσσωματώματος.','v/sqrt(k/(m+M))','m',['v'],{goal:'Σύνδεση κρούσης με απλή αρμονική ταλάντωση',section:'§1.3 Απλή αρμονική ταλάντωση',url:'https://ebooks.edu.gr/ebooks/v/html/8547/2728/Fysiki-G-Lykeiou-ThSp_html-apli/index1_3.html',follow:true,type:'setting',hints:['Στη θέση ισορροπίας έχει μέγιστη ταχύτητα.','Για το σύστημα ελατηρίου–μάζας ισχύει [[omega=sqrt(k/(m+M))]].'],rules:[{answer:'v',code:'Σύγχυση ταχύτητας και πλάτους',feedback:'Το πλάτος είναι μήκος. Σύνδεσε τη μέγιστη ταχύτητα με τη γωνιακή συχνότητα.'}]}),
   question('F','Μέγιστη δύναμη επαναφοράς','Υπολόγισε το μέτρο της μέγιστης δύναμης επαναφοράς.','k*A','N',['A'],{goal:'Νόμος επαναφοράς ΑΑΤ',section:'§1.3 Απλή αρμονική ταλάντωση',url:'https://ebooks.edu.gr/ebooks/v/html/8547/2728/Fysiki-G-Lykeiou-ThSp_html-apli/index1_3.html',follow:true,type:'setting',tolerance:.5,hints:['Η δύναμη επαναφοράς έχει μέγιστο μέτρο στις ακραίες θέσεις.'],rules:[{answer:'0',code:'Λάθος θέση μέγιστης δύναμης',feedback:'Στη θέση ισορροπίας η δύναμη μηδενίζεται. Εξέτασε την ακραία θέση.'}]})
  ],
  mechanism:{enabled:true,label:'Ενεργοποίησε τη διάταξη ασφαλείας',success:'Η διάταξη ρυθμίστηκε. Ο θάλαμος άνοιξε με ασφάλεια!',outputs:[{question:'A',label:'Μέγιστη διαδρομή'},{question:'F',label:'Όριο δύναμης'}]}
 };
}
function compoundPhysicsQuest(){
 const p={version:1,adventure:true,title:'Η διάταξη της ταλάντωσης',subject:'Φυσική Γ΄ Λυκείου',language:'el',plot:'Τεχνικό παράδειγμα σύνθετης άσκησης.',cast:[{id:'guide',name:'Μηχανικός',role:'Υπεύθυνος εργαστηρίου',look:{mode:'portrait',portrait:1}}],chapters:[{id:'c',name:'Το μηχανικό εργαστήριο',intro:''}],exploration:{enabled:true},stages:[
  {id:'intro',location:'Είσοδος',title:'Η βλάβη',type:'dialogue',story:'Δοκιμή μηχανισμού.',prompt:'Μίλησε στον μηχανικό.',speaker:'guide',chapter:'c',hints:[],attempts:3,route:{reward:'Αρχείο πειράματος'},visual:{world:'lab',map:[28,62],actor:[73,87],interaction:[73,72],actionLabel:'Μίλησε στον μηχανικό'}},
  {id:'exercise',location:'Θάλαμος δοκιμών',title:'Κρούση και ταλάντωση',type:'compound',story:'Δοκιμή μηχανισμού.',prompt:'Άνοιξε το αρχείο πειράματος.',chapter:'c',hints:[],attempts:3,exercise:compoundPhysicsExercise(),route:{after:'intro',need:'Αρχείο πειράματος',reward:'Κωδικός θαλάμου'},lesson:{grade:'Γ΄ Λυκείου',unit:'Κρούσεις και μηχανικές ταλαντώσεις',goal:'Συνδυαστική εφαρμογή',difficulty:'Υψηλή',phase:'Ενδιάμεση',bloom:'Ανάλυση'},visual:{world:'lab',map:[65,40],interaction:[75,52],actionLabel:'Χειρίσου τη διάταξη'}},
  {id:'end',location:'Κέντρο ελέγχου',title:'Ο θάλαμος άνοιξε',type:'dialogue',story:'Δοκιμή μηχανισμού.',prompt:'Ολοκλήρωσε την αποστολή.',speaker:'guide',chapter:'c',hints:[],attempts:3,route:{after:'exercise',need:'Κωδικός θαλάμου',end:'Ο θάλαμος άνοιξε. Η αποστολή ολοκληρώθηκε.'},visual:{world:'lab',map:[86,62],actor:[72,89],actionLabel:'Μίλησε στον μηχανικό'}}
 ]};return p;
}
function compoundEditor(host,s){
 const e=s.exercise??=newCompoundExercise(),d=el('details');d.open=true;d.className='compound-editor lesson';d.append(el('summary','Συνδυαστική άσκηση · Ερωτήματα και δεδομένα'));host.append(d);
 const box=el('div');d.append(box);
 const btn=(p,label,fn)=>{const b=el('button',label);b.type='button';b.onclick=fn;p.append(b);return b;};
 const arr=x=>String(x).split(/[;\n]/).map(s=>s.trim()).filter(Boolean);
 const lines=x=>String(x).split(/\n/).map(s=>s.trim()).filter(Boolean);
 const numericField=(p,label,value,fn,lo=0,hi=100,step='any')=>field(p,label,value,v=>fn(v.trim()===''?null:Number(v)),{type:'number',min:lo,max:hi,step});
 const boolField=(p,label,v,fn)=>field(p,label,v?'yes':'no',x=>fn(x==='yes'),{options:[['no','Όχι'],['yes','Ναι']]});
 const redraw=()=>{draw();dirty();};
 function image(p,owner){
  visualEditor().upload(p,'Εισαγωγή σχήματος PNG/JPG/WebP',x=>{owner.image=x;draw();});
  if(owner.image){const img=el('img');img.className='compound-image';img.src=owner.image;img.alt=owner.caption||'Σχήμα';p.append(img);btn(p,'Αφαίρεση σχήματος',()=>{delete owner.image;redraw();});}
  field(p,'Λεζάντα / περιγραφή σχήματος',owner.caption,v=>owner.caption=v);
 }
 function draw(){
  box.replaceChildren();field(box,'Κοινή εκφώνηση',e.intro,v=>e.intro=v,{area:true,note:'{m} εισάγει την τιμή παραμέτρου m. [[(a+b)/c]] εμφανίζει στοιχειοθετημένο τύπο. Γράψε εκτενή κείμενα, όχι μόνο μία ερώτηση.'});
  field(box,'Σειρά ερωτημάτων',e.order,v=>e.order=v,{options:[['ordered','Υποχρεωτική σειρά'],['free','Ελεύθερη σειρά με προαπαιτούμενα']]});
  image(box,e);
  const pd=el('details');pd.open=true;pd.append(el('summary','Παράμετροι και παραλλαγές'));box.append(pd);
  pd.append(el('p','Όνομα μεταβλητής με λατινικά γράμματα. Τιμές χωρισμένες με ; (π.χ. 2;3;4). Για εξαρτώμενη παράμετρο χρησιμοποίησε = και τύπο προηγούμενων μεταβλητών (π.χ. =25*(m+M)).'));
  for(const [i,p] of e.parameters.entries()){
   const card=el('div');card.className='compound-card';pd.append(card);
   field(card,'Μεταβλητή',p.id,v=>p.id=v);
   field(card,'Περιγραφή δεδομένου',p.label,v=>p.label=v);field(card,'Μονάδα',p.unit,v=>p.unit=v);field(card,'Τιμές ή τύπος',p.values,v=>p.values=v);
   btn(card,'Αφαίρεση παραμέτρου',()=>{e.parameters.splice(i,1);redraw();});
  }
  btn(pd,'+ Παράμετρος',()=>{let n=1;while(e.parameters.some(p=>p.id==='p'+n)||e.questions.some(q=>q.id==='p'+n))n++;e.parameters.push({id:'p'+n,label:'Δεδομένο '+n,values:'1;2;3',unit:''});redraw();}).disabled=e.parameters.length>=8;
  const qs=el('div');box.append(qs);
  for(const [i,q] of e.questions.entries()){
   const card=el('details');card.className='compound-card';card.open=i===0;card.append(el('summary',(i+1)+'. '+q.title+' · '+q.points+' μ.'));qs.append(card);
   field(card,'Αναγνωριστικό αποτελέσματος',q.id,v=>q.id=v,{note:'Με αυτό το όνομα χρησιμοποιείται η τιμή σε επόμενο τύπο. Αλλαγή ονόματος απαιτεί ενημέρωση των εξαρτήσεων.'});
   field(card,'Τίτλος ερωτήματος',q.title,v=>q.title=v);
   field(card,'Εκφώνηση ερωτήματος',q.prompt,v=>q.prompt=v,{area:true});
   field(card,'Τύπος απάντησης',q.type,v=>{q.type=v;if(v==='choice'){q.options??=['Επιλογή Α','Επιλογή Β'];q.answer=q.options[0];}if(v==='open')q.rubric||='Ελέγξτε την τεκμηρίωση.';if(['number','setting'].includes(v))q.answer='1';redraw();},{options:[['number','Αριθμητική τιμή / τύπος'],['setting','Ρύθμιση οργάνου'],['choice','Επιλογή'],['text','Λέξη ή σύντομη απάντηση'],['open','Ανάπτυξη / χειροκίνητη βαθμολόγηση']]});
   field(card,'Προαπαιτούμενα (αναγνωριστικά)',q.depends.join(';'),v=>q.depends=arr(v),{note:'Διαθέσιμα: '+e.questions.slice(0,i).map(x=>x.id).join(', ')});
   if(E.compound.isNumeric(q)){
    field(card,'Τύπος σωστής απάντησης',q.answer,v=>q.answer=v,{note:'Αριθμός ή τύπος π.χ. m*u/(m+M), sqrt(k/m), q1^2. Επιτρέπονται + − * / ^, sqrt, abs, sin, cos, tan, ln, log, exp κ.ά. Γωνίες σε rad.'});
    field(card,'Μονάδα απάντησης',q.unit,v=>q.unit=v);
    numericField(card,'Απόλυτη ανοχή',q.tolerance,v=>q.tolerance=v,0,1e50);
    numericField(card,'Σχετική ανοχή (%)',q.relative,v=>q.relative=v);
    boolField(card,'Χρήση της αποδεκτής τιμής που έδωσε ο μαθητής',q.follow,v=>q.follow=v);
   }else if(q.type==='choice'){
    field(card,'Επιλογές (μία ανά γραμμή)',q.options.join('\n'),v=>q.options=lines(v),{area:true});
    field(card,'Σωστή επιλογή (ακριβές κείμενο)',q.answer,v=>q.answer=v);
   }else if(q.type==='text')field(card,'Δεκτές απαντήσεις (χωρισμένες με ;)',q.answer,v=>q.answer=v,{area:true});
   else field(card,'Κριτήρια χειροκίνητης βαθμολόγησης',q.rubric,v=>q.rubric=v,{area:true});
   numericField(card,'Μονάδες βαθμολόγησης',q.points,v=>q.points=v);
   numericField(card,'Προσπάθειες ανά κύκλο',q.attempts,v=>q.attempts=v,1,10,'1');
   numericField(card,'Ποινή ανά λάθος (% της αξίας)',q.penalty,v=>q.penalty=v);
   numericField(card,'Ποινή ανά υπόδειξη (% της αξίας)',q.hintPenalty,v=>q.hintPenalty=v);
   field(card,'Υποδείξεις (μία ανά γραμμή, έως 3)',q.hints.join('\n'),v=>q.hints=lines(v),{area:true});
   field(card,'Λάθος απάντηση ή τύπος | Παρανόηση | Ανατροφοδότηση',q.rules.map(r=>[r.answer,r.code,r.feedback].join(' | ')).join('\n'),v=>q.rules=lines(v).map(l=>{const [answer,code,...more]=l.split('|');return {answer:(answer||'').trim(),code:(code||'').trim(),feedback:more.join('|').trim()};}),{area:true,note:'Για αριθμητικές απαντήσεις μπορείς να ορίσεις τύπους αναμενόμενων λαθών.'});
   field(card,'Ανατροφοδότηση επιτυχίας',q.feedback,v=>q.feedback=v,{area:true});
   field(card,'Μαθησιακός στόχος',q.goal,v=>q.goal=v);
   field(card,'Δυσκολία',q.difficulty,v=>q.difficulty=v,{options:['Χαμηλή','Μέτρια','Υψηλή','Πολύ υψηλή'].map(x=>[x,x])});
   field(card,'Σχολικό βιβλίο',q.book,v=>q.book=v);
   field(card,'Κεφάλαιο / παράγραφος / σελίδα',q.section,v=>q.section=v);
   field(card,'Σύνδεσμος θεωρίας HTTPS',q.url,v=>q.url=v);
   image(card,q);
   const actions=el('div');actions.className='compound-actions';card.append(actions);
   btn(actions,'↑',()=>{[e.questions[i-1],e.questions[i]]=[e.questions[i],e.questions[i-1]];redraw();}).disabled=i===0;
   btn(actions,'↓',()=>{[e.questions[i+1],e.questions[i]]=[e.questions[i],e.questions[i+1]];redraw();}).disabled=i===e.questions.length-1;
   btn(actions,'Αφαίρεση ερωτήματος',()=>{if(confirm('Να αφαιρεθεί το ερώτημα;')){e.questions.splice(i,1);redraw();}}).disabled=e.questions.length<=1;
  }
  btn(qs,'+ Ερώτημα',()=>{let n=1;while(e.questions.some(q=>q.id==='q'+n)||e.parameters.some(p=>p.id==='q'+n))n++;e.questions.push(newCompoundQuestion('q'+n));redraw();qs.lastElementChild?.previousElementSibling?.setAttribute('open','');}).disabled=e.questions.length>=24;
  const m=e.mechanism??={enabled:false,label:'Ενεργοποίηση',success:'Επιτυχία',outputs:[]},me=el('details');me.open=!!m.enabled;me.append(el('summary','Μετατροπή λύσης σε ενέργεια παιχνιδιού'));box.append(me);
  boolField(me,'Απαιτείται ρύθμιση μηχανισμού για ολοκλήρωση',m.enabled,v=>{m.enabled=v;redraw();});
  if(m.enabled){
   field(me,'Ενέργεια ενεργοποίησης',m.label,v=>m.label=v);field(me,'Συνέπεια επιτυχίας',m.success,v=>m.success=v,{area:true});
   me.append(el('p','Δήλωσε ποια αριθμητικά αποτελέσματα θα περάσει ο μαθητής στον μηχανισμό. Η αποστολή ξεκλειδώνει όταν οι ρυθμίσεις συμφωνούν. Η ανταμοιβή και οι επόμενες τοποθεσίες ορίζονται στις «Διαδρομές περιπέτειας».'));
   for(const [i,o] of m.outputs.entries()){
    field(me,'Αποτέλεσμα',o.question,v=>o.question=v,{options:[['','Επίλεξε'],...e.questions.filter(E.compound.isNumeric).map(x=>[x.id,x.title])]});
    field(me,'Όνομα ρύθμισης',o.label,v=>o.label=v);btn(me,'Αφαίρεση ρύθμισης',()=>{m.outputs.splice(i,1);redraw();});
   }
   btn(me,'+ Ρύθμιση μηχανισμού',()=>{m.outputs.push({question:e.questions.find(E.compound.isNumeric)?.id||'',label:'Ρύθμιση'});redraw();}).disabled=m.outputs.length>=8;
  }
  const check=el('p');check.setAttribute('role','status');
  btn(box,'Έλεγχος τύπων και παραλλαγών',()=>{const errors=E.compound.check(s);if(errors.length){check.textContent=errors.join(' · ');return;}const v=E.compound.variant(s,42),a=E.compound.expected(s,42);check.textContent='✓ '+v.total+' έγκυροι συνδυασμοί. Δοκιμή παραλλαγής '+v.index+': '+Object.entries(v.values).map(([k,x])=>k+'='+E.compound.fmt(x)).join(', ')+' · Αναμενόμενα: '+Object.entries(a).map(([k,x])=>k+'='+E.compound.fmt(x)).join(', ');});
  box.append(check);
  btn(box,'Φόρτωση προτύπου κρούσης–ταλάντωσης',()=>{if(confirm('Να αντικατασταθεί μόνο η σύνθετη άσκηση;')){s.exercise=compoundPhysicsExercise();renderFields();dirty();}});
 }
 draw();
}
