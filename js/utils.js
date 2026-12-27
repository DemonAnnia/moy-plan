// Даты и мелкие помощники
export const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export const pad=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),dt=s=>{const[a,b,c]=s.split('-');return new Date(+a,b-1,+c)},add=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)},diff=(a,b)=>Math.round((dt(b)-dt(a))/864e5);
export const FIRST='2026-12-27',WD=['Воскресенье','Понедельник','Вторник','Среда','Четверг','Пятница','Суббота'],W2=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'],MO=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
export const nice=s=>dt(s).getDate()+' '+MO[dt(s).getMonth()];
