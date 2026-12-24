{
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
const SMALL={ゃ:'や',ゅ:'ゆ',ょ:'よ'};
const toH=s=>[...s].map(c=>c>='ァ'&&c<='ヶ'?String.fromCharCode(c.charCodeAt(0)-96):c).join('');
const V={が:'ga',ぎ:'gi',ぐ:'gu',げ:'ge',ご:'go',ざ:'za',じ:'ji',ず:'zu',ぜ:'ze',ぞ:'zo',だ:'da',ぢ:'ji',づ:'zu',で:'de',ど:'do',ば:'ba',び:'bi',ぶ:'bu',べ:'be',ぼ:'bo',ぱ:'pa',ぴ:'pi',ぷ:'pu',ぺ:'pe',ぽ:'po'};
const LONG={a:'ā',i:'ī',u:'ū',e:'ē',o:'ō'};
function romaji(w){
  let out='',dbl=false;const cs=[...toH(w)];
  cs.forEach((c,i)=>{
    if(c==='ー'){out=out.replace(/[aiueo]$/,v=>LONG[v]);return}
    if(c==='っ'){dbl=true;return}
    if(SMALL[c]){const v=G[SMALL[c]].id.slice(1);out=/(sh|ch|j)i$/.test(out)?out.slice(0,-1)+v:out.slice(0,-1)+'y'+v;return}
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
    const [b,m]=c.normalize('NFD');s.add(G[b].id);if(m)rules.add(m==='\u3099'?'daku':'handaku')}
  return [...s,...rules]}
const unitOf=c=>{const h=toH(c);return h==='ー'?['choon']:h==='っ'?['sokuon']:need(c)};
const WORDS=[];
SHOPS.forEach((s,si)=>s[6].forEach((w,wi)=>WORDS.push({i:WORDS.length,k:w[0],j:w[1],m:w[2],n:w[3],si,need:need(w[0]),r:romaji(w[0])})));
const SIGN=SHOPS.map(s=>need(s[0]));

/* ---------- 存档：k 已会，g 每个假名，w 单词，d 每天题数；t 是时间，合并时新的赢 ---------- */
const blank=()=>({v:1,reset:0,k:{},g:{},w:{},d:{},p:{},n:3,l:'zh',au:1,nt:0});
let S=blank();
function merge(a,b){
  const o=blank();o.reset=Math.max(a.reset||0,b.reset||0);
  for(const f of['k','g','w','p'])for(const x of[a,b])for(const id in x[f]||{}){const e=x[f][id];if(e&&e.t>o.reset&&(!o[f][id]||e.t>o[f][id].t))o[f][id]=e}
  for(const x of[a,b]){if((x.reset||0)<o.reset)continue;for(const d in x.d||{})o.d[d]=Math.max(o.d[d]||0,x.d[d])}
  const s=(b.nt||0)>(a.nt||0)?b:a;o.n=s.n??3;o.l=s.l||'zh';o.au=s.au??1;o.nt=s.nt||0;return o}
const parse=s=>{try{const o=JSON.parse(s);return o&&o.v===1?o:null}catch{return null}};
try{const o=parse(localStorage.getItem(KEY));if(o)S=merge(S,o)}catch{}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}
function note(){const n=$('#saved');if(n)n.textContent='进度只存在这台手机里。'}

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
const hush=()=>{turn++;player.pause();unlight()};
async function say(t,btn,slow){
  let n=file(t);if(!n)return;if(slow&&n[0]!=='k')n+='s'; // 慢速是单独录的，不拉长声音
  const k=toH(t),me=++turn;unlight();lit=btn||null;lit?.classList.add('on');
  try{
    let o=packs[n]?.data;
    if(!o){player.load();o=await pack(n);if(me!==turn)return} // 点击时先唤醒播放器，等录音到了再放
    player.src=url(k,o,n);await player.play();
  }catch(e){if(me!==turn||e.name==='AbortError')return;unlight();if(btn)btn.textContent=e.name==='NotAllowedError'?'再点一次播放':'没放出来，点击重试'}}
const today=()=>{const d=new Date();return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY)%LINES.length};
setTimeout(()=>['k0',...new Set(Object.values(AUDIO).filter(n=>n[0]==='w')),file(plain(LINES[today()][0]))].reduce((p,n)=>p.then(()=>pack(n)).catch(()=>{}),Promise.resolve()),300);
const sayBtn=(t,n='听发音')=>file(t)?`<span class="sb"><button class="say" data-say="${esc(t)}">${n}</button>${file(t)[0]==='k'?'':`<button class="say" data-say="${esc(t)}" data-slow="1">慢速</button>`}</span>`:'';

/* ---------- 页面 ---------- */
let tab='street',pick=false,ses=null,fresh=[],picks=null;
function render(){
  document.querySelectorAll('nav button').forEach(b=>b.dataset.tab===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  $('nav').hidden=!!ses&&!ses.done&&tab==='drill';
  app.innerHTML=tab==='street'?street():tab==='chart'?chart():tab==='route'?route():ses?(ses.done?summary():quiz()):drill();
  if(tab==='street'){const i=fresh.length?fresh[0]:nextShop();const s=$('.street'),el=s.children[i];if(el)s.scrollLeft=el.offsetLeft-18;fresh=[]}
  note()}
const go=t=>{tab=t;if(t!=='chart')pick=false;render();scrollTo(0,0)};
const spell=(k)=>[...k].map(c=>unitOf(c).every(known)?esc(c):`<u>${esc(c)}</u>`).join('');

function street(){
  const r=readable(),n=nextShop(),c=cnt(),open=SIGN.filter(can).length;
  if(!picks||picks.some(w=>!can(w.need))||picks.length<Math.min(6,r.length))picks=shuf(r).slice(0,6);
  const near=WORDS.filter(w=>miss(w.need).length===1).slice(0,6);
  return `<section class="scene">
  <svg class="hills" viewBox="0 0 800 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M260 230L400 40q12-14 26 0l150 190z" fill="var(--far)"/><path d="M372 78l28-38q12-14 26 0l30 40-20-8-14 12-16-12-14 12z" fill="#fff"/><path d="M0 230V150h60v-26h70v40h60v-30h50v50h90v-34h60v40h110v-50h70v26h80v-46h60v60h90v50z" fill="var(--mid)"/></svg>
  <div class="in top"><h1>假名商店街</h1><span><b>${open} / ${SHOPS.length}</b>家店开门</span></div>
  <div class="street" aria-label="商店">${SHOPS.map((s,i)=>{const m=miss(SIGN[i]),on=!m.length||fresh.includes(i);
    return `<button class="shop ${on?'on':''} ${fresh.includes(i)?'up2':''}" data-shop="${i}" style="--w:${s[2]};--s:${s[3]};--t:${s[4]}" aria-label="${esc(s[1])}，${on?'已开门':'还差 '+m.map(label).join('、')}">
    <span class="up"><i></i><i></i></span><span class="board sign" lang="ja"><span>${spell(s[0])}</span></span><span class="aw" style="display:block"></span>
    <span class="front" style="display:block"><svg viewBox="0 0 120 100" preserveAspectRatio="xMidYMax meet">${s[5]}</svg>${on&&!fresh.includes(i)?'':`<span class="shut">${on?'':`<span>还差 ${m.length} 个<br><em class="${m.every(x=>U[x])?'ja':''}" lang="${m.every(x=>U[x])?'ja':'zh'}">${m.slice(0,3).map(x=>U[x]?U[x].h:label(x)).join(m.every(x=>U[x])?' ':'<br>')}${m.length>3?' …':''}</em></span>`}</span>`}</span></button>`}).join('')}</div>
  <div class="pave"></div><div class="road"></div></section>
  <div class="in"><section class="next">${!c?`<h2>先告诉我你会哪些假名</h2><p>会读招牌上的字，那家店就会开门。勾完马上能看到你已经读得懂什么。</p><button class="big" data-act="pick">勾选我会的假名</button><button class="big alt" data-act="learn">从零开始学</button>`:
   n>=0?`<p>再学 <b class="ja" lang="ja">${miss(SIGN[n]).map(label).map(esc).join('、')}</b>，${esc(SHOPS[n][1])}就开门。</p><button class="big" data-act="learn">开始今天的练习</button>`:
   `<p>所有招牌你都能读了。接着把店里的单词读熟。</p><button class="big" data-act="learn">开始今天的练习</button>`}</section>
  <div id="offcard">${OFF.card()}</div>
  ${daily()}
  ${r.length?`<section class="sec"><h2>这 ${r.length} 个词你现在就能读</h2><p class="soft small">先自己读出来，再点一下看意思。这里随机放几个，其余在各家店里。</p><div class="words">${picks.map(w=>word(w,true)).join('')}</div>${r.length>6?'<button class="txt" data-act="shuffle">换一批</button>':''}</section>`:''}
  ${near.length?`<section class="sec"><h2>只差一个就能读</h2><div class="words">${near.map(w=>word(w)).join('')}</div></section>`:''}
  <section class="sec"><h2>招牌背后的故事</h2><p class="soft small" style="margin-bottom:10px">历史、词源和俚语，中日英三种语言可以切换，日文带注音。不用等店开门，现在就能看。</p>${langs()}<div class="tales">${STORIES.map((t,i)=>`<button class="tale" data-tale="${i}" style="--s:${SHOPS[i][3]};--t:${SHOPS[i][4]}"><span class="chip sign" lang="ja">${esc(SHOPS[i][0])}</span><span lang="${S.l}"><b>${ruby(t.h[S.l][0])}</b><small lang="ja">${ruby(t.s.w)}</small></span></button>`).join('')}</div></section>
  ${OFF.foot()}
  <p class="soft small sec">真人录音：假名来自 <a href="https://huggingface.co/datasets/arsalan-anwari/kana-sounds">FUN Japanese Learning（Kana Sounds）</a>，<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>；部分单词来自 <a href="https://github.com/tofugu/japanese-vocabulary-pronunciation-audio">Tofugu 和 WaniKani</a>，<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>。其他单词和句子是合成语音：Supertonic 3，个别单词是 VOICEVOX:No.7。录音调整过音量并裁掉了空白。字体：Zen Maru Gothic、Klee One、Shippori Mincho（OFL 1.1）。</p></div>`}
/* 每日一句：按本地日期轮换，可以往前往后翻 */
let shift=0,work='';
const WORKS=[...FAV,...new Set(LINES.map(l=>l[2]).filter(x=>!FAV.includes(x)))];
function daily(){
  const L=work?LINES.filter(l=>l[2]===work):LINES,n=L.length,i=((((work?0:today())+shift)%n)+n)%n,l=L[i],t=plain(l[0]);
  return `<section class="sec" id="daily"><div class="dhd"><h2>${work?`${esc(work)} ${i+1}/${n}`:shift?'经典台词':'今天的一句'}</h2><select id="work" aria-label="选作品"><option value="">全部作品</option>${WORKS.map(w=>`<option ${w===work?'selected':''}>${esc(w)}</option>`).join('')}</select></div><div class="panel"><div class="balloon"><p class="ja" lang="ja">${ruby(l[0])}</p></div><p class="cap"><b>${esc(l[2])}</b>　<span lang="ja">${esc(l[1])}</span><br>${esc(l[3])}</p></div>
  <p class="lt">${esc(l[4])}</p><div class="acts">${sayBtn(t,'听朗读')}<button class="say" data-act="prevline">上一句</button><button class="say" data-act="nextline">下一句</button>${shift||work?'<button class="say" data-act="today">回到今天</button>':''}</div>
  <dl>${l[5].map(([a,b])=>`<div><dt class="ja" lang="ja">${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><p>${esc(l[6])}</p></section>`}
const turnLine=n=>{shift=n;hush();$('#daily').outerHTML=daily()};
function word(w,hide){
  const ok=can(w.need);
  return `<button class="word ${ok?'':'no'}" data-word="${w.i}" data-h="${hide?1:0}"><span class="ja" lang="ja">${spell(w.k)}</span><span>${hide?'<span class="hide">点开看意思</span>':mean(w,ok)}</span></button>`}
const mean=(w,ok=true)=>`${esc(w.m)}${w.j?` <span class="ja" lang="ja" style="font-size:16px">${esc(w.j)}</span>`:''}<small>${ok?esc(w.r)+(w.n?'　'+esc(w.n):''):'还差 '+esc(miss(w.need).map(label).join('、'))}</small>`;

/* ---------- 路线 ---------- */
const meter=(a,b,n)=>`<div class="mt"><div class="bar" role="progressbar" aria-label="${n}" aria-valuemin="0" aria-valuemax="${b}" aria-valuenow="${a}"><i style="width:${a/b*100}%"></i></div><span>${n} <b>${a}</b> / ${b}</span></div>`;
function route(){
  const c=cnt(),ru=RULES.filter(r=>known(r[0])).length,rd=readable().length,sp=spoken(),bk=WORDS.filter(w=>w.si===15);
  const now=c<46||ru<5?0:rd<WORDS.length||sp<TOTAL?1:2;
  const st=[['认全五十音','所有后面的事都靠它。平假名、片假名各 46 个，加五条拼读规则。',meter(c,46,'假名')+meter(ru,5,'规则')+(now===0?'<button class="big" data-act="learn">开始今天的练习</button>':'')],
  ['去日本能开口','单词边学假名边解锁。对话不用等，现在就能跟着录音念。',meter(rd,WORDS.length,'能读的词')+meter(sp,TOTAL,'会说、听懂的句子')+`<div class="chips">${TALK.map((t,i)=>`<button data-talk="${i}" style="--s:${SHOPS[i][3]};--t:${SHOPS[i][4]}">${esc(SHOPS[i][1])}<small>${t.filter((_,n)=>S.p[pid(i,n)]?.v).length}/${t.length}</small></button>`).join('')}</div>`],
  ['考过 N5、N4','日语能力考试（JLPT）从 N5 到 N1，N5 最容易。N5、N4 考基础词汇、语法和慢速听力。过了 N4，简单的旅行对话会从容很多。','<p class="soft small">这部分课程还没做进来。先把假名学完，后面会补上 N5 的词汇和语法。</p>'],
  ['考 N3、N2，看懂报告','N2 大约要求能读懂报刊文章和一般话题的评论，这时看分析报告才不会太吃力。你认得汉字，读报告有优势，要补的是读音、语法和长句。',meter(bk.filter(w=>can(w.need)).length,bk.length,'能读的报告常用词')+'<button class="big alt" data-act="book">先看报告里最常见的词和句子</button>']];
  return `<div class="in page stack"><h1>你的路线</h1><p>去日本能和人交流，看得懂日语分析报告，顺路把级考下来。你现在在第 ${now+1} 段。</p><ol class="route">${st.map((x,i)=>`<li class="${i<now?'past':i===now?'now':''}"><h2>${x[0]}</h2><p>${x[1]}</p>${x[2]}</li>`).join('')}</ol><p class="soft small" id="saved"></p></div>`}
function shopSheet(i,v){
  cur=i;view=v||'words';
  const s=SHOPS[i],ws=WORDS.filter(w=>w.si===i).sort((a,b)=>miss(a.need).length-miss(b.need).length),ok=ws.filter(w=>can(w.need)).length,open=can(SIGN[i]);
  sheet(`<div class="dh" style="--s:${s[3]};--t:${s[4]}"><div><div class="sign" lang="ja">${esc(s[0])}</div>${esc(s[1])}</div><button data-act="close">关闭</button></div>
  <div class="db"><div class="seg" role="group" aria-label="店内内容"><button data-view="words" aria-pressed="${view==='words'}">单词</button><button data-view="talk" aria-pressed="${view==='talk'}">${i===15?'报告句子':'开口说'}</button><button data-view="story" aria-pressed="${view==='story'}">背景故事</button></div>${view==='story'?langs()+story(i)+'</div>':view==='talk'?talk(i)+'</div>':`<p>${open?'':`招牌还差 <b class="ja" lang="ja">${esc(miss(SIGN[i]).map(label).join('、'))}</b>。`}店里 ${ws.length} 个词，你能读 ${ok} 个。${ok?'点一下显示意思。':''}</p>
  ${miss(SIGN[i]).length?`<button class="big" data-act="learnshop" data-i="${i}">学这家招牌上的字</button>`:''}<div>${ws.map(w=>word(w,can(w.need))).join('')}</div></div>`}`)}
/* ---------- 背景故事：中 / 日 / 英 ---------- */
const LANG=[['zh','中文','zh-CN'],['ja','日本語','ja'],['en','English','en']];
const HEAD={zh:['历史来源','俚语'],ja:['歴史[れきし]','スラング'],en:['History','Slang']};
const ruby=t=>esc(t).replace(/([一-龯々]+(?:ノ[一-龯々]+)*)\[([ぁ-んァ-ヶー]+)\]/g,'<ruby>$1<rt>$2</rt></ruby>');
const langs=()=>`<div class="seg" role="group" aria-label="故事语言">${LANG.map(([k,n])=>`<button data-lang="${k}" aria-pressed="${S.l===k}">${n}</button>`).join('')}</div>`;
function story(i){const t=STORIES[i],l=S.l,tag=LANG.find(x=>x[0]===l)[2],h=t.h[l];
  return `<article class="story" lang="${tag}" data-story="${i}"><p class="kind">${ruby(HEAD[l][0])}</p><h3>${ruby(h[0])}</h3><p>${ruby(h[1])}</p>${l==='ja'?sayBtn(plain(h[1]),'听日文朗读'):''}
  <p class="kind">${ruby(HEAD[l][1])}</p><h3 lang="ja" class="ja">${ruby(t.s.w)}</h3><p>${ruby(t.s[l])}</p>${sayBtn(plain(t.s.w).replace('十八番','おはこ'))}
  <p class="small"><a href="${t.src}" target="_blank" rel="noopener">${l==='zh'?'查证出处（日文网页）':l==='ja'?'参考ページ':'Source'}</a></p></article>`}
const pid=(i,n)=>i+'.'+n,spoken=()=>Object.values(S.p).filter(x=>x.v).length,TOTAL=TALK.reduce((a,t)=>a+t.length,0);
function talk(i){return `<p>点“听发音”，跟着念出声。不看字也能说出来，就勾上“会说了”。</p>${TALK[i].map((p,n)=>{const ok=!!S.p[pid(i,n)]?.v,mine=p[0]==='你';
  return `<div class="line"><p class="soft small">${mine?'你说':p[0]==='报告'?'报告里会这样写':p[0]+'会说'}</p><p class="jl ja" lang="ja">${ruby(p[1])}</p><p>${esc(p[2])}</p><div class="acts">${sayBtn(plain(p[1]))}<button class="say ${ok?'got':''}" data-got="${pid(i,n)}" aria-pressed="${ok}">${ok?'✓ ':''}${mine?'会说了':p[0]==='报告'?'看懂了':'听懂了'}</button></div></div>`}).join('')}`}
let view='words',cur=0;
function sheet(h){dlg.innerHTML=h;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}

function chart(){
  const c=cnt();
  return `<div class="in page stack"><div><h1>${pick?'勾选会读的假名':'假名表'}</h1></div>
  <p>${pick?'平假名和片假名都认得才勾。点左边的行名可以整行勾选，点错了再点一下取消。':`你会 <b>${c}</b> / 46 个，红色是会的。点任意一个看写法来源和发音。`}</p>
  <div class="grid">${ROWS.map(([n,ids])=>{ids=ids.split(' ');const real=ids.filter(x=>x!=='-');
    return `<button class="rw" ${pick?`data-row="${real.join(' ')}"`:'disabled'}>${n}</button>`+ids.map(x=>x==='-'?'<span></span>':`<button class="${known(x)?'kn':''}" data-unit="${x}" ${pick?`aria-pressed="${known(x)}"`:''}><span class="ja" lang="ja">${U[x].h} ${U[x].k}</span><small>${x}</small></button>`).join('')}).join('')}</div>
  <div><h2>拼读规则</h2><div class="rules">${RULES.map(r=>`<button class="${known(r[0])?'kn':''}" data-unit="${r[0]}"><span class="ja" lang="ja">${r[1]}</span><span>${r[2]}</span></button>`).join('')}</div></div>
  ${pick?`<button class="big stickydone" data-act="donepick">选好了，去看商店街（${c} 个）</button>`:`<button class="big alt" data-act="pick">批量勾选</button><button class="txt" data-act="reset">清空全部进度</button>`}
  <p class="soft small" id="saved"></p></div>`}
function unitSheet(id){
  const k=known(id),u=U[id],r=R[id],ws=WORDS.filter(w=>w.need.includes(id));
  ws.sort((a,b)=>miss(a.need).length-miss(b.need).length);
  const tips=u?TIPS.filter(t=>[...t[0]].some(c=>c===u.h||c===u.k)):[];
  sheet(`<div class="dh"><h2>${u?id:esc(r.name)}</h2><button data-act="close">关闭</button></div><div class="db">${card(id)}
  ${tips.length?`<div><h3>别认错</h3>${tips.map(t=>`<p><b class="ja" lang="ja">${[...t[0]].join(' ')}</b>　${t[1]}</p>`).join('')}</div>`:''}
  <button class="big ${k?'alt':''}" data-act="toggle" data-id="${id}">${k?'改成“还不会”':'我会了'}</button>
  <div><h3>用到它的词</h3>${ws.slice(0,6).map(w=>word(w)).join('')}</div></div>`)}
function card(id){const u=U[id],r=R[id];
  return u?`<div class="face"><div class="pair"><div><div class="g ja" lang="ja">${u.h}</div><span class="soft small">平假名，来自“${u.oh}”</span></div><div><div class="g ja" lang="ja">${u.k}</div><span class="soft small">片假名，来自“${u.ok}”</span></div></div><div class="rom">${id}</div>${id==='wo'?'<p class="small">现在发音和 お 一样，读 o</p>':''}${sayBtn(u.h)}</div>`
  :`<div class="face"><div class="wd ja" lang="ja" style="--n:6">${r.ex}</div><p style="max-width:32em">${r.how}</p></div>`}

/* ---------- 练习 ---------- */
const seen=()=>Object.keys(S.g).filter(g=>(G[g]?known(G[g].id):R[g]&&known(g)));
const due=()=>seen().filter(g=>(S.g[g].due||0)<=Date.now());
const weak=()=>seen().filter(g=>G[g]&&S.g[g].m>0&&S.g[g].b<3).sort((a,b)=>S.g[b].m-S.g[a].m).slice(0,12);
function drill(){
  const p=plan(S.n),d=due().length,wk=weak(),days=[...Array(7)].map((_,i)=>{const x=new Date();x.setDate(x.getDate()-6+i);return[x,S.d[day(x)]||0]}),mx=Math.max(1,...days.map(x=>x[1]));
  return `<div class="in page stack"><h1>练习</h1>
  <p>一轮十几道题，先学新的，再考快忘的和容易混的，最后读几个真实单词。</p>
  <div><h2 style="margin-bottom:8px">每轮学几个新的</h2><div class="seg">${[0,2,3,5].map(n=>`<button data-n="${n}" aria-pressed="${S.n===n}">${n||'只复习'}</button>`).join('')}</div></div>
  <button class="tog" data-au="1" aria-pressed="${!!S.au}"><span>答题后自动读出来，并加入听力题</span><b>${S.au?'开':'关'}</b></button>
  <p>${p.length?`这轮新学：<b class="ja" lang="ja" style="font-size:20px">${esc(p.map(label).join('、'))}</b><br>`:''}${d?`有 ${d} 个字该复习了。`:seen().length?'该复习的都复习完了，可以学新的，也可以再巩固一遍。':'先学几个新字，之后就有东西可以复习。'}</p>
  <button class="big" data-act="learn" ${p.length||seen().length?'':'disabled'}>开始这一轮</button>
  ${wk.length?`<div class="sec"><h2>你最近容易错的</h2><div class="glyphs">${wk.map(g=>`<button class="ja" lang="ja" data-unit="${G[g].id}">${g}</button>`).join('')}</div></div>`:''}
  <div class="sec"><h2>最近七天答了几题</h2><div class="week">${days.map(([x,n])=>`<div>${n||''}<i style="height:${n/mx*90}px"></i>${x.getMonth()+1}/${x.getDate()}</div>`).join('')}</div></div>
  <p class="soft small" id="saved"></p></div>`}

const sib=(g,n)=>{ // 干扰项：先放长得像的，再放学过的
  const sc=G[g].sc,id=G[g].id,like=shuf([...(LOOK[g]||'')]).slice(0,2),pool=shuf(KANA.map(k=>sc==='h'?k[1]:k[2]));
  const all=[...like,...pool.filter(x=>known(G[x].id)),...pool],out=[];
  for(const x of all)if(out.length<n&&G[x].id!==id&&!out.includes(x))out.push(x);
  return out};
const face=g=>(S.g[g]?.b||0)>=3?['ja','sign','min'][Math.random()*3|0]:'ja';
function qGlyph(g,type){
  type=type||(S.au&&G[g].id!=='wo'&&Math.random()<.25?'hear':['read','read','find','swap'][Math.random()*4|0]);
  if(type==='swap'){const o=G[g].sc==='h'?'k':'h',t=U[G[g].id][o];return{key:g,type,show:g,a:t,ask:o==='k'?'对应的片假名是哪个？':'对应的平假名是哪个？',o:shuf([t,...sib(t,3)]),c:'ja',f:'ja'}}
  const s=sib(g,3);
  if(type==='hear')return{key:g,type,show:U[G[g].id].h,a:g,ask:'听到的是哪个？',o:shuf([g,...sib(g,6).filter(x=>G[x].id!=='wo').slice(0,3)]),c:'ja',f:'hear'};
  return type==='find'?{key:g,type,show:G[g].id,a:g,ask:G[g].sc==='h'?'哪个是这个音的平假名？':'哪个是这个音的片假名？',o:shuf([g,...s]),c:'ja',f:'rom'}
   :{key:g,type:'read',show:g,a:G[g].id,ask:'这个怎么读？',o:shuf([G[g].id,...s.map(x=>G[x].id)]),c:'',f:face(g)}}
function garble(k){ // 换掉一个字，或者弄错长音、促音
  const cs=[...k],i=Math.random()*cs.length|0,c=cs[i];
  if('ーっッ'.includes(c)){cs.splice(i,1);return cs.join('')}
  if(/[ゃゅょャュョ]/.test(c))return null;
  const [b,m]=c.normalize('NFD'),x=shuf([...(LOOK[b]||''),...sib(b,2)])[0];if(!x)return null;
  cs[i]=m?(x+m).normalize('NFC'):x;return [...cs[i]].length>1||'をヲ'.includes(cs[i])||(m&&!V[toH(cs[i])])?null:cs.join('')}
function qWord(w,mode){
  mode=mode||((S.w[w.k]?.n||0)>1&&S.au&&Math.random()<.35?'listen':((S.w[w.k]?.n||0)&&Math.random()<.6?'mean':'say'));
  if(mode==='mean'||mode==='listen'){const o=[w.m];for(const x of shuf(WORDS))if(o.length<4&&x.k!==w.k&&!o.includes(x.m))o.push(x.m);
    return{key:'w:'+w.i,type:mode,show:w.k,a:w.m,ask:mode==='listen'?'听到的词是什么意思？':'这是什么意思？',o:shuf(o),c:'m',f:mode==='listen'?'hear':'sign'}}
  const o=[w.r];for(let t=0;t<200&&o.length<4;t++){const g=garble(w.k);if(!g)continue;const r=romaji(g);if(!o.includes(r))o.push(r)}
  return{key:'w:'+w.i,type:'say',show:w.k,a:w.r,ask:'这个词怎么读？',o:shuf(o),c:o.some(x=>x.length>10)?'m':'',f:'sign'}}
function qRule(id){
  const mk=(show,a,o,ask='这个怎么读？')=>({key:id,type:'rule',show,a,ask,o:shuf(o),c:'',f:'ja'});
  const one=l=>l[Math.random()*l.length|0],base=x=>known(G[x.normalize('NFD')[0]].id);
  if(id==='daku'||id==='handaku'){const l=Object.keys(V).filter(x=>(x.normalize('NFD')[1]==='\u3099')===(id==='daku')),g=one(l.filter(base).length?l.filter(base):l),k=Math.random()<.5?g:String.fromCharCode(g.charCodeAt(0)+96);
    const o=[V[g]];for(const x of [G[g.normalize('NFD')[0]].id,...shuf(l).map(x=>V[x])])if(o.length<4&&!o.includes(x))o.push(x);return mk(k,V[g],o)}
  if(id==='yoon'){const l=['き','し','ち','に','ひ','み','り','ぎ','じ'],b=one(l.filter(base).length?l.filter(base):l),y=one(['ゃ','ゅ','ょ']),a=romaji(b+y);
    return mk(b+y,a,[a,...['ゃ','ゅ','ょ'].filter(x=>x!==y).map(x=>romaji(b+x)),romaji(b+SMALL[y])])}
  if(id==='sokuon'){const [k,o]=one([['きって','kite kitte kiite'],['ざっし','zashi zasshi zaashi'],['せっけん','seken sekken seeken'],['もっと','moto motto mooto']]);return mk(k,romaji(k),o.split(' '))}
  const [k,o]=one([['ビール','biru bīru birū'],['ケーキ','keki kēki kekī'],['コーヒー','kohi kōhī kohī'],['スーパー','supa sūpā supā']]);return mk(k,romaji(k),o.split(' '))}
function begin(ids){
  const nw=ids||plan(S.n),q=[],wait=due().filter(g=>!nw.includes(g)&&!nw.includes(G[g]?.id));
  for(const id of nw)q.push({type:'intro',id});
  const first=[],second=[];
  for(const id of nw){if(U[id]){first.push(qGlyph(U[id].h,'read'));second.push(qGlyph(U[id].k,'read'),qGlyph(Math.random()<.5?U[id].h:U[id].k,'find'))}else{first.push(qRule(id));second.push(qRule(id))}}
  let rev=wait.sort((a,b)=>S.g[b].m-S.g[a].m||Math.random()-.5);
  const N=nw.length?6:10;
  if(rev.length<N)rev=[...rev,...seen().filter(g=>!rev.includes(g)).sort((a,b)=>S.g[a].b-S.g[b].b||Math.random()-.5)];
  rev=rev.slice(0,N).map(g=>G[g]?qGlyph(g):qRule(g));
  q.push(...shuf(first),...shuf([...second,...rev]));
  const will=new Set([...ORDER.filter(known),...nw]);
  const ws=shuf(WORDS.filter(w=>w.need.every(x=>will.has(x)))).sort((a,b)=>(b.need.some(x=>nw.includes(x))-a.need.some(x=>nw.includes(x)))||(S.w[a.k]?.n||0)-(S.w[b.k]?.n||0)).slice(0,4);
  q.push(...ws.map(w=>qWord(w)));
  if(!q.length)return;
  ses={q,i:0,nw,pass:{},right:0,total:0,before:SIGN.map(can),rb:readable().length,ans:null,done:false};
  tab='drill';render();scrollTo(0,0);voiceNow()}
function quiz(){
  const q=ses.q[ses.i],pc=ses.i/ses.q.length*100,head=`<div class="qh"><button class="txt" data-act="quit">退出</button><div class="bar" role="progressbar" aria-label="本轮进度" aria-valuenow="${Math.round(pc)}"><i style="width:${pc}%"></i></div></div>`;
  if(q.type==='intro')return `<div class="in quiz">${head}<div class="stack" style="align-content:center"><h2>新的：${U[q.id]?q.id:esc(R[q.id].name)}</h2>${card(q.id)}</div><button class="big" data-act="next">记住了</button></div>`;
  const a=ses.ans,isW=q.key.startsWith('w:'),w=isW?WORDS[+q.key.slice(2)]:null;
  return `<div class="in quiz">${head}<div class="face"><p class="soft">${q.ask}</p>${q.f==='hear'&&!a?sayBtn(q.show,'再听一遍'):q.f==='hear'&&!isW?`<div class="g ja" lang="ja">${q.key}</div>`:q.f==='rom'?`<div class="g" style="font-weight:800;font-size:72px">${q.show}</div>`:isW||q.type==='rule'?`<div class="wd ${q.f}" lang="ja" style="--n:${Math.max(4,[...q.show].length)}">${esc(q.show)}</div>`:`<div class="g ${q.f}" lang="ja">${q.show}</div>`}${a?sayBtn(isW||q.type==='rule'?q.show:U[G[q.key].id].h):''}</div>
  <div class="stack"><div class="opts ${q.c==='m'?'m':''}">${q.o.map((o,i)=>`<button data-o="${i}" class="${a?o===q.a?'right':i===a.i?'bad':'':''}" ${a?'disabled':''}><span class="${q.c==='ja'?'ja':''}" ${q.c==='ja'?'lang="ja"':''}>${esc(o)}</span></button>`).join('')}</div>
  <div class="fb" aria-live="polite">${a?`<p>${a.ok?'':'<b>不对。</b>'}${isW?`<b class="ja" lang="ja">${esc(w.k)}</b> ${mean(w)}`:a.ok?'<b>对了。</b>':esc(a.tip)}</p>${a.ok&&!isW?'':'<button class="big" data-act="next">继续</button>'}`:''}</div></div></div>`}
let adv=0;
const isW2=q=>q.type==='rule'||q.key.startsWith('w:');
function voiceNow(){const q=ses&&!ses.done&&!ses.ans&&ses.q[ses.i];if(!q)return;if(q.type==='intro'){if(S.au&&U[q.id])say(U[q.id].h)}else if(q.f==='hear')say(q.show,$('.quiz .say'));}
function answer(i){
  const q=ses.q[ses.i];if(ses.ans||!q||q.type==='intro'||i>=q.o.length)return;
  const ok=q.o[i]===q.a,now=Date.now();let tip='';
  if(!q.again){ses.total++;if(ok)ses.right++}
  S.d[day()]=(S.d[day()]||0)+1;
  if(q.key.startsWith('w:')){const k=WORDS[+q.key.slice(2)].k,e=S.w[k]||{n:0};S.w[k]={n:e.n+(ok?1:0),t:now}}
  else{
    const e=S.g[q.key]||{b:0,due:0,m:0};
    if(!ok){if(!q.again)S.g[q.key]={b:Math.max(0,e.b-2),due:0,m:e.m+1,t:now}}
    else if(!q.again&&(e.due<=now||!e.b)){const b=Math.min(7,e.b+1);S.g[q.key]={b,due:now+GAP[b],m:b>=3?Math.max(0,e.m-1):e.m,t:now}}
    if(ok){ses.pass[q.key]=1;const id=G[q.key]?.id||q.key;if(ses.nw.includes(id)&&!known(id)&&glyphs(id).every(g=>ses.pass[g]))S.k[id]={v:1,t:now}}
    else if(q.type==='rule')tip=q.show+' 读 '+q.a+'。'+R[q.key].how;
    else{const ro=G[q.key].id,sc=G[q.key].sc,ans=q.type==='swap'?q.a:q.key,pickd=q.type==='read'?U[q.o[i]][sc]:q.o[i];
      const t=TIPS.find(t=>t[0].includes(ans)&&t[0].includes(pickd));
      tip=`${ans} 是 ${ro}，${pickd} 是 ${G[pickd].id}。`+(t?t[1]:'')}}
  if(!ok){ses.q.splice(Math.min(ses.q.length,ses.i+4),0,{...q,o:shuf(q.o),again:1})}
  ses.ans={i,ok,tip};save();render();
  if(S.au)say(isW2(q)?q.show:U[G[q.key].id].h);
  if(ok&&!q.key.startsWith('w:')){clearTimeout(adv);adv=setTimeout(next,S.au?1000:650)}
  else $('.fb .big')?.focus({preventScroll:true})}
function next(){clearTimeout(adv);if(!ses||ses.done)return;ses.i++;ses.ans=null;if(ses.i>=ses.q.length){ses.done=true;fresh=SIGN.map((s,i)=>can(s)&&!ses.before[i]?i:-1).filter(i=>i>=0);picks=null}render();scrollTo(0,0);voiceNow()}
function summary(){
  const nw=ses.nw.filter(known),r=readable().length,op=SIGN.map((s,i)=>can(s)&&!ses.before[i]?i:-1).filter(i=>i>=0),ws=WORDS.filter(w=>can(w.need)&&w.need.some(x=>nw.includes(x)));
  return `<div class="in page stack"><h1>${op.length?esc(SHOPS[op[0]][1])+'开门了':'这一轮完成'}</h1>
  <p>答对 ${ses.right} / ${ses.total} 题。${nw.length?`新学会 <b class="ja" lang="ja">${esc(nw.map(label).join('、'))}</b>。`:''}你现在能读 <b>${r}</b> 个真实单词${r>ses.rb?`，比刚才多了 ${r-ses.rb} 个`:''}。</p>
  <button class="big" data-act="tostreet">${op.length?'去看看新开的店':'回商店街'}</button><button class="big alt" data-act="learn">再来一轮</button>
  ${ws.length?`<div class="sec"><h2>新解锁的词</h2><div class="words">${ws.slice(0,10).map(w=>word(w)).join('')}</div></div>`:''}</div>`}

/* ---------- 事件 ---------- */
let armed=0;
dlg.addEventListener('close',()=>{hush();if(tab==='route')render()});
document.addEventListener('click',e=>{
  if(e.target===dlg){dlg.close();return}
  const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
  if(d.tab){if(ses?.done)ses=null;if(d.tab==='street')picks=null;go(d.tab)}
  else if(d.say)say(d.say,b,d.slow);
  else if(d.shop)shopSheet(+d.shop);
  else if(d.tale)shopSheet(+d.tale,'story');
  else if(d.view)shopSheet(cur,d.view);
  else if(d.talk)shopSheet(+d.talk,'talk');
  else if(d.got){S.p[d.got]={v:S.p[d.got]?.v?0:1,t:Date.now()};save();const y=dlg.scrollTop;shopSheet(cur,'talk');dlg.scrollTop=y;$(`[data-got="${d.got}"]`)?.focus({preventScroll:true})}
  else if(d.au){S.au=S.au?0:1;S.nt=Date.now();save();render()}
  else if(d.lang){S.l=d.lang;S.nt=Date.now();save();const y=dlg.scrollTop,p=scrollY,x=$('.street')?.scrollLeft;if(tab==='street'){render();$('.street').scrollLeft=x;scrollTo(0,p)}if(dlg.open){shopSheet(cur,'story');dlg.scrollTop=y}$((dlg.open?'dialog ':'#app ')+`[data-lang="${d.lang}"]`)?.focus({preventScroll:true})}
  else if(d.word){const w=WORDS[+d.word];if(d.h==='1'){d.h='0';b.lastElementChild.innerHTML=mean(w)}if(can(w.need))say(w.k)}
  else if(d.row){const ids=d.row.split(' '),v=!ids.every(known);ids.forEach(x=>known(x)!==v&&setKnown(x,v));save();render()}
  else if(d.unit){if(pick){setKnown(d.unit,!known(d.unit));save();render();$(`[data-unit="${d.unit}"]`)?.focus({preventScroll:true})}else unitSheet(d.unit)}
  else if(d.n){S.n=+d.n;S.nt=Date.now();save();render()}
  else if(d.o)answer(+d.o);
  else if(d.act)({
    close:()=>dlg.close(),book:()=>shopSheet(15,'words'),pick:()=>{pick=true;go('chart')},
    donepick:()=>{picks=null;go('street')},
    learn:()=>{if(!cnt()&&!S.n)S.n=3;begin()},
    learnshop:()=>{dlg.close();begin(miss(SIGN[+d.i]).slice(0,5))},
    toggle:()=>{setKnown(d.id,!known(d.id));save();dlg.close();render()},
    prevline:()=>turnLine(shift-1),nextline:()=>turnLine(shift+1),today:()=>{work='';turnLine(0)},
    shuffle:()=>{picks=null;render()},
    next,quit:()=>{clearTimeout(adv);hush();ses=null;picks=null;go('street')},tostreet:()=>{ses=null;picks=null;go('street')},
    reset:()=>{if(Date.now()-armed<5000){S=blank();S.reset=Date.now();save();armed=0;go('street')}else{armed=Date.now();b.textContent='再点一次就清空，不能恢复'}}
  })[d.act]?.()});
document.addEventListener('change',e=>{if(e.target.id==='work'){work=e.target.value;turnLine(0)}});
document.addEventListener('keydown',e=>{if(!ses||ses.done||tab!=='drill'||dlg.open)return;if(/^[1-4]$/.test(e.key))answer(e.key-1);else if(e.key==='Enter'&&e.target===document.body&&(ses.ans||ses.q[ses.i].type==='intro'))next()});

/* ---------- 备份和恢复 ---------- */
function sheet(h,body){dlg.innerHTML=`<div class="dh"><b>${h}</b><button data-act="close">关闭</button></div><div class="db">${body}</div>`;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
const OFFACT={
  down:()=>OFF.download(),
  backup(){sheet('备份进度',`<p>把下面这段备份码存进备忘录，或发给自己。恢复时粘贴回来就行。</p><textarea id="bk" readonly rows="5" aria-label="备份码">${OFF.pack(S)}</textarea><button class="big" data-off="copy">复制备份码</button>${navigator.share?'<button class="big alt" data-off="share">用分享菜单保存</button>':''}<p id="bkmsg" role="status"></p>`)},
  async copy(){const t=$('#bk');try{await navigator.clipboard.writeText(t.value);$('#bkmsg').textContent='已复制，去备忘录里粘贴保存吧。'}catch{t.focus();t.setSelectionRange(0,t.value.length);$('#bkmsg').textContent='没能自动复制。已经全选，请长按后选“拷贝”。'}},
  share(){navigator.share({title:'假名商店街备份',text:$('#bk').value}).catch(()=>{})},
  restore(){sheet('恢复进度','<p>粘贴之前存的备份码。它会和这台手机里的进度合并，同一个假名以较新的记录为准。</p><textarea id="bk" rows="5" aria-label="备份码" placeholder="KANA1:…" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea><button class="big" data-off="doit">恢复</button><p id="bkmsg" role="status"></p>')},
  doit(){const o=OFF.unpack($('#bk').value);if(!o||o.v!==1||typeof o.k!=='object'){$('#bkmsg').textContent='这段备份码不完整。请从 KANA1: 开始，一直复制到最后。';return}
    S=merge(S,o);save();picks=null;ses=null;go('street');sheet('恢复好了',`<p>现在会 ${cnt()} 个假名，能读 ${readable().length} 个词。</p><button class="big" data-act="close">去看看</button>`)}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-off]');if(b)OFFACT[b.dataset.off]?.()});
render();
window.__t={WORDS,SIGN,romaji,need,plan,ruby,plain,garble,qGlyph,qWord,qRule};
}
