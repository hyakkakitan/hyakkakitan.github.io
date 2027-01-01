// 感想戦用の深読み係。やねうら王の探索部（GPLv3）をスマホ向けに1スレッド化し、評価関数「つようら王11mini」（MIT）を載せたもの
importScripts('ph.js');
let M=null,out=[];const c=s=>{out=[];M.ccall('usi_command','number',['string'],[s]);return out;};
const buf=async u=>{for(let k=0;;k++){try{const r=await fetch(u,{cache:k?'reload':'default'});if(!r.ok)throw Error(r.status);const b=await r.arrayBuffer();if(b.byteLength<1000)throw Error('短すぎます');return new Uint8Array(b);}catch(e){if(k>2)throw e;await new Promise(r=>setTimeout(r,700*(k+1)));}}};
let k0=1;
onmessage=async e=>{const d=e.data;if(d.init){try{const[w,n,p]=await Promise.all([buf('ph.wasm'),buf('ph-nn.bin'),buf('ph-pg.bin')]);M=await YaneuraOu({wasmBinary:w,print:l=>out.push(l),printErr:()=>{}});M.FS.mkdir('/eval');M.FS.writeFile('/eval/nn.bin',n);M.FS.writeFile('/eval/progress.bin',p);M.ccall('ph_init','number',[],[]);c('usi');for(const o of['Threads value 1','USI_Hash value 16','FV_SCALE value 24','USI_OwnBook value false','EvalDir value /eval','MultiPV value 1'])c('setoption name '+o);if(!c('isready').includes('readyok'))throw Error('準備できません');M.FS.unlink('/eval/nn.bin');M.FS.unlink('/eval/progress.bin');postMessage({ready:1});}catch(x){postMessage({err:String(x&&x.message||x)});}return;}
 try{if(d.k!=k0)c('setoption name MultiPV value '+(k0=d.k));c('position sfen '+d.s+(d.m.length?' moves '+d.m.join(' '):''));const L=c('go nodes '+d.n),R=new Map();let dep=0;
  for(const l of L){if(!l.startsWith('info depth')||/bound/.test(l))continue;const x=/^info depth (\d+).* score (cp|mate) ([-+]?\d*).* pv (.+)$/.exec(l);if(!x)continue;const i=+(/multipv (\d+)/.exec(l)||[0,1])[1];if(i==1){dep=+x[1];}R.set(i,{d:+x[1],mate:x[2]=='mate',v:x[3],pv:x[4].trim().split(' ')});}
  // 途中で止まった深さでは、上位だけ新しい。同じ手が2つ残ったら浅いほうを捨てる
  const o=[],seen=new Set();for(const[,r]of[...R].sort((a,b)=>b[1].d-a[1].d||a[0]-b[0])){const m=r.pv[0];if(seen.has(m)||/resign|win/.test(m))continue;seen.add(m);o.push(r);}postMessage({r:o,dep});}catch(x){postMessage({r:null,er:String(x)});}};
