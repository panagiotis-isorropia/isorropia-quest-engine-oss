// SPDX-License-Identifier: MPL-2.0
// This Source Code Form is subject to the Mozilla Public License, v. 2.0.
// If a copy of the MPL was not distributed with this file, obtain one at https://mozilla.org/MPL/2.0/.
function lighthouse(){
 const scene=(id,location,title,story,route,extra={})=>({id,location,title,story,route,type:'dialogue',prompt:'',hints:[],attempts:3,speaker:'n',chapter:'sea',...extra,prompt:extra.prompt||'Πώς θα συνεχίσεις;'});
 return illustrateQuest({version:1,adventure:true,title:'Δοκιμή διακλαδώσεων',subject:'Φυσική',language:'el',plot:'Τεχνικό παράδειγμα λειτουργιών του Engine.',cast:[{id:'n',name:'Οδηγός Α',role:'Μηχανικός του λιμανιού'}],chapters:[{id:'sea',name:'Η βάρδια της νύχτας',intro:''}],recipes:[{left:'Μπαταρία',right:'Λαμπτήρας',result:'Φανάρι'}],stages:[
 scene('dock','Προβλήτα','Το σήμα','Δοκιμή αλληλεπίδρασης.',{reward:'Μπαταρία',choices:[
 {text:'Κάλεσε τον φαροφύλακα',reply:'Η διαδρομή ξεκλειδώθηκε.',to:'tower'},
 {text:'Στείλε μήνυμα στη λέμβο',reply:'Η διαδρομή ξεκλειδώθηκε.',to:'boat'}]}),
 scene('wreck','Ναυάγιο','Κάτω από τα ξύλα','Δοκιμή αλληλεπίδρασης.',{after:'dock',reward:'Λαμπτήρας'},{type:'discover',theme:'coast',items:['Σχοινί','Λαμπτήρας','Κοχύλι'],targets:['Λαμπτήρας'],prompt:'Βρες το εξάρτημα που μετατρέπει ηλεκτρική ενέργεια σε φως.',hints:['Αναζήτησε το γυάλινο εξάρτημα.'],lesson:{goal:'Αναγνώριση μετατροπέα ενέργειας',phase:'Ενδιάμεση'}}),
 scene('cave','Σπηλιά','Η παλίρροια','Δοκιμή αλληλεπίδρασης.',{after:'wreck',side:true,hidden:true,reward:'Παλιό ημερολόγιο'},{type:'number',prompt:'Το κύμα κινείται με 2 m/s για 4 s. Πόσα μέτρα διανύει;',answer:8,tolerance:0,hints:['Πολλαπλασίασε ταχύτητα και χρόνο.'],feedback:'Το ημερολόγιο αποκαλύπτει την παλιά θαλάσσια διαδρομή.',lesson:{goal:'Υπολογισμός απόστασης',phase:'Διαγνωστική'}}),
 scene('tower','Πύργος','Η δέσμη','Δοκιμή αλληλεπίδρασης.',{need:'Φανάρι',hidden:true,end:'Δοκιμή ολοκληρώθηκε: δέσμη.'},{prompt:'Άναψε τον φάρο.'}),
 scene('boat','Όρμος','Η συνοδεία','Δοκιμή αλληλεπίδρασης.',{need:'Φανάρι',hidden:true,end:'Δοκιμή ολοκληρώθηκε: καμπάνα.'},{prompt:'Δώσε σήμα στο πλήρωμα.'})
 ]},true);
}
function adventureFields(f,s){
 const d=el('details');d.className='lesson';d.open=!!project.adventure;
 d.append(el('summary','Διαδρομές περιπέτειας'));f.append(d);
 const opts=[['','Όχι'],['yes','Ναι']];
 const refresh=()=>{dirty();renderFields();};
 field(d,'Ελεύθερος χάρτης για όλο το παιχνίδι',project.adventure?'yes':'',v=>{project.adventure=!!v;renderFields();},{options:opts});
 if(!project.adventure)return;
 const r=s.route||{};
 d.addEventListener('input',()=>{s.route=r;},true);d.addEventListener('change',()=>{s.route=r;},true);
 const stages=project.stages.filter(t=>t!==s).map(t=>[t.id,t.title+' · '+t.location]);
 d.append(el('p','Η πρώτη αποστολή είναι η αρχή. Χωρίς περιορισμό, οι υπόλοιπες είναι ανοιχτές. Οι προορισμοί διαλόγου απαιτούν την αντίστοιχη επιλογή.'));
 field(d,'Πρώτα ολοκλήρωση',r.after,v=>r.after=v,{options:[['','Καμία'],...stages]});
 field(d,'Απαραίτητο αντικείμενο',r.need,v=>r.need=v.trim());
 field(d,'Αντικείμενο που κερδίζει',r.reward,v=>r.reward=v.trim());
 field(d,'Κρυφή μέχρι να ανοίξει',r.hidden?'yes':'',v=>r.hidden=!!v,{options:opts});
 field(d,'Δευτερεύουσα αποστολή',r.side?'yes':'',v=>r.side=!!v,{options:opts});
 field(d,'Κατάληξη ιστορίας',r.end,v=>r.end=v.trim(),{area:true,note:'Άφησε κενό αν η ιστορία συνεχίζεται. Κάθε κατάληξη είναι προαιρετική έξοδος.'});
 function rows(list,title,keys,blank){
  d.append(el('h3',title));
  list.forEach((c,i)=>{
   const card=el('article');d.append(card);
   for(const [k,l] of keys)field(card,l,c[k],v=>c[k]=v.trim(),k==='to'?{options:[['','Επίλεξε'],...stages]}:{});
   const remove=el('button','Αφαίρεση '+(i+1));remove.onclick=()=>{list.splice(i,1);refresh();};card.append(remove);
  });
  const add=el('button','+ '+title);add.onclick=()=>{if('to' in blank){s.route=r;r.choices=list;}else project.recipes=list;list.push({...blank});refresh();};d.append(add);
 }
 if(s.type==='dialogue'||r.choices?.length)rows(r.choices||[],'Επιλογή διαλόγου',[['text','Λόγια μαθητή'],['reply','Απάντηση χαρακτήρα'],['to','Ξεκλείδωμα αποστολής']],{text:'',reply:'Η διαδρομή ξεκλειδώθηκε.',to:''});
 rows(project.recipes||[],'Συνδυασμός σακιδίου',[['left','Πρώτο αντικείμενο'],['right','Δεύτερο αντικείμενο'],['result','Δημιουργεί']],{left:'',right:'',result:''});
 const graph=el('div');graph.className='routes';d.append(graph);
 function draw(){
  graph.replaceChildren(el('h3','Διάγραμμα διαδρομών'));
  for(const [i,t] of project.stages.entries()){
   const q=t.route||{},name=id=>project.stages.find(x=>x.id===id)?.title||'…';
   const node=el('button',t.title+(q.end?' ⚑':''));
   node.onclick=()=>{idx=i;renderFields();updateList();};node.setAttribute('aria-current',String(t===s));graph.append(node);
   if(q.after||q.need)graph.append(el('small','↳ '+[q.after&&name(q.after),q.need].filter(Boolean).join(' + ')));
   for(const c of q.choices||[])graph.append(el('small',c.text+' → '+name(c.to)));
  }
 }
 d.oninput=draw;d.onchange=draw;draw();
}

function signalQuest(){
 const p={version:1,title:'Δοκιμή 15 τύπων γρίφων',language:'el',subject:'Διεπιστημονικό εργαστήριο',plot:'Τεχνικό παράδειγμα λειτουργιών του Engine.',ending:'Η δοκιμή ολοκληρώθηκε.',stages:[],cast:[],chapters:[]};
 function add(type,title,prompt,hint,extra={}){
  const n=p.stages.length;
  if(n%5===0)p.chapters.push({id:'c'+n,name:['Η αίθουσα ελέγχου','Η επισκευή','Η διάσωση'][n/5],intro:''});
  p.stages.push({id:'m'+n,title,type,location:'Σταθμός '+(n+1),chapter:p.chapters.at(-1).id,prompt,hints:[hint],story:'',attempts:3,feedback:'Το επόμενο αρχείο ξεκλείδωσε.',lesson:{goal:title,phase:'Ενδιάμεση'},...(E.kit[type]?{config:E.kit[type][2]}:{}),...extra});
 }
 add('discover','Έρευνα στην ακτή','Βρες το όργανο που δείχνει τον βορρά.','Ψάξε τη μαγνητική βελόνα.',{theme:'coast',items:['Σχοινί','Πυξίδα','Άγκυρα'],targets:['Πυξίδα']});
 add('geo','Το στίγμα','Πάτησε τη σημαδούρα στην τέταρτη στήλη και τη δεύτερη σειρά.','Η πρώτη στήλη είναι η Α.');
 add('cipher','Το σήμα','Χρησιμοποίησε το κλειδί για να διαβάσεις το μήνυμα.','Αντικατάστησε κάθε αριθμό με το γράμμα του.');
 add('timeline','Ημερολόγιο ασυρμάτου','Ανασύνθεσε τη σειρά των καταγραφών.','Άρχισε από την παλαιότερη ώρα.',{items:['09:10 Αναχώρηση','10:00 Ομίχλη','10:15 Σιωπή']});
 add('graph','Το τελευταίο ίχνος','Πότε σταμάτησε για πρώτη φορά να αυξάνεται η θέση; Επίλεξε την αρχή του οριζόντιου τμήματος.','Αναζήτησε δύο διαδοχικές ίσες θέσεις.');
 add('choice','Το αμπερόμετρο','Ποια μονάδα γράφει η κλίμακα της έντασης ρεύματος;','Έχει σύμβολο A.');
 add('truth','Η ασφάλεια','Με ανοικτό διακόπτη περνά ρεύμα στο απλό κύκλωμα.','Έλεγξε αν υπάρχει κλειστή διαδρομή.');
 add('match','Τα όργανα','Σύνδεσε κάθε όργανο με το μέγεθος που μετρά.','Το βολτόμετρο μετρά διαφορά δυναμικού.',{pairs:[{item:'Βολτόμετρο',zone:'Τάση'},{item:'Αμπερόμετρο',zone:'Ένταση'}]});
 add('assembly','Ο πομπός','Συναρμολόγησε τη διάταξη εκπομπής.','Η ενέργεια έρχεται από την μπαταρία.',{pairs:[{item:'Μπαταρία',zone:'Τροφοδοσία'},{item:'Μικρόφωνο',zone:'Είσοδος ήχου'},{item:'Κεραία',zone:'Εκπομπή'}]});
 add('lab','Ο ρυθμιστής','Ρύθμισε την τάση και την αντίσταση μέχρι το ρεύμα να γίνει 2 A.','Δοκίμασε τάση διπλάσια αριθμητικά από την αντίσταση.');
 add('place','Οι προμήθειες','Χώρισε τα υλικά πριν επιβιβαστείς.','Τα μέταλλα είναι αγωγοί.',{pairs:[{item:'Χαλκός',zone:'Αγωγός'},{item:'Γυαλί',zone:'Μονωτής'},{item:'Σίδηρος',zone:'Αγωγός'}]});
 add('gap','Το μήνυμα της ομάδας','Η μπαταρία αποθηκεύει χημική ___ .','Η λέξη αρχίζει από εν-.');
 add('number','Πορεία αναχαίτισης','Διανύεις 4 m κάθε δευτερόλεπτο για 30 s. Πόσα μέτρα θα καλύψεις;','Πολλαπλασίασε ταχύτητα και χρόνο.',{answer:120,tolerance:0});
 add('decision','Η κρίσιμη στιγμή','Το κύκλωμα του ασυρμάτου είναι έτοιμο. Πώς θα τον ενεργοποιήσεις;','Χρειάζεται συνεχής αγώγιμη διαδρομή.');
 add('open','Η αναφορά του μηχανικού','Εξήγησε γιατί δύο διαφορετικοί συνδυασμοί τάσης και αντίστασης μπορούν να δώσουν το ίδιο ρεύμα.','Σκέψου το πηλίκο V/R.',{config:'Αναφέρει σταθερό πηλίκο V/R και δύο έγκυρα παραδείγματα.'});
 return illustrateQuest(p,false);
}

function illustrateQuest(p,island){
 const worlds=island?['coast','coast','ancient','castle','coast']:['coast','coast','lab','lab','lab','lab','lab','lab','lab','lab','forest','lab','coast','space','coast'];
 const coords=[[18,20],[72,27],[20,65],[72,65],[45,88]];
 if(island){p.cast[0].look={mode:'portrait',portrait:1};p.cast.push({id:'keeper',name:'Φαροφύλακας',role:'Φύλακας του φάρου',look:{mode:'portrait',portrait:5}});p.stages[3].speaker='keeper';}
 else p.cast.push({id:'radio',name:'Οδηγός Β',role:'Οδηγός διάσωσης',look:{mode:'portrait',portrait:4}},{id:'prof',name:'Οδηγός Γ',role:'Υπεύθυνος εργαστηρίου',look:{mode:'portrait',portrait:2}});
 p.stages.forEach((s,i)=>{
  if(!island)s.speaker=i<5||i>11?'radio':'prof';
  s.visual={world:worlds[i],actor:[76,72],props:[]};
  if(island)s.visual.map=coords[i];
 });
 if(island)p.stages[1].visual.props.push({label:'Μυστική διαδρομή',icon:'door',x:20,y:80,to:'cave'});
 return p;
}
