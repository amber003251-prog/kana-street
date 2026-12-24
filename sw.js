// 应用文件整套缓存，先用手机里的；录音由页面自己存（kana-audio），这里不管
const V='kana-app-7e37d28110',FILES=["./", "index.html", "app.js", "off.js", "packs.js", "audio.js", "data.js", "stories.js", "talk.js", "lines.js", "manifest.json", "icon-180.png", "icon-192.png", "fonts/ZenMaruGothic-Medium.woff2", "fonts/KleeOne-SemiBold.woff2", "fonts/ShipporiMincho-Bold.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('kana-app-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/audio/'))return;
  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:true});if(hit)return hit;
    if(e.request.mode==='navigate'){const h=await c.match('./');if(h)return h}
    return fetch(e.request)}))});
