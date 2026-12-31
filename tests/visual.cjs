// SPDX-License-Identifier: MPL-2.0
// This Source Code Form is subject to the Mozilla Public License, v. 2.0.
// If a copy of the MPL was not distributed with this file, obtain one at https://mozilla.org/MPL/2.0/.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:+process.env.WIDTH||390,height:844},hasTouch:true,isMobile:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());page.setDefaultTimeout(5000);
 await page.goto(pathToFileURL(path.resolve('Quest-Studio.html')).href);
 await page.locator('#template').tap();
 await page.getByText('Χαρακτήρες',{exact:true}).tap();
 const card=page.locator('#cast .character-design').first();
 await card.locator('summary').tap();
 await card.getByLabel('Τύπος εμφάνισης').selectOption('portrait');
 await card.getByRole('button',{name:'Εξερευνητής',exact:true}).tap();
 assert.equal(await page.evaluate(()=>project.cast[0].look.portrait),0);
 await card.getByLabel('Τύπος εμφάνισης').selectOption('avatar');
 await card.getByLabel('Έκφραση').selectOption('surprise');
 assert.equal(await page.evaluate(()=>project.cast[0].look.mood),'surprise');
 await card.getByLabel('Τύπος εμφάνισης').selectOption('custom');
 const img=await page.evaluate(()=>{let c=document.createElement('canvas');c.width=32;c.height=32;let g=c.getContext('2d');g.fillStyle='red';g.fillRect(0,0,32,32);return c.toDataURL('image/png').split(',')[1]});
 await card.locator('input[type=file]').setInputFiles({name:'portrait.png',mimeType:'image/png',buffer:Buffer.from(img,'base64')});
 await page.waitForFunction(()=>project.cast[0].look.image?.length>20);
 await card.getByLabel('Τύπος εμφάνισης').selectOption('portrait');
 await card.getByRole('button',{name:'Εφευρέτρια',exact:true}).tap();
 const scene=page.locator('.visual-tools');
 await scene.locator('summary').tap();
 await scene.getByRole('button',{name:'Δάσος και δεντρόσπιτο',exact:true}).tap();
 await scene.getByRole('button',{name:'+ Αντικείμενο ή πόρτα',exact:true}).tap();
 await scene.getByLabel('Ονομασία').fill('Μυστική πύλη');
 await scene.getByLabel('Μετάβαση (προαιρετική)').selectOption('wreck');
 await scene.locator('.design-art').tap({position:{x:50,y:115}});
 const data=await page.evaluate(()=>({p:project.stages[0].visual.props[0],world:project.stages[0].visual.world,errors:E.validate(project)}));
 assert.equal(data.p.to,'wreck');assert.equal(data.world,'forest');assert.ok(data.p.x<40);assert.deepEqual(data.errors,[]);
 await scene.locator('.map-position').tap({position:{x:50,y:70}});
 assert.ok(await page.evaluate(()=>project.stages[0].visual.map[0]<40));
 await page.locator('#tryDemo').tap();
 await page.locator('#playDemo .voice-face').waitFor();
 const imgOK=await page.evaluate(async()=>{for(const url of Object.values(getQuestArt())){const im=new Image();im.src=url;await im.decode();if(im.width<600)return false;}return true;});
 assert.ok(imgOK);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 if(process.env.SHOT)await page.screenshot({path:process.env.SHOT});
 assert.deepEqual(errors,[]);
 console.log('PASS visual editor, character customization, uploads, props, position, art decode',process.env.WIDTH);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
