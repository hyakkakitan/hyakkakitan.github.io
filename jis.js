// 今年の対局から作った問題と、序盤の「今年の指し手」。jissen.json / jkai.json / ima.json を使う
// 局面の目印。集計側(python)と同じ計算にする
const jhash=s=>{let a=0x811c9dc5,e=5381;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,0x1000193)>>>0;e=(Math.imul(e,33)^c)>>>0;}return a.toString(36)+'.'+e.toString(36);};
// その局面で指された手をまとめる。b: [棋力の低い側, 高い側, AI] それぞれ [手,回数,勝ち数]…。R: 見る人の点数
function imaOf(bk,key,R){const x=bk?.k?.[jhash(key)];if(!x)return null;const sum=a=>{let n=0;for(let i=1;i<a.length;i+=3)n+=a[i];return n;},lo=R<bk.cut,A=x[lo?0:1],B=x[lo?1:0],one=sum(A)>=15,H=new Map(),I=new Map();
 const put=(M,a)=>{for(let i=0;i<a.length;i+=3){const o=M.get(a[i])||[0,0];o[0]+=a[i+1];o[1]+=a[i+2];M.set(a[i],o);}};put(H,A);if(!one)put(H,B);put(I,x[2]);const n=[...H.values()].reduce((s,o)=>s+o[0],0),m=sum(x[2]);if(n<10&&m<40)return null;
 const S=new Map((x[4]||[]).map(a=>[a[0],a[1]/1000])),L=[...new Set([...H.keys(),...I.keys()])].map(k=>({m:k,n:H.get(k)?.[0]||0,p:n?(H.get(k)?.[0]||0)/n:0,w:H.get(k)?H.get(k)[1]/H.get(k)[0]:null,a:m?(I.get(k)?.[0]||0)/m:0,l:S.has(k)?S.get(k):null})).sort((a,b)=>b.p-a.p||b.a-a.a);return{n,ai:m,one,lo,L,best:x[3]};}
if(typeof module!='undefined')module.exports={jhash,imaOf};
