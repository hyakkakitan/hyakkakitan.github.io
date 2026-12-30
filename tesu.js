// 手筋の判定。局面 p で手 m を指したときに成立している手筋の名前を返す（m が良い手かどうかは、呼ぶ側で確かめる）
if(typeof module!='undefined')Object.assign(globalThis,require('./core.js'),require('./explain.js'),require('./yomi.js'));
function tesuOf(p,m,o={}){const u=p.s,e=u^1,to=TO(m),fr=FR(m),D=DROP(m),t=p.piece(m),p1=p.play(m),x=p1.b[to],tt=T(x),cap=p.b[to],cv=cap?VAL[T(cap)]:0,N=[],add=n=>{if(!N.includes(n))N.push(n);},r=rk(u,to),f=fl(to),dir=u?1:-1,at=(s,k)=>{const q=s%9+k*dir;return q<0||q>8?-1:s+k*dir;},fs=at(to,1),front=fs>=0?p1.b[fs]:0,ek=p1.king(e),chk=p1.check(),att=p1.attackers(to,e),own=p1.attackers(to,u);
 const see=(q,s,c)=>{const a=q.attackers(s,c);if(!a.length||!q.b[s])return 0;const v=VAL[T(q.b[s])],w=z=>T(q.b[z])==8?9999:VAL[T(q.b[z])];a.sort((i,j)=>w(i)-w(j));const g=a[0];if(T(q.b[g])==8&&q.attackers(s,c^1).length)return 0;const z=q.clone();z.b[s]=z.b[g];z.b[g]=0;return Math.max(0,v-see(z,s,c^1));};
 const loss=see(p1,to,e),net=cv-loss,fk=fork(p1,to);
 if(fk&&loss<250){const n=fk.sq.map(s=>T(p1.b[s]));if(n.includes(8)&&(n.includes(6)||n.includes(14)))add('王手飛車');else if(tt==3)add('ふんどしの桂');else if(fk.nm=='割り打ちの銀'&&D)add('割り打ちの銀');else if(tt==6||tt==14){const[a,b]=fk.sq,v=s=>fl(s)==f;add(v(a)!=v(b)&&(v(a)||v(b))&&(fl(a)==f||a%9==to%9)&&(fl(b)==f||b%9==to%9)?'十字飛車':'飛車の両取り');}else if(tt==5||tt==13)add('角の両取り');else if(tt!=2)add('両取り');}
 if(tt==2&&D){let s=to,h=[];while((s=at(s,1))>=0){const y=p1.b[s];if(y){if(C(y)==u)break;h.push(s);if(h.length==2)break;}}if(h.length==2&&h.every(s=>T(p1.b[s])==8||VAL[T(p1.b[s])]>400))add('田楽刺し');}
 if(t==1){const ef=front&&C(front)==e;if(D){if(r==8)add('底歩');else if(ef&&T(front)>1&&T(front)!=8&&att.length)add(att.length>1?'焦点の歩':'叩きの歩');else if(ef&&T(front)==1)add(rk(u,fs)==2?'合わせの歩':'継ぎ歩');else if(r>=1&&r<=3&&!front&&!att.some(s=>T(p1.b[s])==1))add('垂れ歩');}
  else if(PRO(m))add(loss>0&&!cap?'成り捨て':loss<=0||cap?'と金作り':'成り捨て');else if(!cap&&loss>0&&att.length){add((f==0||f==8)&&ek>=0&&Math.abs(fl(ek)-f)<=3?'端攻め':'突き捨て');}}
 else if(PRO(m)&&!cap&&net<=-200)add('成り捨て');
 if([5,6,13,14].includes(t)&&cap&&net<=-200)add('大駒切り');else if(net<=-250&&t!=1&&!PRO(m))add('捨て駒');
 if(net<=-200&&ek>=0&&YM.esc(p,e).includes(to)&&att.some(s=>T(p1.b[s])!=8)&&!own.length)add('退路封鎖');
 if(tt==4&&front&&C(front)==e&&T(front)==3)add('桂頭の銀');if(tt==4&&D&&ek>=0&&ek%9==to%9&&Math.abs(fl(ek)-f)==1)add('腹銀');
 if(chk&&ek>=0){const a=p1.attackers(ek,u);if(a.length>1)add('両王手');else if(!a.includes(to))add('開き王手');if(tt==14){const dx=Math.abs(fl(ek)-f),dy=Math.abs(ek%9-to%9);if((dx==2&&!dy||dy==2&&!dx)&&!p1.b[(ek+to)/2])add('一間龍');}}
 if(tt==3&&front&&C(front)==e&&T(front)==1)add('歩頭の桂');
 if(o.mate){if([7,9,10,11,12].includes(tt)&&fs==ek)add('頭金');if(tt==3)add('桂の詰み');}
 if(t==4&&!D&&!PRO(m)&&(r<3||rk(u,fr)<3))add('銀の不成');
 if(D&&p.check()){const k=p.king(u);if(k>=0&&Math.max(Math.abs(fl(k)-f),Math.abs(k%9-to%9))>1)add('中合い');}
 if(t==6&&D&&r>=6)add('自陣飛車');if(t==13&&!D&&r>=6&&rk(u,fr)<5&&!cap)add('馬の引きつけ');
 if(t==8&&!cap&&!p.check()){const k0=p.king(u),k1=to,z=(q,k)=>{let n=0;const f=fl(k),r0=k%9;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const F=f+a,R=r0+b;if(F<0||F>8||R<0||R>8)continue;if(q.attackers(F*9+R,e).length)n++;}return n;},n0=z(p,k0),n1=z(p1,k1);if(n0>=2&&n1<n0)add('玉の早逃げ');}
 if(t==5&&D&&r>=5&&!chk){const h=p1.reach(to).filter(s=>p1.b[s]&&C(p1.b[s])==e&&Math.abs(fl(s)-f)>=4&&T(p1.b[s])!=1);if(h.length)add('遠見の角');}
 if(!D&&t!=8&&(cap||PRO(m))&&r<4){const a=p.attackers(to,u).length,b=p.attackers(to,e).length;if(a>=3&&b>=2&&a>b)add('数の攻め');}
 const hg=YM.hung(p,u).filter(s=>[5,6,13,14].includes(T(p.b[s])));if(hg.length&&!hg.includes(fr)&&hg.some(s=>p1.b[s]&&C(p1.b[s])==u&&see(p1,s,e)>250)&&!p.check())add('切り返し');
 return N;}
if(typeof module!='undefined')module.exports={tesuOf};
