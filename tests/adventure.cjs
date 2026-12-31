// SPDX-License-Identifier: MPL-2.0
// This Source Code Form is subject to the Mozilla Public License, v. 2.0.
// If a copy of the MPL was not distributed with this file, obtain one at https://mozilla.org/MPL/2.0/.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url'),fs=require('node:fs/promises'),os=require('node:os');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'quest06-'));
 try{
 const page=await browser.newPage({viewport:{width:+process.env.WIDTH||390,height:844},hasTouch:true,isMobile:true});
 page.setDefaultTimeout(3500);
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});page.on('dialog',d=>d.accept());
 const tap=async t=>page.getByText(t,{exact:true}).filter({visible:true}).first().tap();
 await page.goto(pathToFileURL(path.resolve('Quest-Studio.html')).href);
 await tap('Παίξε την περιπέτεια');
 await page.locator('#playDemo').getByText('Στείλε μήνυμα στη λέμβο').tap();
 await tap('Επιστροφή στο Studio');
 await tap('Πρότυπο περιπέτειας');
 await page.locator('#refresh').tap();
 const dl=page.waitForEvent('download');await page.locator('#export').tap();
 const out=path.join(tmp,'demo.html');await (await dl).saveAs(out);if(process.env.DELIVER)await fs.copyFile(out,process.env.DELIVER);
 await page.context().setOffline(true);await page.goto(pathToFileURL(out).href);
 for(const boat of [false,true]){
 await tap(boat?'Στείλε μήνυμα στη λέμβο':'Κάλεσε τον φαροφύλακα');
 await tap('Εξερεύνησε τον χάρτη');
 assert.equal(await page.locator('.islet').count(),2);
 await page.locator('.islet').filter({hasText:'Ναυάγιο'}).tap();
 await page.locator('.quest-board button').filter({hasText:'Λαμπτήρας'}).first().tap();
 await tap('Εξερεύνησε τον χάρτη');
 await page.locator('.islet').filter({hasText:'Σπηλιά'}).tap();
 await page.locator('input').first().fill('8');await tap('Έλεγχος');
 await page.locator('.satchel summary').tap();
 await tap('Λαμπτήρας');await tap('Μπαταρία');
 await page.reload();await tap('Εξερεύνησε τον χάρτη');
 assert.equal(await page.locator('.islet').count(),4);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.locator('.islet').filter({hasText:boat?'Όρμος':'Πύργος'}).tap();
 await tap('Συνέχεια');await tap('Ολοκλήρωση ιστορίας');
 assert.ok((await page.locator('body').innerText()).includes(boat?'καμπάνα':'δέσμη'));
 await tap('Νέο παιχνίδι');
 }
 assert.deepEqual(errors,[]);console.log('PASS',process.env.WIDTH);
 }finally{await browser.close();await fs.rm(tmp,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exit(1);});
