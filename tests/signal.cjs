// SPDX-License-Identifier: MPL-2.0
// This Source Code Form is subject to the Mozilla Public License, v. 2.0.
// If a copy of the MPL was not distributed with this file, obtain one at https://mozilla.org/MPL/2.0/.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url'),fs=require('node:fs/promises'),os=require('node:os');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'quest07-'));
 try{
 const page=await browser.newPage({viewport:{width:+process.env.WIDTH||390,height:844},hasTouch:true,isMobile:true});
 page.setDefaultTimeout(4000);
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});page.on('dialog',d=>d.accept());
 const tap=t=>page.getByText(t,{exact:true}).filter({visible:true}).first().tap();
 const url=pathToFileURL(path.resolve('Quest-Studio.html')).href;
 await page.goto(url);await page.locator('#editSignal').tap();
 assert.deepEqual(await page.evaluate(()=>E.validate(project)),[]);
 const dl=page.waitForEvent('download');await page.locator('#export').tap();
 const out=path.join(tmp,'demo.html');await (await dl).saveAs(out);
 if(process.env.DELIVER)await fs.copyFile(out,process.env.DELIVER);
 await page.context().setOffline(true);await page.goto(pathToFileURL(out).href);
 const next=async()=>{assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await tap('Επόμενη αποστολή');};
 await page.locator('.quest-board button').filter({hasText:'Πυξίδα'}).first().tap();await next();
 await page.getByLabel('Δ2').tap();await next();
 await page.locator('.mini input').fill('φάρος');await tap('Καταχώριση');await next();
 for(const x of ['09:10 Αναχώρηση','10:00 Ομίχλη','10:15 Σιωπή'])await tap(x);await next();
 const change=(i,x)=>page.locator('input[type=range]').nth(i).evaluate((b,v)=>{b.value=v;b.dispatchEvent(new Event('input'))},x);
 await change(0,2);await tap('Κλείδωσε το σημείο');await next();
 await tap('Ωμ');await tap('Αμπέρ');await next();await tap('Λάθος');await next();
 for(const row of [['Βολτόμετρο','Τάση','Αμπερόμετρο','Ένταση'],['Μπαταρία','Τροφοδοσία','Μικρόφωνο','Είσοδος ήχου','Κεραία','Εκπομπή']]){
 for(const x of row)await tap(x);await next();}
 await change(0,8);await tap('Δοκιμή κυκλώματος');await next();
 for(const x of ['Χαλκός','Αγωγός','Γυαλί','Μονωτής','Σίδηρος','Αγωγός'])await tap(x);await next();
 await page.locator('.mini input').fill('ενεργεια');await tap('Καταχώριση');await next();
 await page.locator('form input').fill('120');await tap('Έλεγχος');await next();
 await tap('Κλείνω τον διακόπτη');await next();
 await page.locator('.mini textarea').fill('Σταθερός λόγος 8/4 = 4/2');await tap('Καταχώριση');await next();
 await tap('Η πρόοδός μου');await page.getByPlaceholder('Κωδικός μαθητή').fill('Α15');
 const download=page.waitForEvent('download');await tap('Κοινοποίηση ή λήψη προόδου');
 const json=path.join(tmp,'test.json');await (await download).saveAs(json);
 const data=JSON.parse(await fs.readFile(json));assert.equal(data.rows.length,15);
 await page.goto(url);await page.locator('#reports').tap();await page.locator('#reportsFile').setInputFiles(json);
 await page.getByPlaceholder('Σχόλιο καθηγητή').fill('Ορθό');
 await page.getByLabel('Αξιολόγηση απάντησης').selectOption('Επαρκής');
 await page.reload();await page.locator('#reports').tap();
 assert.equal(await page.getByPlaceholder('Σχόλιο καθηγητή').inputValue(),'Ορθό');
 assert.equal(await page.getByLabel('Αξιολόγηση απάντησης').inputValue(),'Επαρκής');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.ok((await page.locator('.metrics').innerText()).includes('13/14'));
 assert.deepEqual(errors,[]);console.log('PASS',process.env.WIDTH);
 }finally{await browser.close();await fs.rm(tmp,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exit(1);});
