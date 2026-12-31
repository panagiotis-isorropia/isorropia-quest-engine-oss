// SPDX-License-Identifier: MPL-2.0
// This Source Code Form is subject to the Mozilla Public License, v. 2.0.
// If a copy of the MPL was not distributed with this file, obtain one at https://mozilla.org/MPL/2.0/.
const test=require('node:test'),assert=require('node:assert/strict');
const {metrics,merge,parse,tables}=require('../analytics.js');
const row=(id,phase,t,...kinds)=>({id,title:id,goal:'Κίνηση',phase,events:kinds.map((kind,i)=>({kind,id,value:'',misconception:kind==='error'?'Μονάδες':'',ms:1000,at:t+i}))});
const d={code:'A07',game:'isorropia-quest-v1-123',project:'P',version:'0.4',total:3,completed:3,rows:[row('a','Διαγνωστική',1,'error','restart','solved'),row('b','Τελική',100,'hint','solved'),row('c','Επανέλεγχος',86400001,'solved','link')]};
test('first response, independent, delayed and post-solution links',()=>{
 const [a,b,c]=metrics(parse(d));assert.ok(!a.first&&a.solo);assert.ok(b.first&&!b.solo);assert.ok(c.clean);
 const t=tables([[d]]);assert.equal(t['Εξέλιξη'][1][5],24);assert.equal(t['Πιθανές παρανοήσεις'][1][1],'Μονάδες');
});
test('incremental imports, duplicates, groups, invalid records',()=>{
 const db={},old={...d,completed:1,rows:d.rows.slice(0,1)};
 assert.ok(merge(db,'A',d));assert.ok(merge(db,'A',old));assert.ok(!merge(db,'A',d));assert.ok(merge(db,'B',d));
 const t=tables([Object.values(db)[0]]);assert.equal(t['Ιστορικό'].length,3);assert.equal(t['Ενέργειες'].length,8);
 assert.throws(()=>parse({...d,rows:[{}]}));assert.throws(()=>parse({...d,rows:[row('x','',1,'bad')]}));
});
