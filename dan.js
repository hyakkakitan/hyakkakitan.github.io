// 段位の基準。将棋倶楽部24のレーティング付き棋譜898局（R50〜2999, 帯ごとに約60人）を、このアプリのエンジンで解析した実測値に直線を当てはめたもの
// R=24の点数の中心, ls=平均損失(勝率), top=最善手との一致率, b10=勝率を10%以上落とす手の割合, n=強いAI相手に勝率7〜93%で指せた自分の手数
const DAN=[
 {t:'4級以下',lo:-9e9,R:100,ls:.0250,top:.340,b10:.046,n:23,d:'相手の狙いに気づかず、駒を取られたり成り込まれたりして形勢を損ねます。まず「相手の次の手」を見る段階です。'},
 {t:'3級',lo:200,R:300,ls:.0244,top:.347,b10:.044,n:24,d:'駒の損得はわかりますが、交換の損と成り込みの見落としがまだ多めです。簡単な3手詰めが考えれば解ける頃です。'},
 {t:'2級',lo:400,R:520,ls:.0237,top:.354,b10:.042,n:25,d:'得意な形ができ、多くの手に理由を持てます。中盤の駒の交換で損をしやすいのが課題です。'},
 {t:'1級',lo:650,R:770,ls:.0230,top:.363,b10:.040,n:26,d:'成り込みを許す失敗が減ってきます。両取りの見落としと、相手の狙いの見落としが次の壁です。'},
 {t:'初段',lo:900,R:1070,ls:.0221,top:.373,b10:.038,n:27,d:'定跡をある程度知り、駒損の失敗が級位者より目に見えて減ります。受けに回ったときに崩れやすいのが特徴です。'},
 {t:'二段',lo:1250,R:1420,ls:.0211,top:.385,b10:.035,n:28,d:'短い詰みはほぼ逃しません。大きな失敗は減りますが、相手の狙いの見落としはまだ残ります。'},
 {t:'三段',lo:1600,R:1770,ls:.0201,top:.397,b10:.032,n:30,d:'受けが安定し、はっきりした悪手が少なくなります。失敗は「取れる駒を逃す」など、より細かいものに移ります。'},
 {t:'四段',lo:1950,R:2120,ls:.0191,top:.409,b10:.029,n:31,d:'相手の狙いの見落としが、級位者の約半分になります。不利になっても長く粘れます。'},
 {t:'五段',lo:2300,R:2450,ls:.0181,top:.420,b10:.026,n:33,d:'中盤の損が目立って少なく、互角のまま長く戦えます。都道府県の大会で上位に入る人が多い層です。'},
 {t:'六段以上',lo:2600,R:2800,ls:.0171,top:.431,b10:.023,n:34,d:'序盤・中盤の損が全体で最も小さい層です。全国大会で戦える強さです。'}];
const danOf=R=>{let k=0;DAN.forEach((d,i)=>{if(R>=d.lo)k=i;});return k;};
// 1局の数字 {n手数, ls平均損失, top一致率, test測定局か}
function danEst(gs){gs=gs.filter(g=>g.n>=5);if(!gs.length)return null;const pool=a=>{const n=a.reduce((s,g)=>s+g.n,0);return{k:a.length,n,ls:a.reduce((s,g)=>s+g.ls*g.n,0)/n,top:a.reduce((s,g)=>s+g.top*g.n,0)/n,sv:a.reduce((s,g)=>s+Math.min(60,g.n),0)/a.length};};
 const part=(a,test)=>{if(!a.length)return null;const p=pool(a);/* 読む量の差(.94)と、互角の相手だと損失が増える分(1.32)を補正 */const ls=p.ls/(test?.94:.94*1.32),top=p.top/(test?1:1.06);const raw=test?-76166*ls+1866*top+126.5*p.sv-1203:-197186*ls+3927*top+4127;const se=(test?[930,790,670,610,560,530,505,485,470,460]:[1071,900,786,735,695,660,630,605,583,565])[Math.min(9,p.k-1)]*(p.k>10?Math.sqrt(10/Math.min(30,p.k))**.6:1);return{p,ls,top,raw:Math.max(-300,Math.min(3300,raw)),se};};
 const A=part(gs.filter(g=>g.test),1),B=part(gs.filter(g=>!g.test),0);let w=1/870**2,s=1500*w;for(const x of[A,B])if(x){const v=1/x.se**2;w+=v;s+=x.raw*v;}const R=s/w,se=Math.sqrt(1/w);return{R,se,i:danOf(R),lo:danOf(R-se),hi:danOf(R+se),A,B,k:gs.length};}
if(typeof module!='undefined')module.exports={DAN,danOf,danEst};
