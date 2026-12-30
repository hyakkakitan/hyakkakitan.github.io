// 読み筋と盤面の事実だけから、良し悪しの理由を文章にする
if(typeof module!='undefined')Object.assign(globalThis,require('./core.js'));
const LESSON={
 hang:['駒のただ取られ','指す前に「その駒は取られないか。取られたら取り返せるか」を1回だけ確認しましょう。'],
 left:['守りを外す手','駒を動かすときは「この駒は何を守っていたか」を先に見ます。守り駒が離れた瞬間が狙われます。'],
 line:['飛・角の筋','間の駒を動かすと、相手の飛車・角・香の利きが通ります。大駒の先に何があるかを目で追いましょう。'],
 fork:['両取り','相手の桂・銀・角・飛が「2つ同時に当たる場所」を探す癖をつけると、受けにも攻めにも効きます。'],
 threat:['相手の狙いの見落とし','自分の手を考える前に「もう1手相手が指せたら何をされるか」を考えましょう。'],
 matein:['自玉の詰み','終盤は、指す前に自玉に王手が続かないかを確認します。迷ったら自玉を安全にする手が優先です。'],
 matemiss:['詰みの逃し','持ち駒が増えたら、王手を1つずつ全部調べる習慣をつけましょう。短い詰将棋がいちばん効きます。'],
 gain:['駒得の逃し','取れる駒があるときは、まず「取ったらどうなるか」から読み始めましょう。'],
 forkmiss:['両取りの逃し','持ち駒の桂・銀・角・飛を、相手の駒2枚に当たる場所へ打てないかを探しましょう。'],
 promo:['成り込みを許す','敵の飛・角・歩が自陣で成れる場所は、早めに歩や金銀で受けておきます。'],
 king:['玉の守り','金銀は玉のそばにいるほど働きます。離すときは、それに見合う得があるかを確かめましょう。'],
 trade:['駒の交換の損得','交換の前に「何を渡して何をもらうか」を数えます。飛＞角＞金＞銀＞桂＞香＞歩が目安です。'],
 chance:['攻め時の逃し','相手の守りが間に合っていない瞬間は、駒組みより先に攻めの手を読みましょう。1手待つと受けられます。'],
 slow:['手の働き','急ぐ所がないときは、いちばん働いていない駒を使うか、玉を固める手を考えます。'],
 slowend:['終盤の速度','終盤は駒の損得より速さです。「相手玉まであと何手、自玉まであと何手」を数えましょう。']};
const cls=l=>l>=.2?'悪手':l>=.1?'疑問手':l>=.05?'緩手':'';
const pct=x=>Math.round(x*100);
function delta(a,b,u){const x=a.own(u),y=b.own(u),g=[],l=[];let v=0;for(let t=7;t>0;t--){const d=y[t]-x[t];v+=d*VAL[t];for(let i=0;i<Math.abs(d);i++)(d>0?g:l).push(t);}return{g,l,v};}
const plist=a=>{const n={};a.forEach(t=>n[t]=(n[t]||0)+1);return[6,5,7,4,3,2,1].filter(t=>n[t]).map(t=>NAME[t]+(n[t]>1?n[t]+'枚':'')).join('と');};
// 読み筋を駒の取り合いが落ち着くまで進める
function settle(pos,pv,max=11){let p=pos,last=0,ps=[pos];const n=Math.min(pv.length,max);for(let i=0;i<n;i++){const m=pv[i];if(!p.piece(m))break;if(p.b[TO(m)])last=i+1;p=p.play(m);ps.push(p);}
 let e=Math.min(ps.length-1,last);/* 直後に取り返しがあるなら含む。最後の一手が取っただけで終わっていて、取り返せる駒なら、その前で止める */if(e==ps.length-1&&e>1&&TO(pv[e-1])!=TO(pv[e-2])&&ps[e].attackers(TO(pv[e-1]),ps[e].s).length)e--;return{pos:ps[e],n:e,all:ps};}
function swing(pos,pv,u){const s=settle(pos,pv),d=delta(pos,s.pos,u);return{...d,n:s.n,ps:s.all};}
function matText(d,mine=true){const g=d.g.filter(t=>t!=1||d.g.length<2),l=d.l.filter(t=>t!=1||d.l.length<2);if(g.length&&l.length){return(g.length==1&&l.length==1?`${plist(l)}と${plist(g)}の交換`:`${plist(l)}を渡して${plist(g)}を取る交換`)+(d.v>150?'で得':d.v<-150?'で損':'');}if(l.length)return plist(l)+'の損';if(g.length)return plist(g)+'の得';return'';}
function fork(pos,sq){const pc=pos.b[sq],c=C(pc),t=T(pc);const r=pos.reach(sq).filter(s=>pos.b[s]&&C(pos.b[s])!=c).filter(s=>{const x=T(pos.b[s]);if(x==1)return false;if(x==8)return true;return VAL[x]>VAL[t]+60||pos.attackers(s,c^1).length==0;});
 if(r.length<2)return null;r.sort((a,b)=>VAL[T(pos.b[b])]-VAL[T(pos.b[a])]);const ns=r.slice(0,2).map(s=>NAME[T(pos.b[s])]);const K=ns.includes('玉');let nm=K&&(ns.includes('飛')||ns.includes('龍'))?'王手飛車取り':K?'王手'+ns.find(x=>x!='玉')+'取り':t==3?'桂の両取り（ふんどしの桂）':t==4&&ns.every(x=>'金飛龍'.includes(x))?'割り打ちの銀':ns.join('と')+'の両取り';return{nm,sq:r.slice(0,2)};}
const dist=(a,b)=>Math.max(Math.abs(fl(a)-fl(b)),Math.abs(a%9-b%9));
function guard(p,c){const k=p.king(c);let g=0;for(let s=0;s<81;s++){const x=p.b[s];if(x&&C(x)==c&&[4,7,9,10,11,12,13].includes(T(x))&&dist(s,k)<=2)g+=dist(s,k)==1?2:1;}return g;}
function heat(p,c){const k=p.king(c);let n=0;for(let s=0;s<81;s++)if(dist(s,k)<=1)n+=p.attackers(s,c^1).length;return n;}
function mobi(p,c){let n=0;for(let s=0;s<81;s++){const x=p.b[s];if(x&&C(x)==c&&[5,6,13,14].includes(T(x)))n+=p.reach(s).filter(q=>!p.b[q]||C(p.b[q])!=c).length;}return n;}
function phase(pos,ply){let h=0;for(const c of[0,1]){for(let t=2;t<8;t++)h+=pos.h[c][t]*(t>4?1.5:1);const k=pos.king(c);if(k>=0)h+=Math.max(0,heat(pos,c)-1)*.7;}for(const p of pos.b)if(T(p)>8)h+=1;return ply<24&&h<4?0:h<8?1:2;}
const PH=['序盤','中盤','終盤'];
// 「狙い」と呼べる手か（駒得・王手・成り・攻めの歩）
function isThreat(np,l,u0){const m=l.pv[0],p=np.play(m),o=np.s;if(l.sc>31000||PRO(m)||p.check())return true;const d=swing(np,l.pv,o);if(d.v>150)return true;const c=np.b[TO(m)];return !!c||rk(o,TO(m))<=4&&(np.piece(m)==1||DROP(m));}
// 読み筋の中で最初に起きる成り込み
function breakin(pos,pv,u,n=9){let p=pos,q=null;for(let i=0;i<Math.min(n,pv.length);i++){const m=pv[i],t=p.piece(m);if(p.s==u&&!DROP(m)&&PRO(m)&&[1,5,6].includes(t))return{i,nm:mname(p,m,q),to:TO(m),t};p=p.play(m);q=m;}return null;}
// 手の長所を並べる
function merits(pos,m,pv,ctx){const u=pos.s,o=[],to=TO(m),f=FR(m),t=pos.piece(m),cap=pos.b[to],p1=pos.play(m),d=swing(pos,pv,u),nm=NAME[t],reply=pv[1];const {sc,mateNext,prev}=ctx;const thr=ctx.thr&&ctx.thr.pv.length&&isThreat(ctx.nullPos,ctx.thr)?ctx.thr:null;const push=(k,s,w)=>o.push({k,s,w});
 if(sc!=null&&sc>31000){push('matemiss',mateIn(sc)==1?'この一手で詰みです。':`ここから${mateIn(sc)}手で相手玉が詰みます。`,100);return o;}
 const chk=p1.check();
 const fk=fork(p1,to);
 if(cap){const ct=T(cap),safe=!p1.attackers(to,u^1).length;const rec=prev!=null&&TO(prev)==to&&ctx.pcap;if(rec)push('trade','取られた駒を、すぐ取り返す手です。',40);
  else if(ct==1&&d.v<200)push('gain','歩を取って形を進めます。',15);
  else if(safe)push('gain',`${sqn(to)}の${NAME[ct]}を取れて、取り返される心配もありません。`,80);
  else if(d.v>150)push('gain',`${sqn(to)}の${NAME[ct]}を取る手から、${matText(d)}になります。`,75);
  else if(d.g.length&&d.l.length&&d.v>=-60)push('trade',`${matText(d)}に持ち込みます。`,35);
  else push('gain',`${NAME[ct]}を取ります。`,25);}
 else if(d.v>250)push('gain',`読み筋どおりに進むと${matText(d)}になります。`,70);
 if(fk&&(d.v>150||chk))push('forkmiss',`${fk.nm}になります。片方を逃げても、もう片方が取れます。`,85);
 if(mateNext&&!chk)push('matemiss','次に相手玉を詰ます狙い（詰めろ）になっています。相手は受けるしかありません。',72);
 if(chk&&!fk)push('slowend','王手で相手の応手を限定しながら攻めを続けます。',30);
 if(thr&&thr.pv.length){const tm=thr.pv[0],td=swing(ctx.nullPos,thr.pv,u^1),big=thr.sc>31000||wp(thr.sc)-wp(-ctx.sc0)>.12;if(big&&(!reply||reply!=tm)){const tn=mname(ctx.nullPos,tm);if(!(DROP(m)==false&&FR(tm)==to))push('threat',thr.sc>31000?`放っておくと${tn}から自玉が詰まされるところでした。それを防いでいます。`:`相手は${tn}を狙っていました${td.v>150?`（${matText(td)}になる手）`:''}。それを先に防いでいます。`,78);}}
 if(thr&&!cap&&t!=8&&!o.some(x=>x.k=='threat')){for(let i=0,q=ctx.nullPos;i<Math.min(5,thr.pv.length);i++){const s=TO(thr.pv[i]);if(i%2==0&&rk(u,s)>=5&&pos.attackers(s,u).length<p1.attackers(s,u).length){push('threat',`${sqn(s)}の地点に利きを足して、${mname(ctx.nullPos,thr.pv[0])}からの攻めに備えています。`,62);break;}}}
 if(!cap&&!DROP(m)&&t!=8){const att=pos.attackers(f,u^1),df=pos.attackers(f,u);if(att.length&&(df.length==0||Math.min(...att.map(s=>VAL[T(pos.b[s])]))<VAL[t]-60)&&!p1.attackers(to,u^1).length)push('hang',`取られそうだった${nm}を安全な場所へ逃がしています。`,60);}
 if(!DROP(m)&&PRO(m)&&!cap)push('promo',`${NAME[t]}が成って${t==1?'と金':t==6?'龍':t==5?'馬':NAME[t+8]}ができ、攻めの力が増します。`,55);
 if(!fk&&!chk){const hit=p1.reach(to).filter(s=>p1.b[s]&&C(p1.b[s])!=u&&T(p1.b[s])>2&&T(p1.b[s])!=8&&(VAL[T(p1.b[s])]>VAL[T(p1.b[to])]+60||!p1.attackers(s,u^1).length));if(hit.length)push('gain',`${sqn(hit[0])}の${NAME[T(p1.b[hit[0]])]}に当てて、相手に対応を迫ります。`,45);}
 const mb=mobi(p1,u)-mobi(pos,u);
 if(t==1&&!cap&&!DROP(m)){let s=f;const g=u?-1:1,rf=pos.b.indexOf(6|u<<4);const bs=pos.b.indexOf(5|u<<4);if(rf>=0&&fl(rf)==fl(f)&&rk(u,rf)>rk(u,f))push('slow','飛車先の歩を進めて、飛車が働く準備をしています。',22);else if(bs>=0&&p1.reach(bs).length>=pos.reach(bs).length+3)push('slow','角の通り道を開けて、角を使えるようにしています。',28);}
 else if(!cap&&mb>=4&&[4,5,6,7,3].includes(t))push('slow','飛車・角の利きが広がり、駒の働きが良くなります。',20);
 if(t==8&&!pos.check()&&ctx.ph<2){if(guard(p1,u)>=guard(pos,u))push('king','玉を戦場から遠ざけて、囲いに近づけています。',26);}
 else if((t==7||t==4)&&!cap&&guard(p1,u)>guard(pos,u))push('king',`${nm}を玉に近づけて、守りを固めています。`,24);
 if(t==4&&!DROP(m)&&!cap&&rk(u,to)<rk(u,f)&&ctx.ph<2&&dist(to,p1.king(u))>2)push('slow','銀を前に出して、攻めの態勢を作っています。',16);
 if(pos.check()&&!cap)push('matein','王手をいちばん安全な形で受けています。',50);
 if(!o.some(x=>x.w>=40)){const bi=breakin(pos,pv,u);if(bi&&bi.i>0)push('chance',`次に${bi.nm}と成り込む筋を狙っています。`,38);}
 return o.sort((a,b)=>b.w-a.w);}
/* 手を1つ評価して説明する。
 a:{pos,m,prev,pcap,ply,A0:指す前の読み[{m,sc,pv}],A1:指した後の相手側の読み,F:{thr,nextMate,bestMate}} */
function plainMv(pos,m,prev,ply){const u=pos.s,to=TO(m),f=FR(m),d=DROP(m),t=pos.piece(m),cap=pos.b[to],p1=pos.play(m),V=x=>x==8?9999:VAL[x];
 if(ply<16)return true;if(cap&&prev!=null&&TO(prev)==to)return true;if(cap&&T(cap)!=8&&(!p1.attackers(to,u^1).length||VAL[T(cap)]>=VAL[t]))return true;
 if(!d&&!cap){const at=pos.attackers(f,u^1),df=pos.attackers(f,u);if(at.length&&(!df.length||Math.min(...at.map(s=>V(T(pos.b[s]))))<VAL[t]-60)&&!p1.attackers(to,u^1).length)return true;if(PRO(m)&&[1,5,6].includes(t)&&!p1.attackers(to,u^1).length)return true;}
 if(typeof L=='undefined'||!L)return false;L.set(pos,[]);return L.legal().length<4;}
function explain(a){const{pos,m,A0,A1,ply}=a,u=pos.s,F=a.F||{},best=A0[0],b=best.m,p1=pos.play(m),end=!A1.length;
 const sc=end?32000-1:-A1[0].sc,q0=wp(best.sc),q1=m==b?q0:wp(sc),loss=Math.max(0,q0-q1),ph=phase(pos,ply),same=m==b;
 const nullPos=pos.clone();nullPos.s^=1;const mk=(x,s,mn)=>({thr:F.thr,sc:s,mateNext:mn,prev:a.prev,pcap:a.pcap,nullPos,sc0:best.sc,ph});
 const R={m,b,loss,q0,q1,sc,sc0:best.sc,ph,same,tag:null,why:[],better:[],line:[],bline:best.pv,name:mname(pos,m,a.prev),bname:mname(pos,b,a.prev)};
 const gap=A0[1]?q0-wp(A0[1].sc):0,rec=plainMv(pos,m,a.prev,ply);
 R.label=end?'決め手':same||loss<.015?(same&&gap>=.18&&!rec?'絶好手':same&&gap>=.1&&!rec?'好手':'最善'):cls(loss)||(loss<.03?'次善':'まずまず');
 if(same&&R.label=='最善'&&A0[1]&&gap<.03)R.label='良い手';if(!same&&R.label=='最善')R.label='良い手';
 const bm=merits(pos,b,best.pv,mk(b,best.sc,F.bestMate));
 if(loss<.05){const w=same?bm:merits(pos,m,[m,...(A1[0]?.pv||[])],mk(m,sc,F.nextMate));R.why=w.slice(0,2).map(x=>x.s);
  if(end)R.why=['相手玉は詰みです。'];
  if(!R.why.length)R.why=[ph==0?'駒組みを進める自然な手です。形勢を損ねていません。':'形勢を損ねない手です。'];
  if(same&&gap>=.08&&!rec&&!end)R.why.push(`ほかの手だと勝率が${pct(gap)}%以上下がる場面で、正しく選べています。`);
  if(!same&&loss>=.015&&bm[0])R.better=[bm[0].s];return R;}
 const pv=A1[0].pv,r=pv[0],rn=mname(p1,r,m),p2=p1.play(r),opp=u^1,d=swing(p1,pv,u),bd=swing(pos,best.pv,u);R.line=pv;
 const W=(k,s,w)=>R.why.push({k,s,w});
 if(best.sc>31000&&sc<31000)W('matemiss',mateIn(best.sc)==1?`${R.bname}の一手で相手玉が詰んでいました。`:`${R.bname}から${mateIn(best.sc)}手で相手玉が詰んでいました。`,95);
 if(sc<-31000)W('matein',mateIn(sc)==1?`この手のあと、${rn}の一手で自玉が詰まされます。`:`この手のあと、${rn}から${mateIn(sc)}手で自玉が詰まされます。`,100);
 else{
  const cp=p1.b[TO(r)],lost=d.v<-120;let said=false;const fk=fork(p2,TO(r));
  if(cp&&(lost||VAL[T(cp)]>300)&&d.v<bd.v-120){const x=T(cp),s=TO(r),bare=!p2.attackers(s,u).length,nmx=`${sqn(s)}の${NAME[x]}`;said=true;
   const att0=pos.attackers(s,opp),def0=pos.b[s]&&C(pos.b[s])==u?pos.attackers(s,u):[],def1=p1.attackers(s,u);
   if(s==TO(m)&&pos.b[s])W('trade',`${NAME[T(pos.b[s])]}は取れますが、${rn}と取り返されて${matText(d)||'損'}になります。`,90);
   else if(s==TO(m))W('hang',`動かした${NAME[x]}が${rn}と取られます。${bare?'守る駒がなく、取り返せません。':`取り返しても${matText(d)||'損'}になります。`}`,90);
   else if(DROP(r)==false&&!att0.includes(FR(r))&&!DROP(m)&&FR(m)!=FR(r))W('line',`${NAME[pos.piece(m)]}が動いたことで相手の${NAME[T(p1.b[FR(r)])]}の利きが通り、${rn}と${nmx}を取られます。`,88);
   else if(!DROP(m)&&def0.includes(FR(m))&&def1.length<def0.length)W('left',`動かした${NAME[pos.piece(m)]}は${nmx}を守っていました。守りが減ったので${rn}と取られます。`,87);
   else W('threat',`${nmx}が狙われていましたが、受けていません。${rn}と取られて${bare?'取り返せません':matText(d)?matText(d)+'です':'苦しくなります'}。`,84);}
  if(fk&&(d.v<-150||p2.check())){said=true;W('fork',`${rn}が${fk.nm}になります。両方は助けられません。`,86);}
  if(!DROP(r)&&PRO(r)&&!said&&[1,5,6].includes(T(p1.b[FR(r)]))){said=true;W('promo',`${rn}と成り込まれ、${T(p1.b[FR(r)])==1?'と金':T(p1.b[FR(r)])==6?'龍':'馬'}を作られます。自陣の駒を次々に狙われる形です。`,70);}
  const real=F.thr&&F.thr.pv.length&&isThreat(nullPos,F.thr);if(!said&&real&&F.thr.pv[0]==r&&wp(F.thr.sc)-wp(-best.sc)>.1){said=true;W('threat',`相手は前から${rn}を狙っていました。この手はそれを受けていません。`,80);}
  if(!said&&d.v>-120&&bd.v>200){said=true;W('gain',`${R.bname}なら${matText(bd)}になっていたところで、その機会を逃しています。`,66);}
  if(!said&&d.v<bd.v-200){said=true;const mt=matText(d);W(d.g.length&&d.l.length?'trade':'threat',`${rn}以下の進行で${mt?mt+'になります':'駒の損得で差がつきます'}。`,66);}
  if(!said&&!p2.check()&&!p1.b[TO(r)]&&rk(opp,TO(r))>=5&&(pos.b[TO(b)]||pos.play(b).check()||rk(u,TO(b))<=4)){said=true;W('chance',`攻めるなら今でした。1手待ったことで${rn}と守られ、${R.bname}の効き目が薄れます。`,48);}
  if(!said){const bi=breakin(p1,pv,opp),bb=breakin(pos,best.pv,opp);if(bi&&!bb){said=true;W('promo',`${rn}から攻め込まれ、やがて${bi.nm}と成り込まれる筋が生じています。`,52);}}
  if(!said&&p2.check())W('king',`${rn}と王手で迫られ、守りに回らされます。`,45);
  if(!DROP(m)&&[4,7].includes(pos.piece(m))&&guard(p1,u)<guard(pos,u)&&ph>0)W('king',`${NAME[pos.piece(m)]}が玉から離れて、守りが薄くなりました。`,40);
  if(!said&&F.oppMate)W('king','相手の次の手が厳しく、自玉が危険な形になっています。',50);}
 R.why.sort((x,y)=>y.w-x.w);
 const top=bm[0];if(top&&(top.w>=70)&&!(R.why[0]&&R.why[0].w>=80)&&['gain','forkmiss','matemiss'].includes(top.k)&&best.sc<31000)R.tag=top.k;
 if(!R.tag)R.tag=R.why[0]?.k;
 if(!R.why.length){const h=heat(p1,u)-heat(pos.play(b),u);const s=ph==2?'駒をすぐ損する手ではありませんが、終盤の1手としては響きが弱く、相手に先に攻める番を渡しています。':h>1?'玉の周りの相手の利きが残り、守りが不安定なままです。':`すぐ駒を損する手ではありません。ただ、${rn}と指されて主導権を渡し、${R.bname}ほど駒が働きません。`;R.why.push({k:'slow',s,w:10});if(!R.tag)R.tag=ph==2?'slowend':h>1?'king':'slow';}
 if(R.tag=='slow'&&ph==2)R.tag='slowend';
 R.why=R.why.slice(0,3).map(x=>x.s);R.better=bm.slice(0,2).map(x=>x.s);
 if(!R.better.length){const l=lineNames(pos,best.pv,3,a.prev).join('');R.better=[`${l}と進み、勝率を約${pct(q0)}%に保てます。`];}
 R.lesson=LESSON[R.tag]?.[1];return R;}
// 囲い・戦型の大まかな判定
function style(moves,c){let p=Pos.sfen(START),r=null,k=null;moves.slice(0,40).forEach(m=>{p=p.play(m);});for(let s=0;s<81;s++){if(p.b[s]==(6|c<<4))r=s;}let q=Pos.sfen(START),best=2;for(const m of moves.slice(0,30)){if(q.s==c&&!DROP(m)&&T(q.b[FR(m)])==6&&rk(c,TO(m))==7)best=c?10-(fl(TO(m))+1):fl(TO(m))+1;q=q.play(m);}
 return best<=4&&best>=1?(best==3?'袖飛車':best==4?'右四間飛車':'居飛車'):best==5?'中飛車':best==6?'四間飛車':best==7?'三間飛車':best==8?'向かい飛車':'力戦';}
if(typeof module!='undefined')module.exports={pct,delta,LESSON,cls,explain,merits,swing,matText,fork,phase,PH,style,lineNames};
