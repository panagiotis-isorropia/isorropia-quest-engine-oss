// SPDX-License-Identifier: MPL-2.0
// This Source Code Form is subject to the Mozilla Public License, v. 2.0.
// If a copy of the MPL was not distributed with this file, obtain one at https://mozilla.org/MPL/2.0/.
// Minimal offline OOXML writer. Text is always an inline string, never a formula.
function workbook(sheets){
 const ns='http://schemas.openxmlformats.org/',sheet=ns+'spreadsheetml/2006/main',rel=ns+'officeDocument/2006/relationships',pack=ns+'package/2006/relationships';
 const xml=x=>String(x??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const entries=Object.entries(sheets),each=fn=>entries.map(([name],i)=>fn(xml(name),i+1)).join('');
 const files={
  '[Content_Types].xml':'<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+each((_,i)=>'<Override PartName="/xl/worksheets/s'+i+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>')+'</Types>',
  '_rels/.rels':'<Relationships xmlns="'+pack+'"><Relationship Id="r1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
  'xl/workbook.xml':'<workbook xmlns="'+sheet+'" xmlns:r="'+rel+'"><sheets>'+each((name,i)=>'<sheet name="'+name+'" sheetId="'+i+'" r:id="r'+i+'"/>')+'</sheets></workbook>',
  'xl/_rels/workbook.xml.rels':'<Relationships xmlns="'+pack+'">'+each((_,i)=>'<Relationship Id="r'+i+'" Type="'+rel+'/worksheet" Target="worksheets/s'+i+'.xml"/>')+'</Relationships>'
 };
 entries.forEach(([,rows],i)=>{
  files['xl/worksheets/s'+(i+1)+'.xml']='<worksheet xmlns="'+sheet+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="'+rows[0].length+'" width="28" customWidth="1"/></cols><sheetData>'+rows.map(r=>'<row>'+r.map(v=>typeof v==='number'?'<c><v>'+v+'</v></c>':'<c t="inlineStr"><is><t>'+xml(v)+'</t></is></c>').join('')+'</row>').join('')+'</sheetData></worksheet>';
 });
 const enc=new TextEncoder(),u=n=>[n&255,n>>>8&255],w=n=>[...u(n),...u(n>>>16)],parts=[],dir=[];
 let offset=0;
 for(const [name,content] of Object.entries(files)){
  const data=enc.encode(content),path=enc.encode(name);let crc=-1;
  for(const byte of data){crc^=byte;for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}
  const common=[...u(20),...u(0),...u(0),...u(0),...u(33),...w(~crc),...w(data.length),...w(data.length),...u(path.length),...u(0)];
  const header=new Uint8Array([...w(0x04034b50),...common,...path]);
  parts.push(header,data);dir.push(...w(0x02014b50),...u(20),...common,...w(0),...u(0),...w(0),...w(offset),...path);
  offset+=header.length+data.length;
 }
 const n=Object.keys(files).length;
 return new Blob([...parts,new Uint8Array(dir),new Uint8Array([...w(0x06054b50),...w(0),...u(n),...u(n),...w(dir.length),...w(offset),...u(0)])]);
}
