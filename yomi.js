// 局面ごとの具体的な解説。読み（変化ごとの手順）と盤面の事実から文章を作る
if(typeof module!='undefined')Object.assign(globalThis,require('./core.js'),require('./explain.js'));
// ワーカー側: 手 m について、相手の応手ごとの読み・放置したときの狙い・ほかの候補手を集める。must は必ず調べる応手の行き先
function deepFacts(E,p0,mv,m,must,N){const cut=l=>({m:l.m,sc:l.sc,pv:l.pv.slice(0,12)});E.set(p0,mv);const A=E.go(N,4).map(cut);if(!A.length)return null;if(m==null)m=A[0].m;E.set(p0,mv);const thr=E.nul(N/3)[0];
 E.set(p0,mv);E.e.push(m);const RL=E.legal();const R=E.go(N,4).map(l=>({r:l.m,sc:-l.sc,pv:l.pv.slice(1,12)}));const want=[m&127,...(must||[])];const ex=[];
 for(const r of RL)if(want.includes(r&127)&&!R.some(x=>x.r==r)&&ex.length<5)ex.push(r);
 for(const r of ex){E.set(p0,mv);E.e.push(m);E.e.push(r);const l=E.go(N/4,1)[0];if(l)R.push({r,sc:l.sc,pv:l.pv.slice(0,12)});}
 E.set(p0,mv);E.e.push(m);const nx=E.nul(N/3)[0];return{m,A,RL,R,thr:thr?cut(thr):null,nx:nx?cut(nx):null};}
const YM={};
(()=>{
const S=s=>sqn(s),NM=t=>NAME[t],big=t=>[5,6,13,14].includes(t),at=(p,s)=>`${S(s)}の${NM(T(p.b[s]))}`,uniq=a=>[...new Set(a)];
const seeV=(p,sq,c)=>{const a=p.attackers(sq,c);if(!a.length||!p.b[sq])return 0;const v=VAL[T(p.b[sq])],w=s=>T(p.b[s])==8?9999:VAL[T(p.b[s])];a.sort((x,y)=>w(x)-w(y));const f=a[0];if(T(p.b[f])==8&&p.attackers(sq,c^1).length)return 0;const q=p.clone();q.b[sq]=q.b[f];q.b[f]=0;return Math.max(0,v-seeV(q,sq,c^1));};
YM.hung=(p,c)=>{const o=[];for(let s=0;s<81;s++){const x=p.b[s];if(x&&C(x)==c&&T(x)!=8&&T(x)!=1&&seeV(p,s,c^1)>250)o.push(s);}return o.sort((a,b)=>VAL[T(p.b[b])]-VAL[T(p.b[a])]);};
// 玉が動ける場所
YM.esc=(p,c)=>{const k=p.king(c);if(k<0)return[];const q=p.clone();q.b[k]=0;return p.reach(k).filter(s=>{if(p.b[s]&&C(p.b[s])==c)return false;const z=q.clone();z.b[s]=8|c<<4;return!z.attackers(s,c^1).length;});};
// 手順を進め、得（bad なら損）がはっきりして、すぐ取り返されない所で切る。損得は root から数える
function run(root,p,pv,prev,u,sc,bad=false,max=9){let q=p,ps=[p],L=[],who=[];for(let i=0;i<Math.min(pv.length,Math.max(max,12));i++){const m=pv[i];if(!q.piece(m))break;L.push(mname(q,m,i?pv[i-1]:prev));who.push(q.s);q=q.play(m);ps.push(q);}
 const mate=sc>31000||sc<-31000,V=ps.map(x=>delta(root,x,u).v),g=bad?-1:1,side=bad?u^1:u,N=L.length,fin=Math.max(V[N]*g,N>1?V[N-1]*g:-1e9);let n=0;if(mate)n=Math.min(N,max);else{/* 途中だけの損得は数えない。読みの最後まで残るものだけ */if(fin>=120)for(let i=1;i<=Math.min(max,N)&&!n;i++){if(who[i-1]!=side||V[i]*g<180)continue;const ok=k=>V[i+k]==null||V[i+k]*g>=Math.max(170,V[i]*g-100);if(ok(1)&&ok(2)&&(i<L.length||L.length<max))n=i;}
  /* 渡した駒を後で取り返す筋は、取り返す所まで見せる */if(!n&&!bad&&Math.min(...V.slice(1,5))<=-80&&fin>=-60)for(let i=2;i<=Math.min(max,N);i++)if(who[i-1]==side&&V[i]>=-60&&(V[i+1]??0)>=-60&&V.slice(1,i).some(v=>v<=-80)){n=i;break;}
  if(!n){n=Math.min(L.length,bad?2:3);for(let i=1;i<=Math.min(5,L.length);i++)if(who[i-1]==side&&!DROP(pv[i-1])&&PRO(pv[i-1])&&!(pv[i]!=null&&TO(pv[i])==TO(pv[i-1]))){n=i;break;}if(who[n-1]!=side&&n<L.length)n++;}}
 return{n,names:L.slice(0,n),pos:ps[n],mate,sc,d:delta(root,ps[n],u),bk:!bad&&!mate&&V[n]>=-60&&V.slice(1,n).some(v=>v<=-80)};}
const cnt=(p,t,c)=>{let n=0;for(const y of p.b)if(y==(t|c<<4))n++;return n;},made=(a,b,c)=>cnt(b,14,c)>cnt(a,14,c)?'龍':cnt(b,13,c)>cnt(a,13,c)?'馬':cnt(b,9,c)>cnt(a,9,c)?'と金':'';
function res(root,x,u){const{sc,d,pos}=x;if(sc>31000)return mateIn(sc)<=x.n+1?'までの詰みです':'以下、相手玉が詰みます';if(sc<-31000)return'以下、自玉が詰まされます';
 const one=a=>a.length==1&&a[0]==1,d2=d.v>=300&&one(d.l)?{...d,l:[]}:d.v<=-300&&one(d.g)?{...d,g:[]}:d;const mt=Math.abs(d.v)>=80||d.g.length&&d.l.length?matText(d2):'',dr=made(root,pos,u),od=made(root,pos,u^1);if(mt)return`と進んで${mt}${dr?`、${dr}もできます`:od?(d.v<0?`、相手に${od}もできます`:`、ただし相手にも${od}ができます`):'です'}`;return dr?`と進んで${dr}ができます`:od?`と進んで相手に${od}を作られます`:'';}
// 自分の良い手の続き。駒損は書かず、残る得・できる駒・詰み・勝率だけを書く
const resG=(root,y,u)=>{if(y.mate||y.d.v>=180)return res(root,y,u);const w=pct(wp(y.sc)),dr=made(root,y.pos,u);return dr?`と進んで${dr}ができます（勝率 約${w}%）`:y.bk?`と進み、渡した駒は取り返せます（勝率 約${w}%）`:`と進み、勝率は約${w}%です`;};
const J=a=>a.join(' ')+(/と$/.test(a.at(-1)||'')?' ':'');
// 手の呼び方
function how(p,m,u){const to=TO(m),t=p.piece(m);if(!DROP(m)&&T(p.b[FR(m)])!=8&&seeV(p,FR(m),u^1)>250&&!p.b[to])return`と${NM(t)}を逃げる手`;if(p.b[to])return`と${NM(T(p.b[to]))}を取る手`;if(p.play(m).check())return'の王手';if(!DROP(m)&&PRO(m))return'と成る手';return'';}
YM.must=(p,m)=>{const u=p.s;return YM.hung(p.play(m),u).slice(0,2);};
// 最善手 m の代わりに a を指すと、なぜうまくいかないか。hide なら最善手の名前を出さない
YM.alt=(p,m,prev,a,th,hide)=>{const u=p.s,o=u^1,to=TO(m),cap=p.b[to],p1=p.play(m),nm=mname(p,m,prev),fk=fork(p1,to),tg=fk?fk.sq.filter(s=>T(p1.b[s])!=8):[],win=pct(wp(a.sc)),hw=how(p,a.m,u),n1=mname(p,a.m,prev),q=p.play(a.m),r1=a.pv[1];if(r1==null||!q.piece(r1))return null;
 const rn=mname(q,r1,a.m),y=run(p,p,a.pv,prev,u,a.sc,true),rs=y.sc<-31000||y.d.v<=-180||made(p,y.pos,o)?res(p,y,u):'',a1=FR(r1),b1=TO(r1);let z='',w=0;const rest=J(y.names.slice(1));
 if(y.sc<-31000){z=`${rest}${rs}。`;w=9;}
 else if(q.b[b1]&&b1!=TO(a.m)&&VAL[T(q.b[b1])]>300&&y.d.v<=-150){z=`${rn}と${at(q,b1)}を取られます。`;w=6;}
 else if(b1==TO(a.m)&&y.d.v<=-150){z=`${rest}${rs||'と取られ、駒を損します'}。`;w=6;}
 else if(!DROP(r1)&&(tg.includes(a1)||b1!=to&&cap&&a1==to)){z=T(q.b[a1])==1?`${rn}と応じられ、${hide?'いちばんの狙い':nm+'の狙い'}がなくなります。`:`${rn}と${NM(T(q.b[a1]))}に逃げられ、${hide?'いちばんの狙い目':nm+'の狙い'}がなくなります。`;w=7;}
 else if(b1==to){z=hide?`${rn}と、急所を先に埋められます。`:`${rn}と、急所の${S(to)}を先に埋められます。`;w=6;}
 else if(th&&r1==th.m&&rs){z=`相手の狙いの${rest}${rs}。`;w=5;}
 else if(y.names.length>1&&rs){z=`${rest}${rs}。`;w=5;}
 else{const q2=q.play(r1);if(!hide&&q2.attackers(to,o).length>q.attackers(to,o).length){z=`${rn}と${S(to)}に利きを足されて、${nm}が通りにくくなります。`;w=5;}else if(q2.check()){z=`${rn}と先に王手をかけられ、受けに回ります。`;w=5;}else if(th&&r1==th.m){z=`相手の狙いの${rn}が先に入ります。`;w=4;}else{z=`${rn}と指され、勝率は約${win}%まで下がります。`;w=1;}}
 if(w>1&&w<9)z+=`（勝率 約${win}%）`;return{m:a.m,w,k:w+(hw.includes('逃げ')?3:hw.includes('取る')?2:hw?1:0),s:`${n1}${hw}では、${z}`};};
// 詰将棋のヒント
YM.mateHint=(p,ln,n)=>{const o=p.s^1,a=YM.esc(p,o),m=ln[0],t=p.piece(m);if(n==2)return DROP(m)?`初手は持ち駒の${NM(t)}を使います。`:`初手は${at(p,FR(m))}を動かします。`;let q=p,l=p;for(const x of ln){l=q;q=q.play(x);}const k=q.king(o),lm=ln.at(-1);return`${a.length?`相手玉が今動けるのは${a.slice(0,5).map(S).join('・')}${a.length>5?'など':''}です。`:'相手玉は今いる場所から動けません。'}${ln.length>1?`${k==p.king(o)?`玉は${S(k)}のまま`:`玉を${S(k)}へ追い`}、最後は${DROP(lm)?'持ち駒の':''}${NM(T(q.b[TO(lm)]))}で仕留めます。`:''}`;};
// 詰め上がりで、どの駒がどの逃げ道を押さえているか
YM.mateEnd=(p,ln)=>{let q=p;for(const x of ln)q=q.play(x);const u=p.s,o=u^1,k=q.king(o),lm=TO(ln.at(-1)),z=q.clone();z.b[k]=0;const g={},own=[];for(const s of q.reach(k)){if(s==lm)continue;if(q.b[s]&&C(q.b[s])==o){own.push(s);continue;}const y=z.clone();y.b[s]=8|o<<4;const f=y.attackers(s,u)[0];if(f!=null)(g[f]=g[f]||[]).push(s);}
 const def=q.attackers(lm,u).filter(s=>s!=lm);const a=Object.entries(g).map(([f,v])=>`${at(q,+f)}が${v.map(S).join('・')}`);return`${a.length?`詰め上がりでは、${a.join('、')}を押さえています。`:''}${own.length?`${own.map(S).join('・')}は相手自身の駒がふさいでいます。`:''}${q.reach(k).includes(lm)&&def.length?`王手した${NM(T(q.b[lm]))}は${at(q,def[0])}が支えているので、玉では取れません。`:''}`;};
// D=deepFacts の結果
YM.text=(p,D,prev)=>{const u=p.s,o=u^1,m=D.m,to=TO(m),f=FR(m),t=p.piece(m),p1=p.play(m),nm=mname(p,m,prev),chk=p1.check(),cap=p.b[to],best=D.R[0],e=[],h=[],win=x=>pct(wp(x));if(!best)return null;
 const RL=new Set(D.RL),caps=D.RL.filter(r=>TO(r)==to);const top=D.R.slice(0,4).reduce((a,b)=>b.sc<a.sc?b:a,best),bs=top.sc;const ek=p.king(o),myK=p.king(u);
 const add=(w,s,hint)=>{e.push({w,s});if(hint)h.push({w,s:hint});};
 // 両取り
 const fk=fork(p1,to);if(fk){const[a,b]=fk.sq,na=T(p1.b[a])==8?'玉':at(p1,a),nb=T(p1.b[b])==8?'玉':at(p1,b),free=[a,b].filter(s=>T(p1.b[s])!=8&&!p1.attackers(s,o).length);const K=T(p1.b[a])==8||T(p1.b[b])==8,vt=T(p1.b[a])==8?b:a;
  add(90,`${nm}は${K?`王手しながら、${at(p1,vt)}にも当たります`:`${na}と${nb}の両方に当たります`}。${free.length==2?'どちらにも守りの駒がありません。':free.length?`${at(p1,free[0])}には守りの駒がありません。`:''}`,`${K?`相手玉と${at(p1,vt)}`:`${na}と${nb}`}の位置関係に注目。1手で両方に当たる場所があります。`);}
 // 取りたくても取れない駒
 const pseudo=p1.attackers(to,o),legal=new Set(caps.map(FR)),pin=pseudo.filter(s=>!legal.has(s));for(const s of pin.slice(0,1)){if(T(p1.b[s])==8){const g=p1.attackers(to,u);if(g.length)add(74,`${S(to)}には${g.slice(0,2).map(x=>at(p1,x)).join('と')}が利いているので、相手は玉では取れません。`);}
  else if(!chk||pseudo.length)add(88,`${at(p1,s)}は、動くと玉に利きが通ってしまうので、この${NM(T(p1.b[to]))}を取れません。`,`${at(p1,s)}は、玉を守るために動けない駒です。その駒が受けに使えない場所を狙います。`);}
 // 取らせて守りを外す・玉を呼び出す・筋を通す
 const cr=D.R.filter(x=>TO(x.r)==to).sort((a,b)=>a.sc-b.sc);for(const x of cr.slice(0,3)){const fs=FR(x.r),n1=x.pv[0];if(DROP(x.r)||n1==null)continue;const p2=p1.play(x.r);if(!p2.piece(n1))continue;const X=TO(n1),nn=mname(p2,n1,x.r),pc=T(p1.b[fs]),good=x.sc>=bs-60;if(!good)continue;
  if(pc==8){const f2=fork(p2.play(n1),X);if(X!=to||f2)add(86,`玉に取らせると${S(to)}へ呼び出せます。そこで${nn}が${f2?f2.nm:p2.play(n1).check()?'王手で入ります':'厳しい手になります'}${f2?'になります':''}。`,`相手玉を${S(to)}へ動かせたら何ができるかを考えます。`);}
  else if(X!=to&&p1.attackers(X,o).includes(fs)&&!p2.attackers(X,o).includes(to)){const v=p2.b[X],left=p2.attackers(X,o).filter(s=>T(p2.b[s])!=8).length;add(87,`${at(p1,fs)}は、${v&&C(v)==o?at(p2,X):S(X)+'の地点'}も守っていました。${S(to)}へ動かすと${left?'その守りが1枚減り':'その守りがなくなり'}、${nn}が入ります。`,`${at(p1,fs)}は、${v&&C(v)==o?at(p2,X):S(X)+'の地点'}も守っています。この駒を動かせれば、守りが外れます。`);}
  else if(!DROP(n1)&&X!=to&&[2,5,6,13,14].includes(T(p2.b[FR(n1)]))&&!p1.reach(FR(n1)).includes(X)&&p2.reach(FR(n1)).includes(X))add(85,`${at(p1,fs)}が${S(to)}へ動くと、こちらの${at(p2,FR(n1))}の利きが${S(X)}まで通ります。そこで${nn}が入ります。`,`${at(p1,fs)}が、こちらの${at(p2,FR(n1))}の利きを止めています。どかす方法を考えます。`);
  break;}
 // 自分の駒が動いて大駒の筋が通る
 if(!DROP(m))for(let s=0;s<81;s++){const x=p.b[s];if(!x||C(x)!=u||s==f||![2,5,6,13,14].includes(T(x)))continue;const n=p1.reach(s).filter(q=>!p.reach(s).includes(q)&&p1.b[q]&&C(p1.b[q])==o&&T(p1.b[q])!=1);const g=n.find(q=>T(p1.b[q])==8||VAL[T(p1.b[q])]>VAL[T(x)]||!p1.attackers(q,o).length);if(g!=null){add(80,`${NM(t)}が${S(f)}から動いたことで、${at(p,s)}の利きが${T(p1.b[g])==8?'玉':at(p1,g)}まで通ります。`,`こちらの${at(p,s)}の利きの先に何があるかを見ます。${S(f)}の駒が邪魔をしています。`);break;}}
 // 当たっている大駒を放置する
 const hg=YM.hung(p,u),still=hg.filter(s=>s!=f&&p1.b[s]&&C(p1.b[s])==u&&T(p1.b[s])==T(p.b[s])&&seeV(p1,s,o)>250);if(still.length){const s=still[0],rp=D.R.filter(x=>TO(x.r)==s).sort((a,b)=>a.sc-b.sc)[0];
  if(rp){const y=run(p,p1,[rp.r,...rp.pv],m,u,rp.sc),r=y.mate||y.d.v>=180?res(p,y,u):'';if(y.d.v>-80||y.mate&&y.sc>0)add(92,`${at(p,s)}は当たったままですが、${J(y.names.slice(0,1))}と取る余裕は相手にありません。取れば${J(y.names.slice(1))||'反撃'}${r||'と攻め合えます'}。`,`${at(p,s)}が取られそうです。ただ、逃げる前に、それより先に決まる攻めがないかを見ます。`);}}
 // 玉の逃げ道
 if(ek>=0&&(chk&&YM.esc(p1,o).length<=2||D.nx?.sc>31000||bs>31000)){const a=YM.esc(p,o),b=YM.esc(p1,o),gone=a.filter(s=>!b.includes(s));if(gone.length&&a.length<=5)add(chk&&!b.length?83:66,b.length?`相手玉の逃げ道は${b.slice(0,3).map(S).join('・')}だけになります（${gone.slice(0,3).map(S).join('・')}がふさがりました）。`:'相手玉の逃げ道がなくなります。',`相手玉が逃げられるのは${a.map(S).join('・')}だけです。そこを先に押さえられないか考えます。`);}
 // 数の勝負
 if(!DROP(m)&&t!=8&&(cap||PRO(m))){const mine=p.attackers(to,u).length,his=p.attackers(to,o).length;if(mine>his&&his>0)add(60,`${S(to)}の地点は、こちらの利きが${mine}枚、相手の守りが${his}枚です。数で勝っているので攻め込めます。`,`${S(to)}の地点の利きを数えてみてください。`);else if(!his&&cap)add(58,`${at(p,to)}には、守りの駒が利いていません。`);}
 // 相手の狙いを消す
 const th=D.thr;if(th&&!p.check()&&wp(th.sc)-wp(-D.A[0].sc)>.1){const np=p.clone();np.s^=1;const y=run(p,np,th.pv,null,u,-th.sc,true,7),r=y.sc<-31000||y.d.v<=-180||made(p,y.pos,o)?res(p,y,u):'';const r0=D.R.find(x=>x.r==th.m),stop=!RL.has(th.m)||r0&&r0.sc>bs+80||!r0;if(y.names.length&&r&&stop&&!chk&&!still.length&&!cap)add(78,`何もしないと、${J(y.names)}${r}。${nm}はこの筋を防いでいます。`,`相手の次の狙いは${y.names[0]}です。これを消しながら得をする手を探します。`);}
 // 狙い（相手が何もしなければ）
 let aim='';if(!chk&&D.nx&&D.nx.pv.length){const np=p1.clone();np.s^=1;const y=run(p,np,D.nx.pv,null,u,D.nx.sc),r=y.mate||y.d.v>=80||made(p,y.pos,u)?y.d.v<0&&!y.mate?`と進んで${made(p,y.pos,u)}ができます`:res(p,y,u):'';if(r&&(D.nx.sc>31000||y.n<=3&&y.d.v>-80&&wp(D.nx.sc)-wp(bs)>.05))aim={s:`放っておくと、${J(y.names)}${r}。`,f:y.names[0],r:D.nx.sc>31000?'詰みまで続きます':y.d.v>=80?matText(y.d)+'になります':'攻めがつながります'};}
 if(!e.length&&!aim&&bs<20000){const pv=[m,...best.pv.length?[best.r,...best.pv]:[]];let q=p,pr=prev,n=[];for(let i=0;i<Math.min(7,pv.length);i++){if(!q.piece(pv[i]))break;if(i%2==0&&i)n.push(mname(q,pv[i],pr));pr=pv[i];q=q.play(pv[i]);}if(n.length>1)e.push({w:20,s:`${nm}のあとは、${n.slice(0,3).join('、')}と続ける組み立てです。`});if(n.length&&!h.length)h.push({w:20,s:`この先で${n[0]}と指したい局面です。その前に入れておきたい1手を考えます。`});}
 // 相手の応手ごとの読み。続きと結果が同じ応手はまとめる
 const V=[],done=new Set(),tg=fk?fk.sq.filter(s=>T(p1.b[s])!=8):[];const kind=r=>{const a=FR(r),b=TO(r);if(b==to)return'取る';if(DROP(r))return chk?'合駒する':'受ける';const x=T(p1.b[a]);if(p1.b[b]&&hg.includes(b))return`${NM(T(p1.b[b]))}を取る`;if(x==8)return'玉が逃げる';if(tg.includes(a)||YM.hung(p1,o).includes(a))return`${NM(x)}が逃げる`;return p1.b[b]?`${NM(T(p1.b[b]))}を取る`:chk?'合駒する':'';};
 const vline=x=>{if(!x||done.has(x.r)||V.length>=3)return;if(!DROP(x.r)&&!PRO(x.r)&&V.some(v=>(v.r&0x3fff)==(x.r&0x3fff)))return;done.add(x.r);const y=run(p,p1,[x.r,...x.pv],m,u,x.sc),r=resG(p,y,u),a=y.names[0],b=J(y.names.slice(1)),same=V.find(v=>v.b==b&&v.res==r);if(same){if(same.also.length<2)same.also.push(a);return;}V.push({r:x.r,k:kind(x.r),a,b,res:r,also:[],w:win(x.sc),line:[m,x.r,...x.pv].slice(0,y.n+1)});};
 for(const x of cr)if(V.length<1)vline(x);vline(top);for(const x of D.R.slice(0,4))if(wp(x.sc)-wp(bs)<.25)vline(x);for(const x of cr)vline(x);
 // 指したくなる別の手
 const W=[];for(const a of D.A){if(a.m==m||wp(bs)-wp(a.sc)<.05)continue;const x=YM.alt(p,m,prev,a,th);if(x)W.push(x);}
 W.sort((a,b)=>b.k-a.k);e.sort((a,b)=>b.w-a.w);h.sort((a,b)=>b.w-a.w);
 const h2=`使うのは${DROP(m)?`持ち駒の${NM(t)}`:`${at(p,f)}`}です。${cr.length&&cr[0].sc>=bs-60&&seeV(p1,to,o)>250?'取られる場所に進めて、取った後の形を狙います。':fk?'2つの駒に同時に当てます。':chk?'王手になります。':aim?`指した後に ${aim.f} を狙います。`:''}`;
 return{nm,m,eye:uniq(e.map(x=>x.s)).slice(0,2),aim:aim?aim.s:'',V:V.map(v=>({k:v.k,a:v.a,b:v.b,res:v.res,also:v.also,line:v.line})),W:W.slice(0,1).map(x=>x.s),h1:h[0]?.s||(aim?`${aim.f} が入れば${aim.r}。今すぐできなくても、1手かければ実現します。そのための1手を探します。`:V[0]&&V[0].b?`相手が${V[0].a}と応じたときに、${V[0].b.split(' ')[0]}が決まる形を探します。`:''),h2};};
})();
const ymHtml=(Y,o={})=>!Y?'':`<div class="ym">${Y.eye.length||Y.aim?`<div><h3>ここがポイント</h3>${Y.eye.map(x=>`<p>${x}</p>`).join('')}${Y.aim?`<p>${Y.aim}</p>`:''}</div>`:''}${Y.V.length?`<div><h3>相手がこう来たら</h3><dl>${Y.V.map(v=>`<dt><b>${v.a}</b>${v.also.length?`<small>${v.also.join('・')} も同じ</small>`:v.k?`<small>${v.k}</small>`:''}</dt><dd>${v.b}${v.b?'':'　'}${v.res}。</dd>`).join('')}</dl></div>`:''}${!o.noalt&&Y.W.length?`<div><h3>ほかの手だと</h3>${Y.W.map(x=>`<p>${x}</p>`).join('')}</div>`:''}</div>`;
if(typeof module!='undefined')module.exports={YM,deepFacts,ymHtml};
