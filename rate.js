// レーティング。将棋倶楽部24の点数の目盛りで、AIの各レベルと、対局結果から見たユーザーの点数を扱う
const LVR=[100,150,210,290,390,550,760,990,1280,1520,1660,1800,1990,2180,2350,2520,2700,2850];// 2027-01に新しいエンジンで人の棋譜248人分と比べて決めた値
const LVR0=[100,150,200,250,300,400,520,700,850,1000,1150,1350,1600,1900,2300,2600,2800,2900];// それより前の値。古い記録の計算し直しに使う
// レベル（0〜17、小数可）↔ 点数
const lvR=x=>{x=Math.max(0,Math.min(17,x));const i=Math.floor(x),j=Math.min(17,i+1);return LVR[i]+(LVR[j]-LVR[i])*(x-i);};
const rLv=R=>{if(R<=LVR[0])return 0;for(let i=0;i<17;i++)if(R<LVR[i+1])return i+(R-LVR[i])/(LVR[i+1]-LVR[i]);return 17;};
const winP=(a,b)=>1/(1+10**((b-a)/400));
// Glicko方式で1局ぶん更新する。rd は点数のあいまいさ、s は 1勝・0負・0.5引き分け、w は対局の重み
function rtNext(r,o,s,w=1){const q=Math.log(10)/400,g=1/Math.sqrt(1+3*q*q*60*60/Math.PI**2),e=1/(1+10**(-g*(r.R-o)/400)),v=1/(1/r.rd**2+w*q*q*g*g*e*(1-e));return{R:Math.max(0,Math.min(3200,r.R+q*v*g*(s-e)*w)),rd:Math.max(70,Math.sqrt(v))};}
// 練習対局（pr）は数えない。古い対局は、分ける前の決まりのまま数える
const rtUse=g=>g.src=='ai'&&!g.pr&&!g.nostat&&!g.re&&!g.from&&g.lv!=null;
function rtAdd(rt,g){const l=rt.h.at(-1)?.[0];if(l&&g.t>l)rt.rd=Math.max(rt.rd,Math.min(300,Math.sqrt(rt.rd**2+150*Math.min(400,(g.t-l)/864e5))));const o=lvR(g.lv),b=rt.R,n=rtNext(rt,o,(g.res+1)/2,g.help||g.warn||g.ud&&g.res>0?.5:1);rt.R=n.R;rt.rd=n.rd;rt.n++;rt.w+=g.res>0?1:0;rt.l+=g.res<0?1:0;rt.h.push([g.t,Math.round(n.R),Math.round(o),g.res]);if(rt.h.length>200)rt.h=rt.h.slice(-200);return{b,a:n.R,o};}
const rtNew=(R=1000,rd=300)=>({R,rd,n:0,w:0,l:0,h:[]});
function rtAll(games,R0){const rt=rtNew(R0);for(const g of[...games].sort((a,b)=>a.t-b.t))if(rtUse(g))rtAdd(rt,g);return rt;}
if(typeof module!='undefined')module.exports={LVR,lvR,rLv,winP,rtNext,rtAdd,rtAll,rtNew};
