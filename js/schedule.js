// Собирает план на выбранный день
import {dt,diff} from './utils.js';
import {DISHES,DAYS,WEEK,HOLIDAY_WORKOUTS,X,walk} from './data/menu.js';
import {get} from './storage.js';

export function items(d){
  let a=DAYS[d];
  if(!a){const w=dt(d).getDay();a=WEEK[w];
    if(d<'2027-01-11'){const T=['10:00','14:00','17:00','19:00'];let k=0;a=a.filter(i=>!i[4]).map(i=>[T[k++],...i.slice(1)]);
      if(d=='2027-01-04')a[1]=['14:00',...['rice']];if(d=='2027-01-05'){a[1]=['14:00','tun'];a[3]=['19:00',0,'Индейка с чечевицей, сразу 2 порции','Фарш 130 г и чечевица 45 г на порцию','tur']}if(d=='2027-01-06')a[1]=['14:00',0,'Индейка с чечевицей','Вторая порция со вчера'];if(d=='2027-01-07')a[3]=['19:00','rice2'];
      a.splice(1,0,HOLIDAY_WORKOUTS[d]?X('12:00','Тренировка '+HOLIDAY_WORKOUTS[d],'30 минут, по 2 подхода','sport:'+HOLIDAY_WORKOUTS[d]):walk('12:00',40));
      if(w==0)a.splice(3,0,X('16:00','Приготовить контейнеры на неделю','60–80 минут','rec:today'))}
    a=a.slice()}
  a=a.map((i,n)=>{if(i[4]===1)return{id:'i'+n,t:i[0],n:i[1],q:i[2],go:i[3],x:1};
    if(i[1]){const f=DISHES[i[1]];return{id:'i'+n,t:i[0],n:f[0],q:f[1],go:f[2]?'rec:'+f[2]:''}}
    return{id:'i'+n,t:i[0],n:i[2],q:i[3],go:i[4]?'rec:'+i[4]:''}});
  const c=get('care').start;
  if(c&&d>=c){const k=diff(c,d),az=k%2==0||(k>=14&&k<28);
    a.unshift({id:'am',t:'Утро',n:'Уход: умыться, Celimax, крем Round Lab',q:'3 минуты',go:'care:',x:1});
    a.push({id:'pm',t:'Вечер',n:'Уход: пенка'+(az?', зелёный крем Aravia':', Celimax')+', крем Round Lab',q:az?'Aravia на всю зону высыпаний, если нет раздражения':'5 минут',go:'care:',x:1})}
  return a}
