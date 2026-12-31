// 特徴のレーダーチャートと、次の段位までの課題。a+b*R は人間898局の実測に当てはめた直線、sd は12局分をまとめたときのばらつき
// c: 互角の相手と指すと数字が悪くなる分の補正, dir: 小さいほど良い=1, 大きいほど良い=-1
const AX=[
 {k:'op',t:'序盤',a:.01509,b:-2.13e-6,sd:.00277,c:1.27,dir:1,u:'1手の平均損失',f:v=>(v*100).toFixed(1)+'%'},
 {k:'mid',t:'中盤',a:.03148,b:-4.71e-6,sd:.00473,c:1.17,dir:1,u:'1手の平均損失',f:v=>(v*100).toFixed(1)+'%'},
 {k:'end',t:'終盤',a:.03758,b:-3.40e-6,sd:.0182,c:1.24,dir:1,u:'1手の平均損失',f:v=>(v*100).toFixed(1)+'%'},
 {k:'df',t:'危険の察知',a:.02960,b:-6.34e-6,sd:.00953,c:1.25,dir:1,u:'100手あたりの見落とし',f:v=>(v*100).toFixed(1)+'回'},
 {k:'mat',t:'駒の損得',a:.01181,b:-1.74e-6,sd:.00544,c:3.4,dir:1,u:'100手あたりの損得の失敗',f:v=>(v*100).toFixed(1)+'回'},
 {k:'top',t:'最善手',a:.33714,b:3.351e-5,sd:.04239,c:1.06,dir:-1,u:'最善手との一致率',f:v=>Math.round(v*100)+'%'},
 {k:'b10',t:'安定感',a:.04726,b:-8.90e-6,sd:.01252,c:2,dir:1,u:'100手あたりの大きなミス',f:v=>(v*100).toFixed(1)+'回'}];
const TDEF=['threat','promo','matein','king','left','line','fork'],TMAT=['trade','hang','gain','forkmiss'];
const axRef=(x,R)=>x.a+x.b*R,axScore=(x,v)=>Math.max(6,Math.min(98,50+20*x.dir*(axRef(x,1500)-v)/x.sd));
// games: 解析済みの対局。手数の少ない軸は平均に寄せて、偶然の片寄りを抑える
function profile(games){const gs=games.filter(g=>g.done&&g.sum&&g.sum.n>=5&&!g.help).slice(-20);if(!gs.length)return null;const s={},n={};const add=(k,v,d,c)=>{s[k]=(s[k]||0)+v/c;n[k]=(n[k]||0)+d;};const tags={};
 for(const g of gs){const c=x=>g.test==1?(x.u=='1手の平均損失'?.94:1):x.c,S=g.sum,bad=(S.bad||[]).filter(b=>b[1]>=.1);['op','mid','end'].forEach((k,i)=>add(k,S.ph[i][0],S.ph[i][1],c(AX[i])));add('df',bad.filter(b=>TDEF.includes(b[2])).length,S.n,c(AX[3]));add('mat',bad.filter(b=>TMAT.includes(b[2])).length,S.n,c(AX[4]));if(S.top!=null)add('top',S.top*S.n,S.n,c(AX[5]));add('b10',bad.length,S.n,c(AX[6]));for(const b of S.bad||[])tags[b[2]]=(tags[b[2]]||0)+b[1];}
 return{k:gs.length,tags,ax:AX.map(x=>{const N=n[x.k]||0,raw=N?s[x.k]/N:null,m=(s[x.k]||0)+axRef(x,1500)*30,v=m/(N+30);return{x,N,raw,v,ok:N>=15,sc:axScore(x,v)};})};}
function radarSvg(P,R2,t1,t2){const W=360,H=318,cx=180,cy=160,r=104,n=AX.length,pt=(i,q)=>{const a=-Math.PI/2+2*Math.PI*i/n;return[cx+r*q*Math.cos(a),cy+r*q*Math.sin(a)];},poly=q=>AX.map((_,i)=>pt(i,typeof q=='function'?q(i):q).map(v=>v.toFixed(1)).join(' ')).join('L');
 return`<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:460px;height:auto;display:block;margin:0 auto" role="img" aria-label="${P.ax.map(a=>a.x.t+(a.ok?Math.round(a.sc):'測定前')).join('、')}">${[.25,.5,.75,1].map(q=>`<path d="M${poly(q)}Z" fill="none" style="stroke:var(--line)" stroke-width="${q==1?1.5:1}"/>`).join('')}${AX.map((_,i)=>{const[x,y]=pt(i,1);return`<path d="M${cx} ${cy}L${x} ${y}" style="stroke:var(--line)"/>`;}).join('')}
<path d="M${poly(i=>axScore(AX[i],axRef(AX[i],R2))/100)}Z" fill="none" style="stroke:var(--good)" stroke-width="2" stroke-dasharray="6 4"/><path d="M${poly(i=>P.ax[i].sc/100)}Z" style="fill:var(--act);stroke:var(--act)" fill-opacity=".22" stroke-width="2.5" stroke-linejoin="round"/>
${P.ax.map((a,i)=>{const[x,y]=pt(i,a.sc/100);return`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" style="fill:${a.ok?'var(--act)':'var(--bg)'};stroke:var(--act)" stroke-width="2"/>`;}).join('')}
${P.ax.map((a,i)=>{const[x,y]=pt(i,1.17),c=Math.cos(-Math.PI/2+2*Math.PI*i/n),an=Math.abs(c)<.2?'middle':c>0?'start':'end',dx=an=='start'?-8:an=='end'?8:0;return`<text x="${(x+dx).toFixed(1)}" y="${(y-2).toFixed(1)}" text-anchor="${an}" font-size="14" font-weight="700" style="fill:var(--ink)">${a.x.t}<tspan x="${(x+dx).toFixed(1)}" dy="16" font-size="14" style="fill:${a.ok?'var(--act)':'var(--sub)'}">${a.ok?Math.round(a.sc):'測定前'}</tspan></text>`;}).join('')}</svg><p class="sub" style="display:flex;gap:6px 18px;justify-content:center;flex-wrap:wrap"><span><b style="color:var(--act)">━</b> ${t1}</span><span><b style="color:var(--good)">┅</b> ${t2}</span></p>`;}
const HOW={
 op:{w:'駒がぶつかる前の組み方と、仕掛けの準備の正確さです。',d:['使う戦法を先手1つ、後手1つに絞る','その定跡を「指して覚える」で、間違い1回以内まで繰り返す'],b:['go','drill','定跡を練習する']},
 mid:{w:'実測では、段位の差がいちばんはっきり出たのが中盤です。',d:['駒がぶつかったら「取る・取らせる・支える」の3つを必ず比べる','取り合いは、駒が取り返される所まで読んでから指す'],b:['drill','tac','次の一手を解く']},
 end:{w:'寄せ合いの正確さです。ここは段位による差が小さく、1回のミスの影響が大きい所です。',d:['自玉と相手玉が「あと何手で詰むか」を毎回数える','3手詰めを速く、5手詰めを確実に解く'],b:['drill','mate','詰みを解く']},
 df:{w:'相手の狙いや成り込みの見落としです。級位者から四段までの間に、約半分に減ります。',d:['相手が指したら、まず「次に何をされるか」を1つ言葉にする','指す直前に、取られる駒と成り込まれる場所を見る'],b:['drill','my','自分の悪手を指し直す']},
 mat:{w:'駒を渡しすぎたり、取れる駒を見逃したりする失敗です。',d:['交換の前に「何を渡して何をもらうか」を数える','取れる駒があるときは、必ず最初にその手を読む'],b:['drill','tac','次の一手を解く']},
 top:{w:'良い手の候補を思いつく力です。候補が増えると、最善手に届きやすくなります。',d:['1手につき候補を2つ出し、比べてから指す','感想戦で「最善手はなぜ良いか」を声に出して説明する'],b:['go','review','感想戦を見る']},
 b10:{w:'勝率を10%以上落とす手の少なさです。段位が上がるほど着実に減ります。',d:['形勢が動いた直後ほど、いつもより時間を使う','指す直前に「この手でいちばん困る返し」を1つだけ探す'],b:['drill','my','自分の悪手を指し直す']}};
// 次の段位の平均との差が大きい順に課題を並べる
function goals(P,R2){return P.ax.filter(a=>a.ok).map(a=>({a,ref:axRef(a.x,R2),gap:a.x.dir*(a.v-axRef(a.x,R2))/a.x.sd})).sort((p,q)=>q.gap-p.gap);}
if(typeof module!='undefined')module.exports={AX,profile,goals,axRef};
