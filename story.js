// SPDX-License-Identifier: MPL-2.0
// This Source Code Form is subject to the Mozilla Public License, v. 2.0.
// If a copy of the MPL was not distributed with this file, obtain one at https://mozilla.org/MPL/2.0/.
// Keep the flat stage order used by v1 saves. Chapter membership uses stable IDs.
function initStory(){
  project.plot??='';
  project.ending??='';
  project.cast??=[];
  project.chapters??=[{id:'first',name:'Πρώτο κεφάλαιο',intro:''}];
  for(const s of project.stages)s.chapter??=project.chapters[0].id;
  sortStages();
}
function sortStages(){
  const current=project.stages[idx];
  const order=new Map(project.chapters.map((c,i)=>[c.id,i]));
  project.stages.sort((a,b)=>order.get(a.chapter)-order.get(b.chapter));
  idx=project.stages.indexOf(current);
}
function refreshStory(){
  sortStages();storyPanels();renderFields();dirty();
}
function storyPanels(){
  const script=$('script-fields');script.replaceChildren();
  field(script,'Κεντρικό σενάριο',project.plot,v=>project.plot=v,{area:true,note:'Ο μαθητής διαβάζει την εισαγωγή στην πρώτη αποστολή.'});
  field(script,'Επίλογος',project.ending,v=>project.ending=v,{area:true,note:'Εμφανίζεται μετά την τελευταία αποστολή.'});
  explorationFields(script);
  for(const kind of ['cast','chapters']){
    const people=kind==='cast',list=project[kind],host=$(kind);
    host.replaceChildren();
    function control(parent,title,fn){
      const b=el('button',title);b.type='button';b.onclick=fn;parent.append(b);return b;
    }
    list.forEach((entry,i)=>{
      const box=el('section');box.className='story-item';host.append(box);
      field(box,people?'Όνομα χαρακτήρα':'Τίτλος κεφαλαίου '+(i+1),entry.name,v=>{
        entry.name=v;
        for(const opt of document.querySelectorAll('#fields option'))if(opt.value===entry.id)opt.textContent=v;
      });
      const prop=people?'role':'intro';
      field(box,people?'Ρόλος / περιγραφή':'Εισαγωγή κεφαλαίου',entry[prop],v=>entry[prop]=v,{area:true});
      if(people)visualEditor().character(box,entry);
      const bar=el('div');bar.className='actions';box.append(bar);
      if(!people){
        for(const d of [-1,1])control(bar,d<0?'↑ Πάνω':'↓ Κάτω',()=>{
          [list[i],list[i+d]]=[list[i+d],list[i]];refreshStory();
        }).disabled=!list[i+d];
        control(bar,'+ Αποστολή',()=>addMission(entry.id));
      }
      control(bar,'Αφαίρεση',()=>{
        if(!confirm(people?'Αφαίρεση χαρακτήρα; Τα λόγια του θα μείνουν ως αφήγηση.':'Οι αποστολές θα μεταφερθούν στο διπλανό κεφάλαιο. Συνέχεια;'))return;
        for(const s of project.stages){
          if(people&&s.speaker===entry.id)delete s.speaker;
          if(!people&&s.chapter===entry.id)s.chapter=(list[i-1]||list[i+1]).id;
        }
        list.splice(i,1);refreshStory();
      }).disabled=!people&&list.length===1;
    });
    control(host,people?'+ Χαρακτήρας':'+ Κεφάλαιο',()=>{
      const id=blank().id;
      list.push(people?{id,name:'Χαρακτήρας '+(list.length+1),role:''}:{id,name:'Κεφάλαιο '+(list.length+1),intro:''});
      refreshStory();
      host.querySelector('.story-item:last-of-type input').select();
    }).className='primary';
  }
}
function addMission(chapter){
  project.stages.push({...blank(),chapter});idx=project.stages.length-1;
  sortStages();renderFields();dirty();$('fields').scrollIntoView({block:'start'});
}

function explorationFields(host){
 const d=el('details');d.className='visual-tools';d.append(el('summary','Εξερεύνηση με κινούμενο ήρωα'));host.append(d);
 const box=el('div');d.append(box);
 function draw(){
  box.replaceChildren();const x=project.exploration||{};
  field(box,'Τρόπος παιχνιδιού',x.enabled?'yes':'',v=>{project.exploration??={};project.exploration.enabled=!!v;draw();renderFields();},{options:[['','Κλασικές δραστηριότητες'],['yes','Περιπέτεια point-and-click']]});
  if(!x.enabled)return;
  visualEditor().upload(box,'Εικόνα χάρτη',url=>{x.map=url;draw();});
  const btn=(t,fn)=>{const a=el('button',t);a.type='button';a.onclick=fn;box.append(a);};
  btn('+ Ήρωας με δική μου εικόνα',()=>{x.heroes??=[];if(x.heroes.length>=6)return;x.heroes.push({name:'Ήρωας '+(x.heroes.length+1),image:''});draw();dirty();});
  for(const [i,h] of (x.heroes||[]).entries()){
   field(box,'Όνομα ήρωα',h.name,v=>h.name=v);
   visualEditor().upload(box,'Εικόνα κεφαλιού (διαφανές PNG/WebP)',url=>{h.image=url;draw();});
   if(h.image){const img=el('img');img.src=h.image;img.alt=h.name;img.style.cssText='max-width:85px;max-height:85px;object-fit:contain';box.append(img);}
   btn('Αφαίρεση ήρωα '+(i+1),()=>{x.heroes.splice(i,1);draw();dirty();});
  }
 }
 draw();
}
