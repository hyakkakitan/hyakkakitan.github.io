// キャラクターの棋風。候補手はレベル相応の選び方で出し、その中から棋風に合う手を選ぶ
if(typeof module!='undefined')Object.assign(globalThis,require('./core.js'));
const STYLE={
 a:{o:-.6,n:'受けの振り飛車',d:'四間飛車・三間飛車・向かい飛車などを使い分け、美濃囲いや穴熊に組みます。攻めを受け止めて、反撃をねらうのが得意です。',g:'固い玉の攻め方と、攻めを切らさない力の稽古になります。',bk:['shiken','sanken','mukai','shikenana','kakko','sankenana','ukenaka','tateishi','fujii','yonsan','kaze','tsuno'],w:{def:1.2,king:1.3,ret:.3,dnear:1.3,big:.5,trade:-.3,sac:-.9,chk:-.4,near:-.4,adv:-.2}},
 s:{o:-.5,n:'鋭い速攻',d:'棒銀・早繰り銀・右四間飛車などを使い分け、早くから攻めます。切れ味のよい寄せが持ち味です。',g:'相手のねらいを察知して、正しく受ける力の稽古になります。',bk:['bou','haya','migi','koshi','sode','ureshino','suzume','kani','ikken','genbou'],w:{chk:.9,near:1,adv:.7,att:1,kn:.7,sac:.2,def:-.5,ret:-.7,dnear:-.4,king:-.1}},
 c:{n:'重厚な居飛車',d:'矢倉・雁木・居飛車穴熊・右玉などを使い分け、手厚く押さえ込みます。無理をせず、少しずつ良くする本格派です。',g:'駒組みと、じっくりした中盤の戦い方の稽古になります。',bk:['yagura','sugar','gangi','ibiana','hidari','migigyoku','koshi','chika','yagnaka','san7'],w:{thick:1.3,def:.6,king:.6,trade:-.5,sac:-1.1,att:.4,chk:-.4,ret:.1,dnear:.5,adv:-.2}},
 m:{o:-.4,n:'豪快なさばき',d:'中飛車・石田流・角交換四間飛車などを使い分け、大駒を交換して一気に攻め合います。激しい乱戦が大好きです。',g:'駒の損得の計算と、終盤の速度勝負の稽古になります。',bk:['naka','ishida','gokigen','kakko','nakaana','honishida','mukai','hashi','toma','youdou','gennaka'],w:{trade:1.2,cap:.6,big:.8,drop:.6,sac:.6,adv:.6,chk:.5,near:.4,def:-.5,ret:-.6,dnear:-.4}}};
const kdist=(a,b)=>Math.max(Math.abs((a/9|0)-(b/9|0)),Math.abs(a%9-b%9));
function mvFeat(p,m,ply=99){const u=p.s,q=p.play(m),to=TO(m),t=p.piece(m),b=base(t),cap=p.b[to],ek=q.king(u^1),mk=p.king(u),r=rk(u,to),D=DROP(m),fr=FR(m),f={};
 f.chk=q.check()?1:0;f.near=b==8?0:Math.max(0,3-kdist(to,ek))/2;f.adv=r<3&&b!=8?1:0;f.drop=D?1:0;f.cap=cap?Math.min(1,VAL[T(cap)]/900):0;f.trade=cap&&base(T(cap))==b&&b>1?1:cap&&b>3&&base(T(cap))>3?.6:0;
 let att=0;for(const s of q.reach(to)){const x=q.b[s];if(x&&C(x)!=u&&T(x)!=8&&VAL[T(x)]>VAL[q.b[to]&15]+60)att=1;}f.att=att;
 f.def=0;if((b==4||b==7)&&!D&&r>3){const d=kdist(fr,mk)-kdist(to,mk);f.def=d>0?1:d<0?-.6:0;}f.dnear=D&&b!=1&&kdist(to,mk)<=2&&r>4?1:0;f.king=b==8&&ply<60&&!p.check()?(kingBad(p,m)?-1.5:Math.abs((to/9|0)-4)>Math.abs((fr/9|0)-4)?1:-.3):0;
 f.ret=!D&&b!=8&&r>rk(u,fr)?1:0;f.big=(b==5||b==6)&&!D?1:0;f.kn=b==3&&!D?1:0;f.thick=(b==1||b==4||b==7)&&!D&&r>=3&&r<=5&&Math.abs((to/9|0)-4)<=2&&q.attackers(to,u).length>0?1:0;
 const o=q.attackers(to,u^1);f.sac=o.length&&VAL[q.b[to]&15]>(cap?VAL[T(cap)]:0)+150&&(!q.attackers(to,u).length||VAL[base(T(q.b[o[0]]))]<VAL[q.b[to]&15]-150)?1:0;return f;}
// c: [[手,評価],...]（レベル相応に選ばれた候補） 返り値は選んだ候補の番号
function styleSel(p,cs,ch,ply,K=2.2,rnd=Math.random){const w=STYLE[ch]?.w;if(!w||cs.length<2)return 0;const best=Math.max(...cs.map(c=>c[1]));let bi=0,bv=-1e9;cs.forEach(([m,sc],i)=>{if(best>20000&&sc<20000)return;let v=-(best-sc)/110+rnd()*.35;const f=mvFeat(p,m,ply);for(const k in w)v+=K*w[k]*f[k];if(v>bv){bv=v;bi=i;}});return bi;}
// ユーザーの棋風を測る: 1局・片方の手から5つの値を出す
function sideStyle(mv,c,from=0){let p=Pos.sfen(START),n=0,war=null,kin=0,solid=null;const f={};const N=mv.length,mid=Math.min(40,N-1);
 for(let i=0;i<N;i++){const m=mv[i],to=TO(m),cap=p.b[to];if(war==null&&cap&&![1,5].includes(base(T(cap))))war=i;
  if(i==mid||i==mid-1){const k=p.king(c);if(k>=0&&p.s==c){let g=0;for(let s=0;s<81;s++){const x=p.b[s];if(x&&C(x)==c&&[4,7].includes(base(T(x)))){const d=kdist(s,k);g+=d<=1?1:d==2?.5:0;}}solid=g+Math.abs((k/9|0)-4)*.4;}}
  if(p.s==c&&i>=Math.max(from,14)&&i<100){const x=mvFeat(p,m,i);for(const k in x)f[k]=(f[k]||0)+x[k];n++;}p=p.play(m);}
 if(n<8)return null;const r=k=>(f[k]||0)/n;
 return{n,atk:r('near')+r('adv')*.6+r('att')*.6+r('chk')*.6-r('def')*.8-r('dnear')*.8-r('ret')*.6,war:from?null:Math.log(war??N),sol:from?null:solid,sab:r('trade')+r('big')*.5,dar:r('sac')};}
// 人間の対局4084局（将棋倶楽部24）の平均と標準偏差。勝った側・負けた側で値が違うので分けて比べる [負け,勝ち]
const SBASE={atk:[[0.1045,0.1686],[0.3516,0.2467]],war:[[3.7371,0.3253],[3.7371,0.3253]],sol:[[2.7892,0.6355],[2.8566,0.5225]],sab:[[0.1604,0.066],[0.1834,0.078]],dar:[[0.0284,0.035],[0.0457,0.0423]]};
// 同じ方法で測った4人の棋風（人間平均からの差）
const SCH={a:[-1.16,.39,1.14,-.26,-.31],s:[1.34,-.29,-1.02,.07,.37],c:[-.16,.29,-.02,-.73,-.18],m:[.62,-.07,-.34,.9,.3]};
const SAX=[['atk','受け','攻め'],['war','早い仕掛け','じっくり'],['sol','玉が薄い','玉が固い'],['sab','押さえ込み','さばき'],['dar','堅実','踏み込み']];
// gs: [{w:1/0, sf:sideStyleの値}] → 各軸の平均と確かさ
function styleOf(gs){if(gs.length<5)return null;const ax=SAX.map(([k])=>{const v=gs.filter(g=>g.sf[k]!=null).map(g=>{const[m,s]=SBASE[k][g.w];return Math.max(-3,Math.min(3,(g.sf[k]-m)/s));});if(v.length<5)return{k,z:0,se:1,n:v.length,on:0};const n=v.length,z=v.reduce((a,b)=>a+b,0)/n,sd=Math.sqrt(v.reduce((a,b)=>a+(b-z)**2,0)/n),se=Math.max(.6,sd)/Math.sqrt(n);return{k,z,se,n,on:Math.abs(z)>=.25&&Math.abs(z)>1.3*se?Math.sign(z):0};});
 const[A,W,S,B,D]=ax.map(a=>a.on);const nm=A>0?(W<0?'速攻型':S>0?'固めて攻める型':D>0?'踏み込む攻め型':'攻め将棋'):A<0?(S>0?'堅守の持久型':B>0?'受けてさばく型':'受け将棋'):S<0?(D<0?'身軽な堅実型':B>0?'身軽なさばき型':'身軽な実戦型'):S>0?'堅陣型':B>0?'さばき型':B<0?'押さえ込み型':D<0?'堅実型':D>0?'踏み込み型':W<0?'早仕掛け型':W>0?'じっくり型':'バランス型';
 const d=Object.entries(SCH).map(([c,v])=>[c,Math.sqrt(v.reduce((a,x,i)=>a+(x-ax[i].z)**2,0))]).sort((a,b)=>a[1]-b[1]);return{ax,nm,near:d,n:gs.length};}
const STX={atk:{1:['攻めの手が多めです。','攻めを続けるには、切れないことが大切です。「この攻めが止まったら、次に何があるか」を先に読みましょう。'],'-1':['受けの手が多めです。','受けきったあとの反撃が遅れやすい棋風です。相手の攻めが一段落したら、まず攻めの手を1つ探しましょう。']},
 war:{1:['開戦は遅めで、じっくり組む傾向です。','組み上がったら、攻めのきっかけを自分から作る意識を持ちましょう。'],'-1':['人より早く戦いを始める傾向です。','早い仕掛けは、玉の位置で成否が変わります。仕掛ける前に「反撃されて、王手がかからないか」を確かめましょう。']},
 sol:{1:['玉をしっかり囲っています。','固さを生かして、駒損を恐れずに攻め合うと、棋風の良さが出ます。'],'-1':['玉のまわりの金銀が、人より少なめです。','仕掛ける前に、金か銀をもう1枚だけ玉に近づけましょう。終盤で1手の余裕ができます。']},
 sab:{1:['飛車や角をよく使い、交換も多めです。','さばいたあとは、持ち駒の大駒を先に打ち込めるかが勝負です。'],'-1':['駒の交換は少なめで、押さえ込む傾向です。','相手の大駒を封じる間に、と金作りなどの確実な攻めを用意しましょう。']},
 dar:{1:['駒を渡してでも踏み込む手が多めです。','踏み込む前に「渡した駒で、自玉が詰まないか」を必ず確かめましょう。'],'-1':['駒損になる手を避ける、堅実な指し方です。','終盤だけは、駒の損得より速さです。「駒を捨てて詰みに近づく手」も候補に入れましょう。']}};
const BOOKS={yagura:'7g7f 6g6f 7i6h 6h7g 5g5f 4i5h 6i7h 5h6g 5i6i 6i7i 8h7i 7i6h 7i8h 3i4h 2g2f',bou:'2g2f 3i3h 2f2e 3h2g 2g2f 6i7h 7g7f 2f1e 1g1f 5i6h 7i8h',shiken:'7g7f 6g6f 2h6h 5i4h 4h3h 3h2h 3i3h 7i7h 7h6g 6i5h 1g1f 8h7g 4g4f',naka:'7g7f 5g5f 2h5h 5i4h 4h3h 3h2h 3i3h 7i6h 6h5g 5g4f 1g1f 6i7h',
 sanken:'7g7f 6g6f 8h7g 2h7h 5i4h 4h3h 3h2h 3i3h 6i5h 7i6h 1g1f 6h5g 4g4f',migi:'7g7f 3i4h 4g4f 4h4g 4g5f 2h4h 3g3f 2i3g 6i7h 5i6h 4f4e',gangi:'7g7f 6g6f 7i6h 6i7h 6h6g 4g4f 3i4h 4h4g 4i5h 5i6i 3g3f 2g2f 2f2e',ishida:'7g7f 7f7e 2h7h 5i4h 4h3h 3h2h 3i3h 7h7f 8i7g 6i5h 1g1f'};
Object.assign(BOOKS,{tateishi:'7g7f 6g6f 2h6h 5i4h 6f6e 4h3h 7f7e 3h2h 3i3h 6h6f',fujii:'7g7f 6g6f 2h6h 1g1f 3i3h 7i7h 4g4f 6i5h 3g3f 1f1e',yonsan:'7g7f 6g6f 2h6h 5i4h 4h3h 7f7e 6h7h 3h2h 3i3h',kaze:'7g7f 6g6f 7i6h 6h6g 4g4f 3i4h 4h4g 5i4h 3g3f 2i3g 6i7h 8h9g 2h2i 8i7g',tsuno:'7g7f 6g6f 5g5f 2h5h 7i6h 6h6g 4g4f 3i4h 4h4g 5i4h 4h3h',suzume:'7g7f 6g6f 7i6h 6h7g 1g1f 1f1e 2g2f 6i7h 5i6i 1i1g 2h1h',kani:'7g7f 7i6h 6h7g 5g5f 7g6f 3i4h 4h5g 5g4f 6i7h 5i6h',ikken:'1g1f 1f1e 2h1h 6i7h 5i6h 7i7h',genbou:'2g2f 2f2e 3i3h 3h2g 2g2f 6i7h 7g7f 5i6h',chika:'7g7f 4g4f 3i4h 4h4g 3g3f 2i3g 7i6h 6g6f 6h6g 6i7h 4i4h 5i5h 2g2f 2h2i 8i7g 2i8i',yagnaka:'7g7f 6g6f 7i6h 6h7g 5g5f 4i5h 3i4h 4h5g 5h6g 2h5h 5i6h 6h7i',san7:'7g7f 6g6f 7i6h 6h7g 5g5f 3i4h 4i5h 6i7h 5h6g 3g3f 4h3g 5i6i',hashi:'5g5f 2h5h 9g9f 8h9g 5i4h 4h3h 3h2h 3i3h',toma:'7g7f 1g1f 6g6f 1f1e 2h7h 5i4h 4h3h 7i6h 3i4h 2i1g',youdou:'7g7f 2g2f 6g6f 7i6h 6h6g 2h7h 5i4h 4h3h 3h2h 3i3h',gennaka:'7g7f 5g5f 2h5h 5f5e 3i4h 4h5g 5g5f 5i4h 4h3h',
 mukai:'7g7f 6g6f 8h7g 7i7h 2h8h 7h6g 5i4h 4h3h 3h2h 3i3h 6i5h 8g8f 8f8e 1g1f',shikenana:'7g7f 6g6f 2h6h 5i4h 4h3h 3h2h 1i1h 2h1i 3i2h 4i3i 7i7h 7h6g 8h7g 6i5i 5i4i',sankenana:'7g7f 6g6f 8h7g 2h7h 5i4h 4h3h 3h2h 1i1h 2h1i 3i2h 4i3i 7i6h 6h5g 6i5i',
 kakko:'7g7f 2h6h 5i4h 4h3h 8h2b+ 3h2h 3i3h 7i8h 6i5h 8h7g 9g9f 6h8h 8g8f 8f8e',ukenaka:'7g7f 6g6f 5g5f 2h5h 5i4h 4h3h 3h2h 3i3h 7i6h 6h6g 6i7h 8h7g 1g1f 6g5h',haya:'2g2f 7g7f 3i4h 3g3f 4h3g 3g4f 6i7h 5i6h 2f2e 4f3e 1g1f 8h7g 7i8h',koshi:'7g7f 2g2f 3i4h 4g4f 4h4g 4g5f 6i7h 5i6h 4i5h 2f2e 7i8h 3g3f 2i3g 9g9f',
 sode:'2g2f 7g7f 3i4h 3g3f 2h3h 3f3e 4h3g 6i7h 5i6h 3g3f 1g1f 4i5h',ureshino:'7i6h 8h7i 5g5f 6h5g 2g2f 5g4f 2f2e 4f3e 6i7h 5i6h 3g3f',
 ibiana:'7g7f 5i6h 6h7h 6g6f 8h7g 7h8h 9i9h 8h9i 7i8h 6i7i 4i5h 2g2f 2f2e 3i4h 5h6h',hidari:'7g7f 6g6f 5i6h 7i7h 8h7g 6h7i 7i8h 2g2f 4i5h 3i4h 5g5f 4h5g 2f2e',migigyoku:'7g7f 4g4f 3i4h 4h4g 3g3f 2i3g 6i7h 5i4h 2g2f 4i3h 2h2i 6g6f 7i6h 6h6g 1g1f 9g9f',
 gokigen:'7g7f 5g5f 2h5h 5f5e 5i4h 4h3h 3h2h 3i3h 7i6h 6h5g 1g1f 6i5h 5g5f',nakaana:'7g7f 5g5f 2h5h 5i4h 4h3h 3h2h 1i1h 2h1i 3i2h 4i3i 7i6h 6h5g 6i5i 5i4i',honishida:'7g7f 6g6f 2h7h 5i4h 7f7e 4h3h 7h7f 9g9f 8h9g 8i7g 3h2h 3i3h 7i7h 6i5h 1g1f'});
Object.assign(BOOKS,{aigakari:'2g2f 2f2e 6i7h 2e2d 2h2d 2d2f 4i3h 5i6h 9g9f 7g7f 3g3f 2i3g 7i6h',kakugawari:'7g7f 2g2f 2f2e 6i7h 8h2b+ 7i8h 8h7g 3i3h 4g4f 3h4g 5i6h 4i5h 4g5f 1g1f 9g9f',elmo:'7g7f 2g2f 2f2e 5i6h 6h7h 7i6h 6i7i 3i4h 5g5f 9g9f 3g3f 4h3g 3g4f'});
// 動画投稿者が広めた戦法
Object.assign(BOOKS,{sugar:'7g7f 6g6f 7i6h 6h6g 6i7h 3i4h 5g5f 4g4f 4h4g 8h7i 7i5g 5i6h 4i5h 2g2f 3g3f 2i3g 8i7g 2h2i 2f2e 4f4e',maid:'7i7h 8h7i 5g5f 3i4h 4i5h 2g2f 7i5g 5i6h 6h7i 4h5g 3g3f 2f2e',maidmuk:'7i7h 8g8f 7h8g 8h7i 8f8e 2h8h 5i4h 4h3h 3h2h 3i3h 6i5h 5g5f 8g8f 8f8e',hena:'2g2f 2f2e 7g7f 3i4h 5i6h 6h7h 4i5h 3g3f 9g9f 4g4f 2i3g 4f4e'});
const BKN={sugar:'Sugarシステム',maid:'メイドシステム',maidmuk:'メイド流向かい飛車',hena:'へなちょこ急戦',aigakari:'相掛かり',kakugawari:'角換わり',elmo:'エルモ急戦',tateishi:'立石流四間飛車',fujii:'藤井システム',yonsan:'4→3戦法',kaze:'風車',tsuno:'ツノ銀中飛車',suzume:'雀刺し',kani:'カニカニ銀',ikken:'一間飛車',genbou:'原始棒銀',chika:'地下鉄飛車',yagnaka:'矢倉中飛車',san7:'矢倉3七銀戦法',hashi:'端角中飛車',toma:'トマホーク',youdou:'陽動振り飛車',gennaka:'原始中飛車',yagura:'矢倉',gangi:'雁木',bou:'棒銀',haya:'早繰り銀',koshi:'腰掛け銀',migi:'右四間飛車',sode:'袖飛車',ureshino:'嬉野流',ibiana:'居飛車穴熊',hidari:'左美濃',migigyoku:'右玉',shiken:'四間飛車',shikenana:'四間飛車穴熊',kakko:'角交換四間飛車',sanken:'三間飛車',sankenana:'三間飛車穴熊',ishida:'石田流',honishida:'石田流本組み',naka:'中飛車',gokigen:'ゴキゲン中飛車',ukenaka:'受けの中飛車',nakaana:'中飛車穴熊',mukai:'向かい飛車'};
// 戦法の手順のうち、まだ指していない手。飛車先の歩と銀のように同じ表記が2回出る場合は、回数で区別する。ai=1 なら後手側に直す
const flipM=m=>{const t=80-TO(m),f=FR(m);return t|(f<81?80-f:f)<<7|(m&1<<14);};
function bookMoves(k,ai,mv,lg){const cnt={},own={};for(let i=ai;i<mv.length;i+=2)own[mv[i]]=(own[mv[i]]||0)+1;return BOOKS[k].map(u=>ai?flipM(unusi(u)):unusi(u)).filter(m=>{cnt[m]=(cnt[m]||0)+1;return lg.has(m)&&(own[m]||0)<cnt[m];});}
// 人ごとの得意戦法。i:相手が居飛車のとき f:相手が振り飛車のとき（数字は選ばれやすさ） st:こだわりの強さ（1なら同じ戦法を続けてもかまわない）
const REP={
 akari:{i:{shiken:3,yagura:3,kakugawari:2},f:{bou:3,hidari:2},st:.3},
 youta:{i:{bou:3,naka:3,genbou:2},f:{bou:3,ishida:2},st:.3},
 komari:{i:{shiken:3,mukai:2,sanken:2},f:{mukai:3,sanken:2},st:.2},
 mao:{i:{sanken:3,ishida:2,yonsan:1},f:{sanken:2,mukai:2},st:.3},
 homura:{i:{haya:3,koshi:3,bou:2},f:{migi:3,haya:2},st:.3},
 nagisa:{i:{gokigen:4,ishida:3,kakko:1},f:{ishida:3,mukai:2},st:.3},
 erika:{i:{yagura:3,aigakari:3,gangi:2},f:{hidari:3,ibiana:2},st:.3},
 shion:{i:{kakugawari:4,aigakari:3,koshi:1},f:{elmo:3,ibiana:3},st:.3},
 tokin:{i:{shiken:2,gangi:2,bou:1,naka:1},f:{bou:2,sanken:2},st:.1},
 ayane:{i:{kakugawari:3,yagura:3,gangi:2},f:{ibiana:4,hidari:2},st:.4},
 tatsuomi:{i:{aigakari:4,kakugawari:3,gokigen:2},f:{migi:3,elmo:3},st:.4},
 a:{i:{shiken:5,fujii:2,sanken:2,mukai:1,kakko:1,yonsan:1,shikenana:1},f:{mukai:3,sanken:3,shiken:1},st:.2},
 s:{i:{haya:3,koshi:3,kakugawari:3,migi:2,bou:2,sode:1},f:{migi:4,bou:3,elmo:3,haya:2,hena:3},st:.2},
 c:{i:{yagura:4,kakugawari:3,aigakari:2,gangi:2,san7:2,sugar:2},f:{ibiana:5,hidari:3},st:.2},
 m:{i:{gokigen:4,ishida:3,kakko:2,honishida:2,naka:1,nakaana:1,toma:1},f:{ishida:3,mukai:3,sanken:2,naka:1},st:.2},
 kohaku:{i:{shiken:4,bou:3,genbou:2,naka:2},f:{bou:4,sanken:2},st:.3},
 ritsu:{i:{yagura:4,kakugawari:3,aigakari:2,san7:1},f:{hidari:3,ibiana:2,bou:2},st:.3},
 mio:{i:{sanken:4,shiken:3,ishida:2,mukai:1},f:{sanken:3,mukai:3},st:.4},
 dai:{i:{naka:4,gennaka:3,ishida:2,shiken:1},f:{ishida:3,gennaka:2,mukai:2},st:.4},
 suzu:{i:{haya:4,sode:2,ureshino:2,migi:2},f:{bou:3,migi:3,elmo:2,hena:3},st:.3},
 souta2:{i:{yagura:7,san7:3,suzume:1,yagnaka:1},f:{hidari:4,migi:2,ibiana:1},st:.7},
 nene:{i:{shikenana:4,sankenana:3,nakaana:3},f:{ibiana:5,sankenana:2},st:.6},
 kaito:{i:{sanken:3,tateishi:3,yonsan:2,gokigen:2},f:{mukai:3,sanken:3},st:.3},
 shiori:{i:{gangi:4,yagura:3,sugar:3,migigyoku:2},f:{hidari:4,ibiana:3},st:.4},
 taiga2:{i:{bou:8,genbou:3},f:{bou:8},st:1},
 ayame:{i:{gangi:7,yagura:2},f:{hidari:4,gangi:3},st:.7},
 ren:{i:{kakugawari:4,koshi:3,haya:3,migi:1},f:{migi:4,elmo:3,bou:2},st:.3},
 hinata2:{i:{gokigen:4,kakko:3,hashi:2,toma:2},f:{ishida:3,mukai:3,hashi:1},st:.3},
 yukine:{i:{ukenaka:4,tsuno:3,shiken:2,kaze:1},f:{mukai:3,sanken:2,tsuno:1},st:.4},
 kagari:{i:{ureshino:3,hashi:3,youdou:2,kani:2,gennaka:1},f:{toma:2,hashi:2,migi:2,ishida:2},st:.3},
 chitose:{i:{aigakari:4,kakugawari:3,haya:2},f:{elmo:4,hidari:2,bou:1},st:.4},
 goro2:{i:{migigyoku:7,chika:3,sugar:3,gangi:1},f:{migigyoku:4,hidari:3},st:.8},
 luna:{i:{honishida:5,ishida:4,toma:1},f:{ishida:4,honishida:3,mukai:1},st:.7},
 ibuki:{i:{sode:3,suzume:3,migi:3,ikken:2},f:{migi:4,bou:2,ikken:1},st:.3},
 tenshi:{i:{haya:3,shiken:2,naka:2},f:{migi:3,elmo:2},st:.4},
 koakuma:{i:{naka:3,gennaka:3,kani:2},f:{bou:3,migi:3},st:.3},
 usagi:{i:{sanken:4,shiken:3,naka:1},f:{migi:3,elmo:2},st:.3},
 ryu:{i:{bou:3,haya:3,genbou:2},f:{bou:4,migi:3},st:.3},
 karasu:{i:{kani:4,haya:2,gennaka:2},f:{elmo:3,migi:3},st:.4},
 kurenai:{i:{migi:3,kani:3,haya:2,genbou:2,gennaka:2},f:{migi:4,bou:3,elmo:1},st:.3},
 shizuku:{i:{shiken:4,mukai:3,fujii:2,tsuno:2},f:{mukai:4,shiken:2},st:.4},
 genbu:{i:{ibiana:5,yagura:4,san7:1},f:{ibiana:8},st:.7},
 kitsune:{i:{toma:3,ureshino:3,maid:2,hashi:2,genbou:2,youdou:2,kani:2,suzume:1},f:{toma:3,hashi:2,ikken:2,ureshino:2},st:.2},
 aoi2:{i:{kaze:3,fujii:3,kakko:2,yonsan:2},f:{mukai:3,sanken:2,kaze:1},st:.4},
 ginga:{i:{aigakari:3,kakugawari:3,yagura:3,gangi:2,chika:1},f:{ibiana:4,hidari:3,elmo:2},st:.2},
 ouka:{i:{shiken:3,ukenaka:3,migigyoku:2,fujii:2},f:{mukai:3,ibiana:2,sanken:2},st:.3},
 mirai:{i:{kakugawari:4,aigakari:4,koshi:2,yagura:1},f:{hena:3,elmo:3,hidari:2},st:.3},
 mei:{i:{maid:5,maidmuk:5},f:{maid:4,hidari:1},st:1},
 raijin:{i:{gokigen:4,kakko:3,ishida:3,hashi:1},f:{mukai:4,ishida:3,gokigen:1},st:.3}};
const RFU=new Set('maidmuk shiken naka sanken ishida tateishi fujii yonsan tsuno hashi toma youdou gennaka mukai shikenana sankenana kakko ukenaka gokigen nakaana honishida'.split(' '));
// その側の飛車が左（5筋より左）へ回っているか
function isFuri(p,c){for(let s=0;s<81;s++){const x=p.b[s];if(x&&C(x)==c&&T(x)==6)return(c?8-(s/9|0):s/9|0)>=4;}return false;}
const repTop=(id,f,n=3)=>Object.entries((REP[id]||REP.a)[f?'f':'i']).sort((a,b)=>b[1]-a[1]).slice(0,n).map(x=>BKN[x[0]]);
// 戦法を選ぶ。S: 戦法ごとのあなたとの成績 H: その人の最近の戦法（新しい順の {k,res}）
const TRW={};/* 流行による重み。trend.json から入る */
function repPick(id,furi,S={},H=[],rnd=Math.random){const R=REP[id]||REP.a;if(!['mei','mirai'].includes(id)&&rnd()<.22){const o=Object.entries(R[furi?'f':'i']).sort((a,b)=>b[1]-a[1])[0][0],E=EXB[RFU.has(o)?'r':furi?'f':'i'].filter(k=>!H.some(h=>h.k==k));if(E.length)return E[Math.floor(rnd()*E.length)];}const L=Object.entries(R[furi?'f':'i']),w=L.map(([k,v])=>{const o=S[k],m=o?(o.s+.75)/(o.n+1.5):.5;let x=v*Math.exp(2*(m-.5))*(TRW[k]||1);const i=H.findIndex(h=>h.k==k);if(i>=0&&i<4){const pen=[.12,.35,.6,.8][i];x*=pen+(1-pen)*R.st;}return x;});let x=rnd()*w.reduce((a,b)=>a+b,0);for(let i=0;i<L.length;i++)if((x-=w[i])<0)return L[i][0];return L[0][0];}
// 次の戦法。最近使ったものほど選ばれにくい。used は新しい順の戦法キー
function pickBook(ch,used,rnd=Math.random){const L=STYLE[ch]?.bk||[];if(!L.length)return'';const w=L.map(k=>{const i=used.indexOf(k);return i<0?1:i<4?0:i<7?.15:.5;});let t=w.reduce((a,b)=>a+b,0);if(!t)return L[rnd()*L.length|0];let x=rnd()*t;for(let i=0;i<L.length;i++)if((x-=w[i])<0)return L[i];return L[0];}
for(const k in BOOKS)BOOKS[k]=BOOKS[k].split(' ');
// ---- 序盤の形の決まり
// 玉が自分の飛車の側へ寄る手。右玉・風車・地下鉄飛車のように、それで一つの形になる戦法だけは認める
const KEX=new Set(['migigyoku','kaze','chika']),colOf=(u,s)=>u?8-(s/9|0):s/9|0,rookAt=(p,u)=>{for(let s=0;s<81;s++){const x=p.b[s];if(x&&C(x)==u&&T(x)==6)return s;}return-1;};
function kingBad(p,m){if(DROP(m)||base(p.piece(m))!=8||p.check())return false;const u=p.s,r=rookAt(p,u);if(r<0)return false;const R=colOf(u,r),a=colOf(u,FR(m)),b=colOf(u,TO(m));return Math.abs(b-R)<Math.abs(a-R)&&Math.abs(b-R)<=3;}
// 今の駒の配置から、その戦法にまだ組めるか。振り飛車なら、飛車の通り道が空くかを見る
function bookOk(k,p,ai){const f=isFuri(p,ai);if(!BOOKS[k])return false;if(!RFU.has(k))return!f;if(f)return true;const L=BOOKS[k].map(u=>ai?flipM(unusi(u)):unusi(u)),r=rookAt(p,ai);if(r<0)return false;const i=L.findIndex(m=>!DROP(m)&&FR(m)==r);if(i<0)return false;const t=TO(L[i]),d=Math.sign((t/9|0)-(r/9|0))*9;if(r%9!=t%9)return false;for(let s=r+d;;s+=d){const x=p.b[s];if(x&&(C(x)!=ai||!L.slice(0,i).some(m=>FR(m)==s&&p.b[s])))return false;if(s==t)return true;}}
// 組めなくなった戦法は、今の形から組めるものへ替える
const FALL=['shiken','sanken','mukai','naka','gangi','hidari','koshi','bou'];
function openPlan(k,p,ai,id,f,ply=0){if(k&&(ply>=20||bookOk(k,p,ai)))return k;const R=REP[id]||REP.a,by=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);return[...by(R[f?'f':'i']),...by(R[f?'i':'f']),...FALL].find(x=>!KEX.has(x)&&bookOk(x,p,ai))||k;}
// 戦法の手順から次の候補。玉は飛車を振ってから動かす
const openMoves=(k,p,ai,mv,lg)=>bookMoves(k,ai,mv,lg).filter(m=>KEX.has(k)||!kingBad(p,m));
// レベル相応に選んだ候補 [[手,評価]] から、形をくずす手を外す
function openTrim(p,r,ply,k){if(ply>=44||KEX.has(k)||p.check())return r;const g=r.filter(x=>!kingBad(p,x[0]));return g.length?g:r;}
// 図鑑の戦法も、相手がときどき指してくる
Object.assign(BOOKS,{z0:'7g7f 7i6h 6h7g 2g2f 3i3h 6i7h 3h2g 5g5f 2g2f 2f2e',z1:'7g7f 7i6h 6g6f 5g5f 3i4h 4i5h 6i7h 5i6i 6h7g 8h7i 3g3f 5h6g 7i6h',z2:'2g2f 7g7f 3i4h 4i5h 4g4f 4h4g 6i7h 3g3f 2i3g 5i6h 4f4e',z4:'2g2f 7g7f 3i4h 5g5f 4h5g 6i7h 5f5e 8h5e',z5:'7g7f 7i6h 6g6f 5g5f 3i4h 4i5h 6i7h 5i6i 6h7g 8h7i 3g3f 7i4f 4f3g 3g2f',z6:'7g7f 6g6f 7i6h 6h6g 6i7h 3i4h 4g4f 4h4g 4i5h 5i6i',z7:'2g2f 7g7f 3i4h 4g4f 4h4g 7i7h 5i6h 3g3f 2i3g 6h7i 4i5h 4f4e',z8:'7g7f 4g4f 3i4h 4h4g 5i6h 7i7h 6h7i 4g5f 2h4h 3g3f 2i3g 6i6h',z9:'2g2f 3i4h 6i7h 7i6h 5g5f',z11:'2g2f 2f2e 6i7h 2e2d 2h2d 2d2h 3i3h 3h2g 2g2f',z12:'2g2f 2f2e 6i7h 2e2d 2h2d 2d2f 3i3h P*2d 2f2d',z13:'2g2f 2f2e 6i7h 2e2d 2h2d 2d2f 3i3h 3g3f 3f3e 3h3g 3g4f',z14:'2g2f 2f2e 6i7h 2e2d 2h2d 2d2f 2f5f',z15:'2g2f 2f2e 6i7h 2e2d 2h2d 2d2h 3i3h 4g4f 3h4g 4g3f 3f4e',z16:'2g2f 2f2e 6i7h 2e2d 2h2d 2d2h 3i3h 3h2g 2g3f',z17:'2g2f 7g7f 2f2e 6i7h 8g8f 2e2d 2h2d 8h7g 2d2f',z18:'2g2f 7g7f 2f2e 6i7h 8g8f 2e2d 2h2d 8i7g',z21:'7g7f 7i7h 6i7i',z22:'3i4h 5g5f 4h5g 2g2f 2f2e',z26:'7g7f 2g2f 3i4h 5i6h 6h7h 5g5f 3g3f 9g9f 7i6h 6i7i 4h5g 5g4f 3f3e',z27:'7g7f 2g2f 3i4h 5i6h 6h7h 5g5f 4i5h 9g9f 3g3f 7i6h 6h5g 2f2e 5g4f 3f3e',z28:'7g7f 2g2f 3i4h 5i6h 6h7h 5g5f 4i5h 9g9f 3g3f 4h5g 2f2e 5g4f 3f3e',z29:'7g7f 2g2f 3i4h 5i6h 6h7h 5g5f 4i5h 9g9f 3g3f 7i6h 6h5g 2f2e 4g4f 4f4e',z30:'7g7f 2g2f 3i4h 5i6h 6h7h 5g5f 4i5h 9g9f 3g3f 7i6h 6h5g 2h3h 3f3e',z31:'7g7f 2g2f 3i4h 5i6h 6h7h 5g5f 4i5h 9g9f 2f2e 4h3g 3g2f',z32:'7g7f 2g2f 3i4h 5i6h 7i7h 6h7i 7i8h 3g3f 4i5h 9g9f 2f2e 4g4f 2i3g 4f4e',z33:'7g7f 4g4f 3i4h 5i6h 6h7h 4h4g 4g5f 2h4h 9g9f 3g3f 2i3g 4f4e',z34:'2g2f 3i4h 5g5f 4h5g 5i6h 6h7h 7i6h 8h7i 2f2e 3g3f 5g4f 3f3e',z35:'2g2f 2f2e 7g7f 5i6h 6h7h 3i4h 4i3h 3h2g 2g2f',z36:'7g7f 2g2f 3i4h 5i6h 6h7h 5g5f 4i5h 8h7g 7h8h 2f2e',z39:'7g7f 2g2f 3i4h 5i6h 6h7h 4i5h 3g3f 2h3h',z40:'7g7f 2g2f 3i4h 5i6h 6h7h 4i5h 5g5f 5h5g',z41:'7g7f 2g2f 3i4h 5i6h 6h7h 4i5h 3g3f 2h3h 3f3e',z42:'7g7f 2g2f 2f2e 5i6h 6h7h 7h8h 9i9h 8h9i',z45:'7g7f 6g6f 2h5h 7i6h 5i4h 4h3h 3h2h 3i3h 8h7g 6h6g 6i7h',z46:'7g7f 5g5f 2h5h 5i4h 4h3h 6i5i 3h2h 3i3h',z48:'7g7f 6g6f 2h6h 7i7h 5i4h 4h3h 1g1f 7h6g 3i2h',z51:'7g7f 7f7e 2h7h 6g6f 5i4h 4h3h 3h2h 3i3h 7h7f 7i7h 5g5f 3g3f 8h7i 7i4f 4f3g',z52:'7g7f 7f7e 2h7h 5i4h 7h7f',z53:'7g7f 6g6f 2h7h 8h7g 5i4h 4h3h 3h2h 1g1f 3i3h 1f1e 7i6h 5g5f 6h5g 4g4f 3g3f 2h3i',z54:'7g7f 6g6f 2h7h 8h7g 5i4h 4h3h 3h2h 3i3h 7i6h 5g5f 6h5g 6i5h 4g4f 4f4e 5g4f',z55:'7g7f 6g6f 2h7h 8h7g 1g1f 7i6h 3i3h 5g5f 6h5g 4g4f 3g3f 1f1e 2i3g',z56:'7g7f 6g6f 7f7e 8h7g 2h8h 7i6h 6h6g 6i7h 5i4h 4h3h 8g8f 8h8f',z57:'7g7f 8h7g 2h8h 8i7g',z58:'7g7f 8h6f 2h8h 7i7h 7h7g',z59:'7g7f 8h6f 6i7h 7h7g 7f7e 2h8h',z60:'7g7f 6g6f 2h6h 7i7h 5i4h 7h6g 4h3h 3h2h 3i3h 6g5f 5f4e',z62:'2g2f 7g7f 8h7g 7i8h 6i7h 8h7g 3i3h 4g4f 3h4g 5i6h 3g3f 2i3g 2f2e 2h2i 4i4h',z64:'2g2f 2f2e 6i7h 2e2d 2h2d 2d2h 3i4h 4g4f 4h4g 4g5f'});Object.assign(BKN,{z0:'矢倉棒銀',z1:'森下システム',z2:'米長流急戦矢倉',z4:'阿久津流急戦矢倉',z5:'四手角',z6:'ツノ銀雁木',z7:'居角左美濃急戦',z8:'右四間飛車左美濃',z9:'村田システム',z11:'相掛かり棒銀',z12:'塚田スペシャル',z13:'中原流相掛かり',z14:'中原飛車',z15:'鎖鎌銀',z16:'UFO銀',z17:'横歩取り3三角型空中戦',z18:'横歩取り3三桂戦法',z21:'都成流',z22:'かまいたち戦法',z26:'エルモ囲い急戦',z27:'4六銀左急戦',z28:'4六銀右急戦',z29:'4五歩早仕掛け',z30:'鷺宮定跡',z31:'対振り飛車 棒銀',z32:'左美濃急戦',z33:'対振り飛車 右四間飛車',z34:'鳥刺し',z35:'棒金',z36:'対振り飛車 持久戦',z39:'7二飛亜急戦',z40:'5七金戦法',z41:'加藤流袖飛車',z42:'一直線穴熊',z45:'英ちゃん流中飛車',z46:'平目',z48:'耀龍四間飛車',z51:'楠本式石田流',z52:'菅井流三間飛車',z53:'中田功XP',z54:'真部流',z55:'三間飛車 藤井システム',z56:'メリケン向かい飛車',z57:'鬼殺し向かい飛車',z58:'天彦流向かい飛車',z59:'菜々河流向かい飛車',z60:'玉頭銀',z62:'角換わり ▲4八金・▲2九飛型',z64:'相掛かり腰掛け銀'});Object.assign(BOOKS,{hana1:'2g2f 2f2e 6i7h 9g9f 3i3h 8g8f 7h8g 7g7f 5i6h 4g4f 3h4g 7i7h',hana2:'7g7f 2g2f 5i6h 7i7h 8g8f 7h8g 6h7h 9g9f 3i4h 5g5f 4h5g 6i6h 4i5h 2f2e'});Object.assign(BKN,{hana1:'岩戸金',hana2:'花笠五七銀'});const EXB={"i": ["hana1", "z0", "z1", "z2", "z4", "z5", "z6", "z7", "z8", "z9", "z11", "z12", "z13", "z14", "z15", "z16", "z17", "z18", "z21", "z22", "z62", "z64"], "f": ["hana2", "z26", "z27", "z28", "z29", "z30", "z31", "z32", "z33", "z34", "z35", "z36", "z39", "z40", "z41", "z42"], "r": ["z45", "z46", "z48", "z51", "z52", "z53", "z54", "z55", "z56", "z57", "z58", "z59", "z60"]};for(const k of EXB.r)RFU.add(k);for(const k in BOOKS)if(typeof BOOKS[k]=='string')BOOKS[k]=BOOKS[k].split(' ');
if(typeof module!='undefined')module.exports={STYLE,styleOf,sideStyle,feat:mvFeat,styleSel,BOOKS,BKN,pickBook,bookMoves,REP,RFU,isFuri,repTop,repPick,kingBad,bookOk,openPlan,openMoves,openTrim};
