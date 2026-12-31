// SPDX-License-Identifier: MPL-2.0
// This Source Code Form is subject to the Mozilla Public License, v. 2.0.
// If a copy of the MPL was not distributed with this file, obtain one at https://mozilla.org/MPL/2.0/.
// Neutral, procedural demonstration graphics. No imported artwork or characters.
function getQuestArt(){
 if(getQuestArt.cache)return getQuestArt.cache;
 const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
 const fill=(g,color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
 const circle=(g,color,x,y,r)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();};
 const worlds=canvas(900,600),w=worlds.getContext('2d');
 const palettes=[['#bde3ed','#518f9d'],['#e5e9e9','#8397a7'],['#f1deb1','#bb9567'],['#d3e8cc','#5b8966'],['#213952','#53677f'],['#eadbe9','#a58cab']];
 palettes.forEach(([sky,ground],i)=>{const x=i%3*300,y=Math.floor(i/3)*300;fill(w,sky,x,y,300,300);circle(w,'#f8eab9',x+230,y+55,28);fill(w,ground,x,y+210,300,90);for(let n=0;n<3;n++)fill(w,i%2?'#7b97a5':'#e5eee0',x+30+n*82,y+118-(n%2)*35,50,92+(n%2)*35);});
 const portraits=canvas(900,600),p=portraits.getContext('2d');
 const colors=['#467fa0','#a06575','#6b9680','#c3945b','#827399','#657c98'];
 colors.forEach((c,i)=>{const x=i%3*300,y=Math.floor(i/3)*300;fill(p,'#e4e9e7',x,y,300,300);circle(p,c,x+150,y+150,112);circle(p,'#f1e4d1',x+150,y+113,42);p.fillStyle='#f1e4d1';p.beginPath();p.ellipse(x+150,y+210,70,48,0,Math.PI,0);p.fill();});
 const map=canvas(900,650),m=map.getContext('2d');fill(m,'#bcdde5',0,0,900,650);m.fillStyle='#d9e3ce';m.beginPath();m.ellipse(450,325,380,270,0,0,Math.PI*2);m.fill();m.strokeStyle='#a1b29d';m.lineWidth=7;m.stroke();
 getQuestArt.cache={worlds:worlds.toDataURL(),portraits:portraits.toDataURL(),map:map.toDataURL()};return getQuestArt.cache;
}
