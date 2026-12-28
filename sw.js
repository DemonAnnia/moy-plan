// Работа без интернета. Сначала сеть, поэтому обновления приходят сами; без сети берём копию.
const CACHE='moy-plan-v2';
const FILES=[
 "./",
 "css/style.css",
 "manifest.webmanifest",
 "fonts/golos-text-cyrillic-400-normal.woff2",
 "fonts/golos-text-cyrillic-600-normal.woff2",
 "fonts/golos-text-latin-400-normal.woff2",
 "fonts/golos-text-latin-600-normal.woff2",
 "fonts/rubik-cyrillic-700-normal.woff2",
 "fonts/rubik-latin-700-normal.woff2",
 "icons/apple-touch-icon.png",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "icons/icon.svg",
 "icons/maskable-512.png",
 "js/app.js",
 "js/diary.js",
 "js/data/care.js",
 "js/data/menu.js",
 "js/data/recipes.js",
 "js/data/shopping.js",
 "js/data/workouts.js",
 "js/install.js",
 "js/schedule.js",
 "js/state.js",
 "js/storage.js",
 "js/utils.js",
 "js/views.js"
];

self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('moy-plan-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  e.respondWith(fetchFresh(r).catch(async()=>(await caches.match(r,{ignoreSearch:true}))||(r.mode==='navigate'?caches.match('./'):Response.error())))});

// Ждём сеть не дольше 4 секунд
async function fetchFresh(r){
  const stop=new AbortController(),t=setTimeout(()=>stop.abort(),4000);
  try{const a=await fetch(r.url,{cache:'no-cache',signal:stop.signal});
    if(!a.ok)throw new Error(a.status);
    const c=await caches.open(CACHE);c.put(r.url.split(/[?#]/)[0],a.clone()).catch(()=>{});return a}
  finally{clearTimeout(t)}}
