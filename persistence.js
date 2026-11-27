'use strict';
/* Separat lagring av egna redigeringar, svar och lokala versionskopior.
   Grundfrågorna ligger kvar i index.html och uppdateras från GitHub. */
const BIODIV_CONFIG_KEY='biodiv-own-edits-v3';
const BIODIV_ANSWERS_KEY='biodiv-survey-answers-v3';
const BIODIV_META_KEY='biodiv-view-meta-v3';
const BIODIV_HISTORY_KEY='biodiv-edit-history-v3';
const BIODIV_LEGACY_BACKUP='biodiv-legacy-backup-v1';
function readStoredJSON(key,fallback){
  try { const raw=localStorage.getItem(key);return raw===null?fallback:JSON.parse(raw); }
  catch(e){return fallback;}
}
function editableFields(obj,original,keys){
 const result={};keys.forEach(k=>{if(obj&&typeof obj[k]==='string'&&obj[k]!==original[k])result[k]=obj[k];});return result;
}
function makeQuestionOverrides(areas){
 const data={};
 for(const area of areas){
  const base=defaults.find(x=>x.id===area.id);if(!base)continue;
  const baseIds=new Set(base.questions.map(q=>q.id));
  const areaFields=editableFields(area,base,['name','intro']);
  const qChanges={},extras=[];
  area.questions.forEach(q=>{
    if(!q||typeof q.id!=='string')return;
    const original=base.questions.find(b=>b.id===q.id);
    if(original){const overrides=editableFields(q,original,['title','detail']);if(Object.keys(overrides).length)qChanges[q.id]=overrides;}
    else extras.push({id:q.id,title:q.title||'Ny aktivitet',detail:q.detail||'',options:[...COMMON_OPTIONS]});
  });
  const removed=base.questions.filter(q=>!area.questions.some(x=>x.id===q.id)).map(q=>q.id);
  if(Object.keys(areaFields).length||Object.keys(qChanges).length||extras.length||removed.length||area.questions.some((q,i)=>q.id!==[...base.questions.filter(b=>!removed.includes(b.id)),...extras][i]?.id)){
   data[area.id]={...areaFields,questions:qChanges,extraQuestions:extras,removed,order:area.questions.map(q=>q.id)};
  }
 }
 return data;
}
function extractEditableConfig(st){
 return {schema:3,areaEdits:makeQuestionOverrides(st.areas),actionEdits:st.actionEdits||{},extraActions:st.extraActions||[],hiddenActionIds:Array.isArray(st.hiddenActionIds)?st.hiddenActionIds:[]};
}
function applyEditableConfig(cfg){
 const st=initial();
 const areaEdits=cfg&&cfg.areaEdits&&typeof cfg.areaEdits==='object'?cfg.areaEdits:{};
 for(const area of st.areas){
  const edit=areaEdits[area.id];if(!edit)continue;
  if(typeof edit.name==='string')area.name=edit.name;
  if(typeof edit.intro==='string')area.intro=edit.intro;
  const removed=new Set(Array.isArray(edit.removed)?edit.removed:[]);
  area.questions=area.questions.filter(q=>!removed.has(q.id));
  for(const q of area.questions){
    const patch=edit.questions?.[q.id]||{};
    if(typeof patch.title==='string')q.title=patch.title;
    if(typeof patch.detail==='string')q.detail=patch.detail;
  }
  const known=new Set(area.questions.map(q=>q.id));
  for(const q of Array.isArray(edit.extraQuestions)?edit.extraQuestions:[]){
   if(q&&typeof q.id==='string'&&!known.has(q.id)){
     area.questions.push({id:q.id,title:String(q.title||'Ny aktivitet'),detail:String(q.detail||''),options:[...COMMON_OPTIONS]});known.add(q.id);
   }
  }
  if(Array.isArray(edit.order)){
    const index=new Map(edit.order.map((id,i)=>[id,i]));
    area.questions.sort((a,b)=>(index.get(a.id)??999999)-(index.get(b.id)??999999));
  }
 }
 st.actionEdits=cfg&&cfg.actionEdits&&typeof cfg.actionEdits==='object'?cfg.actionEdits:{};
 st.extraActions=cfg&&Array.isArray(cfg.extraActions)?cfg.extraActions:[];
 st.hiddenActionIds=cfg&&Array.isArray(cfg.hiddenActionIds)?cfg.hiddenActionIds:[];
 return st;
}
function loadPersistedState(){
 const config=readStoredJSON(BIODIV_CONFIG_KEY,null);
 if(config&&config.schema===3){
  const st=applyEditableConfig(config);
  const answers=readStoredJSON(BIODIV_ANSWERS_KEY,{});
  const meta=readStoredJSON(BIODIV_META_KEY,{});
  st.answers=answers&&typeof answers==='object'?answers:{};
  if(typeof meta.municipality==='string')st.municipality=meta.municipality;
  if(st.areas.some(a=>a.id===meta.selectedArea))st.selectedArea=meta.selectedArea;
  st.modified=meta.modified||st.modified;
  return st;
 }
 // Läs den tidigare prototypens data en gång, och behåll originalet som säkerhetskopia.
 const oldRaw=localStorage.getItem(STORAGE);
 if(!oldRaw)return initial();
 try{
  const old=JSON.parse(oldRaw);
  if(!old||!Array.isArray(old.areas))return initial();
  if(!localStorage.getItem(BIODIV_LEGACY_BACKUP))localStorage.setItem(BIODIV_LEGACY_BACKUP,oldRaw);
  const cfg={schema:3,areaEdits:makeQuestionOverrides(old.areas),actionEdits:old.actionEdits||{},extraActions:old.extraActions||[],hiddenActionIds:Array.isArray(old.hiddenActionIds)?old.hiddenActionIds:[]};
  const st=applyEditableConfig(cfg);
  st.answers=old.answers&&typeof old.answers==='object'?old.answers:{};
  if(old.version!==2){for(const id of Object.keys(st.answers)){if(Number.isInteger(st.answers[id]))delete st.answers[id];}}
  st.municipality=old.municipality||'';
  if(st.areas.some(a=>a.id===old.selectedArea))st.selectedArea=old.selectedArea;
  st.modified=old.modified||st.modified;
  localStorage.setItem(BIODIV_CONFIG_KEY,JSON.stringify(cfg));
  localStorage.setItem(BIODIV_ANSWERS_KEY,JSON.stringify(st.answers));
  localStorage.setItem(BIODIV_META_KEY,JSON.stringify({municipality:st.municipality,selectedArea:st.selectedArea,modified:st.modified}));
  return st;
 }catch(e){return initial();}
}
let previousConfigText='',historyTimer=null;
function writePersistedState(st){
 st.modified=new Date().toISOString();
 const cfgText=JSON.stringify(extractEditableConfig(st));
 localStorage.setItem(BIODIV_CONFIG_KEY,cfgText);
 localStorage.setItem(BIODIV_ANSWERS_KEY,JSON.stringify(st.answers||{}));
 localStorage.setItem(BIODIV_META_KEY,JSON.stringify({municipality:st.municipality||'',selectedArea:st.selectedArea,modified:st.modified}));
 if(previousConfigText!==cfgText){
   previousConfigText=cfgText;
   clearTimeout(historyTimer);
   historyTimer=setTimeout(()=>{try{saveLocalVersion(st,'Automatisk version');}catch(e){}},1600);
 }
}
function saveLocalVersion(st,label='Sparad version'){
 const all=readStoredJSON(BIODIV_HISTORY_KEY,[]);
 const snapshot=JSON.stringify({...st,tab:'survey',editId:null});
 if(all.length&&all[0].snapshot===snapshot)return;
 all.unshift({at:new Date().toISOString(),label,snapshot});
 localStorage.setItem(BIODIV_HISTORY_KEY,JSON.stringify(all.slice(0,15)));
}
function getLocalVersions(){return readStoredJSON(BIODIV_HISTORY_KEY,[]);}
function getLegacyBackup(){return readStoredJSON(BIODIV_LEGACY_BACKUP,null);}
