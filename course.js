'use strict';
/* 课程、情景对话、跟读、词典、我的 */
const toast=t=>{const d=$('#toast');d.textContent=t;d.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>d.hidden=true,3200)};
/* 数据还没到就先画占位，到了再画一次 */
function wait(p,f){const at=page,tb=tab;p.then(()=>{if(page===at&&tab===tb)render()}).catch(()=>{if(page===at)app.innerHTML=`<div class="in page stack">${at?head('没打开'):''}<p>内容没加载出来。第一次使用要连着网，稍等再试。</p><button class="big" data-act="retry">再试一次</button></div>`});return f||`<div class="in page stack">${page?head('正在打开…'):'<p class="soft">正在打开…</p>'}</div>`}
const star=k=>{const on=!!S.f[k]?.v;return `<button class="star" data-star="${esc(k)}" aria-pressed="${on}" aria-label="${on?'取消收藏':'收藏'}">${on?'★':'☆'}</button>`};
const POSN={名:'名词',动一:'一类动词（五段）',动二:'二类动词（一段）',动三:'三类动词',する:'可加 する',他:'他动词',自:'自动词',い形:'い形容词',な形:'な形容词',副:'副词',代:'代词',数:'数词',接续:'接续词',感叹:'感叹词',惯用:'惯用说法',量:'量词',后缀:'后缀',前缀:'前缀',助:'助词',助动:'助动词'};
const lvl=id=>{const e=S.c[id];return !e?0:norm(e).b>=4?2:1};
const stat=(n,k)=>{const L=Object.keys(S.c).filter(x=>x.startsWith('n'+n+k));return[L.length,L.filter(x=>norm(S.c[x]).b>=4).length]};
const TOT={5:[674,74],4:[630,76],3:[1659,92],2:[1776,101],1:[3006,111]};

/* ---------- 课程首页 ---------- */
function course(){
  const c=cnt(),ru=RULES.filter(r=>known(r[0])).length;
  return `<div class="in page stack"><h1>课程</h1><p>从假名开始，一路到 N1。前面没学完也能先看后面，不会锁住。</p>
  <button class="tile" data-go="chart"><b>五十音</b><span>认、听、写，加五条拼读规则</span>${meter(c,46,'假名')}${meter(ru,5,'规则')}</button>
  <button class="tile" data-go="scenes"><b>旅行对话</b><span>你来接话，店员会回应</span>${meter(Object.keys(S.x).filter(k=>k.startsWith('s-')).length,SCENE_N,'练过的场景')}</button>
  ${LV.map(n=>{const [w]=stat(n,'w'),[g]=stat(n,'g');return `<button class="tile ${S.lv===n?'cur':''}" data-go="level" data-n="${n}"><b>N${n}${S.lv===n?'<em>正在学</em>':''}</b><span>${LVT[n]}</span>${meter(w,TOT[n][0],'学过的单词')}${meter(g,TOT[n][1],'学过的语法')}</button>`}).join('')}
  <button class="tile" data-go="refs"><b>变形和数字速查</b><span>动词、形容词怎么变，时间、日期、量词怎么读</span></button>
  <button class="tile" data-go="tales"><b>招牌背后的故事</b><span>历史、词源和俚语，中日英三种语言</span></button>
  <p class="soft small">日本语能力考试（JLPT）官方不公布词汇和语法范围，这里的分级是民间整理的，用来安排学习顺序，不等于考试大纲。</p></div>`}
const SCENE_N=14,LVT={5:'最基础的词和句子，慢速的日常对话',4:'基本的日常话题，旅行会从容很多',3:'日常场面能大致听懂，读懂一般标题',2:'能读报刊文章和一般评论，是看分析报告的起点',1:'能读懂逻辑复杂的文章和论述'};

/* ---------- 级别页 ---------- */
const SEC=[['w','单词'],['k','汉字'],['g','语法'],['r','阅读'],['l','听力'],['m','模拟考']];
function level(p){
  const n=p.n,s=p.s||'w',D=DATA[n];if(!D)return wait(lv(n));if(s==='k'&&!KS[n])return wait(lk(n));
  const body={w(){const [a,b]=stat(n,'w'),G=Math.ceil(D.o.length/30),d=dueIn('c').filter(x=>x.startsWith(`n${n}w`)).length;
    return `${meter(a,D.o.length,'学过')}${meter(b,D.o.length,'记牢')}<button class="big" data-begin="words" data-n="${n}">${a<D.o.length?'学 5 个新词':'复习单词'}${d?`，顺便复习 ${Math.min(8,d)} 个`:''}</button>
    <p class="soft small">越靠前越常用。30 个一组，点开可以逐个看、听和收藏。</p><div class="groups">${[...Array(G)].map((_,g)=>{const ids=D.o.slice(g*30,g*30+30),k=ids.filter(i=>S.c[`n${n}w${i}`]).length;return `<button data-go="group" data-n="${n}" data-g="${g}" class="${k===ids.length?'full':k?'some':''}">${g*30+1}–${g*30+ids.length}<small>${k}/${ids.length}</small></button>`}).join('')}</div>`},
   k(){return `<p>${KS[n].k.length} 个汉字。你认得大部分意思，重点看读音，还有和简体不一样的写法。</p><div class="kgrid jp" lang="ja">${KS[n].k.map(k=>`<button data-kanji="${k[0]}" class="${S.h[k[0]]?.n?'full':''}">${k[0]}</button>`).join('')}</div>`},
   g(){const [a]=stat(n,'g'),d=dueIn('c').filter(x=>x.startsWith(`n${n}g`)).length;return `${meter(a,D.g.length,'学过')}<button class="big" data-begin="gram" data-n="${n}">${a<D.g.length?'学 3 条新语法':'复习语法'}${d?`，顺便复习 ${Math.min(8,d)} 条`:''}</button><div>${D.g.map((_,i)=>row(`n${n}g${i}`)).join('')}</div>`},
   r(){return D.r.map((r,i)=>{const x=S.x[`n${n}r-${i}`];return `<button class="tale" data-go="read" data-n="${n}" data-i="${i}"><span><b class="jp" lang="ja">${ruby(r.t)}</b><small>${r.k}　${x?`答对 ${x.v} / ${r.q.length}`:'还没读'}</small></span></button>`}).join('')},
   l(){return `<p class="soft small">先听完再作答，答完才显示原文。</p>`+D.l.map((l,i)=>{const x=S.x[`n${n}l-${i}`];return `<button class="tale" data-go="listen" data-n="${n}" data-i="${i}"><span><b>第 ${i+1} 题　${l[0]==='point'?'听对话找要点':'听一句选回应'}</b><small>${x?x.v?'答对过':'答错了，再试试':'还没听'}</small></span></button>`}).join('')},
   m(){const x=S.x[`n${n}m`],h=heldExam();return `<p>一套 ${EXAM[n].w+EXAM[n].g+EXAM[n].l} 道小题加 2 篇阅读，限时 ${EXAM[n].t} 分钟。每次随机出题，做到一半可以停，剩余时间会记住。</p>${x?`<p>上一次：<b>${x.v}</b> 分（满分 100），最好 <b>${x.best}</b> 分。</p>`:''}${h?.n===n?'<button class="big" data-act="reexam">继续没做完的这套</button><button class="big alt" data-exam="'+n+'">重新出一套</button>':`<button class="big" data-exam="${n}">开始模拟考</button>`}<p class="soft small">题目是自编的缩短版，分数按答对比例算，和正式考试的算分方法不同，只能看个大概。</p>`}}[s]();
  return `<div class="in page stack">${head('N'+n,S.lv===n?'':`<button class="say f" data-lv="${n}">设为正在学</button>`)}<div class="seg six" role="group" aria-label="N${n} 内容">${SEC.map(([k,t])=>`<button data-sec="${k}" aria-pressed="${s===k}">${t}</button>`).join('')}</div>${/[wl]/.test(s)?OFF.part('n'+n):''}${body}</div>`}
function group(p){
  const D=DATA[p.n];if(!D)return wait(lv(p.n));const ids=D.o.slice(p.g*30,p.g*30+30).map(i=>`n${p.n}w${i}`),k=ids.filter(x=>S.c[x]).length;
  return `<div class="in page stack">${head(`N${p.n} 单词 ${p.g*30+1}–${p.g*30+ids.length}`)}<button class="tog" data-cover="1" aria-pressed="${!!p.cover}"><span>遮住中文，先自己想意思</span><b>${p.cover?'开':'关'}</b></button><button class="big" data-begin="set" data-ids="${(k<ids.length?ids.filter(x=>!S.c[x]).slice(0,6):shuf(ids).slice(0,15)).join()}">${k<ids.length?'学这一组接下来的 6 个':'复习这一组'}</button><div>${ids.map(x=>row(x,p.cover)).join('')}</div></div>`}
/* 一行单词或语法 */
function row(id,cover){const c=cid(id),w=item(id);if(!w)return'';const m=['','学过','记牢'][lvl(id)];
  return c.k==='w'?`<div class="rw2"><button data-item="${id}"><span class="jp" lang="ja">${esc(w[0])}${w[0]!==w[1]?`<small>${esc(w[1])}</small>`:''}</span><span>${cover?'<span class="hide">点开看意思</span>':esc(w[3])}<small>${m}${can(need(w[1]))?'':(m?'　':'')+esc(romaji(w[1]))}</small></span></button>${clipBtn(`n${c.n}w-${c.i}`,'听','f')}</div>`
   :`<div class="rw2"><button data-item="${id}"><span class="jp" lang="ja">${esc(w[0])}</span><span>${esc(w[1])}<small>${m}</small></span></button></div>`}
/* 单词、语法的完整卡片：新学时和详情里共用 */
function courseCard(id,small){
  const c=cid(id),w=item(id),a=`n${c.n}`;
  if(c.k==='g')return `<div class="cc"><div class="cct"><h2 class="jp" lang="ja">${esc(w[0])}</h2>${star(id)}</div><p class="lt">${esc(w[1])}</p><p><span class="tag">接法</span> <span class="jp">${esc(w[2])}</span></p><div class="exs"><p class="jl jp" lang="ja">${ruby(w[3])}</p><p>${esc(w[4])}</p>${clipBtn(`${a}g-${c.i}`,'听例句')}</div>${w[6]?`<p>${esc(w[6])}</p>`:''}</div>`;
  const ks=[...new Set([...w[0]].filter(hasK))].filter(x=>!'々〆ヶ'.includes(x));
  return `<div class="cc"><div class="cct"><div><h2 class="jp wdt" lang="ja">${esc(w[0])}</h2><p class="jp rd" lang="ja">${w[0]!==w[1]?esc(w[1]):''}${roma(w[1])}</p></div>${star(id)}</div><p class="lt">${esc(w[3])}</p><p class="soft small">${w[2].split('·').map(x=>POSN[x]||x).join('、')}</p>${clipBtn(`${a}w-${c.i}`)}
  ${w[4]?`<div class="exs"><p class="jl jp" lang="ja">${ruby(w[4])}</p><p ${w[6]?'lang="en"':''}>${esc(w[5])}</p>${clipBtn(`${a}x-${c.i}`,'听例句')}</div>`:''}
  ${small?'':`${conjOK(w)?conjTable(w):''}${ks.length?`<div class="acts">${ks.map(k=>`<button class="say f" data-kanji="${k}">${k}</button>`).join('')}</div>`:''}`}</div>`}
function itemSheet(id){const go=()=>{const m=['还没学','学过','记牢了'][lvl(id)],e=S.c[id];sheet(`<div class="dh"><b>N${cid(id).n} ${cid(id).k==='w'?'单词':'语法'}</b><button data-act="close">关闭</button></div><div class="db">${courseCard(id)}<p class="soft small">${m}${e&&norm(e).due>Date.now()?`，下次复习 ${new Date(norm(e).due).getMonth()+1} 月 ${new Date(norm(e).due).getDate()} 日`:''}</p><button class="big alt" data-begin="set" data-ids="${id}">练这一条</button></div>`,()=>itemSheet(id))};item(id)?go():lv(cid(id).n).then(go).catch(()=>toast('没打开，联网后再试一次。'))}
async function kanjiSheet(k){
  try{await Promise.all(LV.map(lk));await Promise.all([5,4].map(lv))}catch{toast('没打开，联网后再试一次。');return}
  let e=null,n=0;for(n of LV){e=KS[n].k.find(x=>x[0]===k);if(e)break}
  const ws=[];for(const l of LV)DATA[l]?.w.forEach((w,i)=>w&&w[0].includes(k)&&ws.length<12&&ws.push(`n${l}w${i}`));
  sheet(`<div class="dh"><h2><span class="jp" lang="ja">${k}</span>${e?.[3]?`　<small>简体 ${e[3]}</small>`:''}</h2><span>${star('j:'+k)}<button data-act="close">关闭</button></span></div><div class="db">${e?`<p><span class="tag">音读</span> <span class="jp" lang="ja">${esc(e[1]||'无')}</span></p><p><span class="tag">训读</span> <span class="jp" lang="ja">${esc((e[2]||'无').replace(/\./g,'·'))}</span></p>`:''}<div id="pad" data-ch="${k}" data-mode="watch"></div>${ws.length?`<h3>用到它的词</h3><div>${ws.map(x=>row(x)).join('')}</div>`:''}<p class="soft small">音读是从中文来的读音，多用在两个字的词里。训读是日语原有的读音，点后面是写在外面的假名。</p></div>`,()=>kanjiSheet(k))}

/* ---------- 动词、形容词变形 ---------- */
const kind=w=>{const p=w[2].split('·');return p.includes('动一')?1:p.includes('动二')?2:p.includes('动三')||/する$/.test(w[1])?3:p.includes('い形')&&/い$/.test(w[1])?4:p.includes('な形')?5:0};
const conjOK=w=>{const k=kind(w);return k&&(k>2||/[うくぐすつぬぶむる]$/.test(w[1]))};
const ROWU={う:'わいうえお',く:'かきくけこ',ぐ:'がぎぐげご',す:'さしすせそ',つ:'たちつてと',ぬ:'なにぬねの',ぶ:'ばびぶべぼ',む:'まみむめも',る:'らりるれろ'};
function te(s,l){if(/(行|い)く$/.test(s)&&(s==='行く'||s==='いく'))return[s.slice(0,-1)+'って',s.slice(0,-1)+'った'];const b=s.slice(0,-1),m={う:['って','った'],つ:['って','った'],る:['って','った'],む:['んで','んだ'],ぶ:['んで','んだ'],ぬ:['んで','んだ'],く:['いて','いた'],ぐ:['いで','いだ'],す:['して','した']}[l];return[b+m[0],b+m[1]]}
function conj(s,k,kana){
  const b=s.slice(0,-1),l=s.slice(-1);
  if(k===1){const r=ROWU[l],[t,d]=te(s,l),ar=kana==='ある';return[['礼貌（ます）',b+r[1]+'ます'],['否定（ない）',ar?'ない':b+r[0]+'ない'],['て形',t],['过去（た）',d],['可能（能）',ar?'':b+r[3]+'る'],['假定（ば）',b+r[3]+'ば'],['意向（吧）',ar?'':b+r[4]+'う'],['被动',ar?'':b+r[0]+'れる'],['使役（让）',ar?'':b+r[0]+'せる'],['命令',ar?'':b+r[3]]]}
  if(k===2)return[['礼貌（ます）',b+'ます'],['否定（ない）',b+'ない'],['て形',b+'て'],['过去（た）',b+'た'],['可能（能）',b+'られる'],['假定（ば）',b+'れば'],['意向（吧）',b+'よう'],['被动',b+'られる'],['使役（让）',b+'させる'],['命令',b+'ろ']];
  if(k===3){if(/(来る|くる)$/.test(s)){const K=/来る$/.test(s),p=s.slice(0,-2),f=(a,x)=>p+(K?'来':a)+x+(K?`（${a}${x}）`:'');return[['礼貌（ます）',f('き','ます')],['否定（ない）',f('こ','ない')],['て形',f('き','て')],['过去（た）',f('き','た')],['可能（能）',f('こ','られる')],['假定（ば）',f('く','れば')],['意向（吧）',f('こ','よう')],['被动',f('こ','られる')],['使役（让）',f('こ','させる')],['命令',f('こ','い')]]}
    const p=s.replace(/する$/,'');if(p===s)return[];return[['礼貌（ます）',p+'します'],['否定（ない）',p+'しない'],['て形',p+'して'],['过去（た）',p+'した'],['可能（能）',p+'できる'],['假定（ば）',p+'すれば'],['意向（吧）',p+'しよう'],['被动',p+'される'],['使役（让）',p+'させる'],['命令',p+'しろ']]}
  if(k===4){const y=/^(いい|良い)$/.test(s),r=y?'よ':b;return[['否定',r+'くない'],['过去',r+'かった'],['过去否定',r+'くなかった'],['连接（又……）',r+'くて'],['假定（ば）',r+'ければ'],['修饰动作',r+'く']]}
  const p=s.replace(/だ$/,'');return[['修饰名词',p+'な'],['否定',p+'ではない'],['过去',p+'だった'],['连接（又……）',p+'で'],['假定',p+'なら'],['修饰动作',p+'に']]}
const conjTable=w=>{const c=conj(w[0],kind(w),w[1]).filter(x=>x[1]);return c.length?`<details class="cj"><summary>变形</summary><dl>${c.map(([a,b])=>`<div><dt>${a}</dt><dd class="jp" lang="ja">${esc(b)}</dd></div>`).join('')}</dl></details>`:''};
let cjq=null;
function newConj(){ // 变形小练习：干扰项用别的类别的规则去变
  const vs=[];for(const n of[5,4])DATA[n].w.forEach(w=>w&&[1,2,3,4].includes(kind(w))&&conjOK(w)&&!hasK(w[1])&&w[1]!=='ある'&&!/来る|くる$/.test(w[0])&&vs.push(w));
  for(let z=0;z<50;z++){const w=vs[Math.random()*vs.length|0],k=kind(w),t=conj(w[1],k,w[1]);if(!t.length)continue;const i=Math.random()*Math.min(t.length,k<4?7:4)|0,a=t[i][1],o=new Set([a]),b=w[1].slice(0,-1);
    if(k<4){for(const kk of[1,2]){if(!ROWU[w[1].slice(-1)])continue;const x=conj(w[1],kk,w[1])[i][1];if(x)o.add(x)}
      const alt={'て形':['って','んで','いて','して','て'],'过去（た）':['った','んだ','いた','した','た'],'礼貌（ます）':['ます','います','ります','きます','えます'],'否定（ない）':['ない','わない','らない','あない','かない'],'可能（能）':['られる','える','れる','できる','せる'],'假定（ば）':['れば','えば','ければ','ば','なら'],'意向（吧）':['よう','おう','ろう','こう','う']}[t[i][0]];for(const x of shuf(alt))if(o.size<4)o.add(b+x)}
    else for(const x of shuf([b+'いくない',b+'いでした',b+'いじゃない',b+'いて',b+'くない',b+'かった',b+'くて',b+'くなかった']))if(o.size<4)o.add(x);
    if(o.size<4)continue;return cjq={w,ask:t[i][0],a,o:shuf([...o].slice(0,4)),got:null,n:(cjq?.n||0)}}}
const REF=[['数字','<i>0</i>ゼロ・れい　<i>1</i>いち　<i>2</i>に　<i>3</i>さん　<i>4</i>よん・し　<i>5</i>ご　<i>6</i>ろく　<i>7</i>なな・しち　<i>8</i>はち　<i>9</i>きゅう・く　<i>10</i>じゅう　<i>100</i>ひゃく　<i>300</i>さんびゃく　<i>600</i>ろっぴゃく　<i>800</i>はっぴゃく　<i>1000</i>せん　<i>3000</i>さんぜん　<i>8000</i>はっせん　<i>1万</i>いちまん','标红的数读音会变，其他的照着拼。'],
 ['几点','<i>1時</i>いちじ　<i>2時</i>にじ　<i>3時</i>さんじ　<b>4時</b>よじ　<i>5時</i>ごじ　<i>6時</i>ろくじ　<b>7時</b>しちじ　<i>8時</i>はちじ　<b>9時</b>くじ　<i>10時</i>じゅうじ　<i>11時</i>じゅういちじ　<i>12時</i>じゅうにじ　<i>何時</i>なんじ','四点、七点、九点最容易读错。'],
 ['几分','<b>1分</b>いっぷん　<i>2分</i>にふん　<b>3分</b>さんぷん　<b>4分</b>よんぷん　<i>5分</i>ごふん　<b>6分</b>ろっぷん　<i>7分</i>ななふん　<b>8分</b>はっぷん　<i>9分</i>きゅうふん　<b>10分</b>じゅっぷん　<i>半</i>はん',''],
 ['几号','<b>1日</b>ついたち　<b>2日</b>ふつか　<b>3日</b>みっか　<b>4日</b>よっか　<b>5日</b>いつか　<b>6日</b>むいか　<b>7日</b>なのか　<b>8日</b>ようか　<b>9日</b>ここのか　<b>10日</b>とおか　<i>11日</i>じゅういちにち　<b>14日</b>じゅうよっか　<b>20日</b>はつか　<b>24日</b>にじゅうよっか','1 到 10 号是老读法，要一个个记，其余大多是数字加 にち。'],
 ['几月','<i>1月</i>いちがつ　<i>2月</i>にがつ　<i>3月</i>さんがつ　<b>4月</b>しがつ　<i>5月</i>ごがつ　<i>6月</i>ろくがつ　<b>7月</b>しちがつ　<i>8月</i>はちがつ　<b>9月</b>くがつ　<i>10月</i>じゅうがつ　<i>11月</i>じゅういちがつ　<i>12月</i>じゅうにがつ',''],
 ['星期','<i>月</i>げつようび　<i>火</i>かようび　<i>水</i>すいようび　<i>木</i>もくようび　<i>金</i>きんようび　<i>土</i>どようび　<i>日</i>にちようび','从星期一的“月”开始，按月火水木金土日记。'],
 ['数东西（万能）','<i>一つ</i>ひとつ　<i>二つ</i>ふたつ　<i>三つ</i>みっつ　<i>四つ</i>よっつ　<i>五つ</i>いつつ　<i>六つ</i>むっつ　<i>七つ</i>ななつ　<i>八つ</i>やっつ　<i>九つ</i>ここのつ　<i>十</i>とお　<i>いくつ</i>几个','点菜、买东西不知道用哪个量词时，用这一组就行。'],
 ['数人','<b>一人</b>ひとり　<b>二人</b>ふたり　<i>三人</i>さんにん　<b>四人</b>よにん　<i>五人</i>ごにん　<i>何人</i>なんにん',''],
 ['细长的（瓶、伞、线路）','<b>一本</b>いっぽん　<i>二本</i>にほん　<b>三本</b>さんぼん　<i>四本</i>よんほん　<i>五本</i>ごほん　<b>六本</b>ろっぽん　<b>八本</b>はっぽん　<b>十本</b>じゅっぽん',''],
 ['杯子和碗','<b>一杯</b>いっぱい　<i>二杯</i>にはい　<b>三杯</b>さんばい　<b>六杯</b>ろっぱい　<b>八杯</b>はっぱい　<b>十杯</b>じゅっぱい',''],
 ['其他常用','<i>枚</i>まい（票、衬衫、盘子）　<i>台</i>だい（车、机器）　<i>冊</i>さつ（书）　<i>匹</i>ひき（小动物）　<i>階</i>かい（楼层，三階 是 さんがい）　<i>回</i>かい（次数）　<i>泊</i>はく（住几晚，一泊 いっぱく）　<i>名様</i>めいさま（店员问几位）','']];
function refs(p){
  if(!DATA[5]||!DATA[4])return wait(Promise.all([lv(5),lv(4)]));if(!cjq)newConj();const q=cjq,g=q.got!=null;
  return `<div class="in page stack">${head('变形和数字速查')}
  <h2>变形小练习</h2><div class="face sm"><p class="soft">${['','一类动词','二类动词','三类动词','い形容词'][kind(q.w)]}，${esc(q.w[3])}</p><div class="wd jp" lang="ja" style="--n:${Math.max(6,q.w[1].length)}">${esc(q.w[1])}</div><p>变成“${q.ask}”</p></div>
  <div class="opts m">${q.o.map((o,i)=>`<button data-cj="${i}" class="${g?o===q.a?'right':i===q.got?'bad':'':''}" ${g?'disabled':''}><span class="jp" lang="ja">${esc(o)}</span></button>`).join('')}</div>${g?`<p>${q.o[q.got]===q.a?'<b class="okc">对了。</b>':`<b class="no">不对，</b>是 <b class="jp" lang="ja">${esc(q.a)}</b>。`}</p><button class="big" data-act="nextcj">下一题</button>`:''}
  <details class="cj"><summary>动词分三类，怎么看</summary><p>三类只有 する 和 来[く]る 两个（勉強する 这种也算）。剩下的，结尾是 る 而且 る 前面是 い段或 え段音的，多半是二类，例如 食べる、見る。其他都是一类，例如 書く、飲む、話す。少数看着像二类其实是一类：帰る、入る、知る、切る、走る、要る。</p><p>二类最简单，去掉 る 再接。一类要换最后一个假名的行：書く → 書き<b>ます</b>、書か<b>ない</b>、書け<b>ば</b>、書こ<b>う</b>。</p><p>一类的て形：う、つ、る 结尾变 って；む、ぶ、ぬ 变 んで；く 变 いて；ぐ 变 いで；す 变 して。例外：行く 是 行って。</p></details>
  ${[5,4].map(n=>`<details class="cj"><summary>N${n} 动词变形表</summary>${DATA[n].w.filter(w=>w&&kind(w)&&kind(w)<4&&conjOK(w)).slice(0,60).map(w=>{const c=conj(w[0],kind(w),w[1]);return c.length?`<p class="cjr jp" lang="ja"><b>${esc(w[0])}</b>　${c.slice(0,4).map(x=>esc(x[1])).join('　')}</p>`:''}).join('')}</details>`).join('')}
  ${REF.map(([t,h,x])=>`<section><h2>${t}</h2><p class="ref jp" lang="ja">${h.split('　').map(x=>`<span>${x}</span>`).join('')}</p>${x?`<p class="soft small">${x}</p>`:''}</section>`).join('')}</div>`.replace('来[く]る','<ruby>来<rt>く</rt></ruby>る')}

/* ---------- 阅读和听力 ---------- */
const optq=(q,qi,got,cls='')=>`<div class="stack q1"><p class="jl jp" lang="ja">${ruby(q[0])}</p><div class="opts one ${cls}">${q[1].map((o,i)=>`<button data-pick="${qi}.${i}" class="${got!=null?i===q[2]?'right':i===got?'bad':'':''}" ${got!=null?'disabled':''}><span class="jp" lang="ja">${ruby(o)}</span></button>`).join('')}</div>${got!=null&&q[3]?`<p>${esc(q[3])}</p>`:''}</div>`;
const passage=t=>t.split('\n').map(l=>`<p class="jl jp" lang="ja">${ruby(l)}</p>`).join('');
const rbBtn=()=>`<button class="say f" data-rb="1" aria-pressed="${!!S.rb}">注音：${S.rb?'开':'关'}</button>`;
function readp(p){
  const D=DATA[p.n];if(!D)return wait(lv(p.n));const r=D.r[p.i];p.got=p.got||r.q.map(()=>null);const all=p.got.every(x=>x!=null);
  return `<div class="in page stack">${head(`N${p.n} 阅读`)}<div class="acts">${rbBtn()}${clipBtn(`n${p.n}r-${p.i}`,'听朗读','f')}</div><h2 class="jp" lang="ja">${ruby(r.t)}</h2><article class="psg">${passage(r.p)}</article>${r.q.map((q,i)=>optq(q,i,p.got[i])).join('')}
  ${all||p.zh?`<details class="cj" open><summary>全文意思</summary><p>${esc(r.zh)}</p></details>`:'<button class="txt" data-act="showzh">先看中文意思</button>'}${all?`<button class="big" data-act="${p.i+1<D.r.length?'nextread':'back'}">${p.i+1<D.r.length?'下一篇':'返回'}</button>`:''}</div>`}
function listenp(p){
  const D=DATA[p.n];if(!D)return wait(lv(p.n));const l=D.l[p.i];p.or=p.or||shuf(l[3].map((_,i)=>i));const g=p.got,q=[l[2],p.or.map(i=>l[3][i]),p.or.indexOf(l[4]),l[5]];
  return `<div class="in page stack">${head(`N${p.n} 听力 ${p.i+1} / ${D.l.length}`)}<div class="face sm">${clipBtn(`n${p.n}l-${p.i}`,p.n>=4?'播放':'播放')||'<p>这条录音还没有。</p>'}<p class="soft small">${l[0]==='point'?'听完对话，回答下面的问题。':'听完这句话，选最合适的回应。'}可以重复听。</p></div>
  ${optq(q,0,g)}${g!=null?`<details class="cj" open><summary>原文</summary>${l[1].map((x,i)=>`<div><p class="jl jp" lang="ja">${ruby(x.replace(/^(男|女)\[[^\]]*\]：/,'$1：'))}</p><p class="soft small">${esc(l[6][i])}</p></div>`).join('')}</details><div class="acts">${rbBtn()}</div><button class="big" data-act="${p.i+1<D.l.length?'nextlisten':'back'}">${p.i+1<D.l.length?'下一题':'返回'}</button>`:''}</div>`}
function pickOpt(qi,i){const p=page;
  if(p.p==='exam')return examPick(qi,i);
  if(p.p==='read'){p.got[qi]=i;tally();const r=DATA[p.n].r[p.i];if(p.got.every(x=>x!=null))S.x[`n${p.n}r-${p.i}`]={v:p.got.filter((x,k)=>x===r.q[k][2]).length,t:Date.now()}}
  else{p.got=i;tally();S.x[`n${p.n}l-${p.i}`]={v:p.or[i]===DATA[p.n].l[p.i][4]?1:0,t:Date.now()}}
  save();const y=scrollY;render();scrollTo(0,y)}

/* ---------- 模拟考 ---------- */
const EXAM={5:{w:12,g:8,l:5,t:20},4:{w:12,g:8,l:5,t:22},3:{w:12,g:9,l:5,t:25},2:{w:12,g:10,l:5,t:30},1:{w:12,g:10,l:5,t:35}},EX='kana-street-exam',EN={w:'文字和词汇',g:'语法',r:'阅读',l:'听力'};
let ex=null,exT=0;
const keepEx=()=>{try{ex&&!ex.done?localStorage.setItem(EX,JSON.stringify(ex)):localStorage.removeItem(EX)}catch{}};
function heldExam(){if(ex&&!ex.done)return ex;try{const o=JSON.parse(localStorage.getItem(EX));return o&&o.q&&Date.now()-o.at<14*DAY?o:null}catch{return null}}
async function startExam(n){
  try{await lv(n)}catch{toast('没打开，联网后再试一次。');return}
  const D=DATA[n],E=EXAM[n],q=[],ids=shuf(D.o).map(i=>`n${n}w${i}`),K=ids.filter(x=>hasK(item(x)[0])&&item(x)[0]!==item(x)[1]);let j=0;
  const add=(s,x,sub)=>x&&q.push({s,sub,k:x.key?.slice(2),f:x.f,show:x.show,zh:x.zh,ask:x.ask,o:x.o,a:x.o.indexOf(x.a)});
  for(;j<5;j++)add('w',qCourse(K[j],'wr'),'选读音');
  for(;j<8;j++){const w=item(K[j]),oth=others(K[j],3,x=>hasK(x[0])&&x[0]!==x[1]&&x[0],x=>x[1]===w[1]);add('w',{key:'c:'+K[j],f:'jp',show:w[1],ask:`这个词用汉字怎么写？（${w[3]}）`,a:w[0],o:shuf([w[0],...oth])},'选写法')}
  const R=ids.filter(x=>!K.slice(0,8).includes(x));for(let i=0;i<4;i++)add('w',qCourse(R[i],i<2?'wm':'wj'),'选意思');
  shuf(D.g.map((_,i)=>`n${n}g${i}`)).slice(0,E.g).forEach(x=>add('g',qCourse(x,'gf'),'填空'));
  shuf(D.r.map((_,i)=>i)).slice(0,2).forEach(i=>D.r[i].q.forEach((x,k)=>q.push({s:'r',sub:'阅读',i,k2:k,ask:x[0],o:x[1],a:x[2]})));
  const pt=shuf(D.l.map((_,i)=>i).filter(i=>D.l[i][0]==='point')).slice(0,3),rs=shuf(D.l.map((_,i)=>i).filter(i=>D.l[i][0]!=='point')).slice(0,2);
  [...pt,...rs].filter(i=>hasClip(`n${n}l-${i}`)).forEach(i=>{const o=shuf(D.l[i][3].map((_,k)=>k));q.push({s:'l',sub:D.l[i][0]==='point'?'听对话':'听一句',i,ask:D.l[i][2],o:o.map(k=>D.l[i][3][k]),a:o.indexOf(D.l[i][4])})});
  ex={n,q,i:0,ans:{},left:E.t*60,at:Date.now(),done:false};keepEx();go('course',{p:'exam',back:{p:'level',n,s:'m',back:null}});}
async function reexam(){const o=heldExam();if(!o)return;try{await lv(o.n)}catch{toast('没打开，联网后再试一次。');return}ex=o;go('course',{p:'exam',back:{p:'level',n:o.n,s:'m',back:null}})}
const mmss=s=>`${s/60|0}:${String(s%60).padStart(2,'0')}`;
const showMix=t=>/\[/.test(t)?ruby(t):esc(t);
function examp(){
  if(!ex)return'';if(ex.done)return examDone();
  const q=ex.q[ex.i],g=ex.ans[ex.i],D=DATA[ex.n];
  return `<div class="in quiz ex"><div class="qh"><button class="txt" data-act="exquit">先停下</button><span class="grow"><b>${EN[q.s]}</b>　${ex.i+1} / ${ex.q.length}</span><b id="exclock">${mmss(ex.left)}</b></div>
  <div class="stack">${q.s==='r'?`<article class="psg"><h2 class="jp" lang="ja">${ruby(D.r[q.i].t)}</h2>${passage(D.r[q.i].p)}</article><p class="jl jp" lang="ja">${ruby(q.ask)}</p>`:q.s==='l'?`<div class="face sm">${clipBtn(`n${ex.n}l-${q.i}`,'播放')}<p class="soft small">${q.sub==='听对话'?'听完对话再选':'听完这句话，选合适的回应'}</p></div><p class="jl jp" lang="ja">${ruby(q.ask)}</p>`
    :`<div class="face sm"><p class="soft">${esc(q.ask)}</p>${q.f==='gap'?`<p class="jl jp" lang="ja">${gap(q.show,q.o[q.a])}</p><p class="soft small">${esc(q.zh)}</p>`:q.f==='zh'?`<div class="zhq">${esc(q.show)}</div>`:`<div class="wd jp" lang="ja" style="--n:${Math.max(5,q.show.length)}">${esc(q.show)}</div>`}</div>`}
  <div class="opts one">${q.o.map((o,i)=>`<button data-pick="0.${i}" aria-pressed="${g===i}" class="${g===i?'sel':''}"><span class="jp">${showMix(o)}</span></button>`).join('')}</div></div>
  <div class="two"><button class="big alt" data-act="exprev" ${ex.i?'':'disabled'}>上一题</button>${ex.i+1<ex.q.length?'<button class="big" data-act="exnext">下一题</button>':`<button class="big" data-act="exend">交卷</button>`}</div></div>`}
function examPick(_,i){ex.ans[ex.i]=i;keepEx();const y=scrollY;render();scrollTo(0,y)}
function exMove(d){ex.i=Math.max(0,Math.min(ex.q.length-1,ex.i+d));keepEx();hush();render();scrollTo(0,0)}
let armEnd=0;
function exEnd(force){
  const no=ex.q.length-Object.keys(ex.ans).length;if(no&&!force&&Date.now()-armEnd>5000){armEnd=Date.now();toast(`还有 ${no} 题没答，再点一次“交卷”就结束。`);return}
  ex.done=true;keepEx();const r=ex.q.filter((q,i)=>ex.ans[i]===q.a).length,v=Math.round(r/ex.q.length*100),k=`n${ex.n}m`,o=S.x[k];S.x[k]={v,best:Math.max(v,o?.best||0),t:Date.now()};
  ex.q.forEach((q,i)=>{if(q.k){if(ex.ans[i]!==q.a)bump('c',q.k,false);else if(S.c[q.k])bump('c',q.k,true)}});S.d[day()]=(S.d[day()]||0)+Object.keys(ex.ans).length;save();hush();render();scrollTo(0,0)}
function examDone(){
  const by=['w','g','r','l'].map(s=>{const L=ex.q.map((q,i)=>[q,i]).filter(x=>x[0].s===s);return[s,L.filter(([q,i])=>ex.ans[i]===q.a).length,L.length]}).filter(x=>x[2]),R=by.reduce((a,x)=>a+x[1],0),v=Math.round(R/ex.q.length*100),low=[...by].sort((a,b)=>a[1]/a[2]-b[1]/b[2])[0],bad=ex.q.map((q,i)=>[q,i]).filter(([q,i])=>ex.ans[i]!==q.a),D=DATA[ex.n];
  return `<div class="in page stack">${head(`N${ex.n} 模拟考结果`)}<p class="score"><b>${v}</b> 分</p>${by.map(x=>meter(x[1],x[2],EN[x[0]])).join('')}
  <p>${v>=80?`N${ex.n} 掌握得很好，可以往上走了。`:v>=60?'大体没问题，把错的补上就很稳。':'还要再练练，不着急。'}${low[1]<low[2]?`这次最弱的是${EN[low[0]]}。`:''}错的词和语法已经放进错题本。</p><p class="soft small">这是自编的缩短版，不能代表正式考试的成绩。</p>
  ${bad.length?`<h2>错题</h2>${bad.map(([q,i])=>`<div class="line"><p class="soft small">${EN[q.s]}</p><p class="jp" lang="ja">${q.f==='gap'?gap(q.show,q.o[q.a],true):q.s==='r'||q.s==='l'?ruby(q.ask):esc(q.show)}</p>${q.s==='l'?`<details class="cj"><summary>原文</summary>${D.l[q.i][1].map(x=>`<p class="jp" lang="ja">${ruby(x)}</p>`).join('')}</details>${clipBtn(`n${ex.n}l-${q.i}`,'再听一遍')}`:''}<p>正确：<b class="jp">${showMix(q.o[q.a])}</b>　你选：<span class="jp">${ex.ans[i]==null?'没答':showMix(q.o[ex.ans[i]])}</span></p></div>`).join('')}`:'<p>全对，厉害。</p>'}<button class="big" data-exam="${ex.n}">再考一套</button></div>`}
setInterval(()=>{if(page?.p==='exam'&&ex&&!ex.done&&!document.hidden){ex.left--;const c=$('#exclock');if(c)c.textContent=mmss(Math.max(0,ex.left));if(ex.left%5===0)keepEx();if(ex.left<=0){toast('时间到，自动交卷。');exEnd(true)}}},1000);

/* ---------- 情景对话：你来接话 ---------- */
let SC=null;const lsc=()=>SC?Promise.resolve(SC):fetchJSON('d/scene.json').then(o=>SC=o);
function scenes(){
  if(!SC)return wait(lsc());
  return `<div class="in page stack">${head('旅行对话')}<p>每个场景几句话，轮到你时由你来接。可以选着说，也可以不看选项直接说。</p>${OFF.part('s')}${SC.map((s,i)=>{const h=SHOPS[s.s],x=S.x['s-'+i];return `<button class="tale" data-go="scene" data-i="${i}" style="--s:${h[3]};--t:${h[4]}"><span class="chip sign" lang="ja">${esc(h[0])}</span><span><b>${esc(s.t)}</b><small>${x?`练过，答对 ${x.v}%`:'还没练'}</small></span></button>`}).join('')}
  <h2>常用句子</h2><p class="soft small">每家店里的单句，跟着录音念。会说了就打勾。</p><div class="chips">${TALK.map((t,i)=>`<button data-talk="${i}" style="--s:${SHOPS[i][3]};--t:${SHOPS[i][4]}">${esc(SHOPS[i][1])}<small>${t.filter((_,n)=>S.p[pid(i,n)]?.v).length}/${t.length}</small></button>`).join('')}</div></div>`}
function scene(p){
  if(!SC)return wait(lsc());const s=SC[p.i],h=SHOPS[s.s];
  if(!p.m)return `<div class="in page stack" style="--s:${h[3]};--t:${h[4]}">${head(esc(s.t))}<p>${esc(s.d)}</p><button class="big" data-scene="pick">选着说（有三个选项）</button><button class="big alt" data-scene="free">自己说（先开口，再看答案）</button></div>`;
  p.at=p.at??0;const done=p.at>=s.x.length,cur=s.x[p.at],mine=cur&&cur.length>2;
  if(mine&&!p.o)p.o=shuf([[cur[0],''],...cur[3]]);
  return `<div class="in page stack chat">${head(esc(s.t),rbBtn())}${s.x.slice(0,p.at+(mine||done?0:1)).map((x,j)=>`<div class="bub ${x.length>2?'me':''}"><p class="jl jp" lang="ja">${ruby(x[0])}</p><p class="small">${esc(x[1])}</p>${clipBtn(`s-${p.i}-${j}`,'听','f')}</div>`).join('')}
  ${done?`<p>${p.m==='pick'?`说完了，第一次就选对 ${p.ok} / ${p.all} 句。`:'说完了。'}${p.m==='pick'&&p.ok===p.all?'下次试试不看选项。':''}</p><button class="big" data-scene="${p.m==='pick'?'free':'pick'}">${p.m==='pick'?'不看选项再来一遍':'用选项再来一遍'}</button><button class="big alt" data-act="back">换一个场景</button>`
   :mine?`<div class="turn"><p><b>轮到你：</b>${esc(cur[2])}</p>${p.m==='free'?`<p class="soft small">先大声说出来，再看答案。</p><button class="big" data-scene="show">说完了，看答案</button>`:`<div class="opts one">${p.o.map((o,i)=>`<button data-sc="${i}" class="${p.bad?.includes(i)?'bad':''}" ${p.bad?.includes(i)?'disabled':''}><span class="jp" lang="ja">${ruby(o[0])}</span></button>`).join('')}</div>${p.why?`<p><b class="no">不太对。</b>${esc(p.why)}</p>`:''}`}</div>`
   :`<button class="big" data-scene="next">接着说</button>`}</div>`}
function scAct(k){const p=page,s=SC[p.i];
  if(k==='pick'||k==='free'){Object.assign(p,{m:k,at:0,ok:0,all:0,o:null,bad:null,why:''})}
  else if(k==='next')p.at++;
  else if(k==='show'){tally();advance(p,s)}
  draw(p)}
function advance(p,s){p.all++;p.at++;p.o=null;p.bad=null;p.why='';p.said=p.at-1;
  if(p.at>=s.x.length){S.x['s-'+p.i]={v:p.m==='pick'?Math.round(p.ok/p.all*100):100,t:Date.now()}}save()}
function draw(p){hush();render();const s=SC[p.i],cur=s.x[p.at],b=document.querySelectorAll('.bub');(b[b.length-1]||app).scrollIntoView({block:p.at?'center':'start'});scrollTo(0,document.body.scrollHeight);
  if(!S.au)return;const mineSaid=p.said!=null;const list=[];if(mineSaid)list.push(p.said);p.said=null;if(cur&&cur.length<3)list.push(p.at);if(list.length)(async()=>{for(const j of list){const t=turn;await clip(`s-${p.i}-${j}`);if(turn!==t+1||page!==p)return}})()}
function scPick(i){const p=page,s=SC[p.i],o=p.o[i];tally();if(o[1]){(p.bad=p.bad||[]).push(i);p.why=o[1];save();render();scrollTo(0,document.body.scrollHeight)}else{if(!p.bad)p.ok++;advance(p,s);draw(p)}}

/* ---------- 跟读 ---------- */
let mic=null,rec=null,mine=null,recT=0;
function stopMic(){try{rec?.state==='recording'&&rec.stop()}catch{}mic?.getTracks().forEach(t=>t.stop());mic=rec=null;clearTimeout(recT)}
const SHA=[['talk','旅行常用句'],['scene','情景对话'],['n5','N5 语法例句'],['n4','N4 语法例句'],['n3','N3 语法例句'],['n2','N2 语法例句'],['n1','N1 语法例句'],['line','经典台词']];
function shaList(k){
  if(k==='talk')return TALK.flatMap(t=>t.map(p=>[p[1],p[2],plain(p[1])]));
  if(k==='scene')return SC&&SC.flatMap((s,i)=>s.x.map((x,j)=>[x[0],x[1],`@s-${i}-${j}`]));
  if(k==='line')return LINES.map(l=>[l[0],l[4],plain(l[0])]);
  const n=+k[1];return DATA[n]&&DATA[n].g.map((g,i)=>[g[3],g[4],`@n${n}g-${i}`])}
function shadow(p){
  p.k=p.k||'talk';p.i=p.i||0;const L=shaList(p.k);if(!L)return wait(p.k==='scene'?lsc():lv(+p.k[1]));const x=L[p.i],on=rec?.state==='recording';
  return `<div class="in page stack">${head('跟读')}<label class="sel1">内容 <select id="shak">${SHA.map(([k,t])=>`<option value="${k}" ${k===p.k?'selected':''}>${t}</option>`).join('')}</select></label>
  <div class="face"><p class="jl jp" lang="ja">${ruby(x[0])}</p><p>${esc(x[1])}</p><p class="soft small">${p.i+1} / ${L.length}</p></div>
  <div class="ctr"><p>1. 听一遍</p>${x[2][0]==='@'?clipBtn(x[2].slice(1),'听原声'):sayBtn(x[2],'听原声')}</div>
  <div class="ctr"><p>2. 照着说</p><button class="big ${on?'recon':''}" data-act="rec">${on?'正在录，点一下结束':mine?'重新录':'录下我的声音'}</button></div>
  ${mine&&!on?`<div class="ctr"><p>3. 对比</p><div class="acts ctr"><button class="say" data-act="playme">听我的</button><button class="say" data-act="playboth">原声和我的连着听</button></div></div>`:''}
  <p class="soft small">录音只留在这个页面里，换一句就丢掉，不会保存，也不会上传。</p>
  <div class="two"><button class="big alt" data-act="shaprev">上一句</button><button class="big" data-act="shanext">下一句</button></div></div>`}
async function recAct(){
  if(rec?.state==='recording'){rec.stop();return}hush();
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){toast('这个浏览器不支持录音。');return}
  try{mic=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){toast(e.name==='NotAllowedError'?'没有麦克风权限。到 设置 → App → Safari → 麦克风 里改成允许，再回来试。':'没打开麦克风，稍后再试一次。');return}
  const at=page,ch=[];rec=new MediaRecorder(mic);rec.ondataavailable=e=>e.data.size&&ch.push(e.data);
  rec.onstop=()=>{const type=rec?.mimeType||ch[0]?.type||'audio/mp4';mic?.getTracks().forEach(t=>t.stop());mic=rec=null;clearTimeout(recT);if(page!==at)return;if(mine)URL.revokeObjectURL(mine);mine=ch.length?URL.createObjectURL(new Blob(ch,{type})):null;tally();save();render()};
  rec.start();recT=setTimeout(()=>rec?.state==='recording'&&rec.stop(),20000);render()}
const playUrl=u=>new Promise((r,j)=>{const me=++turn;stopSeq();player.pause();unlight();stopSeq=()=>r(0);player.onended=()=>r(1);player.src=u;player.play().catch(j)});
async function playBoth(){const x=shaList(page.k)[page.i],u=mine,at=page;try{x[2][0]==='@'?await clip(x[2].slice(1)):await new Promise(r=>{say(x[2]).then(()=>{player.onended=r;stopSeq=r})});if(page===at&&u)await playUrl(u)}catch{}}
function shaMove(d){const L=shaList(page.k);page.i=(page.i+d+L.length)%L.length;stopMic();if(mine)URL.revokeObjectURL(mine);mine=null;hush();render();const x=L[page.i];if(S.au)say(x[2])}

/* ---------- 练习 ---------- */
function drill(){
  const h=heldSes(),d=dueAll(),bad=weak().length+wrongIn('w').length+wrongIn('c').length,wk=weak().filter(g=>G[g]).slice(0,12);
  const B=(k,t,s,a='begin')=>`<button class="tile" data-${a}="${k}"><b>${t}</b><span>${s}</span></button>`;
  return `<div class="in page stack"><h1>练习</h1>${goalBar()}
  ${h?`<button class="big" data-act="resume">接着上次练，还剩 ${h.q.length-h.i-(h.ans?1:0)} 题</button>`:''}<button class="big ${h?'alt':''}" data-act="learn">开始今天的一轮</button>
  <div class="tiles2">${B('range','自己选范围','挑哪几行、怎么考，都能选','act')}${B('review',`复习${d?`（${d}）`:''}`,d?'快忘的都在这里':'现在没有到期的')}${B('wrong',`错题本${bad?`（${bad}）`:''}`,bad?'只练错过的':'现在没有错题')}
  ${B('write','默写假名','用手指写，按笔顺判断')}${B('listen','听力选择','听声音选字或意思')}${B('spell','拼写单词','点字块拼出读音')}${B('shadow','跟读','录下来和原声对比','go')}${B('scenes','对话扮演','店员开口，你来接','go')}${B('refs','动词变形','选出对的变形','go')}</div>
  ${wk.length?`<div class="sec"><h2>最近容易错的假名</h2><div class="glyphs">${wk.map(g=>`<button class="ja" lang="ja" data-unit="${G[g].id}">${g}</button>`).join('')}</div></div>`:''}</div>`}

/* ---------- 词典 ---------- */
let dq='',dfav=false,dT=0;
const allReady=()=>LV.every(n=>DATA[n]&&KS[n]);
let IDX=null;
function index(){if(IDX)return IDX;IDX=[];for(const n of LV)DATA[n].w.forEach((w,i)=>w&&IDX.push([`n${n}w${i}`,w[0],toH(w[1]),w[3],romaji(w[1]).replace(/[āīūēō]/g,c=>({ā:'aa',ī:'ii',ū:'uu',ē:'ee',ō:'oo'}[c])).replace(/[' ]/g,'')]));return IDX}
function find(q){
  const h=toH(q.trim().toLowerCase()),raw=q.trim(),lat=/^[a-z']+$/.test(h)?h.replace(/'/g,''):'';if(!h)return[];const out=[];
  for(const e of index()){let s=0;const T=terms(e[3]);
    if(e[1]===raw||e[2]===h||(lat&&e[4]===lat))s=100;else if(T.includes(raw))s=90;else if(e[1].startsWith(raw)||e[2].startsWith(h)||(lat.length>1&&e[4].startsWith(lat)))s=60-e[2].length;else if(!lat&&T.some(t=>t.startsWith(raw)))s=45;else if(!lat&&(e[1].includes(raw)||(h.length>1&&e[2].includes(h))))s=30;else if(!lat&&e[3].includes(raw))s=20;
    if(s)out.push([s+(+e[0][1])/10,e[0]])}
  if(!lat)for(const n of LV)DATA[n].g.forEach((g,i)=>{if(g[0].includes(raw)||g[1].includes(raw))out.push([g[0].replace(/[〜～]/g,'')===raw?95:35,`n${n}g${i}`])});
  return out.sort((a,b)=>b[0]-a[0]).slice(0,60).map(x=>x[1])}
const favRow=k=>k.startsWith('s:')?W_BY[k.slice(2)]?word(W_BY[k.slice(2)]):'':k.startsWith('j:')?`<div class="rw2"><button data-kanji="${k.slice(2)}"><span class="jp" lang="ja">${k.slice(2)}</span><span>汉字</span></button></div>`:k.startsWith('q:')?(l=>l?`<div class="line"><p class="jl ja" lang="ja">${ruby(l[0])}</p><p>${esc(l[4])}<small class="soft">　${esc(l[2])}</small></p><div class="acts">${sayBtn(plain(l[0]),'听朗读')}${star(k)}</div></div>`:'')(LINES.find(l=>plain(l[0])===k.slice(2))):row(k);
function results(){
  if(!dq.trim())return `<p class="soft">可以输入中文、假名、日文汉字或罗马字，比如“车站”“えき”“駅”“eki”。</p>`;
  const r=find(dq),ks=[...new Set([...dq].filter(hasK))].filter(k=>LV.some(n=>KS[n].k.some(x=>x[0]===k))),sh=WORDS.filter(w=>w.k===dq.trim()||w.m.includes(dq.trim())).slice(0,6);
  return `${ks.length?`<div class="acts">${ks.slice(0,6).map(k=>`<button class="say f" data-kanji="${k}">${k} 的读音和写法</button>`).join('')}</div>`:''}${r.length?r.map(x=>row(x)).join(''):sh.length?'':'<p>没找到。换个说法，或者只输入前几个字试试。</p>'}${sh.length?`<section class="sec"><h2>商店街里的词</h2>${sh.map(w=>word(w)).join('')}</section>`:''}`}
function dict(){
  if(!allReady())return wait(Promise.all(LV.flatMap(n=>[lv(n),lk(n)])),`<div class="in page stack"><h1>词典</h1><p class="soft">正在打开 7700 多个词…</p></div>`);
  const fav=Object.keys(S.f).filter(k=>S.f[k].v).sort((a,b)=>S.f[b].t-S.f[a].t),study=fav.filter(k=>/^n\d/.test(k));
  return `<div class="in page stack"><h1>词典</h1><div class="seg" role="group" aria-label="词典或收藏"><button data-dfav="" aria-pressed="${!dfav}">查词</button><button data-dfav="1" aria-pressed="${dfav}">收藏（${fav.length}）</button></div>
  ${dfav?fav.length?`${study.length?`<button class="big" data-begin="set" data-ids="${shuf(study).slice(0,12).join()}">练收藏的词</button>`:''}<div>${fav.map(favRow).join('')}</div>`:'<p>还没有收藏。单词、语法、汉字和台词旁边的 ☆ 点一下就会放到这里。</p>'
   :`<input id="dq" type="search" value="${esc(dq)}" placeholder="中文、假名、汉字、罗马字" aria-label="查词" autocomplete="off" autocapitalize="off" autocorrect="off" enterkeyhint="search"><div id="dres">${results()}</div>`}</div>`}

/* ---------- 我的 ---------- */
function me(){
  const days=[...Array(7)].map((_,i)=>{const x=new Date();x.setDate(x.getDate()-6+i);return[x,S.d[day(x)]||0]}),mx=Math.max(1,...days.map(x=>x[1])),tot=Object.values(S.d).reduce((a,b)=>a+b,0),W=Object.keys(S.c).filter(x=>x[2]==='w').length,Gn=Object.keys(S.c).filter(x=>x[2]==='g').length;
  const seg=(k,v,l)=>`<div class="seg" role="group">${v.map((x,i)=>`<button data-set="${k}" data-v="${x}" aria-pressed="${S[k]===x}">${l?l[i]:x}</button>`).join('')}</div>`;
  const tog=(k,t)=>`<button class="tog" data-set="${k}" data-v="${S[k]?0:1}" aria-pressed="${!!S[k]}"><span>${t}</span><b>${S[k]?'开':'关'}</b></button>`;
  return `<div class="in page stack"><h1>我的</h1>${goalBar()}
  <dl class="nums"><div><dt>学习天数</dt><dd>${Object.keys(S.d).length}</dd></div><div><dt>答过的题</dt><dd>${tot}</dd></div><div><dt>会的假名</dt><dd>${cnt()}</dd></div><div><dt>学过的词</dt><dd>${Object.keys(S.w).length+W}</dd></div><div><dt>学过的语法</dt><dd>${Gn}</dd></div><div><dt>会写的字</dt><dd>${Object.values(S.h).filter(x=>x.n>0).length}</dd></div></dl>
  <section><h2>最近七天答了几题</h2><div class="week">${days.map(([x,n])=>`<div>${n||''}<i style="height:${n/mx*90}px"></i>${x.getMonth()+1}/${x.getDate()}</div>`).join('')}</div></section>
  <section class="stack"><h2>学习设置</h2><div><p>每天目标（题）</p>${seg('q',[10,20,40,60])}</div><div><p>每轮学几个新的</p>${seg('n',[0,2,3,5],['只复习','2','3','5'])}</div><div><p>正在学的级别（假名学完后用）</p>${seg('lv',LV,LV.map(n=>'N'+n))}</div>${tog('au','自动朗读，并加入听力题')}${tog('rb','汉字上面显示注音')}</section>
  ${OFF.foot()}
  <section class="sec"><h2>重新开始</h2><button class="txt" data-act="reset">清空全部进度</button></section>
  <section class="sec"><h2>资料和署名</h2><div class="soft small cred"><p>词汇：<a href="https://github.com/SeupLio/kotoba-jlpt">kotoba-jlpt</a>，来自 OpenJLPT、JMdict 和 KANJIDIC2（<a href="https://www.edrdg.org/edrdg/licence.html">EDRDG</a>）、Jonathan Waller 的 JLPT 词表、Tatoeba 例句，CC BY-SA 4.0。中文意思、N5 和 N4 例句由本应用校对改写。学习顺序参考 <a href="https://github.com/rspeer/wordfreq">wordfreq</a> 的词频，CC BY-SA 4.0。</p><p>语法、阅读、听力：一部分来自 kotoba-jlpt（CC BY-SA 4.0），一部分自编。课程数据同样按 CC BY-SA 4.0 提供。</p><p>笔顺：<a href="https://kanjivg.tagaini.net">KanjiVG</a>，Ulrich Apel，<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>，只取了笔画线条。</p><p>真人录音：假名来自 <a href="https://huggingface.co/datasets/arsalan-anwari/kana-sounds">FUN Japanese Learning（Kana Sounds）</a>，<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>；部分单词来自 <a href="https://github.com/tofugu/japanese-vocabulary-pronunciation-audio">Tofugu 和 WaniKani</a>，<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>。课程录音和其他句子是合成语音：Supertonic 3，个别单词是 VOICEVOX:No.7。录音调整过音量并裁掉了空白。</p><p>字体：Zen Maru Gothic、Klee One、Shippori Mincho（OFL 1.1）。</p></div></section></div>`}
const tales=()=>`<div class="in page stack">${head('招牌背后的故事')}<p>不用等店开门，现在就能看。日文带注音。</p>${langs()}<div class="tales">${STORIES.map((t,i)=>`<button class="tale" data-tale="${i}" style="--s:${SHOPS[i][3]};--t:${SHOPS[i][4]}"><span class="chip sign" lang="ja">${esc(SHOPS[i][0])}</span><span lang="${S.l}"><b>${ruby(t.h[S.l][0])}</b><small lang="ja">${ruby(t.s.w)}</small></span></button>`).join('')}</div></div>`;
const PAGES={ses:()=>ses?ses.done?summary():quiz():drill(),chart:()=>chart(),level,group,refs,read:readp,listen:listenp,exam:examp,scenes,scene,shadow,tales};
function after(){mountPad()}
