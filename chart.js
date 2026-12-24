'use strict';
/* 五十音：听和看、自己选范围测试、标记会的。三种用法共用一张表 */
let cm='look',dk=null; // cm 当前用法，dk 正在听的那个
const DAKU=[['が行','が ぎ ぐ げ ご'],['ざ行','ざ じ ず ぜ ぞ'],['だ行','だ ぢ づ で ど'],['ば行','ば び ぶ べ ぼ'],['ぱ行','ぱ ぴ ぷ ぺ ぽ']];
const YOON=[...'きしちにひみりぎじびぴ'].map(b=>[b+'ゃ',[...'ゃゅょ'].map(y=>b+y).join(' ')]);
const toK=h=>[...h].map(c=>c>='ぁ'&&c<='ゖ'?String.fromCharCode(c.charCodeAt(0)+96):c).join('');
const BASE=ROWS.flatMap(r=>r[1].split(' ')).filter(x=>x!=='-'),BASEH=BASE.map(x=>U[x].h),DAKUH=DAKU.flatMap(r=>r[1].split(' ')),YOONH=YOON.flatMap(r=>r[1].split(' '));
const ALLH=[...BASEH,...DAKUH,...YOONH],UNITS=[...BASE,...RULES.map(r=>r[0])];
const ruleOf=h=>[...h].length>1?'yoon':'ぱぴぷぺぽ'.includes(h)?'handaku':'daku';
const roOf=h=>G[h]?G[h].id:romaji(h);
/* 测试范围记在这台手机里，不进备份 */
const RGK='kana-street-range',RT=[['read','看字选读音'],['find','看读音选字'],['hear','听音选字'],['write','手写']];
let RG={g:null,sc:'b',t:['read','find','hear'],n:0};
try{const o=JSON.parse(localStorage.getItem(RGK));if(o&&Array.isArray(o.g))RG={...RG,...o,g:o.g.filter(x=>ALLH.includes(x)),t:RT.map(x=>x[0]).filter(x=>o.t?.includes(x))}}catch{}
const rgx={}; // 浊音、拗音两栏是不是展开
document.addEventListener('toggle',e=>{const k=e.target.dataset?.more;if(k)rgx[k]=e.target.open},true);
const mine46=()=>BASE.filter(known).map(x=>U[x].h);
const rgInit=()=>{if(!RG.g){RG.g=mine46();if(!RG.g.length)RG.g=BASEH.slice(0,5)}};
const rgSave=()=>{try{localStorage.setItem(RGK,JSON.stringify(RG))}catch{}};
const rgGlyphs=()=>RG.g.flatMap(h=>RG.sc==='h'?[h]:RG.sc==='k'?[toK(h)]:[h,toK(h)]);
const rgN=()=>RG.n||rgGlyphs().length;

function cells(rows,col,name){ // 一张表：行名加格子
  const sel=cm==='test',mark=cm==='mark';
  return rows.map(([n,ids])=>{const L=ids.split(' '),hs=L.filter(x=>x!=='-').map(x=>name?U[x].h:x);
    return (sel?`<button class="rw" data-rgrow="${hs.join(' ')}" aria-label="整行选 ${n}">${n}</button>`:mark?`<button class="rw" data-row="${L.filter(x=>x!=='-').join(' ')}" aria-label="整行标记 ${n}">${n}</button>`:`<span class="rw">${n}</span>`)
      +L.map(x=>{if(x==='-')return'<span></span>';const h=name?U[x].h:x,on=sel?RG.g.includes(h):name&&known(x);
        return `<button class="${on?'kn':''}" ${sel?`data-rg="${h}" aria-pressed="${on}"`:mark?`data-unit="${x}" aria-pressed="${on}"`:`data-dk="${h}" ${dk===h?'aria-current="true"':''}`}><span class="ja" lang="ja">${h} ${toK(h)}</span><small>${name?x:roOf(h)}</small></button>`}).join('')}).join('')}
const grid=(t,rows,name,c='')=>`<div class="stack">${t?`<h2>${t}</h2>`:''}<div class="grid ${c}">${cells(rows,5,name)}</div></div>`;
function chart(){
  const c=cnt();rgInit();
  const top=`${head('五十音')}<div class="seg" role="group" aria-label="用法">${[['look','听和看'],['test','选范围测试'],['mark','标记会的']].map(([k,t])=>`<button data-cm="${k}" aria-pressed="${cm===k}">${t}</button>`).join('')}</div>`;
  if(cm==='mark')return `<div class="in page stack">${top}<p>平假名和片假名都认得就点一下，变红就是会的。再点一下取消，点左边的行名可以整行标记。</p>${grid('',ROWS,true)}
    <div><h2>拼读规则</h2><div class="rules">${RULES.map(r=>`<button class="${known(r[0])?'kn':''}" data-unit="${r[0]}" aria-pressed="${known(r[0])}"><span class="ja" lang="ja">${r[1]}</span><span>${r[2]}</span></button>`).join('')}</div></div><button class="big stickydone" data-act="donepick">选好了，去看商店街（${c} 个）</button></div>`;
  if(cm==='test'){const n=RG.g.length,ok=n&&RG.t.length,seg=(k,v)=>`<div class="seg" role="group">${v.map(([x,t])=>`<button data-rk="${k}" data-v="${x}" aria-pressed="${RG[k]===x}">${t}</button>`).join('')}</div>`;
    const more=(k,t,rows,c)=>{const hs=rows.flatMap(r=>r[1].split(' ')),m=hs.filter(h=>RG.g.includes(h)).length;return `<details class="cj" data-more="${k}" ${rgx[k]??m>0?'open':''}><summary>${t}${m?`（选了 ${m} 个）`:''}</summary><div class="grid ${c}">${cells(rows,5,false)}</div></details>`};
    return `<div class="in page stack tests">${top}<p>点格子选一个，点左边的行名选一整行，红色是选中的。没学过的也能考。</p><div class="acts"><button class="say f" data-rq="mine">只选我会的</button><button class="say f" data-rq="base">全选</button><button class="say f" data-rq="none">清空</button></div>
    ${grid('',ROWS,true)}<div>${more('d','浊音和半浊音',DAKU,'')}${more('y','拗音',YOON,'y3')}</div>
    <div class="stack" id="rset"><h2>考哪种假名</h2>${seg('sc',[['h','平假名'],['k','片假名'],['b','两种都考']])}<h2>怎么考（可多选）</h2><div class="two">${RT.map(([k,t])=>`<button class="tgl" data-rt="${k}" aria-pressed="${RG.t.includes(k)}">${t}</button>`).join('')}</div><h2>考几题</h2>${seg('n',[[0,'每个一遍'],[10,'10'],[20,'20'],[40,'40']])}</div>
    <div class="stickydone gobar"><div><p class="small">${n} 个字，${{h:'平假名',k:'片假名',b:'平假名和片假名'}[RG.sc]}，${RG.t.map(k=>RT.find(x=>x[0]===k)[1]).join('、')||'还没选考法'}</p><button class="txt" data-act="toset">改考法</button></div><button class="big" data-act="startrange" ${ok?'':'disabled'}>${!n?'先选几个字':!RG.t.length?'先选一种考法':`开始测试，${rgN()} 题`}</button></div></div>`}
  return `<div class="in page stack looks">${top}<p>随便点，每个都会读出来。你会 <b>${c}</b> / 46 个，红色是会的。</p>${grid('',ROWS,true)}${grid('浊音和半浊音',DAKU)}${grid('拗音',YOON,false,'y3')}<p class="soft small">びゃ、ぴゃ 这两行暂时没有录音，点了只显示读法。</p>
  <div><h2>拼读规则</h2><div class="rules">${RULES.map(r=>`<button class="${known(r[0])?'kn':''}" data-unit="${r[0]}"><span class="ja" lang="ja">${r[1]}</span><span>${r[2]}</span></button>`).join('')}</div></div>
  <button class="big alt" data-act="learnkana">跟着顺序学几个新的</button><button class="big alt" data-act="handkana">手写练习</button><div id="dock">${dock()}</div></div>`}
/* 底部的小条：正在听的字，左右翻，看写法 */
function dock(){
  if(!dk)return'';const s=file(dk);
  return `<div class="dock"><button data-dkmv="-1" aria-label="上一个">‹</button><button class="dkm ${s?'snd':''}" data-dk="${dk}" aria-label="${s?'再听一遍':''} ${dk}"><span class="ja" lang="ja">${dk} ${toK(dk)}</span><b>${roOf(dk)}</b></button><button data-dkmv="1" aria-label="下一个">›</button><button class="dkd" data-unit="${G[dk]?G[dk].id:ruleOf(dk)}">写法</button></div>`}
function dkTap(h,scroll){
  dk=h;$('#dock').innerHTML=dock();document.querySelectorAll('.grid [aria-current]').forEach(x=>x.removeAttribute('aria-current'));
  const b=$(`.grid [data-dk="${h}"]`);b?.setAttribute('aria-current','true');if(scroll)b?.scrollIntoView({block:'center',behavior:'smooth'});file(h)?say(h,$('.dkm')):hush()}
const dkMove=d=>{const i=ALLH.indexOf(dk);dkTap(ALLH[(i+d+ALLH.length)%ALLH.length],true)};
const redraw=sel=>{const y=scrollY;render();scrollTo(0,y);if(sel)$(sel)?.focus({preventScroll:true})};
function rgToggle(hs){const on=hs.every(h=>RG.g.includes(h));RG.g=on?RG.g.filter(h=>!hs.includes(h)):ALLH.filter(h=>RG.g.includes(h)||hs.includes(h));rgSave()}
function rgQuick(k){RG.g=k==='mine'?mine46():k==='base'?[...BASEH]:[];rgSave();if(k==='mine'&&!RG.g.length)toast('还没有标记会的假名。')}

/* 浊音、半浊音、拗音的题。复习记录记在对应的拼读规则上 */
function qVar(g,type){
  const h=toH(g),k=g!==h,id=ruleOf(h),yo=id==='yoon',a=roOf(h),as=x=>k?toK(x):x;
  if(type==='write'&&(yo||!KANA_S))type='read';if(type==='hear'&&!file(h))type='read';
  const q={key:id,snd:g,g};
  if(type==='write')return{...q,type,show:g,ask:`默写${k?'片假名':'平假名'} ${a}`};
  const b=yo?h[0]:h.normalize('NFD')[0],near=yo?YOONH.filter(x=>x[0]===h[0]||x[1]===h[1]):[...DAKUH.filter(x=>x.normalize('NFD')[0]===b),b],o=[h];
  for(const x of[...shuf(near),...shuf(yo?YOONH:DAKUH)])if(o.length<4&&!o.some(y=>roOf(y)===roOf(x))&&(type!=='hear'||file(x)))o.push(x);
  if(type==='read')return{...q,type:'rule',show:g,a,ask:'这个怎么读？',o:shuf(o.map(roOf)),c:'',f:'ja'};
  return{...q,type:'rule',show:type==='hear'?g:a,a:g,ask:type==='hear'?'听到的是哪个？':k?'哪个是这个音的片假名？':'哪个是这个音的平假名？',o:shuf(o.map(as)),c:'ja',f:type==='hear'?'hear':'rom'}}
const qKana=(g,type)=>G[g]?{...qGlyph(g,type==='hear'&&G[g].id==='wo'||type==='write'&&!KANA_S?'read':type),g}:qVar(g,type);
function rangeQs({g,t,n}){ // 题数超过字数时轮着再考，换一种考法
  const N=n||g.length,out=[],off=Math.random()*t.length|0;let r=0;
  while(out.length<N&&g.length){for(const x of shuf(g).slice(0,N-out.length))out.push(qKana(x,t[(off+out.length+r)%t.length]));r++}
  return out}

/* ---------- 一个假名的详情 ---------- */
function unitSheet(id){
  const k=known(id),u=U[id],r=R[id],ws=WORDS.filter(w=>w.need.includes(id));
  ws.sort((a,b)=>miss(a.need).length-miss(b.need).length);
  const tips=u?TIPS.filter(t=>[...t[0]].some(c=>c===u.h||c===u.k)):[];
  sheet(`<div class="dh"><h2>${u?id:esc(r.name)}</h2><button data-act="close">关闭</button></div><div class="db">${card(id)}
  <div class="two"><button class="big alt" data-nav="${UNITS.at(UNITS.indexOf(id)-1)}">‹ 上一个</button><button class="big alt" data-nav="${UNITS[(UNITS.indexOf(id)+1)%UNITS.length]}">下一个 ›</button></div>
  ${u?`<div class="acts"><button class="say" data-hand="${u.h}">写 ${u.h}</button><button class="say" data-hand="${u.k}">写 ${u.k}</button><button class="say" data-begin1="${id}">练这个字</button></div>`:`<div class="acts"><button class="say" data-begin1="${id}">练这条规则</button></div>`}
  <button class="tog" data-act="toggle" data-id="${id}" aria-pressed="${k}"><span>我会了<small>只是做个记号，不标也能往下看</small></span><b>${k?'✓ 已标记':'标记'}</b></button>
  ${tips.length?`<div><h3>别认错</h3>${tips.map(t=>`<p><b class="ja" lang="ja">${[...t[0]].join(' ')}</b>　${t[1]}</p>`).join('')}</div>`:''}
  <div><h3>用到它的词</h3>${ws.slice(0,6).map(w=>word(w)).join('')}</div></div>`,()=>unitSheet(id))}
function card(id){const u=U[id],r=R[id];
  return u?`<div class="face"><div class="pair"><div><div class="g ja" lang="ja">${u.h}</div><span class="soft small">平假名，来自“${u.oh}”</span></div><div><div class="g ja" lang="ja">${u.k}</div><span class="soft small">片假名，来自“${u.ok}”</span></div></div><div class="rom">${id}</div>${id==='wo'?'<p class="small">现在发音和 お 一样，读 o</p>':''}${sayBtn(u.h)}</div>`
  :`<div class="face"><div class="wd ja" lang="ja" style="--n:6">${r.ex}</div><p style="max-width:32em">${r.how}</p></div>`}
