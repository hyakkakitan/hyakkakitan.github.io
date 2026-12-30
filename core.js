// 盤面・棋譜の共通処理。駒: 1歩 2香 3桂 4銀 5角 6飛 7金 8玉 9と 10成香 11成桂 12成銀 13馬 14龍、後手は+16
// マス: (筋-1)*9+(段-1)。指し手: 移動先 | 移動元<<7 | 成<<14、打つ手は移動元=80+駒種
const NAME=['','歩','香','桂','銀','角','飛','金','玉','と','成香','成桂','成銀','馬','龍'];
const FACE=['','歩','香','桂','銀','角','飛','金','玉','と','杏','圭','全','馬','龍'];
const VAL=[0,90,315,405,495,855,990,540,15000,540,540,540,540,945,1395];
const KAN='一二三四五六七八九',LET='?PLNSBRGK';
const START='lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1';
const T=p=>p&15,C=p=>p>>4,TO=m=>m&127,FR=m=>m>>7&127,PRO=m=>m>>14&1,DROP=m=>FR(m)>=81;
const base=t=>t==13?5:t==14?6:t>8?t-8:t, prom=t=>t==5?13:t==6?14:t+8;
const wp=v=>1/(1+Math.exp(-v/540)), isMate=v=>Math.abs(v)>31000, mateIn=v=>32000-Math.abs(v);
const rk=(c,s)=>c?8-s%9:s%9, fl=s=>s/9|0;
const sqn=s=>(fl(s)+1)+KAN[s%9];
const mark=c=>c?'△':'▲';
const DF=[0,0,-1,1,-1,1,-1,1],DR=[-1,1,0,0,-1,-1,1,1];
const STEP={1:1,4:0xf1,7:0x3f,8:255,9:0x3f,10:0x3f,11:0x3f,12:0x3f,13:0xf,14:0xf0},SLIDE={2:1,5:0xf0,6:0xf,13:0xf0,14:0xf};
// 駒落ちの印（1<<15 | 種類）。落とすのは後手番側（上手）の駒
const HCS=[['','平手'],['1','香落ち',[0]],['2','角落ち',[10]],['3','飛車落ち',[64]],['4','飛香落ち',[64,0]],['5','二枚落ち',[10,64]],['6','四枚落ち',[10,64,0,72]],['7','六枚落ち',[10,64,0,72,9,63]],['8','八枚落ち',[10,64,0,72,9,63,18,54]]];
const HCB=1<<15,isHc=m=>m>=HCB,hcN=k=>HCS[+k]?.[1]||'平手',hcCut=(b,m)=>{for(const i of HCS[m&15]?.[2]||[])b[i]=0;};
class Pos{
 constructor(){this.b=new Uint8Array(81);this.h=[new Uint8Array(8),new Uint8Array(8)];this.s=0;}
 clone(){const p=new Pos();p.b.set(this.b);p.h[0].set(this.h[0]);p.h[1].set(this.h[1]);p.s=this.s;return p;}
 static sfen(str){const p=new Pos(),[bd,s,h]=str.trim().split(/\s+/);bd.split('/').forEach((row,r)=>{let f=8,pr=0;for(const c of row){if(c=='+'){pr=1;continue;}if(c>='1'&&c<='9'){f-=+c;continue;}let t=LET.indexOf(c.toUpperCase());if(pr)t=prom(t);pr=0;p.b[f*9+r]=t|(c>='a'?16:0);f--;}});
  p.s=s=='w'?1:0;let n=0;if(h&&h!='-')for(const c of h){if(c>='0'&&c<='9'){n=n*10+ +c;continue;}p.h[c>='a'?1:0][LET.indexOf(c.toUpperCase())]=n||1;n=0;}return p;}
 sfen(){let o='';for(let r=0;r<9;r++){let e=0;if(r)o+='/';for(let f=8;f>=0;f--){const p=this.b[f*9+r];if(!p){e++;continue;}if(e)o+=e;e=0;const t=T(p),ch=LET[base(t)];o+=(t>8?'+':'')+(C(p)?ch.toLowerCase():ch);}if(e)o+=e;}
  let h='';for(const c of[0,1])for(const t of[6,5,7,4,3,2,1]){const n=this.h[c][t];if(n)h+=(n>1?n:'')+(c?LET[t].toLowerCase():LET[t]);}return o+(this.s?' w ':' b ')+(h||'-')+' 1';}
 play(m){if(m>=HCB){const p=this.clone();hcCut(p.b,m);p.s=1;return p;}const p=this.clone(),to=TO(m),f=FR(m),u=this.s;if(f>=81){p.h[u][f-80]--;p.b[to]=(f-80)|u<<4;}else{let pc=p.b[f];if(p.b[to])p.h[u][base(T(p.b[to]))]++;if(PRO(m))pc=prom(T(pc))|u<<4;p.b[to]=pc;p.b[f]=0;}p.s^=1;return p;}
 piece(m){if(m>=HCB)return 8;return DROP(m)?FR(m)-80:T(this.b[FR(m)]);}
 king(c){return this.b.indexOf(8|c<<4);}
 // このマスの駒が利いているマス
 reach(s){const p=this.b[s],t=T(p),c=C(p),o=[];if(!t)return o;const f=fl(s),r=s%9,g=c?-1:1;const add=(a,b)=>{if(a<0||a>8||b<0||b>8)return false;o.push(a*9+b);return !this.b[a*9+b];};
  if(t==3){add(f-1,r-2*g);add(f+1,r-2*g);return o;}
  for(let d=0;d<8;d++){const df=DF[d]*g,dr=DR[d]*g;if(SLIDE[t]>>d&1){let a=f+df,b=r+dr;while(add(a,b)){a+=df;b+=dr;}}else if(STEP[t]>>d&1)add(f+df,r+dr);}return o;}
 attackers(sq,c){const o=[];for(let s=0;s<81;s++)if(this.b[s]&&C(this.b[s])==c&&this.reach(s).includes(sq))o.push(s);return o;}
 check(c=this.s){const k=this.king(c);return k>=0&&this.attackers(k,c^1).length>0;}
 own(c){const v=new Int8Array(9);for(const p of this.b)if(p&&C(p)==c)v[base(T(p))]++;for(let t=1;t<8;t++)v[t]+=this.h[c][t];return v;}
}
const usi=m=>{if(m>=HCB)return'hc'+(m&15);const t=TO(m),f=FR(m),q=s=>(fl(s)+1)+'abcdefghi'[s%9];return f>=81?LET[f-80]+'*'+q(t):q(f)+q(t)+(PRO(m)?'+':'');};
const unusi=u=>{if(u[0]=='h')return HCB|+u[2];const q=a=>(+a[0]-1)*9+'abcdefghi'.indexOf(a[1]);return u[1]=='*'?q(u.slice(2))|(80+LET.indexOf(u[0]))<<7:q(u.slice(2))|q(u)<<7|(u[4]=='+'?1<<14:0);};
// 「7六歩」「同銀右」のような表記
function mname(pos,m,prev,sym=true){if(m>=HCB)return hcN(m&15);if(prev>=HCB)prev=null;const u=pos.s,to=TO(m),f=FR(m),t=pos.piece(m);let s=(sym?mark(u):'')+(prev!=null&&prev>0&&TO(prev)==to?'同':sqn(to))+NAME[t];
 const same=[];for(let i=0;i<81;i++)if(pos.b[i]==(t|u<<4)&&i!=f&&pos.reach(i).includes(to))same.push(i);
 if(f>=81)return s+(same.length?'打':'');
 if(same.length){const g=u?-1:1,dy=i=>{const d=(to%9-i%9)*g;return d<0?'上':d>0?'引':'寄';},x=i=>(fl(i)-fl(to))*g,my=dy(f),big=t==5||t==6||t==13||t==14;
  if(!same.some(i=>dy(i)==my))s+=my;else{const straight=x(f)==0&&my=='上'&&!big;if(straight)s+='直';else{const o=big?same:same.filter(i=>1),mx=big?(fl(f)-fl(same[0]))*g:x(f);
    const lr=big?(mx<0?'右':'左'):(mx<0?'右':'左');s+=lr;if(!big&&o.some(i=>(x(i)<0)==(mx<0)&&x(i)!=0&&i!=f))s+=my;}}}
 if(PRO(m))s+='成';else if(t<8&&t!=7&&(rk(u,to)<3||rk(u,f)<3))s+='不成';return s;}
function lineNames(pos,pv,n,prev){const o=[];let p=pos,q=prev;for(const m of pv.slice(0,n)){if(!p.piece(m))break;o.push(mname(p,m,q));p=p.play(m);q=m;}return o;}
// ---- 棋譜の入出力
const Z='０１２３４５６７８９';
function toKif(g,names){let p=Pos.sfen(g.sf||START),pr=null;const hk=isHc(g.mv[0])?g.mv[0]&15:0;if(hk){p=p.play(g.mv[0]);g={...g,mv:g.mv.slice(1)};}const o=['# 百花棋譚','手合割：'+(hk==8?'八枚落ち':hcN(hk)),(hk?'下手：':'先手：')+names[0],(hk?'上手：':'後手：')+names[1],'手数----指手---------消費時間--'];
 g.mv.forEach((m,i)=>{const t=p.piece(m),d=DROP(m);let s=pr!=null&&TO(pr)==TO(m)?'同　':Z[fl(TO(m))+1]+KAN[TO(m)%9];s+=NAME[t]+(PRO(m)?'成':'')+(d?'打':'('+(fl(FR(m))+1)+(FR(m)%9+1)+')');o.push(String(i+1).padStart(4)+' '+s);p=p.play(m);pr=m;});if(g.end)o.push(String(g.mv.length+1).padStart(4)+' '+g.end);return o.join('\n')+'\n';}
function parseKifu(txt){txt=txt.replace(/\r/g,'');const mv=[];let p=Pos.sfen(START),names=['',''];const n1=txt.match(/(?:先手|下手)：(.*)/),n2=txt.match(/(?:後手|上手)：(.*)/);if(n1)names[0]=n1[1].trim();if(n2)names[1]=n2[1].trim();
 const h=txt.match(/手合割：(.*)/);if(h&&!/平手/.test(h[1]))throw Error('駒落ちの棋譜には対応していません（平手のみ）');
 const add=m=>{if(!p.piece(m))throw Error((mv.length+1)+'手目を読み取れませんでした');mv.push(m);p=p.play(m);};
 if(/^[+-]\d{4}[A-Z]{2}/m.test(txt)){const N={FU:1,KY:2,KE:3,GI:4,KA:5,HI:6,KI:7,OU:8,TO:9,NY:10,NK:11,NG:12,UM:13,RY:14};
  for(const q of txt.matchAll(/^[+-](\d)(\d)(\d)(\d)([A-Z]{2})/gm)){const t=N[q[5]],to=(q[3]-1)*9+(q[4]-1);if(q[1]=='0')add(to|(80+t)<<7);else{const f=(q[1]-1)*9+(q[2]-1);add(to|f<<7|(T(p.b[f])!=t?1<<14:0));}}
  const a=txt.match(/^N\+(.*)/m),b=txt.match(/^N-(.*)/m);if(a)names[0]=a[1];if(b)names[1]=b[1];}
 else if(/\d[a-i]\d[a-i]/.test(txt)&&!/[歩銀金]/.test(txt)){for(const q of (txt.split('moves')[1]||txt).matchAll(/([1-9][a-i][1-9][a-i]\+?|[PLNSBRG]\*[1-9][a-i])/g))add(unusi(q[1]));}
 else{let to=0;for(const l of txt.split('\n')){if(/^変化/.test(l.trim()))break;const q=l.match(/^\s*(\d+)\s+(同\s*|[１-９1-9][一二三四五六七八九])\s*(歩|香|桂|銀|金|角|飛|玉|王|と|成香|成桂|成銀|杏|圭|全|馬|龍|竜)(成)?(打|\((\d)(\d)\))/);if(!q)continue;
   if(!q[2].startsWith('同'))to=((Z.indexOf(q[2][0])>0?Z.indexOf(q[2][0]):+q[2][0])-1)*9+KAN.indexOf(q[2][1]);
   if(q[5]=='打')add(to|(80+NAME.indexOf(q[3]))<<7);else add(to|((q[6]-1)*9+(q[7]-1))<<7|(q[4]?1<<14:0));}}
 if(mv.length<10)throw Error('指し手を読み取れませんでした。KIF・CSA・USI形式の棋譜を貼り付けてください');return{mv,names};}
if(typeof module!='undefined')module.exports={HCS,HCB,isHc,hcN,NAME,FACE,VAL,START,T,C,TO,FR,PRO,DROP,base,wp,isMate,mateIn,rk,fl,sqn,mark,Pos,usi,unusi,mname,lineNames,toKif,parseKifu};
