// 図鑑: 戦法・囲い・手筋のコレクション。zk.L は zukan.json の中身
const ZKC={s:['戦法',['居飛車の主役','対振り飛車','振り飛車','速攻・力戦','奇襲・ハメ手','百花棋譚が見つけた戦法']],c:['囲い',['振り飛車の囲い','居飛車の囲い','めずらしい囲い','百花棋譚が見つけた囲い']],t:['手筋',['両取り','歩の手筋','捨て駒','寄せ','受けの手筋','攻めの手筋']]};
const ZKM={s:[['learn','学','手順を間違えずに指して覚える'],['use','組','対局で自分が使う'],['win','勝','使った対局で勝つ']],c:[['learn','学','手順を間違えずに指して覚える'],['use','組','対局で自分が組む'],['win','勝','組んだ対局で勝つ']],t:[['learn','学','練習問題を1問正解する'],['use','指','対局で良い手として指す'],['win','極','練習問題を4問正解する']]};
const ZKT=[[0,'入門'],[10,'見習い'],[30,'門下生'],[60,'塾頭'],[100,'師範代'],[160,'師範'],[240,'博士'],[340,'免許皆伝']];
// 小さな盤。c: 表示する範囲 [筋の左,筋の右,段の上,段の下]（1〜9）、hl: 色を付けるマス、ar: 指し手
function zkBoard(p,c=[9,1,1,9],hl=[],ar=null,flip=0){const[f1,f0,r0,r1]=c,w=f1-f0+1,h=r1-r0+1;let g='';for(let r=r0;r<=r1;r++)for(let f=f1;f>=f0;f--){const x=f1-f,y=r-r0,s0=(f-1)*9+r-1,s=flip?80-s0:s0,v=p.b[s];if(hl.includes(s))g+=`<rect x="${x*20}" y="${y*22}" width="20" height="22" fill="#ffe9a3"/>`;if(v){const op=(C(v)^flip)==1,t=T(v);g+=`<path d="M10 1.6 15.8 4.7 18.4 20.4H1.6L4.2 4.7Z" transform="${op?`rotate(180 ${x*20+10} ${y*22+11}) `:''}translate(${x*20} ${y*22})" fill="#fae3ad" stroke="#a8762c" stroke-width=".7"/><text x="${x*20+10}" y="${y*22+17}" font-size="13.5" font-weight="700" text-anchor="middle" fill="${t>8?'#c0142e':'#1d1320'}"${op?` transform="rotate(180 ${x*20+10} ${y*22+11})"`:''}>${FACE[t]}</text>`;}}
 let l='';for(let i=0;i<=w;i++)l+=`M${i*20} 0V${h*22}`;for(let i=0;i<=h;i++)l+=`M0 ${i*22}H${w*20}`;
 if(ar!=null){const xy=s0=>{const s=flip?80-s0:s0;return[(f1-1-fl(s))*20+10,(s%9+1-r0)*22+11];},[x,y]=xy(TO(ar));if(DROP(ar))g+=`<circle cx="${x}" cy="${y}" r="10" fill="none" stroke="#1557c0" stroke-width="2.5"/>`;else{const[a,b]=xy(FR(ar)),d=Math.hypot(x-a,y-b)||1,ux=(x-a)/d,uy=(y-b)/d;g+=`<path d="M${a} ${b}L${x-ux*7} ${y-uy*7}" stroke="#1557c0" stroke-width="3" stroke-linecap="round"/><path d="M${x} ${y}L${x-ux*9-uy*5} ${y-uy*9+ux*5}L${x-ux*9+uy*5} ${y-uy*9-ux*5}Z" fill="#1557c0"/>`;}}
 return`<svg class="zb" viewBox="-1 -1 ${w*20+2} ${h*22+2}" aria-hidden="true"><rect width="${w*20}" height="${h*22}" fill="#dca94f"/>${g}<path d="${l}" stroke="#8a6420" stroke-width=".7" fill="none"/></svg>`;}
const zkPos=e=>{if(e._p)return e._p;let p=Pos.sfen(START),l=null;for(const u of e.mv||[]){l=unusi(u);p=p.play(l);}return e._p=p;};
// カードの絵
function zkPic(e){if(e._g)return e._g;let g;if(e.k=='t'){const x=e.ex;if(!x)g='';else{const p=Pos.sfen(x.s),m=unusi(x.m),f=fl(TO(m))+1,r=TO(m)%9+1,a=Math.min(9,Math.max(5,f+2)),b=Math.min(5,Math.max(1,r-2));g=zkBoard(p,[a,a-4,b,b+4],[TO(m)],m);}}
 else if(e.k=='c'){const q=e.q.map(z=>z[1]),fs=q.map(s=>fl(s)+1),lo=Math.min(...fs),hi=Math.max(...fs);let a=Math.min(9,Math.max(hi,Math.min(9,lo+4))),b=Math.max(1,a-4);if(b>lo){b=lo;a=Math.min(9,b+4);}if(hi>a)a=hi;const p=new Pos();for(const[t,s]of e.q)p.b[s]=t;g=zkBoard(p,[a,b,5,9],q);}
 else g=zkBoard(zkPos(e),[9,1,5,9],[],null,e.s);return e._g=g;}
if(typeof module!='undefined')module.exports={ZKC,ZKM};
