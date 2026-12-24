/* 独立版：离线下载、备份和恢复。由 app.js 调用 */
const OFF=(()=>{
  const AUD='kana-audio',$=s=>document.querySelector(s),MB=n=>(n/1048576).toFixed(n<1048576?1:0);
  const all=Object.entries(PACKS),total=all.reduce((s,[,p])=>s+p[1],0);
  const url=n=>`audio/v4-${n}.json?h=${PACKS[n][0]}`;
  const abs=u=>new URL(u,location.href).href;
  const app=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
  const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  let have=new Set(),run=false,err='',checked=false,ready=false;
  const got=()=>all.reduce((s,[n,p])=>s+(have.has(n)?p[1]:0),0),done=()=>have.size===all.length;
  async function look(){
    try{
      const c=await caches.open(AUD),keys=new Set((await c.keys()).map(r=>r.url)),want=new Set(all.map(([n])=>abs(url(n))));
      have=new Set(all.filter(([n])=>keys.has(abs(url(n)))).map(([n])=>n));
      for(const k of keys)if(!want.has(k))c.delete(k); // 旧版录音
    }catch{}
    checked=true;paint()}
  // 取一包录音：先看手机里有没有，没有再下载并存下来
  async function audio(n){
    let c=null;try{c=await caches.open(AUD);const r=await c.match(url(n));if(r)return await r.json()}catch{}
    const r=await fetch(url(n),{cache:'no-cache'});if(!r.ok)throw Error(r.status);
    const o=await r.clone().json(); // 确认收完整了再存
    if(c)try{await c.put(url(n),r);have.add(n);paint()}catch(e){if(run)throw e}
    return o}
  async function download(){
    if(run)return;run=true;err='';paint();
    try{await navigator.storage?.persist?.()}catch{}
    const todo=all.map(x=>x[0]).filter(n=>!have.has(n));let bad=null;
    await Promise.all([0,1,2].map(async()=>{while(todo.length&&!bad){const n=todo.shift();
      for(let t=0;;t++){try{await audio(n);if(!have.has(n))throw Object.assign(Error(),{name:'QuotaExceededError'});break}
        catch(e){if(t>1||e.name==='QuotaExceededError'){bad=e;break}await new Promise(r=>setTimeout(r,800*(t+1)))}}}}));
    run=false;if(bad)err=bad.name==='QuotaExceededError'?'手机空间不够，没下载完。清理一些空间后点“继续下载”。':'网络断了，没下载完。已经下好的不用重下，联网后点“继续下载”。';
    paint()}
  const bar=()=>`<progress max="${total}" value="${got()}" aria-label="录音下载进度"></progress>`;
  function card(){ // 商店街页面上方的提示
    if(!checked)return '';
    if(!app&&ios)return `<section class="sec off"><h2>把它放到手机桌面</h2><p>用 Safari 打开这个网页，点分享按钮（方框加向上箭头，有时收在“…”里），再选“添加到主屏幕”。以后从桌面图标打开，再在里面下载录音。</p></section>`;
    if(done())return '';
    return `<section class="sec off"><h2>${run?'正在下载录音':'下载录音，断网也能听'}</h2><p>${run?`已完成 ${MB(got())} / ${MB(total)} MB，先别关掉这个页面。`:have.size?`已完成 ${MB(got())} / ${MB(total)} MB。`:`一共 ${MB(total)} MB，建议连着 Wi-Fi 下载。只用下载一次。`}</p>${run||have.size?bar():''}${err?`<p class="warn" role="alert">${err}</p>`:''}${run?'':`<button class="big" data-off="down">${have.size?'继续下载':'下载全部录音'}</button>`}</section>`}
  const state=()=>!ready?'第一次打开，正在把应用存进手机，请先别断网。':done()?'应用和录音都已存进手机，断网也能用。':`应用已存进手机，断网能打开。录音下载了 ${MB(got())} / ${MB(total)} MB。`;
  const foot=()=>`<section class="sec"><h2>离线和备份</h2><p id="offst">${state()}</p><p class="soft small">学习进度只存在这台手机里，不会上传。删除桌面图标或换手机前，先备份。</p><div class="acts"><button class="say" data-off="backup">备份进度</button><button class="say" data-off="restore">恢复进度</button></div></section>`;
  function paint(){const a=$('#offcard'),b=$('#offst');if(a)a.innerHTML=card();if(b)b.textContent=state()}
  const enc=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))),dec=s=>new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)));
  const pack=o=>'KANA1:'+enc(JSON.stringify(o));
  // 接受备份码或备份文件的原文
  const unpack=t=>{t=t.trim();const m=t.replace(/\s+/g,'').match(/KANA1:([A-Za-z0-9+/=]+)/);try{return JSON.parse(m?dec(m[1]):t)}catch{return null}};
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{ready=true;paint()}).catch(()=>{});
  look();
  return{audio,download,card,foot,pack,unpack}})();
