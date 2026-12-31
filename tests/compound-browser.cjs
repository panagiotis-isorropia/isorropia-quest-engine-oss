// SPDX-License-Identifier: MPL-2.0
// This Source Code Form is subject to the Mozilla Public License, v. 2.0.
// If a copy of the MPL was not distributed with this file, obtain one at https://mozilla.org/MPL/2.0/.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs/promises'),os=require('node:os');
const E=require('../engine.js');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
const w=+(process.env.WIDTH||390),tmp=await fs.mkdtemp(path.join(os.tmpdir(),'quest10-'));
try{
 const page=await browser.newPage({viewport:{width:w,height:844},hasTouch:true,isMobile:true,acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});page.on('dialog',d=>d.accept());page.setDefaultTimeout(9000);
 const studio=path.resolve('Quest-Studio.html');
 await page.goto('file://'+studio);
 await page.locator('#editCompound').tap();
 assert.deepEqual(await page.evaluate(()=>E.validate(project)),[]);
 const p=await page.evaluate(()=>E.copy(project)),t=p.stages.find(s=>s.type==='compound');
 await page.getByRole('button',{name:'Έλεγχος τύπων και παραλλαγών'}).tap();await page.getByText('12 έγκυροι συνδυασμοί',{exact:false}).first().waitFor();
 const dl=page.waitForEvent('download');await page.locator('#export').tap();const game=process.env.OUTPUT||path.join(tmp,'quest.html');await(await dl).saveAs(game);
 await page.context().setOffline(true);await page.goto('file://'+game);
 const tap=async n=>page.getByRole('button',{name:n,exact:true}).filter({visible:true}).first().tap();
 await tap('Μίλησε στον μηχανικό');await tap('Συνέχεια');await tap('Εξερεύνησε τον χάρτη');

 await tap('Θάλαμος δοκιμών');await tap('Χειρίσου τη διάταξη');
 await page.locator('.compound-part').waitFor();
 // Actual generated data, never use an assumed variant.
 const d=await page.locator('.compound-data dd').allTextContents(),env=Object.fromEntries(d.map(x=>{const m=x.match(/^([A-Za-z]+) = ([\d,.-]+)/);return [m[1],Number(m[2].replace(',','.'))];}));
 const actual={v:env.m*env.u/(env.m+env.M)};actual.loss=env.m*env.u**2/2-(env.m+env.M)*actual.v**2/2;actual.A=actual.v/Math.sqrt(env.k/(env.m+env.M));actual.F=env.k*actual.A;
 await page.screenshot({path:'/tmp/quest10-worksheet-'+w+'.png'});
 await tap('Υπόδειξη 0/1');
 await page.getByRole('textbox',{name:'Απάντηση v',exact:true}).fill(String(env.u));await tap('Έλεγξε το αποτέλεσμα');
 await page.getByText('Μετά την κρούση κινούνται και τα δύο σώματα μαζί.',{exact:false}).first().waitFor();
 const answer=async(id,value,setting=false)=>{const box=page.getByRole('textbox',{name:'Απάντηση '+id,exact:true});await box.fill(String(value).replace('.',','));await tap(setting?'Καταχώρισε ρύθμιση':'Έλεγξε το αποτέλεσμα');};
 await answer('v',actual.v);await answer('loss',actual.loss);
 await tap('Υπόδειξη 0/2');await tap('Υπόδειξη 1/2');await page.locator('math').first().waitFor();await answer('A',actual.A,true);await answer('F',actual.F,true);
 await page.locator('.compound-machine').waitFor();await page.screenshot({path:'/tmp/quest10-machine-'+w+'.png'});
 await page.getByRole('textbox',{name:'Μέγιστη διαδρομή',exact:true}).fill('0');await page.getByRole('textbox',{name:'Όριο δύναμης',exact:true}).fill('0');await tap('Ενεργοποίησε τη διάταξη ασφαλείας');await page.getByText('Οι ρυθμίσεις δεν συμφωνούν',{exact:false}).first().waitFor();
 await page.getByRole('textbox',{name:'Μέγιστη διαδρομή',exact:true}).fill(String(actual.A));await page.getByRole('textbox',{name:'Όριο δύναμης',exact:true}).fill(String(actual.F));await tap('Ενεργοποίησε τη διάταξη ασφαλείας');await tap('Εξερεύνησε τον χάρτη');
 await tap('Κέντρο ελέγχου');await tap('Μίλησε στον μηχανικό');await tap('Συνέχεια');await tap('Ολοκλήρωση ιστορίας');
 await page.getByText('Η περιπέτεια ολοκληρώθηκε!',{exact:true}).first().waitFor();
 await page.getByText('Η πρόοδός μου',{exact:true}).first().tap();await page.getByRole('textbox',{name:'Κωδικός μαθητή'}).fill('TEST10');
 const download=page.waitForEvent('download');await tap('Κοινοποίηση ή λήψη προόδου');const rpt=path.join(tmp,'progress.json');await(await download).saveAs(rpt);
 const data=JSON.parse(await fs.readFile(rpt,'utf8')),r=data.rows.find(r=>r.type==='compound');assert.equal(r.parts.length,4);assert.ok(r.parts.every(q=>q.status==='correct'));assert.equal(r.parts[0].errors,1);assert.equal(r.parts[2].hints,2);assert.equal(r.activationErrors,1);assert.equal(r.activated,true);assert.equal(data.completed,p.stages.length);
 await page.goto('file://'+studio);await page.locator('#reports').tap();await page.locator('#reportsFile').setInputFiles(rpt);await page.getByText('Βαθμολογία σύνθετων · 1',{exact:true}).waitFor();await page.getByText('Σύνθετα ερωτήματα · 4',{exact:true}).waitFor();
 const excel=page.waitForEvent('download');await page.locator('#excel').tap();const xlsx=path.join(tmp,'report.xlsx');await(await excel).saveAs(xlsx);assert.ok((await fs.stat(xlsx)).size>5000);
 assert.deepEqual(errors,[]);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));console.log('PASS compound mobile/offline, 4 parts, activation, reports, Excel '+w+' '+('generic'));
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
