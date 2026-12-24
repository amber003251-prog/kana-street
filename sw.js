// 应用文件整套缓存，先用手机里的；录音由页面自己存（kana-audio），这里不管
const V='kana-app-72ef2f2601',FILES={"index.html":"0460e20e47","app.js":"4254f91396","study.js":"80bd7eafb7","hand.js":"807d1ac1e4","course.js":"6e08803c42","chart.js":"0b5a67b3ee","events.js":"62920780c3","off.js":"7756264134","packs.js":"9df4833d0c","audio.js":"5b79b617c1","data.js":"1d3c75c16c","stories.js":"b1ecd37c2c","talk.js":"c5b905981e","lines.js":"645da4d515","manifest.json":"3b7898ee5c","icon-180.png":"8b8b80e577","icon-192.png":"dd457f634f","fonts/ZenMaruGothic-Medium.woff2":"76aa38fd93","fonts/KleeOne-SemiBold.woff2":"1033666453","fonts/ShipporiMincho-Bold.woff2":"e720caf104","d/k1.json":"207cb431ae","d/k2.json":"f5b73fac22","d/k3.json":"63a838dfe7","d/k4.json":"bf1af317f0","d/k5.json":"a531724306","d/kana.json":"49f2486286","d/n1.json":"2956e8493e","d/n2.json":"d3f6f2bef4","d/n3.json":"89ccff341a","d/n4.json":"6e34974c96","d/n5.json":"7096409630","d/scene.json":"1a877f4038"};
const key=f=>new URL(f+'?h='+FILES[f],location.href).href;
// 新版本只下载内容变了的文件，没变的从旧缓存搬过来
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(V),old=(await caches.keys()).filter(k=>k.startsWith('kana-app-')&&k!==V),L=Object.keys(FILES);
  await Promise.all([0,1,2,3,4,5].map(async()=>{for(let f;f=L.pop();){
    const k=key(f);if(await c.match(k))continue;let r=null;for(const o of old)if(r=await(await caches.open(o)).match(k))break;
    if(!r){r=await fetch(new Request(k,{cache:'reload'}));if(!r.ok)throw Error(f+' '+r.status)}
    await c.put(k,r)}}));
  await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('kana-app-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),base=new URL('./',location.href).pathname;if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/audio/'))return;
  let f=u.pathname.startsWith(base)?u.pathname.slice(base.length):'';if(!f||e.request.mode==='navigate')f='index.html';
  if(!FILES[f])return;
  e.respondWith(caches.open(V).then(c=>c.match(key(f))).then(r=>r||fetch(e.request)))});
