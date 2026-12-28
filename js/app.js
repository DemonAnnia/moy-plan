// Точка входа: переходы и действия
import {$,iso,FIRST} from './utils.js';
import {get,put,exportText,importText} from './storage.js';
import {st} from './state.js';
import {TABS,render,nextUp} from './views.js';
import {report,nowTime} from './diary.js';
import {install,hideInstall,onInstallChange} from './install.js';
import {WORKOUTS} from './data/workouts.js';

function tab(t,top=1){st.tab=t;if(location.hash.slice(1)!=t)location.hash=t;render();if(top)scrollTo(0,0)}
function go(g){const[t,v]=g.split(':');if(t=='rec'){st.open=v;tab('recipes');const e=$('r-'+v);if(e)e.scrollIntoView()}
  if(t=='shop'){st.list=v;tab('shop')}if(t=='care')tab('care');if(t=='sport'){if(WORKOUTS[v])st.wo=v;tab('sport');if(v=='log')$('log').scrollIntoView()}}
let tm;
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
  if(D.tab)tab(D.tab);else if(D.day){st.day=D.day;render()}else if(D.from){st.day=st.from=D.from<FIRST?FIRST:D.from;render()}else if(D.list){st.list=D.list;render()}else if(D.wo){st.wo=D.wo;render()}else if(D.go)go(D.go);
  else if(D.del){put('m-'+D.del,{w:null,a:null,h:null});render()}
  else if(D.delf){put('f-'+st.day,{[D.delf]:null});render()}
  else if(D.send)copy(report(+D.send));else if(D.share)navigator.share({text:report(1)}).catch(()=>{});
  else if(b.id=='clr'){const p={};for(const k in get(st.list))p[k]=null;put(st.list,p);render()}
  else if(b.id=='cs'){put('care',{start:iso(new Date())});render()}
  else if(b.id=='inst')install();else if(b.id=='noinst')hideInstall();else if(b.id=='save')saveCopy();else if(b.id=='load')$('file').click();
  else if(b.id=='rest'){clearInterval(tm);const end=Date.now()+6e4,f=()=>{const n=Math.ceil((end-Date.now())/1000);b.textContent=n>0?'Осталось '+n+' с':'Отдых закончен, ещё раз 60 секунд';if(n<=0||!b.isConnected)clearInterval(tm)};f();tm=setInterval(f,250)}});
document.addEventListener('change',e=>{if(e.target.id=='file')return loadCopy(e.target.files[0]);const D=e.target.dataset;if(!D.d)return;put(D.d,{[D.i]:e.target.checked?true:null});e.target.closest('.it,.row').classList.toggle('done',e.target.checked);if(st.tab=='today')nextUp()});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id=='ff')return addFood();const n=i=>{const s=$(i).value.trim().replace(',','.');return s===''?null:+s},w=n('mw'),a=n('ma'),h=n('mh'),bad=(v,x,y)=>v!==null&&!(v>=x&&v<=y);
  if(w===null&&a===null&&h===null)return $('me').textContent='Впиши хотя бы одно число.';
  if(bad(w,30,250)||bad(a,40,200)||bad(h,50,220))return $('me').textContent='Проверь числа: похоже на опечатку.';
  const p={};if(w!==null)p.w=w;if(a!==null)p.a=a;if(h!==null)p.h=h;put('m-'+$('md').value,p);document.activeElement.blur();render();$('me').textContent='Сохранено.'});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(TABS.some(t=>t[0]==h)&&h!=st.tab){st.tab=h;render()}});

function addFood(){const x=$('fx').value.trim();if(!x)return;
  const ok=put('f-'+st.day,{['e'+Date.now()]:{t:$('ft').value||nowTime(),x}});document.activeElement.blur();render();$('fs').textContent=ok?'Записано.':'Не сохранилось: в телефоне нет места.'}
async function copy(text){try{await navigator.clipboard.writeText(text);$('fs').textContent='Скопировано. Открой чат с Claude и вставь.'}
  catch(e){const o=$('fo');o.hidden=false;o.value=text;o.focus();o.select();$('fs').textContent='Выдели текст и скопируй его.'}}
function saveCopy(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([exportText()],{type:'application/json'}));a.download='moy-plan-'+iso(new Date())+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e4);$('ds').textContent='Копия сохранена в загрузки.'}
async function loadCopy(file){if(!file)return;let msg='Готово, данные добавлены.';try{if(!importText(await file.text()))msg='Не получилось сохранить: в телефоне нет места.'}catch(e){msg='Это не похоже на копию плана.'}
  render();document.querySelector('.data').open=true;$('ds').textContent=msg}

const h=location.hash.slice(1);if(TABS.some(t=>t[0]==h))st.tab=h;
onInstallChange(()=>{if(st.tab=='today')render()});
render();

// Приложение могли не закрывать со вчера: при возвращении показываем сегодняшний день
let seen=iso(new Date());
document.addEventListener('visibilitychange',()=>{const d=iso(new Date());if(!document.hidden&&d!=seen){seen=d;if(d>=FIRST)st.day=st.from=d;render()}});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
