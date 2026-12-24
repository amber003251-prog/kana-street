/* 独立版：离线下载、备份和恢复。由 app.js 调用 */
const OFF=(()=>{
  const AUD='kana-audio',$=s=>document.querySelector(s),MB=n=>(n/1048576).toFixed(n<1048576?1:0);
  const all=Object.entries(PACKS),bin=n=>n.includes('-'),grp=n=>bin(n)?n[0]==='s'?'s':n.slice(0,2):'base';
  const NAMES={base:'假名、商店街和台词',s:'旅行对话',n5:'N5',n4:'N4',n3:'N3',n2:'N2',n1:'N1'};
  const url=n=>bin(n)?`audio/${n}.bin?h=${PACKS[n][0]}`:`audio/v4-${n}.json?h=${PACKS[n][0]}`;
  const abs=u=>new URL(u,location.href).href;
  const app=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
  const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  let have=new Set(),run='',err={},checked=false,ready=false,fresh=false;
  const of=k=>all.filter(([n])=>grp(n)===k),size=k=>of(k).reduce((s,[,p])=>s+p[1],0),got=k=>of(k).reduce((s,[n,p])=>s+(have.has(n)?p[1]:0),0),done=k=>of(k).every(([n])=>have.has(n));
  async function look(){
    try{
      const c=await caches.open(AUD),keys=new Set((await c.keys()).map(r=>r.url)),want=new Set(all.map(([n])=>abs(url(n))));
      have=new Set(all.filter(([n])=>keys.has(abs(url(n)))).map(([n])=>n));
      for(const k of keys)if(!want.has(k))c.delete(k); // 旧版录音
    }catch{}
    checked=true;paint()}
  // .bin：4 字节目录长度 + JSON 目录 {编号:[起点,长度]} + mp3 连在一起
  async function read(n,r){
    if(!bin(n))return r.json();
    const b=await r.arrayBuffer(),l=new DataView(b).getUint32(0,true),d=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,l))),o={};
    for(const k in d){if(4+l+d[k][0]+d[k][1]>b.byteLength)throw Error('short');o[k]=new Uint8Array(b,4+l+d[k][0],d[k][1])}
    return o}
  // 取一包录音：先看手机里有没有，没有再下载并存下来
  async function audio(n){
    let c=null;try{c=await caches.open(AUD);const r=await c.match(url(n));if(r)return await read(n,r)}catch{}
    const r=await fetch(url(n),{cache:'no-cache'});if(!r.ok)throw Error(r.status);
    const o=await read(n,r.clone()); // 确认收完整了再存
    if(c)try{await c.put(url(n),r);have.add(n);paint()}catch(e){if(run)throw e}
    return o}
  async function download(k='base'){
    if(run)return;run=k;err={};paint();
    try{await navigator.storage?.persist?.()}catch{}
    const todo=of(k).map(x=>x[0]).filter(n=>!have.has(n));let bad=null;
    await Promise.all([0,1,2].map(async()=>{while(todo.length&&!bad){const n=todo.shift();
      for(let t=0;;t++){try{await audio(n);if(!have.has(n))throw Object.assign(Error(),{name:'QuotaExceededError'});break}
        catch(e){if(t>1||e.name==='QuotaExceededError'){bad=e;break}await new Promise(r=>setTimeout(r,800*(t+1)))}}}}));
    run='';if(bad)err[k]=bad.name==='QuotaExceededError'?'手机空间不够，没下载完。清理一些空间后点“继续下载”。':'网络断了，没下载完。已经下好的不用重下，联网后点“继续下载”。';
    paint()}
  const bar=k=>`<progress max="${size(k)}" value="${got(k)}" aria-label="录音下载进度"></progress>`;
  const half=k=>got(k)>0&&!done(k),prog=k=>`${MB(got(k))} / ${MB(size(k))} MB`;
  const btn=(k,t)=>run===k?`<p class="small">正在下载 ${prog(k)}，先别关掉。</p>${bar(k)}`:`${half(k)?bar(k):''}${err[k]?`<p class="warn" role="alert">${err[k]}</p>`:''}<button class="${t?'say':'big'}" data-off="down" data-k="${k}" ${run?'disabled':''}>${half(k)?'继续下载':t||'下载录音'}</button>`;
  function card(){ // 首页的提示
    const up=fresh?`<section class="sec off"><h2>有新版本</h2><p>新内容已经下载好了。</p><button class="big" data-act="reload">现在更新</button></section>`:'';
    if(!checked)return up;
    if(!app&&ios)return up+`<section class="sec off"><h2>把它放到手机桌面</h2><p>用 Safari 打开这个网页，点分享按钮（方框加向上箭头，有时收在“…”里），再选“添加到主屏幕”。以后从桌面图标打开，再在里面下载录音。</p></section>`;
    if(done('base'))return up;
    return up+`<section class="sec off"><h2>下载录音，断网也能听</h2><p>假名、商店街和台词的录音一共 ${MB(size('base'))} MB，建议连着 Wi-Fi 下载，只用一次。课程的录音在“我的”里按级别下载。</p>${btn('base')}</section>`}
  function part(k){return `<div data-part="${k}">${partIn(k)}</div>`} // 课程页里的一小条
  const partIn=k=>!checked||!of(k).length||done(k)?'':`<div class="off slim"><p class="small">${NAMES[k]} 的录音还没存进手机（${MB(size(k))} MB）。联网时点播放也能直接听。</p>${btn(k,'下载，断网也能听')}</div>`;
  const state=()=>ready?'应用和全部课程文字已存进手机，断网能打开。录音按下面几包下载。':'正在把应用存进手机，请先别断网。';
  const list=()=>Object.keys(NAMES).filter(k=>of(k).length).map(k=>`<div class="dl"><b>${NAMES[k]}</b>${done(k)?`<span class="okc">已下载，${MB(size(k))} MB</span>`:`<span class="soft small">${MB(size(k))} MB</span>${btn(k,'下载')}`}</div>`).join('');
  const foot=()=>`<section class="sec"><h2>离线录音</h2><p id="offst">${state()}</p><div id="offlist">${list()}</div></section><section class="sec"><h2>备份</h2><p class="soft small">学习进度只存在这台手机里，不会上传。删除桌面图标或换手机前，先备份。</p><div class="acts"><button class="say" data-off="backup">备份进度</button><button class="say" data-off="restore">恢复进度</button></div></section>`;
  function paint(){const a=$('#offcard'),b=$('#offst');if(a)a.innerHTML=card();if(b){b.textContent=state();$('#offlist').innerHTML=list()}document.querySelectorAll('[data-part]').forEach(e=>e.innerHTML=partIn(e.dataset.part))}
  const enc=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))),dec=s=>new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)));
  const pack=o=>'KANA1:'+enc(JSON.stringify(o));
  // 接受备份码或备份文件的原文
  const unpack=t=>{t=t.trim();const m=t.replace(/\s+/g,'').match(/KANA1:([A-Za-z0-9+/=]+)/);try{return JSON.parse(m?dec(m[1]):t)}catch{return null}};
  if('serviceWorker'in navigator){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had){fresh=true;paint()}})}
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{ready=true;paint()}).catch(()=>{});
  look();
  return{audio,download,card,foot,part,pack,unpack}})();
