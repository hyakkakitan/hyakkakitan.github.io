// 公開前の点検: 形・数・戦法の入口から本線をたどれる深さを、いま公開中のものと比べる。1つでも外れたら公開しない
const fs=require('fs'),W=process.env.WEB+'/';Object.assign(globalThis,require(W+'core.js'));const A=fs.readFileSync(W+'app.js','utf8');eval(fs.readFileSync(W+'jis.js','utf8').match(/const jhash=.*/)[0].replace('const ','globalThis.'));const hk=p=>{const[a,b]=jhash(p.sfen().replace(/ \d+$/,'')).split('.');return a+b.slice(0,3);};
const rd=f=>JSON.parse(fs.readFileSync(f)),N=rd(process.argv[2]),O=rd(W+'ken.json'),n=Object.keys(N).length,o=Object.keys(O).length,E=[];
if(n<o*.97)E.push(`局面が減った ${o}→${n}`);if(fs.statSync(process.argv[2]).size>1e7)E.push('大きすぎる');const R=/^[1-9][a-i][1-9][a-i]\+?$|^[PLNSGBR]\*[1-9][a-i]$/;
for(const h in N)for(const l of N[h].split(';')){const[u,v,p,z]=l.split(',');if(!R.test(u)||!(v>=0&&v<=100)||!(p>=0&&p<=100)||z&&!z.split(' ').every(m=>R.test(m)))E.push('形が違う '+h);}
const dp=(K,u)=>{let p=Pos.sfen(START),i=0;const S=new Set();for(const m of u)p=p.play(unusi(m));for(;i<80;i++){const h=hk(p),k=K[h];if(!k||S.has(h))break;S.add(h);p=p.play(unusi(k.split(',')[0]));}return i;};
let a=0,b=0;for(const x of A.match(/const XST=(\[.*?\]\]);/)[1].matchAll(/\['([^']*)','([^']*)'\]/g)){const u=x[2].split(' ').filter(Boolean),i=dp(O,u),j=dp(N,u);a+=i;b+=j;if(j<Math.min(15,i))E.push(`${x[1]}の本線が短い ${i}→${j}`);console.log(x[1],i,'→',j);}if(b<a*.7)E.push(`本線が短くなった ${a}→${b}`);
if(E.length){console.error('不合格',E.length,E.slice(0,5));process.exit(1);}console.log('合格',o,'→',n);fs.writeFileSync('/tmp/msg.txt',`定跡の研究を更新（${o.toLocaleString()}→${n.toLocaleString()}局面）`);
