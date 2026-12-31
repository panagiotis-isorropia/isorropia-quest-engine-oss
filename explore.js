// SPDX-License-Identifier: MPL-2.0
// This Source Code Form is subject to the Mozilla Public License, v. 2.0.
// If a copy of the MPL was not distributed with this file, obtain one at https://mozilla.org/MPL/2.0/.
// Scene-first presentation, optional and backward-compatible. All media comes from project files.
function mountQuestExploration(host,p,state,engine,legacy,send,session,rerender,reset){
 const V=questVisual(), s=p.stages[state.stage], config=p.exploration||{}, mapMode=session.view==='map';
 const el=(tag,cls,text)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(text!==undefined)a.textContent=text;return a;};
 const b=(name,fn,cls='ex-btn')=>{const a=el('button',cls,name);a.type='button';a.onclick=fn;return a;};
 const root=el('section','ex-shell'),header=el('header','ex-header');
 const title=el('div','ex-title');title.append(el('strong','',p.title),el('small','',mapMode?'Χάρτης του νησιού':s.location));
 header.append(title,el('div','ex-count','✦ '+state.completed+'/'+p.stages.length));
 const toolbar=el('nav','ex-toolbar');
 const setView=v=>{session.view=v;session.panel='';rerender();};
 const open=v=>{session.panel=v;rerender();};
 toolbar.append(b('🗺 Χάρτης',()=>setView('map')),b('🎒 Σακίδιο',()=>open('bag')),b('📖 Ημερολόγιο',()=>open('journal')),b('👤 Ήρωας',()=>open('hero')));
 if(s.type==='discover'&&state.status==='playing'&&!mapMode&&s.hints?.length)toolbar.append(b('Υπόδειξη',()=>open('task')));
 const stage=el('div','ex-stage'+(mapMode?' ex-island':''));
 stage.tabIndex=0;stage.setAttribute('aria-label',mapMode?'Εξερεύνηση χάρτη':'Σκηνή περιπέτειας. Χρησιμοποίησε τα βέλη ή άγγιξε τον χώρο.');
 if(mapMode){stage.style.backgroundImage='url("'+(config.map||getQuestArt().map)+'")';stage.style.backgroundSize='100% 100%';}
 else V.background(stage,s.visual||{world:'lab'});
 if(!mapMode&&s.visual?.image)stage.style.backgroundSize='100% 100%';
 const pos=session.positions??={};
 const key=mapMode?'map':s.id;
 const base=mapMode?(s.visual?.map||[32,60]):[18,88];
 const point=pos[key]??[...base];
 let busy=false;
 const heroes=config.heroes||[];
 const h=heroes[session.hero||0];
 const actor=el('div','ex-avatar');actor.setAttribute('aria-label','Ο ήρωάς σου');
 const art=el('div','ex-body');
 const colors=['#d04b3d','#287c62','#dca128','#7569a7'];
 if(h?.image&&/^data:image\/(?:png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(h.image)){
  const image=el('img','custom-avatar');image.src=h.image;image.alt=h.name;art.append(image);
 }else art.append(V.person({name:'Ήρωας',look:{mode:'avatar',hair:'short',shirt:colors[(session.costume||0)%4],accessory:'scarf'}}));
 actor.append(art);
 function place(){actor.style.left=point[0]+'%';actor.style.top=point[1]+'%';}
 place();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function move(x,y,after){
  if(busy)return;
  x=Math.max(7,Math.min(93,x));y=Math.max(mapMode?15:78,Math.min(mapMode?94:93,y));
  if(x!==point[0])art.classList.toggle('face-left',x<point[0]);
  const duration=reduced?0:Math.min(850,Math.max(180,Math.hypot(x-point[0],y-point[1])*13));
  actor.style.setProperty('--travel',duration+'ms');actor.classList.add('walking');busy=true;
  point[0]=x;point[1]=y;pos[key]=[x,y];place();
  setTimeout(()=>{if(!root.isConnected)return;actor.classList.remove('walking');busy=false;after?.();},duration);
 }
 function hotspot(name,x,y,fn,{icon='✦',locked=false,done=false,kind=''}={}){
  const node=b('',()=>{const foot=mapMode?y:88;move(x,foot,fn);},'ex-hotspot '+kind);
  node.style.left=x+'%';node.style.top=y+'%';node.setAttribute('aria-label',name);node.title=name;node.disabled=locked;node.setAttribute('aria-disabled',String(locked));
  node.append(el('span','ex-symbol',locked?'🔒':done?'✓':icon),el('span','ex-tag',name));stage.append(node);return node;
 }
 if(mapMode){
  p.stages.forEach((t,i)=>{
   const loc=t.visual?.map||[18+i%3*32,25+Math.floor(i/3)%4*18],gate=p.adventure?engine.gate(p,state,t):i!==state.stage?'Συνέχισε τη σειρά των αποστολών':'';
   if(gate&&t.route?.hidden)return;
   hotspot(t.location,...loc,()=>{session.view='scene';session.panel='';session.positions.map=[...loc];if(i===state.stage)rerender();else send({type:'visit',index:i});},{icon:'⌂',locked:!!gate,done:state.done?.includes(t.id)});
  });
 }else{
  const c=p.cast?.find(c=>c.id===s.speaker);
  const speakerPos=s.visual?.actor||[72,75];
  if(c?.look){const npc=el('div','ex-npc');npc.style.left=speakerPos[0]+'%';npc.style.top=speakerPos[1]+'%';if(c.look.image){const im=el('img');im.src=c.look.image;im.alt=c.name;npc.append(im);}else npc.append(V.person(c));stage.append(npc);}
  // Discoveries live at their authored coordinates rather than in a list of quiz answers.
  if(s.type==='discover'&&state.status==='playing'){
   const names=[...s.items].sort((a,b)=>a.localeCompare(b,'el'));
   names.forEach((name,i)=>{
    const at=s.points?.[i]||[20+(i%3)*30,40+Math.floor(i/3)*22],found=state.found.includes(name);
    const icon=s.visual?.itemIcons?.[name]||'✦';
    hotspot(found?'Βρέθηκε: '+name:name,...at,()=>{if(!found){session.panel='';send({type:'pick',value:name});}},{icon,done:found,locked:found,kind:'discovery'});
   });
   if(c)hotspot('Μίλησε με '+c.name,speakerPos[0],speakerPos[1]-14,()=>open('task'),{icon:'💬'});
  }else if(state.status!=='finished'){
   const at=s.visual?.interaction||speakerPos;
   hotspot(state.status==='solved'?'Ολοκλήρωση αποστολής':s.visual?.actionLabel||(s.type==='dialogue'?'Μίλησε με '+(c?.name||'τον οδηγό'):'Χειρίσου τον μηχανισμό'),at[0],at[1],()=>open('task'),{icon:state.status==='solved'?'✓':s.type==='dialogue'?'💬':'⚙',kind:'task'});
  }
  for(const [i,o] of (s.visual?.props||[]).entries()){
   const t=p.stages.find(t=>t.id===o.to);
   if(t&&p.adventure&&engine.gate(p,state,t))continue;
   hotspot(o.label,o.x,o.y,()=>{if(t){session.panel='';send({type:'visit',index:p.stages.indexOf(t)});}else{session.note=o.label;open('note');}},{icon:V.glyphs[o.icon]||'✦'});
  }
 }
 stage.append(actor);
 stage.onclick=e=>{if(e.target.closest('button'))return;const r=stage.getBoundingClientRect();move((e.clientX-r.left)*100/r.width,(e.clientY-r.top)*100/r.height);};
 stage.onkeydown=e=>{const d={ArrowLeft:[-9,0],ArrowRight:[9,0],ArrowUp:[0,-6],ArrowDown:[0,6]}[e.key];if(d){e.preventDefault();move(point[0]+d[0],point[1]+d[1]);}};
 const bar=el('div','ex-controls');
 bar.append(b('◀',()=>move(point[0]-12,point[1]),'ex-btn arrow'),el('div','ex-objective',mapMode?'Άγγιξε μια τοποθεσία για να την επισκεφθείς.':state.status==='solved'?'Η αποστολή ολοκληρώθηκε. Άνοιξε τον χάρτη ή το σημείο ολοκλήρωσης.':s.story||s.prompt),b('▶',()=>move(point[0]+12,point[1]),'ex-btn arrow'));
 const status=el('p','ex-feedback',state.message||'');status.setAttribute('role','status');
 root.append(header,toolbar,stage,bar,status);
 if(state.status==='finished')session.panel='final';
 if(!session.panel&&state.status==='retry')session.panel='task';
 if(session.panel){
  const dlg=el('div','ex-dialog');dlg.setAttribute('role','dialog');dlg.setAttribute('aria-label','Ενέργεια παιχνιδιού');
  const dialogTop=el('div','ex-dialogtop');dialogTop.append(el('strong','',({task:s.title,bag:'Σακίδιο',journal:'Ημερολόγιο και πρόοδος',hero:'Διάλεξε τον ήρωά σου',final:'Η περιπέτεια ολοκληρώθηκε!',note:'Ανακάλυψη'})[session.panel]),b('✕',()=>{session.panel='';if(state.status==='finished'){if(confirm('Να ξεκινήσει νέο παιχνίδι;'))reset();else rerender();}else rerender();}));dlg.append(dialogTop);
  if(session.panel==='hero'){
   const grid=el('div','ex-hero-grid');heroes.forEach((c,i)=>{const select=b(c.name,()=>{session.hero=i;rerender();});const pic=el('img');pic.src=c.image;pic.alt='';select.prepend(pic);select.setAttribute('aria-pressed',String((session.hero||0)===i));grid.append(select);});dlg.append(grid);
   const clothes=el('div','ex-clothes');['Κόκκινο','Πράσινο','Κίτρινο','Μωβ'].forEach((c,i)=>{const x=b(c,()=>{session.costume=i;rerender();});x.setAttribute('aria-pressed',String((session.costume||0)===i));clothes.append(x);});dlg.append(clothes);
  }else if(session.panel==='bag'){const bag=legacy.querySelector('.satchel');if(bag){bag.open=true;dlg.append(bag);}else dlg.append(el('p','','Δεν υπάρχουν αντικείμενα.'));}
  else if(session.panel==='journal'){for(const d of legacy.querySelectorAll('details:not(.atlas):not(.satchel)')){d.open=true;dlg.append(d);}dlg.append(b('Νέο παιχνίδι',()=>{if(confirm('Να διαγραφεί η πρόοδος;'))reset();}));}
  else if(session.panel==='note')dlg.append(el('p','',session.note));
  else if(session.panel==='final'){dlg.append(el('p','',state.finale||p.ending||'Μπράβο!'));for(const d of legacy.querySelectorAll('details:not(.atlas):not(.satchel)'))dlg.append(d);dlg.append(b('Νέο παιχνίδι',()=>{if(confirm('Να ξεκινήσει νέο παιχνίδι;'))reset();}));}
  else{
   for(const cls of ['.voice','.quest-narrative','.quest-prompt']){const item=legacy.querySelector(cls);if(item)dlg.append(item);}
   const board=legacy.querySelector('.quest-board');if(board){
    // For discoveries the board is used for hints/retry/success, not a bypass for the physical hotspots.
    if(s.type==='discover'&&state.status==='playing'){for(const n of board.querySelectorAll('.scene,.legend,.quest-objects'))n.remove();dlg.append(el('p','','Εξερεύνησε τα σημεία μέσα στη σκηνή.'));}
    for(const n of board.querySelectorAll('button'))if(n.textContent==='Εξερεύνησε τον χάρτη')n.onclick=()=>setView('map');
    // Replace legacy listeners for map navigation, to ensure the screen returns to the world.
    const old=[...board.querySelectorAll('button')].find(n=>n.textContent==='Εξερεύνησε τον χάρτη');if(old)old.replaceWith(b('Εξερεύνησε τον χάρτη',()=>setView('map')));
    dlg.append(board);
   }
  }
  const shade=el('div','ex-shade'+(s.type==='compound'&&session.panel==='task'?' ex-worksheet':''));shade.append(dlg);root.append(shade);
 }
 host.append(root);
}
