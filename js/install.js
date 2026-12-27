// Установка на экран телефона
let ask=null,after=()=>{};
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const ios=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const hidden=()=>{try{return localStorage.getItem('moy-plan-install')==='no'}catch(e){return false}};

export const onInstallChange=f=>{after=f};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;after()});
addEventListener('appinstalled',()=>{ask=null;after()});

export function installCard(){
  if(standalone()||hidden())return '';
  const how=ask?'Откроется на весь экран и будет работать без интернета.':ios()?'Нажми «Поделиться» внизу Safari, затем «На экран „Домой“».':'Открой меню браузера ⋮ и выбери «Установить приложение» или «Добавить на главный экран».';
  return `<section class="install"><img src="icons/icon-192.png" alt=""><b>Добавь план на экран телефона</b><p class="s">${how}</p><div>${ask?'<button class="b" id="inst">Добавить на экран</button>':''}<button class="g" id="noinst">Скрыть</button></div></section>`}

export async function install(){if(!ask)return;const e=ask;ask=null;await e.prompt();after()}
export function hideInstall(){try{localStorage.setItem('moy-plan-install','no')}catch(e){}after()}
