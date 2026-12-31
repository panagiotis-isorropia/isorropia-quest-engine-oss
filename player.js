// SPDX-License-Identifier: MPL-2.0
// This Source Code Form is subject to the Mozilla Public License, v. 2.0.
// If a copy of the MPL was not distributed with this file, obtain one at https://mozilla.org/MPL/2.0/.
function drawScene(parent,s,used,onPick,edit=false,context){
  const scene=s.visual&&context?questVisual().stageScene(s,context.project,context.visit,context.gate,edit):document.createElement('div'),legend=document.createElement('div');
  scene.classList.add('scene',s.theme||'none');if(s.visual?.world||s.visual?.image)scene.classList.add('illustrated');
  legend.className='legend';
  const names=[...s.items].sort((a,b)=>a.localeCompare(b,'el'));
  const pins=[],keys=[];
  let active=0;
  function refresh(){
    const defaults=names.map((_,i)=>[16+34*(i%3),17+32*Math.floor(i/3)]);
    const positions=names.map((_,i)=>s.points?.[i]||defaults[i]);
    const conflict=positions.some(([x,y],i)=>positions.slice(i+1).some(([a,b])=>Math.abs(x-a)<24&&Math.abs(y-b)<18));
    names.forEach((name,i)=>{
      const [x,y]=(conflict?defaults:positions)[i];
      pins[i].style.left=x+'%'; pins[i].style.top=y+'%';
      for(const b of [pins[i],keys[i]]){
        if(edit)b.setAttribute('aria-pressed',String(i===active));
        b.disabled=used.includes(name);
      }
      pins[i].textContent=used.includes(name)?'✓':i+1;
    });
  }
  names.forEach((name,i)=>{
    const pin=document.createElement('button'),key=document.createElement('button');
    pin.className='pin';pin.setAttribute('aria-label','Σημείο '+(i+1)+' · '+name);
    key.textContent=(i+1)+' · '+name;
    pin.onclick=key.onclick=e=>{e.stopPropagation();if(edit){active=i;refresh();}else onPick(name);};
    pins.push(pin);keys.push(key);scene.append(pin);legend.append(key);
  });
  if(edit)scene.onclick=e=>{
    const rect=scene.getBoundingClientRect();
    const clamp=n=>Math.min(88,Math.max(12,Math.round(n*100)));
    const point=[clamp((e.clientX-rect.left)/rect.width),clamp((e.clientY-rect.top)/rect.height)];
    const occupied=names.some((_,i)=>{
      const [x,y]=s.points?.[i]||[16+34*(i%3),17+32*Math.floor(i/3)];
      return i!==active&&Math.abs(point[0]-x)<24&&Math.abs(point[1]-y)<18;
    });
    if(occupied){alert('Τα σημεία είναι πολύ κοντά. Διάλεξε άλλη θέση.');return;}
    s.points??=[];s.points[active]=point;
    refresh();onPick();
  };
  refresh();parent.append(scene,legend);
}
/* A keyboard-accessible game player. No network, accounts or student IDs. */
function mountQuestPlayer(host,project,engine,{persist=true}={}){
  let storage;try{storage=window.localStorage;}catch{}
  const explorationSession={view:'scene',panel:'',positions:{},hero:0,costume:0};
  const selectedParts={};
  let state=persist?engine.load(project,storage):engine.initial(project),selected=null;
  const make=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x;};
  function button(label,fn,cls='quest-button'){const b=make('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;}
  let since=performance.now(),saved=true;
  function record(a){
    const now=performance.now();
    state=engine.action(project,state,{...a,ms:now-since});since=now;
    if(persist)saved=engine.save(project,state,storage);
  }
  function scrollToCompound(){requestAnimationFrame(()=>{const target=host.querySelector('.compound-machine')||host.querySelector('.compound-part');if(target)target.scrollIntoView({block:'start',behavior:'instant'});});}
  function send(a){record(a);if(a.type==='compoundAnswer'){const s=project.stages[state.stage],r=engine.compound.result(engine.compound.get(state,s),a.question);if(['correct','pending'].includes(r.status))delete selectedParts[s.id];}if(project.exploration?.enabled){if(a.type==='visit'||a.type==='next'){explorationSession.panel='';explorationSession.view='scene';}if(a.type==='restart')explorationSession.panel='';}render();if(['compoundAnswer','compoundHint','compoundRetry','compoundActivate'].includes(a.type))scrollToCompound();}
  function resetAdventure(){state=engine.initial(project);selected=null;since=performance.now();Object.assign(explorationSession,{view:'scene',panel:'',positions:{}});if(persist)saved=engine.save(project,state,storage);render();}
  function display(wrap){if(project.exploration?.enabled)mountQuestExploration(host,project,state,engine,wrap,send,explorationSession,render,resetAdventure);else host.append(wrap);}
  function puzzle(board,s){
    const type=s.type,a=engine.data(s),box=make('div','mini');
    board.append(box);
    const submit=value=>send({type:'puzzle',value});
    const pick=(text,value=text)=>button(text,()=>submit(value),'quest-object');
    if(['choice','truth','decision'].includes(type)){
      const options=type==='truth'?['Σωστό','Λάθος']:type==='decision'?a.map(x=>x.split('|')[0].trim()):a;
      for(const x of displayOrder(options))box.append(pick(x));
    }else if(type==='geo'){
      const grid=make('div','seaGrid');
      grid.append(make('span'));
      for(const c of 'ΑΒΓΔΕ')grid.append(make('strong','',c));
      for(let i=1;i<=5;i++){
        grid.append(make('strong','',i));
        for(const c of 'ΑΒΓΔΕ'){
          const b=pick('◆',c+i);
          b.setAttribute('aria-label',c+i);grid.append(b);
        }
      }
      box.append(grid);
    }else if(type==='graph'){
      const y=a[2].split(/\s+/).map(Number),lo=Math.min(...y,0),hi=Math.max(...y,0);
      const canvas=make('canvas');canvas.width=700;canvas.height=420;const ctx=canvas.getContext('2d');
      box.append(make('strong','',a[1]+' / '+a[0]),canvas);
      const X=i=>80+560*i/(y.length-1),Y=v=>330-270*(v-lo)/(hi-lo);
      function paint(index){
        ctx.clearRect(0,0,700,420);ctx.font='24px sans-serif';ctx.fillStyle='#15394b';ctx.textAlign='center';
        for(const v of [hi,lo,...(lo<0&&hi>0?[0]:[])]){
          ctx.fillText(v,39,Y(v)+8);ctx.strokeStyle='#9bb7be';ctx.beginPath();ctx.moveTo(80,Y(v));ctx.lineTo(640,Y(v));ctx.stroke();
        }
        ctx.lineWidth=5;ctx.strokeStyle='#137e7c';ctx.beginPath();y.forEach((v,i)=>ctx.lineTo(X(i),Y(v)));ctx.stroke();
        y.forEach((v,i)=>{ctx.beginPath();ctx.fillStyle=i===index?'#bd4b0d':'#15394b';ctx.arc(X(i),Y(v),i===index?14:7,0,Math.PI*2);ctx.fill();ctx.fillText(i,X(i),380);});
      }
      const slider=make('input'),readout=make('output');
      slider.type='range';slider.min=0;slider.max=y.length-1;slider.value=0;slider.setAttribute('aria-label',a[0]);
      slider.oninput=()=>{paint(+slider.value);readout.textContent=a[0]+' = '+slider.value+' · '+a[1]+' = '+y[slider.value];};
      canvas.onclick=e=>{slider.value=Math.round((e.offsetX*700/canvas.clientWidth-80)*(y.length-1)/560);slider.oninput();};
      slider.oninput();box.append(slider,readout,button('Κλείδωσε το σημείο',()=>submit(slider.value)));
    }else if(type==='lab'){
      const gauge=make('div','meter'),out=make('output');
      const station=make('div','ex-circuit');
      if(project.exploration?.enabled){
        const battery=make('span','ex-battery','+  −'),lamp=make('span','ex-lamp','✦'),resistor=make('span','ex-resistor','Ω');
        station.append(battery,lamp,resistor,make('span','ex-circuit-label','Κύκλωμα πομπού'));
        station.setAttribute('aria-label','Οπτικό κύκλωμα: πηγή, λαμπτήρας, αντίσταση');
        box.append(station);
      }
      box.append(make('strong','','Στόχος · '+s.config+' A'),gauge,out);
      const controls=['Τάση (V)','Αντίσταση (Ω)'].map((name,i)=>{
        const label=make('label','',name),input=make('input');
        input.type='range';input.min=1;input.max=12;input.value=i?4:1;label.append(input);box.append(label);return input;
      });
      const [u,r]=controls;
      function update(){
        const current=u.value/r.value;
        out.textContent=u.value+' V / '+r.value+' Ω = '+Number(current.toFixed(5))+' A';
        gauge.style.setProperty('--level',100*current/12+'%');station.style.setProperty('--glow',String(Math.min(1,current/4)));
      }
      u.oninput=r.oninput=update;update();
      box.append(button('Δοκιμή κυκλώματος',()=>submit(u.value+'/'+r.value)));
    }else{
      if(type==='cipher'){
        const chars=[...engine.clean(s.config)],alphabet=[...new Set(chars.filter(c=>c!==' '))].sort();
        box.append(make('strong','symbols',chars.map(c=>c===' '?' / ':alphabet.indexOf(c)+1).join(' · ')),make('p','',alphabet.map((x,i)=>(i+1)+' = '+x).join('   ')));
      }
      const input=make(type==='open'?'textarea':'input');input.maxLength=2000;
      input.placeholder=type==='open'?'Εξήγησε τη σκέψη σου χωρίς προσωπικά στοιχεία':'Η απάντησή σου';
      input.setAttribute('aria-label',input.placeholder);
      const b=button('Καταχώριση',()=>submit(input.value.trim()));b.disabled=true;input.oninput=()=>b.disabled=!input.value.trim();
      box.append(input,b);
    }
  }
  function world(wrap){
    const map=make('details','atlas'),bag=make('details','satchel');
    map.open=showMap;bag.open=showBag;
    map.ontoggle=()=>{if(map.isConnected)showMap=map.open;};
    bag.ontoggle=()=>{if(bag.isConnected)showBag=bag.open;};
    map.append(make('summary','','Χάρτης · '+state.completed+' / '+project.stages.length));
    const land=make('div','islands');
    const illustrated=project.stages.some(t=>t.visual?.map)&&project.stages.length<=15;
    if(illustrated){land.classList.add('illustrated-map');land.style.backgroundImage='url("'+getQuestArt().map+'")';}

    project.stages.forEach((t,i)=>{
      const lock=engine.gate(project,state,t);
      if(lock&&t.route?.hidden)return;
      const b=button((state.done.includes(t.id)?'✓ ':lock?'🔒 ':i===state.stage?'◆ ':'')+t.location,()=>{showMap=false;selected=null;send({type:'visit',index:i});},'islet');
      b.append(make('small','',lock||((t.route?.side?'Προαιρετική':'Κύρια')+' · '+t.title)));
      b.disabled=!!lock;b.setAttribute('aria-current',String(i===state.stage));
      if(illustrated){const pos=t.visual?.map||[15+(i%3)*35,18+(Math.floor(i/3)%5)*16];b.style.left=pos[0]+'%';b.style.top=pos[1]+'%';}
      land.append(b);
    });
    map.append(land);
    bag.append(make('summary','','Σακίδιο · '+state.bag.length));
    let active=null;
    const hint=make('p','',state.bag.length?'Διάλεξε δύο αντικείμενα για συνδυασμό.':'Δεν έχεις βρει ακόμη αντικείμενα.');
    bag.append(hint);
    for(const item of state.bag){
      const b=button(item,()=>{
        if(!active){active=item;b.setAttribute('aria-pressed','true');hint.textContent=item+' + …';}
        else {showBag=true;send({type:'mix',left:active,right:item});}
      },'quest-object');bag.append(b);
    }
    if(state.message)bag.append(make('p','',state.message));
    wrap.append(map,bag);
  }
  let showMap=false,showBag=false;
  function journal(wrap){
    if(!saved)wrap.append(make('p','','Η τοπική αποθήκευση απέτυχε. Κατέβασε την πρόοδο πριν κλείσεις.'));
    const d=make('details','lesson');
    d.append(make('summary','','Ημερολόγιο Ανακαλύψεων'));
    let found=false;
    if(project.adventure)for(const text of [...state.log].reverse()){found=true;d.append(make('p','',text));}
    for(const s of project.stages.filter((x,i)=>project.adventure?state.visited.includes(x.id):i<=state.stage).reverse()){
      const l=s.lesson||{};
      if(!(l.goal||l.book||l.notes||l.url||l.extra||l.chapter||l.paragraph||l.pages))continue;
      found=true;
      const article=make('article');
      article.append(make('strong','',s.title),make('p','',[l.goal,l.book,l.chapter,l.paragraph,l.pages&&'σ. '+l.pages,l.notes].filter(Boolean).join(' · ')));
      for(const key of ['url','extra']){
        if(!engine.safeLink(l[key]))continue;
        const link=make('a','',(key==='url'?'Μελέτησε τη θεωρία':'Επιπλέον υλικό')+' ↗ '+new URL(l[key]).hostname);
        link.href=l[key];link.target='_blank';link.rel='noopener noreferrer';
        link.onclick=()=>{record({type:'resource',key,resourceId:s.id});};
        article.append(link);
      }
      d.append(article);
    }
    if(!found)d.append(make('p','','Δεν υπάρχουν ακόμη σημειώσεις.'));
    d.append(make('small','','Οι εξωτερικοί σύνδεσμοι χρειάζονται σύνδεση. Το παιχνίδι καταγράφει το πάτημα τοπικά.'));
    wrap.append(d);
    const rows=engine.report(project,state);
    if(!rows.length)return;
    const out=make('details','lesson');
    out.append(make('summary','','Η πρόοδός μου'));
    for(const r of rows)out.append(make('article','',[r.title,r.parts&&('Αυτόματοι βαθμοί '+r.parts.filter(p=>p.type!=='open').reduce((n,p)=>n+p.points,0)+'/'+r.parts.filter(p=>p.type!=='open').reduce((n,p)=>n+p.max,0)+(r.parts.some(p=>p.status==='pending')?' · Εκκρεμεί χειροκίνητη αξιολόγηση':'')),r.goal,r.phase,r.type==='open'?'Χειροκίνητη αξιολόγηση':r.solved?(r.firstTry?'Με την πρώτη':'Με επανάληψη'):'Σε εξέλιξη',r.type!=='open'&&r.solved&&(r.independent?'Χωρίς υπόδειξη ή σύνδεσμο':'Με υποστήριξη'),'Λάθη '+r.errors,'Υποδείξεις '+r.hints,'Πατήματα συνδέσμων '+r.allLinks].filter(Boolean).join(' · ')));
    for(const [i,r] of rows.entries()){
      if(r.phase!=='Επανέλεγχος'||!r.solved)continue;
      const prev=rows.slice(0,i).reverse().find(x=>x.goal===r.goal&&x.solved);
      if(prev)out.append(make('p','',r.goal+' · Από «'+prev.title+'» σε «'+r.title+'» · Λάθη '+prev.errors+' → '+r.errors+' · Υποδείξεις '+prev.hints+' → '+r.hints+' · Σύνδεσμοι πριν τη λύση '+prev.links+' → '+r.links));
    }
    const code=make('input');code.placeholder='Κωδικός μαθητή';code.maxLength=24;code.setAttribute('aria-label',code.placeholder);
    const msg=make('p');msg.setAttribute('role','status');
    async function share(){
      if(!code.value.trim()){msg.textContent='Γράψε τον κωδικό που σου έδωσε ο καθηγητής.';return;}
      const data=JSON.stringify({version:'0.10',ending:state.finale,journey:state.log,project:project.title,subject:project.subject,game:engine.storageKey(project),code:code.value.trim(),completed:state.completed,total:project.stages.length,rows:engine.report(project,state)},null,2);
      const file=new File([data],'quest-progress.json',{type:'application/json'});
      try{if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file]});return;}}catch(e){if(e.name==='AbortError')return;}
      const a=make('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
      msg.textContent='Επισύναψε το quest-progress.json σε μήνυμα προς τον καθηγητή.';
    }
    out.append(make('p','','Χρησιμοποίησε κωδικό, χωρίς όνομα. Το αρχείο περιλαμβάνει απαντήσεις, χρόνους, υποδείξεις και πατήματα συνδέσμων.'),code,button('Κοινοποίηση ή λήψη προόδου',share),msg);
    wrap.append(out);
  }
  const V=questVisual();
  const displayOrder=items=>[...items].sort((a,b)=>a.localeCompare(b,'el'));
  function render(){
    host.replaceChildren();let wrap=make('section','quest-player'),top=make('div','quest-top');
    top.append(make('strong','quest-title',project.title),button('Νέο παιχνίδι',()=>{if(confirm('Διαγραφή προόδου και ιστορικού;')){state=engine.initial(project);selected=null;since=performance.now();if(persist)saved=engine.save(project,state,storage);render();}},'quest-secondary'));wrap.append(top);
    const progress=make('progress');progress.max=project.stages.length;progress.value=state.completed;progress.setAttribute('aria-label','Πρόοδος');wrap.append(progress);
    if(state.status==='finished'){if(state.finale||project.ending)wrap.append(make('p','prose',state.finale||project.ending));wrap.append(make('h2','', 'Η περιπέτεια ολοκληρώθηκε!'),make('p','',project.adventure?'Ολοκλήρωσες '+state.completed+' αποστολές στη δική σου διαδρομή.':state.completed+' / '+project.stages.length+' αποστολές'));journal(wrap);display(wrap);return;}
    const s=project.stages[state.stage];
    if(project.adventure)world(wrap);
    const chapter=project.chapters?.find(c=>c.id===s.chapter);
    if(!state.stage&&project.plot)wrap.append(make('p','prose',project.plot));
    if(chapter){
      wrap.append(make('h3','',chapter.name));
      if(chapter.intro&&project.stages[state.stage-1]?.chapter!==s.chapter)wrap.append(make('p','prose',chapter.intro));
    }
    wrap.append(make('div','quest-location',s.location+' · '+(state.stage+1)+'/'+project.stages.length),make('h2','',s.title));
    const speaker=project.cast?.find(c=>c.id===s.speaker);
    if(speaker){
      const voice=make('div','voice');if(speaker.look){const face=V.person(speaker);if(face){face.classList.add('voice-face');voice.append(face);}}voice.append(make('strong','',speaker.name),make('small','',speaker.role||''));wrap.append(voice);
    }
    const visualContext={project,visit:t=>{selected=null;send({type:'visit',index:project.stages.indexOf(t)});},gate:t=>project.adventure?engine.gate(project,state,t):'Μη διαθέσιμη διαδρομή'};
    const scenePuzzle=(s.type==='discover'||(['sequence','timeline'].includes(s.type)&&s.theme&&s.theme!=='none'))&&s.items?.length<=9;
    if(s.visual&&(s.visual.world||s.visual.image)&&(!scenePuzzle||state.status!=='playing'))wrap.append(V.stageScene(s,project,visualContext.visit,visualContext.gate));
    wrap.append(make('p','quest-narrative',s.story||''),make('p','quest-prompt',s.prompt));
    const board=make('div','quest-board');
    if(state.status==='playing'){
      if(s.type==='compound')renderQuestCompound(board,s,state,engine,send,selectedParts[s.id],id=>{selectedParts[s.id]=id;render();scrollToCompound();});
      else if(Object.hasOwn(engine.kit,s.type))puzzle(board,s);
      else if(project.adventure&&s.type==='dialogue'&&s.route?.choices?.length){
        s.route.choices.forEach((c,index)=>board.append(button(c.text,()=>send({type:'choose',index}))));
      }else if(s.type==='dialogue')board.append(button('Συνέχεια',()=>send({type:'continue'})));
      if(s.type==='discover'||['sequence','timeline'].includes(s.type)){
        const used=s.type==='discover'?state.found:state.chosen;
        if(['sequence','timeline'].includes(s.type))board.append(make('div','quest-sequence',used.length?used.join(' → '):'Η σειρά σου είναι ακόμη κενή.'));
        if((s.theme&&s.theme!=='none')||(s.type==='discover'&&s.visual&&(s.visual.world||s.visual.image)&&s.items.length<=9))drawScene(board,s,used,value=>send({type:'pick',value}),false,visualContext);
        else {
        const grid=make('div','quest-objects');
        (s.type==='timeline'?[...s.items].reverse():displayOrder(s.items)).forEach(item=>{const b=button(item,()=>send({type:'pick',value:item}),'quest-object');b.disabled=used.includes(item);if(b.disabled)b.textContent='✓ '+item;grid.append(b);});board.append(grid);
        }
      }
      if(['place','match','assembly'].includes(s.type)){
        if(s.type==='assembly')board.append(make('p','quest-sequence',s.pairs.map(x=>x.zone+' ['+(state.placed.includes(x.item)?x.item:'…')+']').join(' → ')));
        const available=s.pairs.map(x=>x.item).filter(x=>!state.placed.includes(x));if(!available.includes(selected))selected=null;
        board.append(make('p','', 'Επίλεξε ένα αντικείμενο και μετά τη θέση του. Μπορείς επίσης να το σύρεις.'));
        const objects=make('div','quest-objects');
        displayOrder(available).forEach(item=>{const b=button(item,()=>{selected=item;render();},'quest-object');b.setAttribute('aria-pressed',String(item===selected));b.draggable=true;b.addEventListener('dragstart',e=>{selected=item;e.dataTransfer.setData('text/plain',item);});objects.append(b);});
        board.append(objects);const zones=make('div','quest-objects');
        displayOrder([...new Set(s.pairs.map(x=>x.zone))]).forEach(zone=>{const b=button(zone,()=>{if(selected){const item=selected;selected=null;send({type:'place',item,zone});}},'quest-zone');b.addEventListener('dragover',e=>e.preventDefault());b.addEventListener('drop',e=>{e.preventDefault();const item=e.dataTransfer.getData('text/plain');if(available.includes(item)){selected=null;send({type:'place',item,zone});}});zones.append(b);});board.append(zones);
        board.append(make('p','', 'Τοποθετημένα: '+state.placed.length+' / '+s.pairs.length));
      }
      if(s.type==='number'){const form=make('form','quest-number'),input=make('input');input.type='text';input.inputMode='decimal';input.placeholder='Αριθμός';input.setAttribute('aria-label','Αριθμητική απάντηση');const b=make('button','quest-button','Έλεγχος');form.append(input,b);form.addEventListener('submit',e=>{e.preventDefault();send({type:'answer',value:input.value});});board.append(form);}
      if(s.type!=='compound'){const foot=make('div','quest-top');foot.append(make('span','', 'Προσπάθειες: '+(s.attempts-state.mistakes)+' / '+s.attempts));const h=button('Υπόδειξη '+state.hints+'/'+s.hints.length,()=>send({type:'hint'}),'quest-secondary');h.disabled=state.hints>=s.hints.length;foot.append(h);board.append(foot);}
    }else if(state.status==='solved'&&project.adventure){
      board.append(make('p','quest-success',s.type==='open'?'Η απάντηση αποθηκεύτηκε.':s.feedback||'Ολοκληρώθηκε'));
      if(s.route?.reward)board.append(make('strong','','Στο σακίδιο · '+s.route.reward));
      if(s.route?.end)board.append(button('Ολοκλήρωση ιστορίας',()=>send({type:'finish'})));
      const dest=s.route?.choices?.find(c=>state.paths[state.stage]===c.to&&!engine.gate(project,state,project.stages.find(t=>t.id===c.to)));
      if(dest)board.append(button('Συνέχισε τη διαδρομή',()=>send({type:'visit',index:project.stages.findIndex(t=>t.id===dest.to)})));
      board.append(button('Εξερεύνησε τον χάρτη',()=>{showMap=true;showBag=false;render();host.querySelector('.atlas').scrollIntoView({block:'start'});}));
    }else if(state.status==='solved'){board.append(make('p','quest-success',s.type==='open'?'Η απάντηση αποθηκεύτηκε.':s.feedback||'Μπράβο!'),button('Επόμενη αποστολή',()=>send({type:'next'})));}
    else if(state.status==='retry'){board.append(button('Δοκίμασε ξανά',()=>{selected=null;send({type:'restart'});}));}
    const msg=make('p','quest-message',state.message);msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');board.append(msg);wrap.append(board);journal(wrap);display(wrap);
  }
  render();return {getState:()=>engine.copy(state)};
}
