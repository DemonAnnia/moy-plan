// Дневник: записи о еде и текст, который можно переслать
import {esc,iso,add,nice,WD,dt,pad} from './utils.js';
import {get} from './storage.js';
import {st} from './state.js';
import {items} from './schedule.js';

export const nowTime=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())};
const entries=d=>Object.entries(get('f-'+d)).map(([id,e])=>({id,...e})).sort((a,b)=>a.t<b.t?-1:a.t>b.t?1:a.id<b.id?-1:1);

export function vDiary(){const a=entries(st.day);
  return `<form id="ff"><label class="wide">Что съела или выпила<textarea id="fx" rows="2" maxlength="500" required placeholder="2 бутерброда с сыром, чай без сахара"></textarea></label><label>Время, пусто – сейчас<input type="time" id="ft"></label><button class="b">Записать</button></form>
  ${a.length?a.map(e=>`<div class="log"><span><b>${esc(e.t)}</b> ${esc(e.x)}</span><button class="g" data-delf="${esc(e.id)}" aria-label="Удалить запись ${esc(e.t)}">Удалить</button></div>`).join(''):'<p class="m">За этот день записей нет. Пиши просто, как говоришь: «тарелка супа, кусок хлеба».</p>'}
  <h2>Передать в Claude</h2><p>В сообщение войдут еда, отметки дня, уход и замеры.</p>
  <p class="acts"><button class="b" data-send="1">Скопировать день</button><button class="g" data-send="7">Скопировать 7 дней</button>${navigator.share?'<button class="g" data-share="1">Поделиться днём</button>':''}</p><p id="fs" role="status"></p><textarea id="fo" rows="8" readonly hidden aria-label="Текст для Claude"></textarea>`}

// Один день простым текстом
function dayText(d){
  const g=get('t-'+d),m=get('m-'+d),a=entries(d),L=[`${WD[dt(d).getDay()]}, ${nice(d)} ${d.slice(0,4)}`];
  if(a.length)L.push('Съела:',...a.map(e=>`- ${e.t} ${e.x}`));else L.push('Еда: записей нет');
  const units=items(d),done=units.filter(i=>!i.steps&&g[i.id]).map(i=>`${i.t} ${i.n}`);
  if(done.length)L.push('Отмечено по плану:',...done.map(x=>'- '+x));
  for(const u of units.filter(i=>i.steps)){const yes=u.steps.filter(s=>g[s.id]).map(s=>s.n),no=u.steps.filter(s=>!g[s.id]).map(s=>s.n);
    if(yes.length)L.push(`${u.n}: сделано – ${yes.join(', ')}${no.length?'; не отмечено – '+no.join(', '):''}`)}
  const z=[m.w&&`вес ${m.w} кг`,m.a&&`талия ${m.a} см`,m.h&&`бёдра ${m.h} см`].filter(Boolean);
  if(z.length)L.push('Замеры: '+z.join(', '));
  return L.join('\n')}

export function report(n){const out=[];
  for(let i=n-1;i>=0;i--){const d=add(st.day,-i);if(n===1||Object.keys({...get('f-'+d),...get('t-'+d),...get('m-'+d)}).length)out.push(dayText(d))}
  return 'Мой план, дневник\n\n'+(out.length?out.join('\n\n'):'За эти дни записей нет.')}
