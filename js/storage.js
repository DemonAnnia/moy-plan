// Отметки и замеры хранятся только в браузере этого телефона
const KEY='moy-plan-v1';
let data={};
try{data=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}

// Раньше уход отмечался одной галочкой: переносим её на отдельные шаги
for(const [d,v] of Object.entries(data))if(d.startsWith('t-')&&v){
  if(v.am){Object.assign(v,{a2:true,a3:true,a4:true});delete v.am}
  if(v.pm){Object.assign(v,{p2:true,p3:true,p4:true});delete v.pm}}

const plain=o=>o&&typeof o==='object'&&!Array.isArray(o);
function save(){try{localStorage.setItem(KEY,JSON.stringify(data));return true}catch(e){return false}}

export const get=doc=>({...data[doc]});
export const docs=()=>Object.keys(data);

// null в patch удаляет поле
export function put(doc,patch){
  const next={...data[doc],...patch};
  for(const k in next)if(next[k]===null)delete next[k];
  if(Object.keys(next).length)data[doc]=next;else delete data[doc];
  return save()}

export const exportText=()=>JSON.stringify({app:'moy-plan',version:1,data},null,1);

// Проверяет файл и добавляет его данные к текущим
export function importText(text){
  const f=JSON.parse(text);
  if(f.app!=='moy-plan'||!plain(f.data))throw new Error('format');
  const date=/^\d{4}-\d{2}-\d{2}$/;
  for(const [doc,v] of Object.entries(f.data)){
    if(!plain(v)||!/^(t-\d{4}-\d{2}-\d{2}|f-\d{4}-\d{2}-\d{2}|m-\d{4}-\d{2}-\d{2}|s\d|care)$/.test(doc))continue;
    const ok={};
    for(const [k,x] of Object.entries(v)){
      if(doc==='care'){if(k==='start'&&date.test(x))ok[k]=x}
      else if(doc[0]==='m'){if('wah'.includes(k)&&Number.isFinite(x))ok[k]=x}
      else if(doc[0]==='f'){if(/^e\d{1,16}$/.test(k)&&plain(x)&&/^\d{2}:\d{2}$/.test(x.t)&&typeof x.x==='string')ok[k]={t:x.t,x:x.x.slice(0,500)}}
      else if(/^\w{1,8}$/.test(k)&&x===true)ok[k]=true}
    data[doc]={...data[doc],...ok}}
  return save()}

// Просим браузер не чистить данные сам
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
