// WASMエンジンの呼び出し口。ワーカーでも画面側でも使う
async function makeEngine(mod,nn){const inst=await WebAssembly.instantiate(mod,{});const e=(inst.instance||inst).exports;const u8=()=>new Uint8Array(e.memory.buffer),O=()=>new Int32Array(e.memory.buffer,e.outptr(),4096);
 if(nn)u8().set(nn,e.nnptr());else{const v=new DataView(e.memory.buffer);v.setInt32(e.nnptr()+8,0,true);}
 e.init();
 const E={e,set(p,mv=[]){if(mv[0]>=32768){const k=mv[0]&15,b=Uint8Array.from(p.b);for(const i of[[],[0],[10],[64],[64,0],[10,64],[10,64,0,72],[10,64,0,72,9,63],[10,64,0,72,9,63,18,54]][k]||[])b[i]=0;p={b,h:p.h,s:1};mv=mv.slice(1);}const a=e.sbptr(),m=u8();m.set(p.b,a);for(let c=0;c<2;c++)for(let t=1;t<8;t++)m[a+81+c*7+t-1]=p.h[c][t];m[a+95]=p.s;e.setpos();for(const x of mv)e.push(x);},
  legal(){const n=e.legal();return[...O().slice(0,n)];},
  lines(){const o=O(),n=o[0],r=[];let i=3;for(let k=0;k<n;k++){r.push({m:o[i],sc:o[i+1],pv:[...o.slice(i+3,i+3+o[i+2])]});i+=3+o[i+2];}r.depth=o[1];return r;},
  go(n,k=1,d=40){e.go(d,n,k);return E.lines();},
  mate(d,n){const k=e.mate(d,n);return[...O().slice(0,k)];},
  threat(d,n){const k=e.threatmate(d,n);return[...O().slice(0,k)];},
  nul(n){const k=e.gonull(40,n);return k?E.lines():[];},
  // 1手について、解説に必要な事実を集める。mv[ply]が対象の手
  facts(p,mv,ply,N){E.set(p,mv.slice(0,ply));const A0=E.go(N,2);const thr=E.nul(N/4)[0]||null;E.set(p,mv.slice(0,ply));e.push(mv[ply]);const A1=E.go(N,2);const nm=E.threat(5,60000).length;
   let om=0;const b=A0[0]&&A0[0].m;let bm=nm;if(b!=null&&b!=mv[ply]){E.set(p,mv.slice(0,ply));e.push(b);bm=E.threat(5,60000).length;}
   return{A0,A1,F:{thr,nextMate:nm,bestMate:bm}};}};return E;}
if(typeof module!='undefined')module.exports={makeEngine};
