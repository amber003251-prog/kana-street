'use strict';
/* 点击、键盘、备份恢复，最后画首页 */
let armed=0;
dlg.addEventListener('close',()=>{hush();shStack=[];shNow=shPend=null;if(!page||page.p==='chart'||page.p==='scenes'||page.p==='group'||page.p==='level'){const y=scrollY,x=$('.street')?.scrollLeft;render();if(x!=null)$('.street').scrollLeft=x;scrollTo(0,y)}});
const setv=(k,v)=>{S[k]=v;S.nt=Date.now();save()};
const stay=()=>{const y=scrollY;render();scrollTo(0,y)};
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
  else if(d.lang){setv('l',d.lang);const y=dlg.scrollTop;if(page?.p==='tales')stay();if(dlg.open){shopSheet(cur,'story');dlg.scrollTop=y}$((dlg.open?'dialog ':'#app ')+`[data-lang="${d.lang}"]`)?.focus({preventScroll:true})}
  else if(d.star){S.f[d.star]={v:S.f[d.star]?.v?0:1,t:Date.now()};save();const on=S.f[d.star].v;b.textContent=on?'★':'☆';b.setAttribute('aria-pressed',!!on);b.setAttribute('aria-label',on?'取消收藏':'收藏');toast(on?'已收藏，在“词典”里的收藏能找到。':'已取消收藏。')}
  else if(d.dk){dkTap(d.dk)}
  else if(d.dkmv)dkMove(+d.dkmv);
  else if(d.nav){unitSheet(d.nav);if(U[d.nav])say(U[d.nav].h,$('.say',dlg));else hush()}
  else if(d.begin1)begin('one',d.begin1);
  else if(d.cm){cm=d.cm;hush();render();scrollTo(0,0);$(`[data-cm="${d.cm}"]`)?.focus({preventScroll:true})}
  else if(d.rg){rgToggle([d.rg]);redraw(`[data-rg="${d.rg}"]`)}
  else if(d.rgrow){rgToggle(d.rgrow.split(' '));redraw(`[data-rgrow="${d.rgrow}"]`)}
  else if(d.rt){RG.t=RT.map(x=>x[0]).filter(x=>x===d.rt?!RG.t.includes(x):RG.t.includes(x));rgSave();redraw(`[data-rt="${d.rt}"]`)}
  else if(d.rk){RG[d.rk]=d.rk==='n'?+d.v:d.v;rgSave();redraw(`[data-rk="${d.rk}"][data-v="${d.v}"]`)}
  else if(d.rq){rgQuick(d.rq);redraw(`[data-rq="${d.rq}"]`)}
  else if(d.word){const w=WORDS[+d.word];if(d.h==='1'){d.h='0';b.lastElementChild.innerHTML=mean(w)}say(w.k,b)}
  else if(d.row){const ids=d.row.split(' '),v=!ids.every(known);ids.forEach(x=>known(x)!==v&&setKnown(x,v));save();stay()}
  else if(d.unit){if(cm==='mark'&&page?.p==='chart'&&!dlg.open){setKnown(d.unit,!known(d.unit));save();stay();$(`[data-unit="${d.unit}"]`)?.focus({preventScroll:true})}else{shPush();unitSheet(d.unit);if(U[d.unit])say(U[d.unit].h,$('.say',dlg))}}
  else if(d.hand){shPush();handSheet(d.hand)}
  else if(d.kanji){shPush();kanjiSheet(d.kanji)}
  else if(d.item){shPush();itemSheet(d.item)}
  else if(d.pad)padAct(d.pad);
  else if(d.set){setv(d.set,+d.v);stay();$(`[data-set="${d.set}"][data-v="${d.v}"]`)?.focus({preventScroll:true})}
  else if(d.lv){setv('lv',+d.lv);stay();toast(`今天的练习会从 N${d.lv} 里出新词。`)}
  else if(d.sec){page.s=d.sec;hush();stay()}
  else if(d.cover){page.cover=!page.cover;stay()}
  else if(d.rb){setv('rb',S.rb?0:1);stay()}
  else if(d.go){const p={p:d.go};for(const k of['n','g','i'])if(d[k]!=null)p[k]=+d[k];dlg.open&&dlg.close();if(p.p==='shadow'&&mine){URL.revokeObjectURL(mine);mine=null}p.y=0;const y=scrollY;if(page)page.y=y;open(p)}
  else if(d.begin){begin(d.begin,d.ids?d.ids.split(','):d.n?+d.n:undefined)}
  else if(d.exam)startExam(+d.exam);
  else if(d.pick){const [q,i]=d.pick.split('.');pickOpt(+q,+i)}
  else if(d.scene)scAct(d.scene);
  else if(d.sc)scPick(+d.sc);
  else if(d.cj!=null){cjq.got=+d.cj;tally();save();stay()}
  else if(d.dfav!=null){dfav=!!d.dfav;render();scrollTo(0,0)}
  else if(d.tile!=null)tile(+d.tile);
  else if(d.un!=null)untile(+d.un);
  else if(d.o)answer(+d.o);
  else if(d.act)({
    close:()=>dlg.close(),shback:shBack,pick:()=>{open({p:'chart'});cm='mark';render()},range:()=>{ses=null;if(page?.p==='ses')page=null;open({p:'chart'});cm='test';render()},
    toset:()=>$('#rset').scrollIntoView({behavior:'smooth',block:'start'}),startrange:()=>begin('range',{g:rgGlyphs(),t:[...RG.t],n:RG.n}),wrongrange:()=>begin('range',{g:ses.wg,t:ses.arg.t,n:0}),markall:()=>{d.ids.split(',').forEach(x=>setKnown(x,1));save();picks=null;stay();toast('标记好了。')},dunno,skipnew:skipNew,
    back:()=>{const y=page?.back?.y||0;back();scrollTo(0,y)},retry:render,
    donepick:()=>{picks=null;go('street')},
    learn:()=>{if(!cnt()&&!S.n)S.n=3;ses=null;begin('day')},learnkana:()=>{const p=plan(S.n||3);p.length?begin('kana',p):begin('review')},handkana:()=>begin('write'),again:()=>begin(ses?.kind||'day',ses?.kind==='kana'?undefined:ses?.arg),
    learnshop:()=>{dlg.close();begin('kana',miss(SIGN[+d.i]).slice(0,5))},resume,reexam,
    toggle:()=>{setKnown(d.id,!known(d.id));save();picks=null;const y=dlg.scrollTop;unitSheet(d.id);dlg.scrollTop=y},
    prevline:()=>turnLine(shift-1),nextline:()=>turnLine(shift+1),today:()=>{work='';turnLine(0)},
    shuffle:()=>{picks=null;stay()},
    next,quit:()=>{clearTimeout(adv);keepSes();picks=null;go('street');toast('已经存好，回来可以接着练。')},tostreet:()=>{ses=null;picks=null;go('street')},
    giveup:()=>{P&&(P.done=true);const q=ses.q[ses.i];settle(false,'看一遍笔顺，过一会儿再写一次。');P&&P.ch===q.show&&startPad('watch')},
    showzh:()=>{page.zh=1;stay()},nextread:()=>go(tab,{p:'read',n:page.n,i:page.i+1,back:page.back}),nextlisten:()=>go(tab,{p:'listen',n:page.n,i:page.i+1,back:page.back}),
    exprev:()=>exMove(-1),exnext:()=>exMove(1),exend:()=>exEnd(),exquit:()=>{keepEx();back();toast('已经存好，剩余时间也记住了。')},
    nextcj:()=>{newConj();stay()},
    rec:recAct,playme:()=>playUrl(mine).catch(()=>toast('没放出来，再点一次。')),playboth:playBoth,shaprev:()=>shaMove(-1),shanext:()=>shaMove(1),
    reload:()=>location.reload(),
    reset:()=>{if(Date.now()-armed<5000){S=blank();S.reset=Date.now();save();armed=0;ses=null;ex=null;localStorage.removeItem(SES);localStorage.removeItem(EX);go('street')}else{armed=Date.now();b.textContent='再点一次就清空，不能恢复'}}
  })[d.act]?.()});
document.addEventListener('change',e=>{if(e.target.id==='work'){work=e.target.value;turnLine(0)}if(e.target.id==='shak'){stopMic();if(mine)URL.revokeObjectURL(mine);mine=null;page.k=e.target.value;page.i=0;hush();render()}});
document.addEventListener('input',e=>{if(e.target.id==='dq'&&!e.isComposing){dq=e.target.value;clearTimeout(dT);dT=setTimeout(()=>{const r=$('#dres');if(r)r.innerHTML=results()},120)}});
document.addEventListener('compositionend',e=>{if(e.target.id==='dq'){dq=e.target.value;$('#dres').innerHTML=results()}});
document.addEventListener('keydown',e=>{if(page?.p!=='ses'||!ses||ses.done||dlg.open)return;if(/^[1-4]$/.test(e.key))answer(e.key-1);else if(e.key==='Enter'&&e.target===document.body&&(ses.ans||/intro/.test(ses.q[ses.i].type)))next()});

/* ---------- 备份和恢复 ---------- */
const box=(h,body)=>sheet(`<div class="dh"><b>${h}</b><button data-act="close">关闭</button></div><div class="db">${body}</div>`);
const OFFACT={
  down:b=>OFF.download(b.dataset.k),
  backup(){box('备份进度',`<p>把下面这段备份码存进备忘录，或发给自己。恢复时粘贴回来就行。</p><textarea id="bk" readonly rows="5" aria-label="备份码">${OFF.pack(S)}</textarea><button class="big" data-off="copy">复制备份码</button>${navigator.share?'<button class="big alt" data-off="share">用分享菜单保存</button>':''}<p id="bkmsg" role="status"></p>`)},
  async copy(){const t=$('#bk');try{await navigator.clipboard.writeText(t.value);$('#bkmsg').textContent='已复制，去备忘录里粘贴保存吧。'}catch{t.focus();t.setSelectionRange(0,t.value.length);$('#bkmsg').textContent='没能自动复制。已经全选，请长按后选“拷贝”。'}},
  share(){navigator.share({title:'假名商店街备份',text:$('#bk').value}).catch(()=>{})},
  restore(){box('恢复进度','<p>粘贴之前存的备份码。它会和这台手机里的进度合并，同一项以较新的记录为准。</p><textarea id="bk" rows="5" aria-label="备份码" placeholder="KANA1:…" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea><button class="big" data-off="doit">恢复</button><p id="bkmsg" role="status"></p>')},
  doit(){const o=OFF.unpack($('#bk').value);if(!o||o.v!==1||typeof o.k!=='object'){$('#bkmsg').textContent='这段备份码不完整。请从 KANA1: 开始，一直复制到最后。';return}
    S=merge(S,o);save();picks=null;ses=null;go('street');box('恢复好了',`<p>现在会 ${cnt()} 个假名，能读 ${readable().length} 个词。</p><button class="big" data-act="close">去看看</button>`)}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-off]');if(b)OFFACT[b.dataset.off]?.(b)});
render();
