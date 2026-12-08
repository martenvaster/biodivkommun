'use strict';
/* Standalone Word (.docx) exporter using a valid uncompressed OOXML ZIP.
   No third-party CDN dependencies or server-side processing. */
(function(){
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const r=(s,bold=false)=>'<w:r><w:rPr><w:rFonts w:ascii="Aptos" w:hAnsi="Aptos"/>'+(bold?'<w:b/>':'')+'<w:sz w:val="20"/></w:rPr><w:t xml:space="preserve">'+esc(s)+'</w:t></w:r>';
const p=(s,bold=false)=>'<w:p><w:pPr><w:spacing w:after="110"/></w:pPr>'+r(s,bold)+'</w:p>';
const cell=(str,w,heading=false)=>'<w:tc><w:tcPr><w:tcW w:w="'+w+'" w:type="dxa"/><w:tcMar><w:top w:w="110" w:type="dxa"/><w:start w:w="140" w:type="dxa"/><w:bottom w:w="110" w:type="dxa"/><w:end w:w="140" w:type="dxa"/></w:tcMar>'+(heading?'<w:shd w:fill="E5EEE9"/>':'')+'</w:tcPr>'+str+'</w:tc>';
function table(records){
 const begin='<w:tbl><w:tblPr><w:tblW w:w="10000" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders><w:bottom w:val="single" w:color="CBD8CF" w:sz="4"/><w:insideH w:val="single" w:color="CBD8CF" w:sz="4"/></w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="3500"/><w:gridCol w:w="6500"/></w:tblGrid>';
 let rows='<w:tr><w:trPr><w:tblHeader/></w:trPr>'+cell(p('Åtgärd',true),3500,true)+cell(p('Innebörd',true),6500,true)+'</w:tr>';
 for(const item of records){
  const detail=String(item.description||'').split('\n').map(line=>p(line)).join('');
  rows+='<w:tr><w:trPr><w:cantSplit/></w:trPr>'+cell(p(item.title,true),3500)+cell(detail,6500)+'</w:tr>';
 }
 return begin+rows+'</w:tbl>';
}
const encoder=new TextEncoder();
const u16=(a,v)=>a.push(v&255,(v>>>8)&255);
const u32=(a,v)=>a.push(v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255);
const crcTable=Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xEDB88320^(c>>>1):c>>>1;return c>>>0;});
function crc(b){let c=0xFFFFFFFF;for(let j=0;j<b.length;j++)c=crcTable[(c^b[j])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0;}
function zip(files){
 const chunks=[],central=[];let offset=0;
 for(const [name,text] of files){
  const n=encoder.encode(name),data=encoder.encode(text),hash=crc(data),local=[];
  u32(local,0x04034b50);u16(local,20);u16(local,0x0800);u16(local,0);u16(local,0);u16(local,0);
  u32(local,hash);u32(local,data.length);u32(local,data.length);u16(local,n.length);u16(local,0);
  chunks.push(new Uint8Array(local),n,data);const rec=[];u32(rec,0x02014b50);u16(rec,20);u16(rec,20);u16(rec,0x0800);u16(rec,0);u16(rec,0);u16(rec,0);
  u32(rec,hash);u32(rec,data.length);u32(rec,data.length);u16(rec,n.length);u16(rec,0);u16(rec,0);u16(rec,0);u16(rec,0);u32(rec,0);u32(rec,offset);
  central.push(new Uint8Array(rec),n);
  offset+=local.length+n.length+data.length;
 }
 let size=0;for(const c of central)size+=c.length;chunks.push(...central);
 const end=[];u32(end,0x06054b50);u16(end,0);u16(end,0);u16(end,files.length);u16(end,files.length);u32(end,size);u32(end,offset);u16(end,0);
 chunks.push(new Uint8Array(end));
 return new Blob(chunks,{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
}
window.BIODIV_exportActionsDocx=function(items,labels){
 if(!items.length)throw Error('Inga åtgärder är valda');
 const groups=[];
 const structural=items.filter(x=>x.scope==='structural');
 if(structural.length)groups.push(['Övergripande åtgärder',structural]);
 for(const [id,title] of Object.entries(labels)){
  const found=items.filter(x=>x.scope==='thematic'&&x.area===id);
  if(found.length)groups.push([title,found]);
 }
 let body='<w:p><w:pPr><w:spacing w:after="200"/></w:pPr>'+r('Valda åtgärder för biologisk mångfald',true)+'</w:p>';
 for(const [title,records] of groups){
  body+='<w:p><w:pPr><w:keepNext/><w:spacing w:before="300" w:after="160"/></w:pPr>'+r(title,true)+'</w:p>'+table(records);
 }
 const documentXml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="900" w:bottom="900" w:left="1120" w:right="1120"/></w:sectPr></w:body></w:document>';
 const contentTypes='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>';
 const rels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';
 const emptyRels='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>';
 const blob=zip([['[Content_Types].xml',contentTypes],['_rels/.rels',rels],['word/document.xml',documentXml],['word/_rels/document.xml.rels',emptyRels]]);
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='valda-atgarder-biologisk-mangfald.docx';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
 return items.length;
};
})();
