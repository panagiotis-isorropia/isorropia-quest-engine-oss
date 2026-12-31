// SPDX-License-Identifier: MPL-2.0
// This Source Code Form is subject to the Mozilla Public License, v. 2.0.
// If a copy of the MPL was not distributed with this file, obtain one at https://mozilla.org/MPL/2.0/.
// Original visual layer. All render functions are embedded in offline player exports.
function questVisual(){
 const art=getQuestArt();
 const worlds=[['coast','Νησί και φάρος'],['lab','Εργαστήριο'],['ancient','Αρχαίος κόσμος'],['forest','Δάσος και δεντρόσπιτο'],['space','Διαστημικός σταθμός'],['castle','Κάστρο']];
 const glyphs={star:'✦',door:'🚪',chest:'🧰',key:'🗝️',book:'📖',compass:'🧭',lamp:'💡',crystal:'💎',plant:'🌿',gear:'⚙️',flag:'⚑',scroll:'📜'};
 const make=(tag,cls)=>{const e=document.createElement(tag);if(cls)e.className=cls;return e;};
 function tile(el,url,i){
  if(!url)return;
  el.style.backgroundImage='url("'+url+'")';
  el.style.backgroundSize='300% 200%';
  el.style.backgroundPosition=(i%3)*50+'% '+Math.floor(i/3)*100+'%';
 }
 function background(el,v){
  if(v?.image){el.style.backgroundImage='url("'+v.image+'")';el.style.backgroundSize='cover';el.style.backgroundPosition='center';}
  else {const i=worlds.findIndex(x=>x[0]===v?.world);if(i>=0)tile(el,art.worlds,i);}
 }
 function avatar(look={}){
  const c=make('canvas','quest-avatar');c.width=192;c.height=236;c.setAttribute('role','img');c.setAttribute('aria-label','Προσαρμοσμένος χαρακτήρας κόμικ');
  const g=c.getContext('2d'),skin=['#f5cb9e','#d29669','#9b6447','#6b453a'][look.skin||0]||'#f5cb9e',hair=look.hairColor||'#4b302b',shirt=look.shirt||'#297d78',outline='#231e2b';
  const w=look.build==='broad'?58:look.build==='slim'?35:46;
  const stroke=(color=outline,width=4.5)=>{g.strokeStyle=color;g.lineWidth=width;g.lineJoin='round';g.lineCap='round';g.stroke();};
  function path(points,color){g.beginPath();g.moveTo(...points[0]);points.slice(1).forEach(p=>g.lineTo(...p));g.closePath();g.fillStyle=color;g.fill();stroke();}
  function ellipse(x,y,rx,ry,color,line=true){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=color;g.fill();if(line)stroke();}
  function round(x,y,width,height,r,color){g.beginPath();g.roundRect(x,y,width,height,r);g.fillStyle=color;g.fill();stroke();}
  ellipse(96,221,53,8,'#2c23352a',false);
  if(look.hair==='long')round(48,22,96,121,40,hair);
  round(67,160,25,53,11,'#3b5774');round(100,160,25,53,11,'#3b5774');
  round(57,207,36,13,7,'#253340');round(99,207,36,13,7,'#253340');
  round(96-w-15,121,24,57,12,shirt);round(96+w-9,121,24,57,12,shirt);
  ellipse(96-w-3,175,10,12,skin);ellipse(96+w+3,175,10,12,skin);
  round(96-w,111,w*2,66,21,shirt);
  path([[75,115],[96,135],[117,115],[113,108],[79,108]],'#eec06a');
  round(85,94,22,24,8,skin);
  ellipse(52,70,10,15,skin);ellipse(140,70,10,15,skin);
  g.beginPath();g.moveTo(52,56);g.bezierCurveTo(47,17,144,14,140,62);g.bezierCurveTo(140,90,120,112,92,111);g.bezierCurveTo(65,107,48,88,52,56);g.fillStyle=skin;g.fill();stroke();
  ellipse(65,86,9,5,'#c9756659',false);ellipse(125,86,9,5,'#c9756659',false);
  if(look.hair==='curly'){for(const [x,y] of [[61,35],[74,22],[94,20],[113,22],[129,36],[53,48],[139,49]])ellipse(x,y,18,19,hair);}
  else if(look.hair==='short'||!look.hair)path([[53,58],[53,32],[67,17],[94,12],[123,19],[139,40],[136,58],[119,37],[98,34],[78,42],[61,64]],hair);
  else if(look.hair==='long')path([[51,61],[49,36],[66,18],[96,13],[127,24],[142,48],[135,65],[116,39],[94,42],[71,51],[57,76]],hair);
  else if(look.hair==='bun'){ellipse(96,15,22,16,hair);path([[54,61],[54,33],[72,19],[115,20],[139,39],[138,59],[111,38],[77,42]],hair);}
  g.beginPath();g.moveTo(65,51);g.quadraticCurveTo(76,look.mood==='thinking'?42:48,89,51);stroke(hair,5);
  g.beginPath();g.moveTo(104,look.mood==='surprise'?44:51);g.quadraticCurveTo(119,look.mood==='thinking'?38:45,129,53);stroke(hair,5);
  ellipse(78,69,12,13,'#fff8ea');ellipse(114,68,12,14,'#fff8ea');
  ellipse(81,70,6,8,outline,false);ellipse(111,69,6,8,outline,false);ellipse(83,67,2,2,'white',false);ellipse(113,66,2,2,'white',false);
  g.beginPath();g.moveTo(94,71);g.quadraticCurveTo(87,82,91,85);g.quadraticCurveTo(103,87,104,80);stroke('#774f43',2.5);
  g.beginPath();g.moveTo(83,91);
  if(look.mood==='thinking')g.quadraticCurveTo(96,90,109,91);
  else if(look.mood==='surprise'){ellipse(96,93,7,9,'#81434a');}
  else {g.quadraticCurveTo(96,100,111,88);g.quadraticCurveTo(96,111,83,91);g.fillStyle='#fff9e8';g.fill();}
  stroke('#7c383d',3);
  if(look.accessory==='glasses'){for(const x of [68,102]){g.beginPath();g.roundRect(x,57,23,23,7);stroke(outline,3);}g.beginPath();g.moveTo(91,66);g.lineTo(102,66);stroke();}
  if(look.accessory==='hat'){ellipse(96,25,52,10,'#d7aa5d');round(69,3,54,23,8,'#d7aa5d');}
  if(look.accessory==='scarf')path([[72,113],[120,113],[118,126],[108,126],[115,155],[100,150],[96,126],[72,125]],'#e36c51');
  return c;
 }
 function person(c){
  if(!c||!c.look)return null;
  const look=c.look;
  if(look.mode==='avatar')return avatar(look);
  const el=make('div','portrait-art');el.setAttribute('role','img');el.setAttribute('aria-label',c.name||'Χαρακτήρας');
  if(look.image){el.style.backgroundImage='url("'+look.image+'")';el.style.backgroundSize='cover';el.style.backgroundPosition='center';}
  else tile(el,art.portraits,Math.min(5,Math.max(0,+look.portrait||0)));
  return el;
 }
 function stageScene(s,p,visit,gate,edit=false){
  const v=s.visual||{},c=p.cast?.find(c=>c.id===s.speaker);
  const scene=make('div','world-art');
  background(scene,v);
  const label=make('span','world-label');label.textContent=s.location;scene.append(label);
  if(c?.look){const wrap=make('div','actor-spot');const pos=v.actor||[80,70];wrap.style.left=pos[0]+'%';wrap.style.top=pos[1]+'%';
   const pic=person(c);if(pic)wrap.append(pic);const name=make('span','actor-name');name.textContent=c.name;wrap.append(name);scene.append(wrap);wrap.dataset.actor='1';
  }
  for(const [i,o] of (v.props||[]).entries()){
   const t=p.stages.find(x=>x.id===o.to);
   if(!edit&&t&&t.route?.hidden&&gate?.(t))continue;
   const node=make(edit||t?'button':'span','scene-prop');node.dataset.prop=i;node.style.left=o.x+'%';node.style.top=o.y+'%';
   const icon=make('span','prop-icon');icon.textContent=glyphs[o.icon]||glyphs.star;
   const name=make('span','prop-label');name.textContent=o.label;node.append(icon,name);
   if(!edit&&t){const locked=gate?.(t);node.disabled=!!locked;node.title=locked||'Μετάβαση';node.onclick=()=>visit?.(t);}
   scene.append(node);
  }
  return scene;
 }
 return {art,worlds,glyphs,tile,background,person,stageScene};
}
