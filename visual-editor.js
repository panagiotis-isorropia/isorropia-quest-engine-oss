// SPDX-License-Identifier: MPL-2.0
// This Source Code Form is subject to the Mozilla Public License, v. 2.0.
// If a copy of the MPL was not distributed with this file, obtain one at https://mozilla.org/MPL/2.0/.
function visualEditor(){
 const V=questVisual(),opts=V.worlds.map(([v,t])=>[v,t]);
 function btn(text,fn){const b=el('button',text);b.type='button';b.onclick=fn;return b;}
 function upload(host,label,fn){
  const l=el('label',label),input=el('input');input.type='file';input.accept='image/png,image/jpeg,image/webp';l.append(input);host.append(l);
  input.onchange=async()=>{
   const f=input.files[0];if(!f)return;
   try{
    if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>12e6)throw Error('Επίλεξε PNG, JPG ή WebP έως 12 MB.');
    const bmp=await createImageBitmap(f);const scale=Math.min(1,1000/Math.max(bmp.width,bmp.height));const c=el('canvas');c.width=Math.max(1,Math.round(bmp.width*scale));c.height=Math.max(1,Math.round(bmp.height*scale));c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);bmp.close();
    let quality=.85,url=c.toDataURL('image/webp',quality);
    while(url.length>220000&&quality>.24){quality-=.1;url=c.toDataURL('image/webp',quality);}
    if(url.length>220000)throw Error('Η εικόνα παραμένει μεγάλη. Δοκίμασε μικρότερη.');
    fn(url);dirty();
   }catch(e){report(e.message);}
  };
 }
 function character(host,c){
  const d=el('details');d.className='character-design';d.append(el('summary','Εμφάνιση χαρακτήρα'));host.append(d);
  function paint(){
   d.replaceChildren(el('summary','Εμφάνιση χαρακτήρα'));
   const v=c.look||{};
   const pic=V.person(c);if(pic){const prev=el('div');prev.className='character-preview';prev.append(pic);d.append(prev);}
   field(d,'Τύπος εμφάνισης',v.mode||'',x=>{if(x){c.look={...v,mode:x};if(x!=='custom')delete c.look.image;}else delete c.look;paint();},{options:[['','Μόνο κείμενο'],['portrait','Εικονογράφηση'],['avatar','Προσαρμόσιμος ήρωας'],['custom','Δική μου εικόνα']]});
   if(!c.look)return;
   const refresh=()=>{dirty();paint();};
   if(v.mode==='portrait'){
    const grid=el('div');grid.className='portrait-picker';
    for(let i=0;i<6;i++){const b=btn(['Εξερευνητής','Εφευρέτρια','Επιστήμονας','Μαθητής','Ταξιδιώτισσα','Φαροφύλακας'][i],()=>{v.portrait=i;refresh();});b.className='portrait-choice';V.tile(b,V.art.portraits,i);b.setAttribute('aria-pressed',String((v.portrait||0)===i));grid.append(b);}d.append(grid);
   }else if(v.mode==='custom'){upload(d,'Εισαγωγή πορτρέτου',url=>{v.image=url;paint();});}
   else{
    const sel=(key,label,values,def)=>field(d,label,v[key]??def,x=>{v[key]=x;paint();},{options:values});
    sel('skin','Τόνος δέρματος',[['0','Ανοιχτός'],['1','Ζεστός'],['2','Καστανός'],['3','Σκούρος']],'0');
    sel('build','Σωματότυπος',[['slim','Λεπτός'],['medium','Μέσος'],['broad','Φαρδύς']],'medium');
    sel('hair','Μαλλιά',[['short','Κοντά'],['curly','Σγουρά'],['long','Μακριά'],['bun','Κότσος'],['bald','Χωρίς μαλλιά']],'short');
    for(const [key,label,def] of [['hairColor','Χρώμα μαλλιών','#4b302b'],['shirt','Χρώμα ρούχων','#297d78']]){
      const input=field(d,label,v[key]||def,x=>{v[key]=x;const old=d.querySelector('.character-preview');old?.replaceChildren(V.person(c));},{type:'color'});
    }
    sel('mood','Έκφραση',[['smile','Χαμόγελο'],['thinking','Σκέψη'],['surprise','Έκπληξη']],'smile');
    sel('accessory','Αξεσουάρ',[['none','Κανένα'],['glasses','Γυαλιά'],['hat','Καπέλο'],['scarf','Κασκόλ']],'none');
   }
  }
  paint();
 }
 function sceneEditor(f,s){
  const d=el('details');d.className='visual-tools';d.append(el('summary','Σχεδιασμός εικονογραφημένης σκηνής'));f.append(d);
  let selected='actor';
  const posArea=el('div');
  function paint(){
   posArea.replaceChildren();d.replaceChildren(el('summary','Σχεδιασμός εικονογραφημένης σκηνής'));
   const v=s.visual||{};
   const gallery=el('div');gallery.className='world-picker';
   for(const [i,[key,label]] of V.worlds.entries()){
    const b=btn(label,()=>{s.visual??={};s.visual.world=key;delete s.visual.image;dirty();paint();});b.className='world-choice';V.tile(b,V.art.worlds,i);b.setAttribute('aria-pressed',String(v.world===key&&!v.image));gallery.append(b);
   }d.append(gallery);
   d.append(btn('Χωρίς εικονογραφημένη σκηνή',()=>{delete s.visual;paint();dirty();}));
   upload(d,'Εισαγωγή εικόνας φόντου',url=>{s.visual??={};s.visual.image=url;paint();});
   if(!s.visual)return;
   if(project.exploration?.enabled){
    field(d,'Ονομασία σημείου αλληλεπίδρασης',v.actionLabel||'',x=>v.actionLabel=x);
    const at=v.interaction||v.actor||[72,75];
    field(d,'Οριζόντια θέση αλληλεπίδρασης (%)',at[0],x=>{v.interaction=[Math.max(7,Math.min(93,Number(x)||7)),at[1]];},{type:'number',min:7,max:93});
    field(d,'Κατακόρυφη θέση αλληλεπίδρασης (%)',at[1],x=>{v.interaction=[v.interaction?.[0]??at[0],Math.max(15,Math.min(94,Number(x)||15))];},{type:'number',min:15,max:94});
   }
   const design=el('div');design.className='design-surface';d.append(design);
   const options=[['actor','Χαρακτήρας'],...(v.props||[]).map((o,i)=>[String(i),o.label])];
   if(!options.some(x=>x[0]===selected))selected='actor';
   const setPoint=(x,y)=>{
    x=Math.round(Math.max(10,Math.min(90,x)));y=Math.round(Math.max(14,Math.min(86,y)));
    if(selected==='actor')v.actor=[x,y];else Object.assign(v.props[+selected],{x,y});
    dirty();draw();
   };
   function draw(){
    const scene=V.stageScene(s,project,null,null,true);scene.classList.add('design-art');
    const chosen=selected==='actor'?scene.querySelector('[data-actor]'):scene.querySelector('[data-prop="'+selected+'"]');chosen?.classList.add('selected-spot');
    let dragging=false,origin;
    scene.onpointerdown=e=>{
     const node=e.target.closest('[data-actor],[data-prop]');
     if(node){selected=node.dataset.actor?'actor':node.dataset.prop;select.value=selected;}
     dragging=true;origin=[e.clientX,e.clientY];scene.setPointerCapture(e.pointerId);e.preventDefault();
    };
    scene.onpointerup=e=>{
     if(!dragging)return;dragging=false;const r=scene.getBoundingClientRect();
     if(Math.hypot(e.clientX-origin[0],e.clientY-origin[1])<5&&e.target.closest('[data-prop],[data-actor]')){draw();return;}
     setPoint((e.clientX-r.left)*100/r.width,(e.clientY-r.top)*100/r.height);
    };
    design.replaceChildren(scene);
   }
   const select=field(d,'Στοιχείο προς μετακίνηση',selected,x=>{selected=x;draw();},{options});
   d.append(el('small','Επίλεξε στοιχείο και πάτησε τη θέση του ή σύρε το. Ο χαρακτήρας εμφανίζεται όταν έχει επιλεγεί ομιλητής με εμφάνιση.'));
   draw();
   d.append(btn('+ Αντικείμενο ή πόρτα',()=>{v.props??=[];if(v.props.length>=10){report('Έως 10 στοιχεία ανά σκηνή.');return;}v.props.push({label:'Στοιχείο '+(v.props.length+1),icon:'star',x:50,y:50,to:''});selected=String(v.props.length-1);dirty();paint();}));
   for(const [i,o] of (v.props||[]).entries()){
    const row=el('article');
    field(row,'Ονομασία',o.label,x=>{o.label=x;draw();});
    field(row,'Εικονίδιο',o.icon,x=>{o.icon=x;draw();},{options:Object.entries(V.glyphs).map(([k,t])=>[k,t+' '+k])});
    if(project.adventure)field(row,'Μετάβαση (προαιρετική)',o.to||'',x=>{o.to=x;draw();},{options:[['','Διακοσμητικό'],...project.stages.filter(t=>t!==s).map(t=>[t.id,t.location])]});
    row.append(btn('Αφαίρεση στοιχείου',()=>{v.props.splice(i,1);selected='actor';dirty();paint();}));d.append(row);
   }
   if(['discover','sequence','timeline'].includes(s.type)){
    d.append(btn('Θέσεις σημείων γρίφου',()=>{
     posArea.replaceChildren();if(s.items.length<2||s.items.length>9){posArea.textContent='Χρειάζονται 2–9 αντικείμενα.';return;}
     posArea.append(el('p','Επίλεξε αριθμό και άγγιξε τη νέα του θέση.'));
     drawScene(posArea,s,[],dirty,true,{project});
    }),posArea);
   }
   if(project.adventure){
    d.append(el('h3','Θέση της αποστολής στον χάρτη'));
    const map=el('div');map.className='map-position';map.style.backgroundImage='url("'+(project.exploration?.map||V.art.map)+'")';
    const dot=el('span','📍');dot.className='map-dot';map.append(dot);
    const set=()=>{const pos=v.map||[50,50];dot.style.left=pos[0]+'%';dot.style.top=pos[1]+'%';};set();
    map.onclick=e=>{const r=map.getBoundingClientRect();v.map=[Math.max(8,Math.min(92,Math.round((e.clientX-r.left)*100/r.width))),Math.max(8,Math.min(92,Math.round((e.clientY-r.top)*100/r.height)))];set();dirty();};
    d.append(map,el('small','Άγγιξε το σημείο όπου θέλεις να φαίνεται η αποστολή.'));
   }
  }
  paint();
 }
 return {character,sceneEditor,upload};
}
