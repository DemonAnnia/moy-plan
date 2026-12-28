// Разметка вкладок
import {$,esc,iso,dt,add,diff,nice,FIRST,WD,W2} from './utils.js';
import {get,docs} from './storage.js';
import {st} from './state.js';
import {items,units} from './schedule.js';
import {vDiary,nowTime} from './diary.js';
import {installCard} from './install.js';
import {SHOP} from './data/shopping.js';
import {RECIPES} from './data/recipes.js';
import {WORKOUTS} from './data/workouts.js';
import {STAGES,PRODUCTS} from './data/care.js';

const ICON={today:'<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>',shop:'<path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0"/>',recipes:'<path d="M4 10h16v4a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6zM9 3v3M15 3v3"/>',sport:'<path d="M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12"/>',diary:'<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM9 9h6M9 13h6"/>',care:'<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>'};
export const TABS=[['today','День'],['diary','Дневник'],['shop','Покупки'],['recipes','Рецепты'],['sport','Спорт'],['care','Уход']];

const chk=(doc,id,label)=>`<input type="checkbox" id="${doc}_${id}" data-d="${doc}" data-i="${id}" ${get(doc)[id]?'checked':''} aria-label="${esc(label)}">`;

function head(){
  const T={shop:['Покупки','Отмечай прямо в магазине'],recipes:['Рецепты','Пошагово, с проверкой готовности'],sport:['Тренировки','Три раза в неделю по 30–40 минут'],diary:['Дневник',''],care:['Уход за кожей','Всё из того, что уже есть дома']}[st.tab];
  const today=st.tab=='today',day=today||st.tab=='diary',now=iso(new Date());$('days').hidden=!day;$('next').hidden=!today;$('days').style.display=day?'':'none';
  $('ttl').textContent=today?WD[dt(st.day).getDay()]:T[0];$('sub').textContent=day?nice(st.day)+(st.day==now?', сегодня':''):T[1];
  if(day){if(diff(st.from,st.day)<0||diff(st.from,st.day)>6)st.from=st.day;let h=`<button data-from="${add(st.from,-7)}" aria-label="Раньше на неделю" ${st.from<=FIRST?'disabled style="opacity:.3"':''}>‹</button>`;
    for(let i=0;i<7;i++){const d=add(st.from,i);h+=`<button data-day="${d}" class="${d==now?'now':''}" ${d==st.day?'aria-current="date"':''} aria-label="${nice(d)}">${W2[dt(d).getDay()]}<b>${dt(d).getDate()}</b></button>`}
    $('days').innerHTML=h+`<button data-from="${add(st.from,7)}" aria-label="Дальше на неделю">›</button>`;if(today)nextUp()}
  $('nav').innerHTML=TABS.map(([k,n])=>`<button data-tab="${k}" ${k==st.tab?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>${n}</button>`).join('')}
// Ближайшее неотмеченное дело. Сегодня пропускаем то, что прошло больше полутора часов назад
export function nextUp(){const a=units(st.day),g=get('t-'+st.day),k=a.filter(i=>g[i.id]).length,left=a.filter(i=>!g[i.id]);
  const min=t=>t=='Утро'?540:t=='Вечер'?1320:+t.split(':')[0]*60+ +t.split(':')[1],now=min(nowTime()),n=st.day==iso(new Date())?left.find(i=>min(i.t)>=now-90)||left[left.length-1]:left[0];
  $('next').innerHTML=n?`<span>Дальше${/\d/.test(n.t)?' в '+n.t:''} · отмечено ${k} из ${a.length}</span><strong>${n.n}</strong><span>${n.q}</span>`:'<strong>На этот день всё отмечено</strong>'}
const goBtn=g=>{if(!g)return'';const t=g.split(':')[0];return `<button class="r" data-go="${g}">${{rec:'Рецепт',shop:'Список',sport:'Открыть',care:'Как'}[t]}</button>`};
function vToday(){const a=items(st.day),doc='t-'+st.day,g=get(doc);let h='';
  const shelf=st.day<='2026-12-30'||(st.day>='2027-01-10'&&[0,1,2,3].includes(dt(st.day).getDay()));
  if(shelf){const first=st.day<='2026-12-30',d1=first?['Пн, 18:45','Вт, 12:30','Вт, 17:15','Ср, 12:30']:['Пн, 12:30','Вт, 12:30','Вт, 20:15','Ср, 12:30'];
    const buck=i=>first||i<2;
    h+='<div class="shelf">'+d1.map((t,i)=>`<div class="box"><i><u style="background:${buck(i)?'#6fae3e':'#e4572e'}"></u><u style="background:${buck(i)?'#f3c98b':'#c98a4b'}"></u><u style="background:${buck(i)?'#8a5a3a':'#f08a4b'}"></u><b>${i+1}</b></i>${buck(i)?'Гречка, курица':'Индейка, чечевица'}<br><b>${t}</b></div>`).join('')+'</div>'}
  h+=a.map(i=>i.steps?`<div class="row x"><time>${i.t}</time><div class="steps"><b>${i.n}</b>${i.q?`<span class="q">${i.q}</span>`:''}${i.steps.map(s=>`<label class="it ${g[s.id]?'done':''}">${chk(doc,s.id,s.n)}<span>${s.n}</span></label>`).join('')}${goBtn(i.go)}</div></div>`:`<div class="row ${i.x?'x':''} ${g[i.id]?'done':''}"><time>${i.t}</time><div><label for="${doc}_${i.id}"><b>${i.n}</b><span class="q">${i.q}</span></label>${goBtn(i.go)}</div>${chk(doc,i.id,i.n)}</div>`).join('');
  if(!get('care').start)h+='<p class="note">Нажми «Начать» во вкладке «Уход», и средства по шагам появятся здесь.</p>';
  return installCard()+h+dataPanel()}
function vShop(){const l=SHOP.find(x=>x.id==st.list);let n=0;
  return `<div class="pick">${SHOP.map(x=>`<button class="g" data-list="${x.id}" aria-pressed="${x==l}">${x.id=='s1'&&iso(new Date())!='2026-12-27'?'27 декабря':x.n}</button>`).join('')}</div><p class="m">${l.h}</p><div class="cols">${l.g.map(([t,a])=>`<section><h2 style="margin-top:16px">${t}</h2>${a.map(s=>{const id='p'+n++;return `<label class="it ${get(l.id)[id]?'done':''}">${chk(l.id,id,s)}<span>${s}</span></label>`}).join('')}</section>`).join('')}</div><p><button class="g" id="clr">Снять все галочки</button></p>`}
const vRec=()=>`<div style="margin-top:12px">${RECIPES.map(([id,n,t,q,s])=>`<details id="r-${id}" ${st.open==id?'open':''}><summary>${n}<span>${t}</span></summary><p>${q}</p><ol>${s.map(x=>`<li>${x}</li>`).join('')}</ol></details>`).join('')}</div><h2>Правила для новичка</h2><ul><li>Сырую курицу не мой. После неё вымой руки, нож и доску с мылом.</li><li>Почти всё готовь на среднем огне. Если дымит, убавь.</li><li>Готовое убирай в холодильник в течение 2 часов и съедай за 3 дня.</li><li>Разогревай, пока еда не станет горячей целиком.</li></ul>`;
function stage(){const d=iso(new Date());if(d<'2027-01-11')return'Сейчас: по 2 подхода, учишь технику. Гантели не нужны, хватит рюкзака с книгами.';const w=Math.floor(diff('2027-01-11',d)/7)%12+1;return `Неделя ${w} из 12: `+(w<3?'по 2 подхода, учишь технику.':w<7?'по 3 подхода, в конце остаются силы на 2–3 повтора.':w<12?'по 3 подхода. Все выходят на верхней границе? Прибавь 1–2 кг.':'по 2 подхода с привычным весом, восстановление.')}
function avg(a){return a.length?a.reduce((x,y)=>x+y,0)/a.length:null}
function vSport(){const now=iso(new Date()),ms=docs().filter(k=>/^m-/.test(k)).map(k=>({d:k.slice(2),...get(k)})).filter(m=>m.w||m.a||m.h).sort((a,b)=>a.d<b.d?1:-1);
  const wk=(f,t)=>avg(ms.filter(m=>m.w&&diff(m.d,now)>=f&&diff(m.d,now)<t).map(m=>+m.w)),x=wk(0,7),y=wk(7,14),f=v=>v.toFixed(1).replace('.',',');
  return `<div class="pick">${[['A','A · понедельник'],['B','B · четверг'],['C','C · суббота']].map(([k,n])=>`<button class="g" data-wo="${k}" aria-pressed="${k==st.wo}">${n}</button>`).join('')}</div><p class="note">${stage()}</p>
  <div class="ex"><b>Разминка</b><em>4 минуты</em><p>Ходьба на месте, круги плечами, 10 наклонов с прямой спиной, 10 приседаний без веса</p></div>${WORKOUTS[st.wo].map(e=>`<div class="ex"><b>${e[0]}</b><em>${e[1]}</em><p>${e[2]}</p></div>`).join('')}
  <p><button class="b" id="rest">Отдых 60 секунд</button></p><p class="m">Острая боль в суставе или спине – остановись и замени упражнение.</p>
  <h2 id="log">Замеры</h2><p>Вес 2–3 раза в неделю утром, талия и бёдра раз в 2 недели. Смотри на среднее за неделю, а не на один день. После праздников взвесься 6–7 января.</p>
  ${x?`<p class="note"><b>Среднее за 7 дней: ${f(x)} кг.</b> ${y?`Неделей раньше: ${f(y)} кг.`:'Сравнение появится через неделю.'}</p>`:''}
  <form id="mf"><label>Дата<input type="date" id="md" required min="2026-12-01" value="${now}"></label><label>Вес, кг<input id="mw" inputmode="decimal" autocomplete="off"></label><label>Талия, см<input id="ma" inputmode="decimal" autocomplete="off"></label><label>Бёдра, см<input id="mh" inputmode="decimal" autocomplete="off"></label><button class="b">Сохранить</button></form><p id="me" role="status" class="s"></p>
  ${ms.map(m=>`<div class="log"><span><b>${esc(nice(m.d))}</b> ${[m.w&&f(+m.w)+' кг',m.a&&'талия '+f(+m.a),m.h&&'бёдра '+f(+m.h)].filter(Boolean).join(' · ')}</span><button class="g" data-del="${esc(m.d)}" aria-label="Удалить замер ${esc(nice(m.d))}">Удалить</button></div>`).join('')}`}
function vCare(){const c=get('care').start,now=iso(new Date()),k=c?diff(c,now):-1;const ph=k<0?0:k<14?1:k<28?2:3;
  return `<p class="note">${c?`Уход начат ${nice(c)}, день ${k+1}. <button class="r" id="cs">Начать заново</button>`:'Все средства уже есть. Нажми, и этапы посчитаются сами. <br><button class="b" id="cs" style="margin-top:10px">Начать сегодня</button>'}</p>
  <div class="cols"><section><h2>Утро, 5 минут</h2><ol><li>Почисти зубы 2 минуты. Потом умывайся: паста у рта смоется.</li><li>Умойся водой. Если лицо блестит, возьми каплю пенки.</li><li>Celimax: немного, ладонями.</li><li>Крем Round Lab размером с горошину.</li><li>С конца февраля добавь SPF 50.</li></ol></section><section><h2>Вечер, 7 минут</h2><ol><li>Почисти зубы 2 минуты.</li><li>Сними макияж, если он был.</li><li>Пенка Round Lab 30 секунд, промокни полотенцем, дай коже высохнуть.</li><li>В вечер Aravia: тонкий слой на весь лоб и другие места с высыпаниями, не у глаз и не на губы. В другие вечера: Celimax.</li><li>Крем Round Lab, на губы – маска Round Lab.</li></ol></section></div>
  <h2>Этапы</h2>${STAGES.map((p,i)=>`<div class="ex"><b>${p[0]}</b><em>${ph==i+1?'сейчас':''}</em><p>${p[1]}</p></div>`).join('')}
  <h2>Средства</h2>${PRODUCTS.map(p=>`<div class="ex"><b>${p[0]}</b><em>${p[1]}</em><p>${p[2]}</p></div>`).join('')}
  <h2>Важно</h2><ul><li>Не выдавливай, не протирай спиртом, не три скрабом, не добавляй сразу другие кислоты и ретинол.</li><li>Лёгкое пощипывание бывает. При сильном жжении, отёке или сыпи смой и отмени.</li><li>Не начинай Aravia и Азелик при аллергии на их компоненты. При беременности и кормлении сначала спроси врача.</li><li>Высыпания чешутся, появились внезапно, болят или не проходят 8–12 недель – иди к дерматологу.</li></ul><p><button class="g" data-go="shop:s4">Список средств</button></p>`}

const dataPanel=()=>`<details class="data"><summary>Мои данные</summary><p>Галочки, дневник и замеры лежат только в этом телефоне. Если очистить данные браузера, они пропадут, поэтому иногда сохраняй копию.</p><p><button class="g" id="save">Сохранить копию</button> <button class="g" id="load">Загрузить копию</button></p><input type="file" id="file" accept=".json,application/json" hidden><p id="ds" role="status"></p></details>`;

export function render(){head();$('main').innerHTML=({today:vToday,diary:vDiary,shop:vShop,recipes:vRec,sport:vSport,care:vCare})[st.tab]()}
