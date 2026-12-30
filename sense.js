// 将棋センスと大局観。解析結果（2候補と勝率）だけから、1局・片方の手の数字を出す
if(typeof module!='undefined')Object.assign(globalThis,require('./core.js'));
// A(j): j手目を指す前の候補 [[手,評価],...]。返り値は1手ごとの記録 {k:種類, y:結果, x:局面の難しさを表す値}
function senseItems(mv,A,c,from=0){const o=[];let p=Pos.sfen(START);const N=Math.min(mv.length,110);
 const loss=j=>{const a=A(j),b=A(j+1);if(!a?.[0]||!b)return null;if(a[0][0]==mv[j])return 0;return Math.max(0,wp(a[0][1])-(b[0]?wp(-b[0][1]):1));};
 for(let j=0;j<N;j++){const m=mv[j];if(p.s==c&&j>=Math.max(14,from)){const a=A(j),l=loss(j);if(a?.[0]&&a[1]&&l!=null){const q=wp(a[0][1]),b=a[0][0],gap=q-wp(a[1][1]),pc=j?TO(mv[j-1]):-1,rec=j&&pc==TO(b)&&p.b[TO(b)]?1:0,chk=p.check(),L=Math.min(l,.35);
   if(q>.05&&q<.95&&!chk){let h=0;for(const s of[0,1])for(let t=2;t<8;t++)h+=p.h[s][t];const cap=p.b[TO(b)]?1:0,bt=p.piece(b),big=cap&&VAL[T(p.b[TO(b)])]>VAL[bt]?1:0,at=!DROP(b)&&p.attackers(FR(b),c^1).length?1:0;
    const X=[Math.min(h,10)/10,Math.min(gap,.4)*2.5,cap,big,DROP(b)?1:0,at,PRO(b)?1:0,Math.abs(q-.5)*2],push=(k,y)=>o.push({k,y,x:X});
    if(q>.07&&q<.93){if(gap>=.08&&!rec)push('hit',b==m?1:0);
     if(!rec&&b!=m)push('spot',Math.max(Math.abs((TO(b)/9|0)-(TO(m)/9|0)),Math.abs(TO(b)%9-TO(m)%9))<=2||(!DROP(b)&&FR(b)==FR(m))?1:0);
     if(j>14&&!rec){const x=loss(j-1);if(x!=null&&x>=.08)push('pun',l<.03?1:0);}
     if(!cap&&gap<.05&&q>.25&&q<.75)push('calm',L);}
    if(q>=.68)push('lead',L);if(q<=.32)push('hold',L);}}}
  p=p.play(m);}return o;}
// AI同士の対局91局（Lv.6〜13）に当てはめた式。b: [定数, 局面の難しさ8つ, Lvの効き], p: ばらつき, g: 1=率 0=損失
const SCO={hit:{b:[-0.237,-1.082,1.187,0.456,0.887,0.008,0.3,0.33,0.302,0.67],p:1.2,g:1},spot:{b:[-0.198,-0.137,-0.034,-0.496,0.17,-0.003,0.436,-0.302,0.089,0.24],p:1.2,g:1},pun:{b:[-0.391,-0.078,0.866,-0.023,0.492,0.183,0.397,0.155,0.284,0.617],p:1.2,g:1},calm:{b:[-3.871,0.861,3.832,0.0,0.0,0.195,0.032,0.08,0.383,-0.683],p:0.0677,g:0},lead:{b:[-3.094,0.744,0.978,-0.262,-0.594,0.146,-0.303,-0.177,-0.74,-0.686],p:0.1187,g:0},hold:{b:[-2.587,0.769,0.627,-0.728,-0.046,-0.113,-0.055,-0.198,-1.455,-0.532],p:0.0724,g:0}};
const SGR={sen:['hit','spot','pun'],tai:['calm','lead','hold']};
// 同じ難しさの局面をLv.いくつのAIと同じくらい上手に指せているか。x: 総合のLv（ここを出発点にして、証拠の分だけ動かす）
function senseLv(items,ks,x,sd=2.5){let d=0,I=0;const it=items.filter(i=>ks.includes(i.k));for(let r=0;r<8;r++){let U=-d/(sd*sd);I=1/(sd*sd);for(const i of it){const c=SCO[i.k],B=c.b[9]/4;let e=c.b[0]+c.b[9]*(x+d-10)/4;for(let k=0;k<8;k++)e+=c.b[k+1]*i.x[k];const m=c.g?1/(1+Math.exp(-e)):Math.exp(Math.min(0,e)),W=c.g?m*(1-m):m;U+=(i.y-m)*B/c.p;I+=W*B*B/c.p;}d+=Math.max(-2,Math.min(2,U/I));}
 return{lv:Math.max(1,Math.min(18,x+d)),d,se:1/Math.sqrt(I),n:it.length,y:it.length?it.reduce((a,i)=>a+i.y,0)/it.length:null};}
if(typeof module!='undefined')module.exports={senseItems,senseLv,SGR,SCO};
