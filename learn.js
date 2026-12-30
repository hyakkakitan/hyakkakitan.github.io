// 対局からの学習。解析済みの棋譜から「その手を指したあと、形勢がどうなったか」を局面ごとに覚え、次の対局で使う
if(typeof module!='undefined')Object.assign(globalThis,require('./core.js'),require('./style.js'),require('./senpo.js'));
const lkey=p=>p.sfen().replace(/ \d+$/,'');
const LPLY=50;
// i手目の局面を、c番の側から見た勝率
const lwp=(g,i,c)=>{const a=g.an?.[i]?.[0];return a?((i&1)==c?wp(a[1]):1-wp(a[1])):null;};
// i手目で失った勝率
const lloss=(g,i)=>{const a=g.an?.[i],b=g.an?.[i+1];if(!a?.[0])return null;if(a[0][0]==g.mv[i])return 0;if(!b)return null;return Math.max(0,wp(a[0][1])-(b[0]?wp(-b[0][1]):1));};
// fix: 失敗した局面と、解析で見つけた正しい手。trap: 相手番の局面で、その人がどれだけ間違えたか（新しい対局ほど重い）
function lbuild(games){const fix=new Map(),trap=new Map(),seen=new Set();let n=0;for(const g of games){if(!g.done||!g.an?.length||g.re)continue;let p=Pos.sfen(START);n++;for(let i=0;i<Math.min(LPLY,g.mv.length);i++){const k=lkey(p),l=i>=(g.from||0)?lloss(g,i):null;if(l!=null){seen.add(k);const best=g.an[i][0];
   if(l>=.04)fix.set(k,{m:best[0],l,was:g.mv[i]});
   if((i&1)==g.me&&g.src!='pvp'){const e=trap.get(k)||{n:0,l:0};e.l=e.n?e.l*.35+l*.65:l;e.n++;trap.set(k,e);}}
  p=p.play(g.mv[i]);}}return{fix,trap,n,pos:seen.size};}
// 今の局面で覚えていること。fix=前に失敗した局面の直した手、go=相手が間違えやすい局面へ進む手
function lknown(B,p,legal){const f=B.fix.get(lkey(p)),go=[];for(const m of legal){const e=B.trap.get(lkey(p.play(m)));if(e&&e.l>=.06)go.push({m,l:e.l,n:e.n});}go.sort((a,b)=>b.l-a.l);return{fix:f&&legal.includes(f.m)?f:null,go};}
// 戦法ごとの、ユーザーに対する成績
const BKR=Object.fromEntries(Object.entries(BKN).map(([k,v])=>[v,k]));
function lbkOf(g){if(g.bk)return g.bk;if(g.bk0===undefined){const t=senpo(g.mv.slice(0,60)).find(x=>x.c!=g.me&&BKR[x.n]);Object.defineProperty(g,'bk0',{value:t?BKR[t.n]:null,enumerable:false});}return g.bk0;}
function lstat(games){const S={};for(const g of games){if(g.src!='ai'||g.nostat||g.test||!g.res)continue;const k=lbkOf(g);if(!k)continue;const o=S[k]=S[k]||{n:0,w:0,s:0};const a=g.me^1,w=lwp(g,Math.min(40,g.mv.length-1),a);o.n++;if(g.res<0)o.w++;o.s+=.6*(g.res<0?1:0)+.4*(w??.5);}return S;}
// 戦法選び。勝てている戦法は続け、負けた戦法は間をあける。試していない戦法も混ぜる
function lpick(ch,games,rnd=Math.random){const L=STYLE[ch]?.bk||[];if(!L.length)return'';const S=lstat(games.slice(-80)),H=games.filter(g=>g.src=='ai'&&!g.nostat&&!g.test&&g.res&&lbkOf(g)).slice(-4).reverse();const w=L.map(k=>{const o=S[k],m=o?(o.s+.75)/(o.n+1.5):.5;let x=Math.exp(4*(m-.5));const i=H.findIndex(g=>lbkOf(g)==k);if(i==0)x*=H[0].res<0?(H.length>2&&H.slice(0,3).every(g=>lbkOf(g)==k)?0:1.6):.05;else if(i>0)x*=H[i].res<0?1:.4;return x;});let x=rnd()*w.reduce((a,b)=>a+b,0);for(let i=0;i<L.length;i++)if((x-=w[i])<0)return L[i];return L[0];}
// この対局からAIが覚えたこと
function lnote(g){const c=g.me^1;let p=Pos.sfen(START),pr=null,b=null,u=null;for(let i=0;i<Math.min(LPLY,g.mv.length);i++){const m=g.mv[i],l=i>=(g.from||0)?lloss(g,i):null;if(l!=null){if((i&1)==c){if(l>=.04&&(!b||l>b.l))b={i,l,nm:mname(p,m,pr),to:mname(p,g.an[i][0][0],pr)};}else if(l>=.06&&(!u||l>u.l))u={i,l,nm:mname(p,m,pr),af:pr!=null&&i?i:0};}pr=m;p=p.play(m);}return{b,u};}
if(typeof module!='undefined')module.exports={lbuild,lknown,lpick,lstat,lnote,lkey};
