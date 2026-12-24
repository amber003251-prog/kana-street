'use strict';
/* 手写：按 KanjiVG 的笔顺判断每一笔的起点、方向和形状。坐标都是 0–109 */
const KS={}; // 汉字笔顺，按级别加载
const PATH=document.createElementNS('http://www.w3.org/2000/svg','path');
const sample=(d,n=20)=>{PATH.setAttribute('d',d);const L=PATH.getTotalLength();return{len:L,pts:[...Array(n)].map((_,i)=>{const p=PATH.getPointAtLength(L*i/(n-1));return[p.x,p.y]})}};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function even(p,n=20){ // 把手画的点重新均匀取样
  const s=[0];for(let i=1;i<p.length;i++)s.push(s[i-1]+dist(p[i],p[i-1]));const L=s.at(-1);if(L<2)return{len:L,pts:Array(n).fill(p[0])};
  let j=0;return{len:L,pts:[...Array(n)].map((_,i)=>{const t=L*i/(n-1);while(j<s.length-2&&s[j+1]<t)j++;const k=(t-s[j])/((s[j+1]-s[j])||1);return[p[j][0]+(p[j+1][0]-p[j][0])*k,p[j][1]+(p[j+1][1]-p[j][1])*k]})}}
const avg=(a,b)=>a.reduce((s,p,i)=>s+dist(p,b[i]),0)/a.length;
// 先对齐重心再比形状：写得偏一点没关系
function fit(u,t,loose){
  const c=a=>[a.reduce((s,p)=>s+p[0],0)/a.length,a.reduce((s,p)=>s+p[1],0)/a.length],cu=c(u.pts),ct=c(t.pts),off=dist(cu,ct);
  const mv=u.pts.map(p=>[p[0]-cu[0]+ct[0],p[1]-cu[1]+ct[1]]),f=avg(mv,t.pts),r=avg([...mv].reverse(),t.pts),k=loose?1.25:1;
  if(off>26*k)return'pos';if(u.len>9&&t.len>14&&r+3<f)return'rev';
  if(u.len<t.len*.38-3||u.len>t.len*2.1+12)return'len';
  return f<(9+t.len*.05)*k?'ok':'shape'}
const strokesOf=ch=>KANA_S?.[ch]||LV.map(n=>KS[n]?.s[ch]).find(Boolean);
const lk=n=>KS[n]?Promise.resolve(KS[n]):fetchJSON(`d/k${n}.json`).then(o=>KS[n]=o);
let P=null;
function mountPad(){
  const el=$('#pad',dlg.open?dlg:document);if(!el){P=null;return}
  const ch=el.dataset.ch,d=strokesOf(ch);if(!d){el.innerHTML='<p class="soft">这个字没有笔顺资料。</p>';return}
  P={el,ch,d,t:d.map(x=>sample(x)),i:0,miss:0,run:0,help:0,mode:el.dataset.mode||'watch',done:false};
  const quizzing=page?.p==='ses';
  el.innerHTML=`${quizzing?'':`<div class="seg" role="group" aria-label="手写方式">${[['watch','看笔顺'],['trace','描红'],['recall','默写']].map(([k,n])=>`<button data-pad="${k}" aria-pressed="${P.mode===k}">${n}</button>`).join('')}</div>`}
  <svg class="pad" viewBox="0 0 109 109" role="img" aria-label="手写板：${ch}"><path class="cross" d="M54.5 3V106M3 54.5H106"/><g class="ghost"></g><g class="ink"></g><g class="hint"></g><polyline class="live" points=""/></svg><p class="padmsg" role="status"></p>
  <div class="acts ctr">${quizzing?'<button class="say" data-pad="help">提示一笔</button>':'<button class="say" data-pad="help">提示一笔</button><button class="say" data-pad="again">重来</button>'}</div>`;
  const sv=$('.pad',el);let pts=null;
  const at=e=>{const r=sv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*109,(e.clientY-r.top)/r.height*109]};
  sv.onpointerdown=e=>{if(P.done||P.mode==='watch'||pts)return;e.preventDefault();sv.setPointerCapture(e.pointerId);pts=[at(e)]};
  sv.onpointermove=e=>{if(!pts)return;for(const x of e.getCoalescedEvents?.()||[e])pts.push(at(x));$('.live',el).setAttribute('points',pts.map(p=>p.map(v=>v.toFixed(1)).join()).join(' '))};
  sv.onpointerup=sv.onpointercancel=()=>{if(!pts)return;const p=pts;pts=null;$('.live',el).setAttribute('points','');stroke(p)};
  if(quizzing&&ses.ans){P.done=true;$('.ink',el).innerHTML=d.map(x=>`<path d="${x}"/>`).join('');$('.padmsg',el).textContent='标准写法是这样。';$('.acts',el).remove();return}
  startPad(P.mode)}
const pmsg=t=>{const m=$('.padmsg',P.el);if(m)m.textContent=t};
function startPad(mode){
  P.mode=mode;P.i=P.miss=P.run=P.help=0;P.done=false;const el=P.el;clearTimeout(P.tm);
  $('.ink',el).innerHTML='';$('.hint',el).innerHTML='';$('.ghost',el).innerHTML=mode==='recall'?'':P.d.map(d=>`<path d="${d}"/>`).join('');
  el.querySelectorAll('[aria-pressed]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pad===mode));
  const h=$('[data-pad=help]',el);if(h)h.hidden=mode!=='recall';
  if(mode==='watch')play(0);else{pmsg(mode==='trace'?`照着灰线写，一共 ${P.d.length} 画。`:`凭记忆写，一共 ${P.d.length} 画。`);if(mode==='trace')hint(0)}}
function play(i){if(!P||P.mode!=='watch'||!P.el.isConnected)return;if(i>=P.d.length){pmsg(`写完了，一共 ${P.d.length} 画。`);return}
  const L=P.t[i].len,ms=Math.max(260,L*11);pmsg(`第 ${i+1} 画`);
  $('.ink',P.el).insertAdjacentHTML('beforeend',`<path d="${P.d[i]}" style="stroke-dasharray:${L+1};stroke-dashoffset:${L+1};animation:draw ${ms}ms linear forwards"/>`);
  P.tm=setTimeout(()=>play(i+1),ms+260)}
function hint(i,strong){if(i>=P.d.length){$('.hint',P.el).innerHTML='';return}const [x,y]=P.t[i].pts[0];
  $('.hint',P.el).innerHTML=`<path d="${P.d[i]}" class="${strong?'strong':''}"/><circle cx="${x}" cy="${y}" r="4.2"/>`}
const WHY={pos:'位置差得有点远，看看圆点在哪里起笔。',rev:'方向反了，换一头起笔。',len:'长短差太多，再试一次。',shape:'形状不太像，再试一次。'};
function stroke(p){
  if(!P||P.done)return;const u=even(p),r=fit(u,P.t[P.i],P.mode==='recall');
  if(r!=='ok'){P.miss++;P.run++;const j=P.t.findIndex((t,k)=>k>P.i&&fit(u,t)==='ok');
    pmsg(j>0?`这是第 ${j+1} 画，先写第 ${P.i+1} 画。`:P.mode==='recall'&&P.run<2&&r==='pos'?'位置不对，再试一次。':WHY[r]);if(P.run>1||P.mode==='trace'){if(P.mode==='recall')P.help++;hint(P.i,1)}return}
  $('.ink',P.el).insertAdjacentHTML('beforeend',`<path d="${P.d[P.i]}"/>`);P.i++;P.run=0;
  if(P.i<P.d.length){pmsg(`对了，还有 ${P.d.length-P.i} 画。`);P.mode==='trace'?hint(P.i):$('.hint',P.el).innerHTML='';return}
  P.done=true;$('.hint',P.el).innerHTML='';const good=P.help===0&&P.miss<=1+P.d.length/6;
  if(page?.p==='ses'&&!dlg.open)return void setTimeout(()=>ses?.q[ses.i]?.type==='write'&&!ses.ans&&(noteHand(P.ch,good),settle(good,good?'':'用了提示或错了几笔，过一会儿再写一次。')),350);
  if(P.mode==='recall'){noteHand(P.ch,good);tally();save()}
  pmsg(P.mode==='trace'?'描完了。点“默写”试试不看能不能写。':good?'写对了，记住了。':'写完了。错了几笔，再默写一次会更牢。')}
const noteHand=(ch,ok)=>{const e=S.h[ch]||{n:0};S.h[ch]={n:ok?e.n+1:Math.max(0,e.n-1),t:Date.now()}};
function padAct(k){if(!P)return;if(k==='help'){P.help++;hint(P.i,1)}else startPad(k==='again'?P.mode:k)}
const handSheet=ch=>sheet(`<div class="dh"><h2>写 <span class="jp" lang="ja">${ch}</span></h2><button data-act="close">关闭</button></div><div class="db">${G[ch]||AUDIO[toH(ch)]?`<div class="ctr">${sayBtn(ch)}</div>`:''}<div id="pad" data-ch="${ch}" data-mode="watch"></div><p class="soft small">写过 ${S.h[ch]?.n||0} 次对的。笔顺资料来自 KanjiVG。</p></div>`,()=>handSheet(ch));
