'use strict';
const $=(s,r=document)=>r.querySelector(s),app=$('#app'),dlg=$('#dlg');
const DAY=864e5,GAP=[0,6e5,DAY*.8,DAY*2,DAY*4,DAY*8,DAY*16,DAY*32];
const KEY='kana-street-v1';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const shuf=a=>{a=[...a];for(let i=a.length;i-->1;){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const day=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};

/* ---------- 假名 ---------- */
const U={},G={};
for(const [id,h,k,oh,ok] of KANA){U[id]={id,h,k,oh,ok};G[h]=G[k]={id};G[h]={id,sc:'h'};G[k]={id,sc:'k'}}
const R=Object.fromEntries(RULES.map(r=>[r[0],{id:r[0],ex:r[1],name:r[2],how:r[3]}]));
const ORDER=[...KANA.map(k=>k[0]),...RULES.map(r=>r[0])];
const SMALL={ゃ:'や',ゅ:'ゆ',ょ:'よ'},TINY={ぁ:'あ',ぃ:'い',ぅ:'う',ぇ:'え',ぉ:'お'};
const toH=s=>[...s].map(c=>c>='ァ'&&c<='ヶ'?String.fromCharCode(c.charCodeAt(0)-96):c).join('');
const V={ゔ:'vu',が:'ga',ぎ:'gi',ぐ:'gu',げ:'ge',ご:'go',ざ:'za',じ:'ji',ず:'zu',ぜ:'ze',ぞ:'zo',だ:'da',ぢ:'ji',づ:'zu',で:'de',ど:'do',ば:'ba',び:'bi',ぶ:'bu',べ:'be',ぼ:'bo',ぱ:'pa',ぴ:'pi',ぷ:'pu',ぺ:'pe',ぽ:'po'};
const LONG={a:'ā',i:'ī',u:'ū',e:'ē',o:'ō'};
function romaji(w){
  let out='',dbl=false;const cs=[...toH(w)];
  cs.forEach((c,i)=>{
    if(c==='ー'){out=out.replace(/[aiueo]$/,v=>LONG[v]);return}
    if(c==='っ'){dbl=true;return}
    if(SMALL[c]){const v=G[SMALL[c]].id.slice(1);out=/(sh|ch|j)i$/.test(out)?out.slice(0,-1)+v:out.slice(0,-1)+'y'+v;return}
    if(TINY[c]){const v=G[TINY[c]].id;out=/(^|[^a-z])[ui]$/.test(out)||out==='u'?out.slice(0,-1)+'w'+v:out.replace(/[aiueo]$/,v);return}
    if(!V[c]&&!G[c]){out+=c==='・'?' ':'';return}
    let r=c==='を'?'o':c==='ん'?'n':V[c]||G[c].id;
    if(c==='ん'&&/^[あいうえおやゆよ]$/.test(cs[i+1]||''))r="n'";
    if(dbl){r=(r.startsWith('ch')?'t':r[0])+r;dbl=false}
    out+=r});
  return out}
function need(w){
  const s=new Set(),rules=new Set();
  for(const c of toH(w)){
    if(c==='ー'){rules.add('choon');continue}if(c==='っ'){rules.add('sokuon');continue}
    if(SMALL[c]){s.add(G[SMALL[c]].id);rules.add('yoon');continue}
    if(TINY[c]){s.add(G[TINY[c]].id);rules.add('yoon');continue}
    const [b,m]=c.normalize('NFD');if(!G[b])continue;s.add(G[b].id);if(m)rules.add(m==='\u3099'?'daku':'handaku')}
  return [...s,...rules]}
const unitOf=c=>{const h=toH(c);return h==='ー'?['choon']:h==='っ'?['sokuon']:need(c)};
const WORDS=[];
SHOPS.forEach((s,si)=>s[6].forEach((w,wi)=>WORDS.push({i:WORDS.length,k:w[0],j:w[1],m:w[2],n:w[3],si,need:need(w[0]),r:romaji(w[0])})));
const SIGN=SHOPS.map(s=>need(s[0]));

/* ---------- 存档：t 是时间，合并时新的赢 ----------
   k 已会的假名；g 每个假名的复习；w 商店街单词；c 课程（n5w3 = N5 第 3 个词，n5g3 = 语法）；h 手写；
   f 收藏；x 阅读、听力、对话、模拟考的成绩；p 开口说勾选；d 每天题数
   n 每轮新学几个，q 每天目标，lv 在学级别，rb 显示注音，l 故事语言，au 自动朗读，nt 设置改动时间 */
const MAPS=['k','g','w','p','c','h','f','x'],SETS={n:3,q:20,lv:5,rb:1,l:'zh',au:1};
const blank=()=>({v:1,reset:0,d:{},nt:0,...SETS,...Object.fromEntries(MAPS.map(m=>[m,{}]))});
let S=blank();
function merge(a,b){
  const o=blank();o.reset=Math.max(a.reset||0,b.reset||0);
  for(const f of MAPS)for(const x of[a,b])for(const id in x[f]||{}){const e=x[f][id];if(e&&e.t>o.reset&&(!o[f][id]||e.t>o[f][id].t))o[f][id]=e}
  for(const x of[a,b]){if((x.reset||0)<o.reset)continue;for(const d in x.d||{})o.d[d]=Math.max(o.d[d]||0,x.d[d])}
  const s=(b.nt||0)>(a.nt||0)?b:a;for(const k in SETS)o[k]=s[k]??SETS[k];o.nt=s.nt||0;return o}
const parse=s=>{try{const o=JSON.parse(s);return o&&o.v===1?o:null}catch{return null}};
try{const o=parse(localStorage.getItem(KEY));if(o)S=merge(S,o)}catch{}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}
const known=id=>!!S.k[id]?.v;
const setKnown=(id,v)=>{S.k[id]={v:v?1:0,t:Date.now()};
  if(v)for(const g of glyphs(id))if(!S.g[g]||!S.g[g].b)S.g[g]={b:2,due:0,m:S.g[g]?.m||0,t:Date.now()}};
const glyphs=id=>U[id]?[U[id].h,U[id].k]:[id];
const can=n=>n.every(known),miss=n=>n.filter(x=>!known(x));
const readable=()=>WORDS.filter(w=>can(w.need));
const cnt=()=>KANA.filter(k=>known(k[0])).length;
const label=id=>U[id]?U[id].h+U[id].k:{daku:'浊音',handaku:'半浊音',yoon:'拗音',sokuon:'小っ',choon:'长音ー'}[id];

/* 下一批学什么：先凑齐最近一家店的招牌 */
function plan(n){
  const have=new Set(ORDER.filter(known)),out=[];
  const best=l=>{let b=null;for(const x of l){const m=x.filter(i=>!have.has(i));if(m.length&&(!b||m.length<b.length))b=m}return b};
  while(out.length<n){
    const m=best(SIGN)||best(WORDS.map(w=>w.need))||ORDER.filter(i=>!have.has(i));
    if(!m.length)break;
    for(const i of m)if(out.length<n){out.push(i);have.add(i)}}
  return out}
function nextShop(){let b=-1,bm=99;SIGN.forEach((s,i)=>{const m=miss(s).length;if(m&&m<bm){b=i;bm=m}});return b}

/* ---------- 发音：自带录音，用 <audio> 播放（手机静音键不影响它） ---------- */
const plain=t=>t.replace(/\[[^\]]*\]/g,'');
const file=t=>AUDIO[toH(t)];
const player=$('#player');let lit=null,turn=0;
const packs={},urls={};
const pack=n=>packs[n]||(packs[n]=OFF.audio(n).then(o=>packs[n].data=o).catch(e=>{delete packs[n];throw e}));
const url=(k,o,n)=>urls[n+k]||(urls[n+k]=URL.createObjectURL(new Blob([Uint8Array.from(atob(o[k]),c=>c.charCodeAt(0))],{type:'audio/mpeg'})));
const unlight=()=>{lit?.classList.remove('on');lit=null};
player.onended=unlight;
let stopSeq=()=>{};
const hush=()=>{turn++;stopSeq();player.pause();player.onended=unlight;unlight()};
async function say(t,btn,slow){
  if(/^@/.test(t))return clip(t.slice(1),btn);
  let n=file(t);if(!n)return;if(slow&&n[0]!=='k')n+='s'; // 慢速是单独录的，不拉长声音
  const k=toH(t),me=++turn;stopSeq();unlight();lit=btn||null;lit?.classList.add('on');
  try{
    let o=packs[n]?.data;
    if(!o){player.load();o=await pack(n);if(me!==turn)return} // 点击时先唤醒播放器，等录音到了再放
    player.onended=unlight;player.src=url(k,o,n);await player.play();
  }catch(e){if(me!==turn||e.name==='AbortError')return;unlight();if(btn)btn.textContent=e.name==='NotAllowedError'?'再点一次播放':'没放出来，点击重试'}}
const today=()=>{const d=new Date();return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY)%LINES.length};
setTimeout(()=>['k0',...new Set(Object.values(AUDIO).filter(n=>n[0]==='w')),file(plain(LINES[today()][0]))].reduce((p,n)=>p.then(()=>pack(n)).catch(()=>{}),Promise.resolve()),300);
const sayBtn=(t,n='听发音')=>file(t)?`<span class="sb"><button class="say" data-say="${esc(t)}">${n}</button>${file(t)[0]==='k'?'':`<button class="say" data-say="${esc(t)}" data-slow="1">慢速</button>`}</span>`:'';

/* 课程录音：@n5w-12 是一条，@n5l-3 是整篇按顺序放。包名由编号算出来 */
const CHUNK={w:100,x:50,g:40};
function clipAt(id){const [a,i,j]=id.split('-'),c=CHUNK[a.slice(-1)];return a!=='s'&&c?[a+'-'+(i/c|0),[i]]:[a+'-'+i,j==null?null:[j]]}
const hasClip=id=>!!PACKS[clipAt(id)[0]];
async function clip(id,btn){
  const [n,ks]=clipAt(id),me=++turn;stopSeq();player.pause();unlight();if(!PACKS[n])return;lit=btn||null;lit?.classList.add('on');
  try{
    let o=packs[n]?.data;if(!o){player.load();o=await pack(n);if(me!==turn)return}
    for(const k of ks||Object.keys(o).sort((a,b)=>isNaN(a)-isNaN(b)||a-b)){
      if(!o[k])continue;
      player.src=urls[n+k]||(urls[n+k]=URL.createObjectURL(new Blob([o[k]],{type:'audio/mpeg'})));
      const end=new Promise(r=>{player.onended=()=>r(1);stopSeq=()=>r(0)});await player.play();
      if(!await end||me!==turn)return;if(!ks)await new Promise(r=>setTimeout(r,320));if(me!==turn)return}
    unlight()
  }catch(e){if(me!==turn||e.name==='AbortError')return;unlight();if(btn)btn.textContent=e.name==='NotAllowedError'?'再点一次播放':'没放出来，点击重试'}
  finally{if(me===turn)player.onended=unlight}}
const clipBtn=(id,n='听发音',c='')=>hasClip(id)?`<button class="say ${c}" data-say="@${id}">${n}</button>`:'';

/* ---------- 页面 ---------- */
let tab='street',pick=false,ses=null,fresh=[],picks=null,page=null;
const TABS={street:()=>street(),course:()=>course(),drill:()=>drill(),dict:()=>dict(),me:()=>me()};
/* page 是标签页里面的下一层：{p:名字, …参数}，back 是返回去哪 */
function render(){
  const quizOn=ses&&!ses.done&&page?.p==='ses';
  document.querySelectorAll('nav button').forEach(b=>b.dataset.tab===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  $('nav').hidden=!!quizOn||page?.p==='exam';
  document.body.classList.toggle('norb',!S.rb);
  app.innerHTML=page?PAGES[page.p](page):TABS[tab]();
  if(!page&&tab==='street'){const i=fresh.length?fresh[0]:nextShop();const s=$('.street'),el=s.children[i];if(el)s.scrollLeft=el.offsetLeft-18;fresh=[]}
  after()}
const go=(t,p=null)=>{hush();stopMic();tab=t;page=p;if(p?.p!=='chart')pick=false;render();scrollTo(0,0)};
const open=p=>go(tab,{...p,back:page});
const back=()=>go(tab,page?.back||null);
const head=(t,x='')=>`<div class="hd"><button class="txt" data-act="back">‹ 返回</button><h1>${t}</h1>${x}</div>`;
const spell=(k)=>[...k].map(c=>unitOf(c).every(known)?esc(c):`<u>${esc(c)}</u>`).join('');

function street(){
  const r=readable(),n=nextShop(),c=cnt(),shops=SIGN.filter(can).length;
  if(!picks||picks.some(w=>!can(w.need))||picks.length<Math.min(4,r.length))picks=shuf(r).slice(0,4);
  return `<section class="scene">
  <svg class="hills" viewBox="0 0 800 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M260 230L400 40q12-14 26 0l150 190z" fill="var(--far)"/><path d="M372 78l28-38q12-14 26 0l30 40-20-8-14 12-16-12-14 12z" fill="#fff"/><path d="M0 230V150h60v-26h70v40h60v-30h50v50h90v-34h60v40h110v-50h70v26h80v-46h60v60h90v50z" fill="var(--mid)"/></svg>
  <div class="in top"><h1>假名商店街</h1><span><b>${shops} / ${SHOPS.length}</b>家店开门</span></div>
  <div class="street" aria-label="商店">${SHOPS.map((s,i)=>{const m=miss(SIGN[i]),on=!m.length||fresh.includes(i);
    return `<button class="shop ${on?'on':''} ${fresh.includes(i)?'up2':''}" data-shop="${i}" style="--w:${s[2]};--s:${s[3]};--t:${s[4]}" aria-label="${esc(s[1])}，${on?'已开门':'还差 '+m.map(label).join('、')}">
    <span class="up"><i></i><i></i></span><span class="board sign" lang="ja"><span>${spell(s[0])}</span></span><span class="aw" style="display:block"></span>
    <span class="front" style="display:block"><svg viewBox="0 0 120 100" preserveAspectRatio="xMidYMax meet">${s[5]}</svg>${on&&!fresh.includes(i)?'':`<span class="shut">${on?'':`<span>还差 ${m.length} 个<br><em class="${m.every(x=>U[x])?'ja':''}" lang="${m.every(x=>U[x])?'ja':'zh'}">${m.slice(0,3).map(x=>U[x]?U[x].h:label(x)).join(m.every(x=>U[x])?' ':'<br>')}${m.length>3?' …':''}</em></span>`}</span>`}</span></button>`}).join('')}</div>
  <div class="pave"></div><div class="road"></div></section>
  <div class="in">${todayCard(c,n)}
  <div id="offcard">${OFF.card()}</div>
  ${daily()}
  ${r.length?`<section class="sec"><h2>这 ${r.length} 个词你现在就能读</h2><p class="soft small">先自己读出来，再点一下看意思。</p><div class="words">${picks.map(w=>word(w,true)).join('')}</div>${r.length>4?'<button class="txt" data-act="shuffle">换一批</button>':''}</section>`:''}</div>`}
/* 每日一句：按本地日期轮换，可以往前往后翻 */
let shift=0,work='';
const WORKS=[...FAV,...new Set(LINES.map(l=>l[2]).filter(x=>!FAV.includes(x)))];
function daily(){
  const L=work?LINES.filter(l=>l[2]===work):LINES,n=L.length,i=((((work?0:today())+shift)%n)+n)%n,l=L[i],t=plain(l[0]);
  return `<section class="sec" id="daily"><div class="dhd"><h2>${work?`${esc(work)} ${i+1}/${n}`:shift?'经典台词':'今天的一句'}</h2><select id="work" aria-label="选作品"><option value="">全部作品</option>${WORKS.map(w=>`<option ${w===work?'selected':''}>${esc(w)}</option>`).join('')}</select></div><div class="panel"><div class="balloon"><p class="ja" lang="ja">${ruby(l[0])}</p></div><p class="cap"><b>${esc(l[2])}</b>　<span lang="ja">${esc(l[1])}</span><br>${esc(l[3])}</p></div>
  <div class="cct"><p class="lt">${esc(l[4])}</p>${star('q:'+t)}</div><div class="acts">${sayBtn(t,'听朗读')}<button class="say" data-act="prevline">上一句</button><button class="say" data-act="nextline">下一句</button>${shift||work?'<button class="say" data-act="today">回到今天</button>':''}</div>
  <dl>${l[5].map(([a,b])=>`<div><dt class="ja" lang="ja">${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><p>${esc(l[6])}</p></section>`}
const turnLine=n=>{shift=n;hush();$('#daily').outerHTML=daily()};
function word(w,hide){
  const ok=can(w.need);
  return `<button class="word ${ok?'':'no'}" data-word="${w.i}" data-h="${hide?1:0}"><span class="ja" lang="ja">${spell(w.k)}</span><span>${hide?'<span class="hide">点开看意思</span>':mean(w,ok)}</span></button>`}
const mean=(w,ok=true)=>`${esc(w.m)}${w.j?` <span class="ja" lang="ja" style="font-size:16px">${esc(w.j)}</span>`:''}<small>${ok?esc(w.r)+(w.n?'　'+esc(w.n):''):'还差 '+esc(miss(w.need).map(label).join('、'))}</small>`;

const meter=(a,b,n)=>`<div class="mt"><div class="bar" role="progressbar" aria-label="${n}" aria-valuemin="0" aria-valuemax="${b}" aria-valuenow="${a}"><i style="width:${b?a/b*100:0}%"></i></div><span>${n} <b>${a}</b> / ${b}</span></div>`;
function shopSheet(i,v){
  cur=i;view=v||'words';
  const s=SHOPS[i],ws=WORDS.filter(w=>w.si===i).sort((a,b)=>miss(a.need).length-miss(b.need).length),ok=ws.filter(w=>can(w.need)).length,open=can(SIGN[i]);
  sheet(`<div class="dh" style="--s:${s[3]};--t:${s[4]}"><div><div class="sign" lang="ja">${esc(s[0])}</div>${esc(s[1])}</div><button data-act="close">关闭</button></div>
  <div class="db"><div class="seg" role="group" aria-label="店内内容"><button data-view="words" aria-pressed="${view==='words'}">单词</button><button data-view="talk" aria-pressed="${view==='talk'}">${i===15?'报告句子':'开口说'}</button><button data-view="story" aria-pressed="${view==='story'}">背景故事</button></div>${view==='story'?langs()+story(i)+'</div>':view==='talk'?talk(i)+'</div>':`<p>${open?'':`招牌还差 <b class="ja" lang="ja">${esc(miss(SIGN[i]).map(label).join('、'))}</b>。`}店里 ${ws.length} 个词，你能读 ${ok} 个。${ok?'点一下显示意思。':''}</p>
  ${miss(SIGN[i]).length?`<button class="big" data-act="learnshop" data-i="${i}">学这家招牌上的字</button>`:''}<div>${ws.map(w=>word(w,can(w.need))).join('')}</div></div>`}`)}
/* ---------- 背景故事：中 / 日 / 英 ---------- */
const LANG=[['zh','中文','zh-CN'],['ja','日本語','ja'],['en','English','en']];
const HEAD={zh:['历史来源','俚语'],ja:['歴史[れきし]','スラング'],en:['History','Slang']};
const ruby=t=>esc(t).replace(/([一-龯々〆ヶ]+(?:ノ[一-龯々]+)*)\[([ぁ-んァ-ヶー]+)\]/g,'<ruby>$1<rt>$2</rt></ruby>');
const langs=()=>`<div class="seg" role="group" aria-label="故事语言">${LANG.map(([k,n])=>`<button data-lang="${k}" aria-pressed="${S.l===k}">${n}</button>`).join('')}</div>`;
function story(i){const t=STORIES[i],l=S.l,tag=LANG.find(x=>x[0]===l)[2],h=t.h[l];
  return `<article class="story" lang="${tag}" data-story="${i}"><p class="kind">${ruby(HEAD[l][0])}</p><h3>${ruby(h[0])}</h3><p>${ruby(h[1])}</p>${l==='ja'?sayBtn(plain(h[1]),'听日文朗读'):''}
  <p class="kind">${ruby(HEAD[l][1])}</p><h3 lang="ja" class="ja">${ruby(t.s.w)}</h3><p>${ruby(t.s[l])}</p>${sayBtn(plain(t.s.w).replace('十八番','おはこ'))}
  <p class="small"><a href="${t.src}" target="_blank" rel="noopener">${l==='zh'?'查证出处（日文网页）':l==='ja'?'参考ページ':'Source'}</a></p></article>`}
const pid=(i,n)=>i+'.'+n,spoken=()=>Object.values(S.p).filter(x=>x.v).length,TOTAL=TALK.reduce((a,t)=>a+t.length,0);
function talk(i){return `<p>点“听发音”，跟着念出声。不看字也能说出来，就勾上“会说了”。</p>${TALK[i].map((p,n)=>{const ok=!!S.p[pid(i,n)]?.v,mine=p[0]==='你';
  return `<div class="line"><p class="soft small">${mine?'你说':p[0]==='报告'?'报告里会这样写':p[0]+'会说'}</p><p class="jl ja" lang="ja">${ruby(p[1])}</p><p>${esc(p[2])}</p><div class="acts">${sayBtn(plain(p[1]))}<button class="say ${ok?'got':''}" data-got="${pid(i,n)}" aria-pressed="${ok}">${ok?'✓ ':''}${mine?'会说了':p[0]==='报告'?'看懂了':'听懂了'}</button></div></div>`}).join('')}`}
let view='words',cur=0;
function sheet(h){dlg.innerHTML=h;if(!dlg.open)dlg.showModal();dlg.scrollTop=0;mountPad()}

function chart(){
  const c=cnt();
  return `<div class="in page stack">${head(pick?'勾选会读的假名':'五十音')}
  <p>${pick?'平假名和片假名都认得才勾。点左边的行名可以整行勾选，点错了再点一下取消。':`你会 <b>${c}</b> / 46 个，红色是会的。点任意一个看写法、笔顺和发音。`}</p>
  <div class="grid">${ROWS.map(([n,ids])=>{ids=ids.split(' ');const real=ids.filter(x=>x!=='-');
    return `<button class="rw" ${pick?`data-row="${real.join(' ')}"`:'disabled'}>${n}</button>`+ids.map(x=>x==='-'?'<span></span>':`<button class="${known(x)?'kn':''}" data-unit="${x}" ${pick?`aria-pressed="${known(x)}"`:''}><span class="ja" lang="ja">${U[x].h} ${U[x].k}</span><small>${x}</small></button>`).join('')}).join('')}</div>
  <div><h2>拼读规则</h2><div class="rules">${RULES.map(r=>`<button class="${known(r[0])?'kn':''}" data-unit="${r[0]}"><span class="ja" lang="ja">${r[1]}</span><span>${r[2]}</span></button>`).join('')}</div></div>
  ${pick?`<button class="big stickydone" data-act="donepick">选好了，去看商店街（${c} 个）</button>`:`<button class="big" data-act="learnkana">学新的假名</button><button class="big alt" data-act="handkana">手写练习</button><button class="big alt" data-act="pick">批量勾选已经会的</button>`}</div>`}
function unitSheet(id){
  const k=known(id),u=U[id],r=R[id],ws=WORDS.filter(w=>w.need.includes(id));
  ws.sort((a,b)=>miss(a.need).length-miss(b.need).length);
  const tips=u?TIPS.filter(t=>[...t[0]].some(c=>c===u.h||c===u.k)):[];
  sheet(`<div class="dh"><h2>${u?id:esc(r.name)}</h2><button data-act="close">关闭</button></div><div class="db">${card(id)}
  ${tips.length?`<div><h3>别认错</h3>${tips.map(t=>`<p><b class="ja" lang="ja">${[...t[0]].join(' ')}</b>　${t[1]}</p>`).join('')}</div>`:''}
  ${u?`<div class="acts"><button class="say" data-hand="${u.h}">写 ${u.h}</button><button class="say" data-hand="${u.k}">写 ${u.k}</button></div>`:''}
  <button class="big ${k?'alt':''}" data-act="toggle" data-id="${id}">${k?'改成“还不会”':'我会了'}</button>
  <div><h3>用到它的词</h3>${ws.slice(0,6).map(w=>word(w)).join('')}</div></div>`)}
function card(id){const u=U[id],r=R[id];
  return u?`<div class="face"><div class="pair"><div><div class="g ja" lang="ja">${u.h}</div><span class="soft small">平假名，来自“${u.oh}”</span></div><div><div class="g ja" lang="ja">${u.k}</div><span class="soft small">片假名，来自“${u.ok}”</span></div></div><div class="rom">${id}</div>${id==='wo'?'<p class="small">现在发音和 お 一样，读 o</p>':''}${sayBtn(u.h)}</div>`
  :`<div class="face"><div class="wd ja" lang="ja" style="--n:6">${r.ex}</div><p style="max-width:32em">${r.how}</p></div>`}

