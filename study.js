'use strict';
/* 练习引擎：出题、记复习时间、断点续练 */
const SES='kana-street-round';
const DATA={},LV=[5,4,3,2,1];
let KANA_S=null; // 假名笔顺，hand.js 用
const fetchJSON=u=>fetch(u).then(r=>{if(!r.ok)throw Error(r.status);return r.json()});
const lv=n=>DATA[n]?.w?Promise.resolve(DATA[n]):(DATA['p'+n]||(DATA['p'+n]=fetchJSON(`d/n${n}.json`).then(o=>DATA[n]=o).catch(e=>{delete DATA['p'+n];throw e})));
fetchJSON('d/kana.json').then(o=>KANA_S=o).catch(()=>{});

/* ---------- 复习时间：答对一次间隔拉长一档，答错退两档 ---------- */
const mapOf=q=>q.key.startsWith('w:')?'w':q.key.startsWith('c:')?'c':'g';
const idOf=q=>mapOf(q)==='g'?q.key:q.key.slice(2);
function norm(e){return e?{b:e.b??Math.min(e.n||0,3),due:e.due??((e.t||0)+GAP[Math.min(e.n||0,3)]),m:e.m||0,t:e.t}:{b:0,due:0,m:0}}
function bump(m,id,ok){
  const now=Date.now(),e=norm(S[m][id]),keep=m==='w'?{n:(S.w[id]?.n||0)+(ok?1:0)}:{};
  if(!ok)S[m][id]={...keep,b:Math.max(0,e.b-2),due:now,m:e.m+1,t:now};
  else if(e.due<=now||!e.b){const b=Math.min(7,e.b+1);S[m][id]={...keep,b,due:now+GAP[b],m:b>=3?Math.max(0,e.m-1):e.m,t:now}}
  else if(m==='w')S.w[id]={...S.w[id],...keep,b:e.b,due:e.due,m:e.m,t:now}}
const tally=()=>{S.d[day()]=(S.d[day()]||0)+1};
const seen=()=>Object.keys(S.g).filter(g=>(G[g]?known(G[g].id):R[g]&&known(g)));
const due=()=>seen().filter(g=>(S.g[g].due||0)<=Date.now());
const dueIn=m=>Object.keys(S[m]).filter(k=>norm(S[m][k]).due<=Date.now()).filter(k=>m!=='w'||W_BY[k]);
const W_BY=Object.fromEntries(WORDS.map(w=>[w.k,w]));
const wrongIn=m=>Object.keys(S[m]).filter(k=>{const e=norm(S[m][k]);return e.m>0&&e.b<3&&(m!=='w'||W_BY[k])}).sort((a,b)=>S[m][b].m-S[m][a].m);
const weak=()=>wrongIn('g').filter(g=>G[g]?known(G[g].id):R[g]);
const dueAll=()=>due().length+dueIn('w').length+dueIn('c').length;
const cid=id=>{const m=/^n(\d)([wg])(\d+)$/.exec(id);return{n:+m[1],k:m[2],i:+m[3]}};
const item=id=>{const c=cid(id);return DATA[c.n]?.[c.k][c.i]||null};
const loadFor=ids=>Promise.all([...new Set(ids.map(x=>cid(x).n))].map(lv));
const hasK=s=>/[一-龯々〆ヶ]/.test(s);
const seenIn=(n,k)=>Object.keys(S.c).filter(x=>x.startsWith('n'+n+k)).length;
const nextWords=(n,c)=>{const d=DATA[n],o=d.o.filter(i=>!S.c['n'+n+'w'+i]);if(cnt()<46)o.sort((a,b)=>can(need(d.w[b][1]))-can(need(d.w[a][1])));return o.slice(0,c).map(i=>'n'+n+'w'+i)};
const nextGram=(n,c)=>DATA[n].g.map((_,i)=>'n'+n+'g'+i).filter(x=>!S.c[x]).slice(0,c);
function streak(){let n=0,d=new Date();d.setHours(12);if(!S.d[day(d)])d.setDate(d.getDate()-1);while(S.d[day(d)]){n++;d.setDate(d.getDate()-1)}return n}

/* ---------- 假名题 ---------- */
const sib=(g,n)=>{ // 干扰项：先放长得像的，再放学过的
  const sc=G[g].sc,id=G[g].id,like=shuf([...(LOOK[g]||'')]).slice(0,2),pool=shuf(KANA.map(k=>sc==='h'?k[1]:k[2]));
  const all=[...like,...pool.filter(x=>known(G[x].id)),...pool],out=[];
  for(const x of all)if(out.length<n&&G[x].id!==id&&!out.includes(x))out.push(x);
  return out};
const face=g=>(S.g[g]?.b||0)>=3?['ja','sign','min'][Math.random()*3|0]:'ja';
function qGlyph(g,type){
  type=type||(KANA_S&&(S.g[g]?.b||0)>=2&&Math.random()<.22?'write':S.au&&G[g].id!=='wo'&&Math.random()<.25?'hear':['read','read','find','swap'][Math.random()*4|0]);
  if(type==='write')return{key:g,type,show:g,ask:`默写${G[g].sc==='h'?'平假名':'片假名'} ${G[g].id}`};
  if(type==='swap'){const o=G[g].sc==='h'?'k':'h',t=U[G[g].id][o];return{key:g,type,show:g,a:t,ask:o==='k'?'对应的片假名是哪个？':'对应的平假名是哪个？',o:shuf([t,...sib(t,3)]),c:'ja',f:'ja'}}
  const s=sib(g,3);
  if(type==='hear')return{key:g,type,show:U[G[g].id].h,a:g,ask:'听到的是哪个？',o:shuf([g,...sib(g,6).filter(x=>G[x].id!=='wo').slice(0,3)]),c:'ja',f:'hear'};
  return type==='find'?{key:g,type,show:G[g].id,a:g,ask:G[g].sc==='h'?'哪个是这个音的平假名？':'哪个是这个音的片假名？',o:shuf([g,...s]),c:'ja',f:'rom'}
   :{key:g,type:'read',show:g,a:G[g].id,ask:'这个怎么读？',o:shuf([G[g].id,...s.map(x=>G[x].id)]),c:'',f:face(g)}}
function garble(k){ // 换掉一个字，或者弄错长音、促音
  const cs=[...k],i=Math.random()*cs.length|0,c=cs[i];
  if('ーっッ'.includes(c)){cs.splice(i,1);return cs.join('')}
  if(/[ゃゅょャュョぁぃぅぇぉァィゥェォ・～〜]/.test(c)||!G[c.normalize('NFD')[0]])return null;
  const [b,m]=c.normalize('NFD'),x=shuf([...(LOOK[b]||''),...sib(b,2)])[0];if(!x)return null;
  cs[i]=m?(x+m).normalize('NFC'):x;return [...cs[i]].length>1||'をヲ'.includes(cs[i])||(m&&!V[toH(cs[i])])?null:cs.join('')}
function qWord(w,mode){
  const b=norm(S.w[w.k]).b;
  mode=mode||(b>1&&S.au&&Math.random()<.35?'listen':b>1&&[...w.k].length>1&&Math.random()<.4?'spell':b&&Math.random()<.6?'mean':'say');
  if(mode==='spell')return qSpell('w:'+w.i,w.k,w.m,w.j);
  if(mode==='mean'||mode==='listen'){const o=[w.m];for(const x of shuf(WORDS))if(o.length<4&&x.k!==w.k&&!o.includes(x.m))o.push(x.m);
    return{key:'w:'+w.i,type:mode,show:w.k,a:w.m,ask:mode==='listen'?'听到的词是什么意思？':'这是什么意思？',o:shuf(o),c:'m',f:mode==='listen'?'hear':'sign'}}
  const o=[w.r];for(let t=0;t<200&&o.length<4;t++){const g=garble(w.k);if(!g)continue;const r=romaji(g);if(!o.includes(r))o.push(r)}
  return{key:'w:'+w.i,type:'say',show:w.k,a:w.r,ask:'这个词怎么读？',o:shuf(o),c:o.some(x=>x.length>10)?'m':'',f:'sign'}}
/* 拼写：点字块把读音拼出来 */
function qSpell(key,kana,zh,kanji){
  const cs=[...kana.replace(/[・～〜 ]/g,'')],ex=[];
  for(let t=0;t<60&&ex.length<Math.max(2,Math.min(4,8-cs.length));t++){const c=cs[Math.random()*cs.length|0],g=garble(c);const x=g||shuf(kana>='ァ'?'アイウンラ':'あいうんら')[0];if(!cs.includes(x)&&!ex.includes(x))ex.push(x)}
  return{key,type:'spell',ask:'把这个词拼出来',show:zh,kj:kanji&&kanji!==kana?kanji:'',a:cs.join(''),o:shuf([...cs,...ex])}}
function qRule(id){
  const mk=(show,a,o,ask='这个怎么读？')=>({key:id,type:'rule',show,a,ask,o:shuf(o),c:'',f:'ja'});
  const one=l=>l[Math.random()*l.length|0],base=x=>known(G[x.normalize('NFD')[0]].id);
  if(id==='daku'||id==='handaku'){const l=Object.keys(V).filter(x=>x!=='ゔ'&&(x.normalize('NFD')[1]==='\u3099')===(id==='daku')),g=one(l.filter(base).length?l.filter(base):l),k=Math.random()<.5?g:String.fromCharCode(g.charCodeAt(0)+96);
    const o=[V[g]];for(const x of [G[g.normalize('NFD')[0]].id,...shuf(l).map(x=>V[x])])if(o.length<4&&!o.includes(x))o.push(x);return mk(k,V[g],o)}
  if(id==='yoon'){const l=['き','し','ち','に','ひ','み','り','ぎ','じ'],b=one(l.filter(base).length?l.filter(base):l),y=one(['ゃ','ゅ','ょ']),a=romaji(b+y);
    return mk(b+y,a,[a,...['ゃ','ゅ','ょ'].filter(x=>x!==y).map(x=>romaji(b+x)),romaji(b+SMALL[y])])}
  if(id==='sokuon'){const [k,o]=one([['きって','kite kitte kiite'],['ざっし','zashi zasshi zaashi'],['せっけん','seken sekken seeken'],['もっと','moto motto mooto']]);return mk(k,romaji(k),o.split(' '))}
  const [k,o]=one([['ビール','biru bīru birū'],['ケーキ','keki kēki kekī'],['コーヒー','kohi kōhī kohī'],['スーパー','supa sūpā supā']]);return mk(k,romaji(k),o.split(' '))}

/* ---------- 课程题：单词和语法 ---------- */
const terms=z=>z.replace(/（[^）]*）/g,'').split(/[、；，/]/).map(x=>x.trim()).filter(Boolean);
const clash=(a,b)=>{const x=terms(a);return terms(b).some(t=>x.some(y=>y===t||(y.length>1&&t.length>1&&(y.includes(t)||t.includes(y)))))};
const lvw=n=>DATA[n].w;
function others(id,n,pick,bad){ // 同级别、同词性优先的干扰项
  const c=cid(id),w=item(id),p=w[2].split('·')[0],all=shuf(lvw(c.n).filter(x=>x&&x!==w)),out=[];
  for(const x of [...all.filter(x=>x[2].split('·')[0]===p),...all]){if(out.length>=n)break;const v=pick(x);if(v&&!out.some(y=>y[1]===v)&&!bad(x,v)&&!out.some(y=>clash(y[0][3],x[3])))out.push([x,v])}
  return out.map(x=>x[1])}
function readings(id){ // 读音题的干扰项：清浊、长短、促音，再加同一个汉字的别的读法
  const w=item(id),k=w[1],cs=[...k],o=new Set();
  const dak={か:'が',き:'ぎ',く:'ぐ',け:'げ',こ:'ご',さ:'ざ',し:'じ',す:'ず',せ:'ぜ',そ:'ぞ',た:'だ',て:'で',と:'ど',は:'ば',ひ:'び',ふ:'ぶ',へ:'べ',ほ:'ぼ'},un=Object.fromEntries(Object.entries(dak).map(([a,b])=>[b,a]));
  const tail=w[0].match(/[ぁ-んー]*$/)[0].length,N=cs.length-tail,put=a=>{const s=a.join('');if(s!==k)o.add(s)};
  for(let i=0;i<N;i++){const c=cs[i];
    if(dak[c]&&i)put([...cs.slice(0,i),dak[c],...cs.slice(i+1)]);if(un[c])put([...cs.slice(0,i),un[c],...cs.slice(i+1)]);
    if(c==='っ')put([...cs.slice(0,i),'つ',...cs.slice(i+1)]);
    if(c==='う'&&i&&/[おこそとのほもよろごぞどぼょゅゆくすつぬふむる]/.test(cs[i-1]))put([...cs.slice(0,i),...cs.slice(i+1)]);
    else if(/[ょゅこそとのほもよろごぞど]/.test(c)&&cs[i+1]!=='う')put([...cs.slice(0,i+1),'う',...cs.slice(i+1)])}
  const c=cid(id),ks=[...w[0]].filter(hasK),end=w[0].slice(w[0].length-tail);
  const rel=shuf(lvw(c.n).filter(x=>x&&x!==w&&x[1]!==k&&x[0].endsWith(end)&&Math.abs(x[1].length-k.length)<2&&hasK(x[0]))).sort((a,b)=>ks.some(y=>b[0].includes(y))-ks.some(y=>a[0].includes(y))).map(x=>x[1]);
  const L=shuf([...o]).slice(0,2);for(const x of rel)if(L.length<3&&!L.includes(x))L.push(x);
  for(const x of o)if(L.length<3&&!L.includes(x))L.push(x);
  const stem=cs.slice(0,N).join(''),end2=cs.slice(N).join('');
  for(let t=0;t<80&&L.length<3;t++){const g=garble(stem),x=g&&g+end2;if(x&&g&&x!==k&&!L.includes(x))L.push(x)}
  for(const c of shuf([...'かさたなまらいうおき']))if(L.length<3){const x=c+cs.slice(1).join('');if(x!==k&&!L.includes(x))L.push(x)}
  return L}
function qCourse(id,mode){
  const c=cid(id),key='c:'+id,b=norm(S.c[id]).b,w=item(id);if(!w)return null;
  if(c.k==='g'){
    mode=mode||(b&&Math.random()<.75?'gf':'gm');
    if(mode==='gm'){const o=[w[1]];for(const x of shuf(DATA[c.n].g))if(o.length<4&&!o.includes(x[1])&&!o.some(y=>clash(y,x[1])))o.push(x[1]);return{key,type:'gm',show:w[0],a:w[1],ask:'这个语法是什么意思？',o:shuf(o),c:'m',f:'jp'}}
    const o=[w[5]],near=shuf(DATA[c.n].g).sort((a,b)=>Math.abs(a[5].length-w[5].length)-Math.abs(b[5].length-w[5].length));
    for(const x of near)if(o.length<4&&x!==w&&!o.includes(x[5])&&!clash(x[1],w[1])&&!x[5].includes(w[5])&&!w[5].includes(x[5]))o.push(x[5]);
    return{key,type:'gf',show:w[3],a:w[5],ask:'空里填什么？',zh:w[4],o:shuf(o),c:'jp m',f:'gap'}}
  const [word,kana,,zh]=w,K=hasK(word),snd=S.au&&hasClip(`n${c.n}w-${c.i}`),len=[...kana].length;
  if(!mode){const l=b<1?['wm']:b<2?[K&&'wr',snd&&'wl','wm']:b<3?[K&&'wr',snd&&'wl','wj']:['wj',K&&'wr',snd&&'wl',len>1&&len<9&&'ws',len>1&&len<9&&'ws'];mode=shuf(l.filter(Boolean))[0]}
  if(mode==='ws')return qSpell(key,kana,zh,word);
  if(mode==='wr'&&K)return{key,type:'wr',show:word,a:kana,ask:'这个词怎么读？',o:shuf([kana,...readings(id)]),c:'jp m',f:'jp'};
  if(mode==='wj')return{key,type:'wj',show:zh,a:word,ask:'日语怎么说？',o:shuf([word,...others(id,3,x=>x[0],x=>clash(x[3],zh))]),c:'jp m',f:'zh'};
  return{key,type:mode==='wl'&&snd?'wl':'wm',show:word,a:zh,ask:mode==='wl'&&snd?'听到的词是什么意思？':'这是什么意思？',o:shuf([zh,...others(id,3,x=>x[3],x=>clash(x[3],zh)||x[0]===word)]),c:'m',f:mode==='wl'&&snd?'hear':'jp'}}

/* ---------- 组一轮题 ---------- */
let busy=false;
async function begin(kind='day',arg){
  if(busy)return;busy=true;
  try{await build(kind,arg)}catch(e){toast('课程内容没打开。第一次使用要连着网，稍等再试一次。')}finally{busy=false}}
async function build(kind,arg){
  const q=[],later=[],rev=[],will=()=>new Set([...ORDER.filter(known),...nw]);let nw=[],cw=[];
  const intro=id=>{q.push({type:'intro',id});if(U[id]){q.push(qGlyph(U[id].h,'read'),qGlyph(U[id].k,'read'));later.push(qGlyph(Math.random()<.5?U[id].h:U[id].k,'find'));if(KANA_S)later.push(qGlyph(Math.random()<.5?U[id].h:U[id].k,'write'))}else{q.push(qRule(id));later.push(qRule(id))}};
  const introC=id=>{q.push({type:'cintro',id});q.push(qCourse(id,cid(id).k==='g'?'gf':'wm'));if(cid(id).k==='w'){const w=item(id);later.push(qCourse(id,hasK(w[0])?'wr':'wj'),qCourse(id,hasClip(`n${cid(id).n}w-${cid(id).i}`)&&S.au?'wl':'wj'))}else later.push(qCourse(id,'gm'))};
  const g2q=g=>G[g]?qGlyph(g):qRule(g);
  if(kind==='day'||kind==='kana'){
    nw=arg||plan(S.n||(kind==='kana'?3:0));nw.forEach(intro);
    const wait=due().filter(g=>!nw.includes(g)&&!nw.includes(G[g]?.id)).sort((a,b)=>S.g[b].m-S.g[a].m||Math.random()-.5);rev.push(...wait.slice(0,nw.length?6:8).map(g2q));
    const ok=will(),fresh_=shuf(WORDS.filter(w=>w.need.every(x=>ok.has(x))&&!S.w[w.k])).sort((a,b)=>b.need.some(x=>nw.includes(x))-a.need.some(x=>nw.includes(x)));
    rev.push(...shuf(dueIn('w')).filter(k=>W_BY[k].need.every(x=>ok.has(x))).slice(0,4).map(k=>qWord(W_BY[k])),...fresh_.slice(0,nw.length?3:2).map(w=>qWord(w)))}
  if(kind==='day'){
    const dc=shuf(dueIn('c')).slice(0,nw.length?6:14);await loadFor(dc);rev.push(...dc.map(x=>qCourse(x)));
    if(!nw.length&&S.n){await lv(S.lv);cw=[...nextWords(S.lv,S.n+1),...nextGram(S.lv,1)]}}
  if(kind==='words'||kind==='gram'){await lv(arg);cw=kind==='words'?nextWords(arg,5):nextGram(arg,3);
    const dc=shuf(dueIn('c').filter(x=>x.startsWith('n'+arg+(kind==='words'?'w':'g')))).slice(0,8);rev.push(...dc.map(x=>qCourse(x)));
    if(!cw.length&&!dc.length){const a=shuf(Object.keys(S.c).filter(x=>x.startsWith('n'+arg+(kind==='words'?'w':'g')))).slice(0,15);rev.push(...a.map(x=>qCourse(x)))}}
  if(kind==='set'){await loadFor(arg);cw=arg.filter(x=>!S.c[x]);rev.push(...arg.filter(x=>S.c[x]).map(x=>qCourse(x)))}
  if(kind==='review'){const dc=shuf(dueIn('c')).slice(0,15);await loadFor(dc);rev.push(...due().slice(0,10).map(g2q),...shuf(dueIn('w')).slice(0,8).map(k=>qWord(W_BY[k])),...dc.map(x=>qCourse(x)))}
  if(kind==='wrong'){const a=wrongIn('c').slice(0,12);await loadFor(a);rev.push(...weak().slice(0,10).map(g2q),...wrongIn('w').slice(0,8).map(k=>qWord(W_BY[k])),...a.map(x=>qCourse(x)))}
  if(kind==='write'){if(!KANA_S)KANA_S=await fetchJSON('d/kana.json');const s=seen().filter(g=>G[g]).sort((a,b)=>(S.h[a]?.t||0)-(S.h[b]?.t||0));rev.push(...s.slice(0,10).map(g=>qGlyph(g,'write')))}
  if(kind==='listen'){const s=shuf(seen().filter(g=>G[g]&&G[g].id!=='wo')),ws=shuf(readable()),c=shuf(Object.keys(S.c).filter(x=>x[2]==='w')).slice(0,6);await loadFor(c);rev.push(...s.slice(0,c.length?4:8).map(g=>qGlyph(g,'hear')),...ws.slice(0,5).map(w=>qWord(w,'listen')),...c.map(x=>qCourse(x,'wl')))}
  if(kind==='spell'){const ws=shuf(readable().filter(w=>[...w.k].length>1)),c=shuf(Object.keys(S.c).filter(x=>x[2]==='w')).slice(0,6);await loadFor(c);rev.push(...ws.slice(0,12-c.length).map(w=>qWord(w,'spell')),...c.map(x=>qCourse(x,'ws')))}
  if(kind==='one'){nw=[arg];intro(arg)}
  if(kind==='range'){if(arg.t.includes('write')&&!KANA_S)KANA_S=await fetchJSON('d/kana.json').catch(()=>null);rev.push(...rangeQs(arg))}
  cw.forEach(introC);
  if(kind==='day'&&q.length+later.length+rev.length<10){const h=new Set(rev.map(x=>x.key));rev.push(...seen().filter(g=>!h.has(g)).sort((a,b)=>S.g[a].b-S.g[b].b||Math.random()-.5).slice(0,10-rev.length).map(g2q))}
  q.push(...shuf([...later,...rev].filter(Boolean)));
  const Q=q.filter(Boolean);
  if(!Q.length){toast(kind==='wrong'?'现在没有错题。':kind==='write'||kind==='listen'||kind==='spell'?'先学几个假名，这里就有题了。':'现在没有要练的。可以去课程里学新的。');return}
  ses={kind,arg,q:Q,i:0,nw,cw,pass:{},right:0,total:0,wrong:[],wg:[],before:SIGN.map(can),rb:readable().length,ans:null,done:false,at:Date.now()};
  dlg.open&&dlg.close();keepSes();showSes()}
function showSes(){go('drill',{p:'ses',back:null});voiceNow()}
const keepSes=()=>{try{ses&&!ses.done?localStorage.setItem(SES,JSON.stringify({...ses,at:Date.now()})):localStorage.removeItem(SES)}catch{}};
function heldSes(){if(ses&&!ses.done)return ses;try{const o=JSON.parse(localStorage.getItem(SES));return o&&o.q&&Date.now()-o.at<3*DAY?o:null}catch{return null}}
async function resume(){
  const o=heldSes();if(!o)return;
  try{await loadFor([...o.q.filter(x=>x.key?.startsWith('c:')).map(x=>x.key.slice(2)),...o.q.filter(x=>x.type==='cintro').map(x=>x.id),...(o.cw||[])])}catch{toast('课程内容没打开，联网后再试一次。');return}
  ses=o;if(ses.ans){ses.ans=null;ses.i++}ses.i>=ses.q.length?finish():showSes()}

/* ---------- 答题页 ---------- */
let tiles=[];
function gap(t,a,fill){ // 例句里挖空：在去掉注音的位置上找
  let i=-1,p=0;const bare=plain(t),at=bare.indexOf(a);if(at<0)return ruby(t);
  const seg=[];t.replace(/([一-龯々〆ヶ]+)\[([^\]]*)\]|([\s\S])/g,(m,k,r,c)=>{seg.push(k?[k,`<ruby>${k}<rt>${r}</rt></ruby>`]:[c,esc(c)]);return''});
  let out='';for(const [raw,h] of seg){const s=p,e=p+raw.length;p=e;if(e<=at||s>=at+a.length)out+=h;else{
      if(s<at)out+=esc(raw.slice(0,at-s));if(i<0){out+=fill?`<b class="blank ok">${esc(a)}</b>`:'<b class="blank">　　　</b>';i=1}if(e>at+a.length)out+=esc(raw.slice(at+a.length-s))}}
  return out}
function qFace(q,a){
  const isW=q.key.startsWith('w:'),L=Math.max(4,[...q.show].length);
  if(q.f==='hear'&&!a)return sayBtn(q.key.startsWith('c:')?clipOf(q):q.show,'再听一遍');
  if(q.f==='hear'&&!isW&&!q.key.startsWith('c:'))return`<div class="g ja" lang="ja">${q.snd||q.key}</div>`;
  if(q.f==='rom')return`<div class="g" style="font-weight:800;font-size:72px">${q.show}</div>${a?`<div class="ja" lang="ja" style="font-size:34px">${q.a}</div>`:''}`;
  if(q.f==='gap')return`<p class="jl jp" lang="ja">${gap(q.show,q.a,!!a)}</p><p class="soft">${esc(q.zh)}</p>`;
  if(q.f==='zh')return`<div class="zhq">${esc(q.show)}</div>`;
  if(q.f==='jp'||q.key.startsWith('c:'))return`<div class="wd jp" lang="ja" style="--n:${L}">${esc(q.show)}</div>`;
  if((isW||q.type==='rule')&&!(q.snd&&[...q.show].length<2))return`<div class="wd ${q.f==='hear'?'sign':q.f}" lang="ja" style="--n:${L}">${esc(q.show)}</div>`;
  return`<div class="g ${q.f}" lang="ja">${q.show}</div>`}
const clipOf=q=>{const c=cid(q.key.slice(2));return`@n${c.n}${c.k}-${c.i}`};
const sndOf=q=>q.snd?q.snd:q.key.startsWith('c:')?clipOf(q):q.key.startsWith('w:')?WORDS[+q.key.slice(2)].k:q.type==='rule'?q.show:U[G[q.key].id].h;
function info(q){ // 答完以后显示的正确内容
  const m=mapOf(q);if(m==='w'){const w=WORDS[+q.key.slice(2)];return`<b class="ja" lang="ja">${esc(w.k)}</b> ${mean(w)}`}
  if(m==='c'){const w=item(q.key.slice(2)),c=cid(q.key.slice(2));return c.k==='w'?`<b class="jp" lang="ja">${esc(w[0])}</b>${w[0]!==w[1]?`　<span class="jp" lang="ja">${esc(w[1])}</span>`:''}${roma(w[1])}<br>${esc(w[3])}`:`<b class="jp" lang="ja">${esc(w[0])}</b>　${esc(w[1])}${w[6]?`<small>${esc(w[6])}</small>`:''}`}
  return ''}
const roma=k=>can(need(k))?'':` <span class="soft">${esc(romaji(k))}</span>`;
function quiz(){
  const q=ses.q[ses.i],pc=ses.i/ses.q.length*100,hd=`<div class="qh"><button class="txt" data-act="quit">先停下</button><div class="bar" role="progressbar" aria-label="本轮进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pc)}"><i style="width:${pc}%"></i></div><span class="soft small">${ses.i+1}/${ses.q.length}</span></div>`;
  if(q.type==='intro')return `<div class="in quiz">${hd}<div class="stack" style="align-content:center"><h2>新的：${U[q.id]?q.id:esc(R[q.id].name)}</h2>${card(q.id)}</div><div class="stack"><button class="big" data-act="next">马上练一下</button><button class="txt" data-act="skipnew">先跳过这个</button></div></div>`;
  if(q.type==='cintro')return `<div class="in quiz">${hd}<div class="stack" style="align-content:center">${courseCard(q.id,true)}</div><div class="stack"><button class="big" data-act="next">马上练一下</button><button class="txt" data-act="skipnew">先跳过这个</button></div></div>`;
  const a=ses.ans,ctl=a?`<div class="fb" aria-live="polite"><p>${a.ok?mapOf(q)==='g'?'<b>对了。</b>':'<b class="okc">对了。</b> ':a.dk?'<b>答案是这个。</b> ':'<b class="no">不对。</b> '}${a.tip?esc(a.tip)+' ':''}${info(q)}</p>${a.auto?'':'<button class="big" data-act="next">继续</button>'}</div>`:`<div class="fb">${q.type==='write'?'':'<button class="txt" data-act="dunno">不知道，看答案</button>'}</div>`;
  if(q.type==='write')return `<div class="in quiz">${hd}<div class="stack mid"><h2 class="ctr">${esc(q.ask)}</h2>${sayBtn(sndOf(q))}<div id="pad" data-ch="${q.show}" data-mode="recall"></div>${a?'':'<button class="txt" data-act="giveup">想不起来，看写法</button>'}</div>${ctl}</div>`;
  if(q.type==='spell'){const n=[...q.a].length;return `<div class="in quiz">${hd}<div class="face"><p class="soft">${q.ask}</p><div class="zhq">${esc(q.show)}</div>${q.kj?`<div class="jp kj" lang="ja">${esc(q.kj)}</div>`:''}<div class="slots jp" lang="ja">${[...Array(n)].map((_,i)=>`<button data-un="${i}" ${a||tiles[i]==null?'disabled':''} class="${a?(a.ok?'right':'bad'):''}">${tiles[i]==null?'':q.o[tiles[i]]}</button>`).join('')}</div>${a?sayBtn(sndOf(q)):''}</div>
    <div class="stack"><div class="tiles jp" lang="ja">${q.o.map((c,i)=>`<button data-tile="${i}" ${a||tiles.includes(i)?'disabled':''}>${c}</button>`).join('')}</div>${ctl}</div></div>`}
  return `<div class="in quiz">${hd}<div class="face"><p class="soft">${q.ask}</p>${qFace(q,a)}${a?sayBtn(sndOf(q)):''}</div>
  <div class="stack"><div class="opts ${q.c.includes('m')?'m':''}">${q.o.map((o,i)=>`<button data-o="${i}" class="${a?o===q.a?'right':i===a.i?'bad':'':''}" ${a?'disabled':''}><span class="${q.c.replace(/\bm\b/,'')}" ${/ja|jp/.test(q.c)?'lang="ja"':''}>${esc(o)}</span></button>`).join('')}</div>${ctl}</div></div>`}
let adv=0;
function voiceNow(){const q=ses&&!ses.done&&!ses.ans&&page?.p==='ses'&&ses.q[ses.i];if(!q)return;
  if(q.type==='intro'){if(S.au&&U[q.id])say(U[q.id].h)}
  else if(q.type==='cintro'){if(S.au){const c=cid(q.id);clip(`n${c.n}${c.k}-${c.i}`)}}
  else if(q.f==='hear'||(q.type==='write'&&S.au))say(q.type==='write'?sndOf(q):q.key.startsWith('c:')?clipOf(q):q.show,$('.quiz .say'))}
function answer(i){
  const q=ses.q[ses.i];if(ses.ans||!q?.o||q.type==='spell'||i>=q.o.length)return;
  const ok=q.o[i]===q.a;let tip='';
  if(!ok&&mapOf(q)==='g'){
    if(q.type==='rule')tip=q.snd?`${q.snd} 读 ${roOf(toH(q.snd))}。`:q.show+' 读 '+q.a+'。'+R[q.key].how;
    else{const ro=G[q.key].id,sc=G[q.key].sc,ans=q.type==='swap'?q.a:q.key,pickd=q.type==='read'?U[q.o[i]][sc]:q.o[i];
      const t=TIPS.find(t=>t[0].includes(ans)&&t[0].includes(pickd));
      tip=`${ans} 是 ${ro}，${pickd} 是 ${G[pickd].id}。`+(t?t[1]:'')}}
  else if(!ok&&mapOf(q)==='c'){const w=q.type==='wm'||q.type==='wl'?lvw(cid(q.key.slice(2)).n).find(x=>x&&x[3]===q.o[i]):q.type==='wj'?lvw(cid(q.key.slice(2)).n).find(x=>x&&x[0]===q.o[i]):null;if(w)tip=`你选的是 ${w[0]}（${w[3]}）。`}
  settle(ok,tip,i)}
function settle(ok,tip,i=-1,dk=false){
  const q=ses.q[ses.i],m=mapOf(q),id=m==='w'?WORDS[+q.key.slice(2)].k:idOf(q);
  if(!q.again){ses.total++;if(ok)ses.right++;else{if(!ses.wrong.includes(q.key))ses.wrong.push(q.key);if(q.g&&!(ses.wg||=[]).includes(q.g))ses.wg.push(q.g)}bump(m,id,ok)}
  tally();
  if(m==='g'&&ok){ses.pass[q.key]=1;const k=G[q.key]?.id||q.key;if(ses.nw.includes(k)&&!known(k)&&glyphs(k).every(g=>ses.pass[g]))S.k[k]={v:1,t:Date.now()}}
  if(!ok)ses.q.splice(Math.min(ses.q.length,ses.i+4),0,{...q,o:q.o&&shuf(q.o),again:1});
  const auto=ok&&m==='g'&&q.type!=='write';
  ses.ans={i,ok,tip,auto,dk};save();keepSes();render();
  if(S.au)say(sndOf(q));
  if(auto){clearTimeout(adv);adv=setTimeout(next,S.au?1000:650)}else $('.fb .big')?.focus({preventScroll:true})}
/* 不会就直接看答案，过一会儿再考 */
function dunno(){const q=ses.q[ses.i];if(ses.ans)return;const g=mapOf(q)==='g';settle(false,q.type==='spell'?`是 ${q.a}。`:g&&q.type!=='rule'?`${q.key} 读 ${G[q.key].id}。`:g?`${sndOf(q)} 读 ${q.snd?roOf(toH(q.snd)):q.a}。`:'',-1,true)}
/* 跳过一个新内容：这一轮里关于它的题都拿掉 */
function skipNew(){const id=ses.q[ses.i].id,ks=ses.q[ses.i].type==='intro'?glyphs(id):['c:'+id];ses.q=ses.q.filter((q,i)=>i<ses.i||(i>ses.i&&!ks.includes(q.key)));ses.nw=ses.nw.filter(x=>x!==id);ses.cw=(ses.cw||[]).filter(x=>x!==id);hush();if(ses.i>=ses.q.length)return ses.total?finish():(ses=null,keepSes(),back(),toast('已跳过。'));keepSes();render();scrollTo(0,0);voiceNow()}
function next(){
  clearTimeout(adv);if(!ses||ses.done||page?.p!=='ses')return;ses.i++;ses.ans=null;tiles=[];
  if(ses.i>=ses.q.length)return finish();
  keepSes();render();scrollTo(0,0);voiceNow()}
function finish(){ses.done=true;keepSes();fresh=SIGN.map((s,i)=>can(s)&&!ses.before[i]?i:-1).filter(i=>i>=0);picks=null;go('drill',{p:'ses'})}
function tile(i){const q=ses.q[ses.i];if(ses.ans)return;const n=[...q.a].length;let j=0;while(tiles[j]!=null)j++;if(j>=n)return;tiles[j]=i;
  if([...Array(n)].every((_,x)=>tiles[x]!=null)){const got=tiles.slice(0,n).map(x=>q.o[x]).join('');settle(got===q.a,got===q.a?'':`应该是 ${q.a}。`)}else render()}
function untile(i){tiles[i]=null;render()}
function summary(){
  const nw=ses.nw.filter(known),r=readable().length,op=SIGN.map((s,i)=>can(s)&&!ses.before[i]?i:-1).filter(i=>i>=0),ws=WORDS.filter(w=>can(w.need)&&w.need.some(x=>nw.includes(x))),t=S.d[day()]||0,cw=(ses.cw||[]).filter(x=>item(x));
  const rg=ses.kind==='range',wg=ses.wg||[],mk=rg?BASE.filter(x=>!known(x)&&glyphs(x).every(g=>ses.arg.g.includes(g)&&!wg.includes(g)&&ses.q.some(q=>q.key===g))):[];
  const wr=rg?wg:ses.wrong.map(k=>k.startsWith('w:')?WORDS[+k.slice(2)].k:k.startsWith('c:')?item(k.slice(2))?.[0]:G[k]?k:R[k]?.name).filter(Boolean);
  return `<div class="in page stack"><h1>${op.length?esc(SHOPS[op[0]][1])+'开门了':'这一轮完成'}</h1>
  <p>答对 ${ses.right} / ${ses.total} 题。${nw.length?`新学会 <b class="ja" lang="ja">${esc(nw.map(label).join('、'))}</b>。`:''}${r>ses.rb?`能读的单词多了 ${r-ses.rb} 个，现在有 ${r} 个。`:''}</p>
  ${goalBar()}
  ${wr.length?`<p>这次错的：<b class="jp" lang="ja">${esc(wr.join('、'))}</b>。已经记进错题本，过一会儿会再考你。</p>`:''}
  ${rg?`${wg.length?`<button class="big" data-act="wrongrange">只练错的 ${wg.length} 个</button>`:''}${mk.length?`<button class="big alt" data-act="markall" data-ids="${mk.join()}">把全对的 ${mk.map(x=>U[x].h).join('、')} 标记成会的</button>`:''}<button class="big ${wg.length?'alt':''}" data-act="range">换个范围再考</button>`:''}<button class="big ${rg?'alt':''}" data-act="tostreet">${op.length?'去看看新开的店':t>=S.q?'今天可以收工了':'回首页'}</button><button class="big alt" data-act="again">再来一轮</button>
  ${cw.length?`<div class="sec"><h2>这轮新学的</h2>${cw.map(x=>row(x)).join('')}</div>`:''}
  ${ws.length?`<div class="sec"><h2>新解锁的词</h2><div class="words">${ws.slice(0,10).map(w=>word(w)).join('')}</div></div>`:''}</div>`}

/* ---------- 首页的今日任务 ---------- */
function quick(){const bad=weak().length+wrongIn('w').length+wrongIn('c').length;return `<div class="tiles2 quick"><button class="tile" data-go="chart"><b>五十音表</b><span>随便点，每个都会读</span></button><button class="tile" data-act="range"><b>自己选范围</b><span>想考哪几行就考哪几行</span></button><button class="tile" data-go="scenes"><b>旅行对话</b><span>店员开口，你来接</span></button><button class="tile" data-begin="wrong"><b>错题本${bad?`（${bad}）`:''}</b><span>${bad?'只练错过的':'现在没有错题'}</span></button></div>`}
function goalBar(){const t=S.d[day()]||0,s=streak();return `<div class="goal"><div class="bar" role="progressbar" aria-label="今天的目标" aria-valuemin="0" aria-valuemax="${S.q}" aria-valuenow="${Math.min(t,S.q)}"><i style="width:${Math.min(100,t/S.q*100)}%"></i></div><span>今天 <b>${t}</b> / ${S.q} 题${t>=S.q?'，目标完成':''}</span><span>${s?`连续 <b>${s}</b> 天`:'今天开始第一天'}</span></div>`}
function todayCard(c,n){
  if(!c)return `<section class="next"><h2>先告诉我你会哪些假名</h2><p>会读招牌上的字，那家店就会开门。勾完马上能看到你已经读得懂什么。</p><button class="big" data-act="pick">勾选我会的假名</button><button class="big alt" data-act="learn">从零开始学</button></section>`;
  const h=heldSes(),x=heldExam(),d=dueAll(),t=S.d[day()]||0,p=plan(S.n);
  return `<section class="next">${goalBar()}
  ${x?`<button class="big alt" data-act="reexam">继续没做完的 N${x.n} 模拟考</button>`:''}
  ${h?`<p>上次有一轮没练完，还剩 ${h.q.length-h.i-(h.ans?1:0)} 题。</p><button class="big" data-act="resume">接着上次练</button><button class="txt" data-act="learn">不要了，重新开一轮</button>`
   :`<p>${n>=0&&p.length?`再学 <b class="ja" lang="ja">${miss(SIGN[n]).map(label).map(esc).join('、')}</b>，${esc(SHOPS[n][1])}就开门。`:p.length?'招牌都会读了，接着把剩下的假名学完。':S.n?`今天学几个 N${S.lv} 的新词和一条语法。`:''}${d?`有 ${d} 个该复习了。`:''}</p>
   <button class="big" data-act="learn">${t>=S.q?'再练一轮':'开始今天的练习'}</button>`}</section>`}
