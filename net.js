// ネット対局。無料で公開されている中継サーバー(Nostr)を使い、待っている人どうしを引き合わせて指し手をやりとりする。
// サーバー側の仕組みは持たない。流れるのは、名前・段位・指し手だけ。対局の内容は保存されない種類の通信で送る。
const NRELAY=['wss://relay.damus.io','wss://nos.lol','wss://relay.primal.net','wss://offchain.pub','wss://nostr.mom','wss://nostr.oxtr.dev'],NKIND=25733,NAPP='hyakka-kitan-1';
class NetPool{
 constructor(sk,urls=NRELAY,WS=self.WebSocket){this.sk=sk;this.pk=NSIG.pub(sk);this.WS=WS;this.subs=new Map();this.seen=new Set();this.closed=false;this.r=urls.map(u=>({u,ws:null,ok:false,n:0}));for(const r of this.r)this.conn(r);}
 get up(){return this.r.filter(r=>r.ok).length;}
 conn(r){if(this.closed)return;let ws;try{ws=new this.WS(r.u);}catch(e){return;}r.ws=ws;ws.onopen=()=>{r.ok=true;r.n=0;for(const[id,s]of this.subs)this.req(r,id,s.t);this.onup?.(this.up);};
  ws.onmessage=e=>{let m;try{m=JSON.parse(e.data);}catch(x){return;}if(m[0]=='EVENT')this.got(m[1],m[2]);else if(m[0]=='OK'){if(m[2])r.sent=(r.sent||0)+1;else r.err=m[3];}else if(m[0]=='CLOSED')r.err=m[2];};
  ws.onclose=ws.onerror=()=>{if(r.ws!==ws)return;r.ok=false;r.ws=null;this.onup?.(this.up);if(!this.closed)setTimeout(()=>this.conn(r),Math.min(30000,1500*2**r.n++));};}
 raw(r,a){try{if(r.ws&&r.ws.readyState==1)r.ws.send(JSON.stringify(a));}catch(e){}}
 req(r,id,t){this.raw(r,['REQ',id,{kinds:[NKIND],'#t':[t],since:Math.floor(Date.now()/1000)-30}]);}
 sub(id,topic,cb){this.subs.set(id,{t:topic,cb});for(const r of this.r)if(r.ok)this.req(r,id,topic);}
 unsub(id){if(!this.subs.delete(id))return;for(const r of this.r)if(r.ok)this.raw(r,['CLOSE',id]);}
 got(id,ev){const s=this.subs.get(id);if(!s||!ev||ev.pubkey==this.pk||this.seen.has(ev.id))return;if(ev.kind!=NKIND||typeof ev.content!='string'||ev.content.length>9000||!ev.tags?.some(t=>t[0]=='t'&&t[1]==s.t)||!NSIG.ok(ev))return;this.seen.add(ev.id);if(this.seen.size>3000)this.seen=new Set([...this.seen].slice(-1000));let d;try{d=JSON.parse(ev.content);}catch(e){return;}if(d&&typeof d=='object')s.cb(ev.pubkey,d);}
 pub(topic,d){const ev=NSIG.sign({kind:NKIND,created_at:Math.floor(Date.now()/1000),tags:[['t',topic]],content:JSON.stringify(d)},this.sk);for(const r of this.r)if(r.ok)this.raw(r,['EVENT',ev]);}
 close(){this.closed=true;for(const r of this.r)try{r.ws?.close();}catch(e){}}}
const netTxt=(x,n)=>String(x??'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069<>&"'`]/g,'').trim().slice(0,n);
// 待合室。room が空なら誰とでも、入っていれば同じ合言葉の人とだけ組む
class NetLobby{
 constructor(pool,room=''){this.p=pool;this.t=NAPP+(room?'-r-'+room:'-lobby');this.peers=new Map();this.bad=new Map();this.st='watch';this.me=null;pool.sub('lob',this.t,(pk,d)=>this.on(pk,d));this.tm=setInterval(()=>this.tick(),1000);this.n=0;}
 seek(me){this.me=me;this.st='seek';this.n=0;this.tick();}
 idle(){if(this.st!='watch'&&this.me)this.p.pub(this.t,{t:'bye'});this.st='watch';this.me=null;}
 get wait(){const n=Date.now();return[...this.peers.values()].filter(x=>n-x.at<16000);}
 tick(){const n=Date.now();if(this.st!='watch'&&this.n++%5==0)this.p.pub(this.t,{t:'seek',...this.me,b:this.st=='seek'?0:1});if((this.st=='inv'||this.st=='acc')&&n>this.till){this.bad.set(this.op,n+8000);this.st='seek';}for(const[k,x]of this.peers)if(n-x.at>30000)this.peers.delete(k);if(this.st=='seek')this.pick();this.onn?.(this.wait.length);}
 fit(x){return x&&x.c==this.me.c;}
 // 組を作る誘いは、番号の小さい側だけが出す。両方が同時に誘って行き違うのを防ぐ
 pick(){const n=Date.now(),L=[...this.peers].filter(([k,x])=>n-x.at<9000&&!x.b&&this.p.pk<k&&this.fit(x)&&!((this.bad.get(k)||0)>n)).sort((a,b)=>Math.abs(a[1].R-this.me.R)-Math.abs(b[1].R-this.me.R));if(!L.length)return;const[k,x]=L[0];this.op=k;this.g=NSIG.key().slice(0,24);this.s=Math.random()<.5?0:1;this.st='inv';this.till=n+5000;this.p.pub(this.t,{t:'inv',to:k,g:this.g,s:this.s});}
 on(pk,d){const n=Date.now();if(d.t=='seek'){this.peers.set(pk,{n:netTxt(d.n,12),R:Math.max(0,Math.min(3500,+d.R||0)),h:netTxt(d.h,12),c:netTxt(d.c,8),b:d.b?1:0,at:n});return;}if(d.t=='bye'){this.peers.delete(pk);return;}if(d.to!=this.p.pk||!this.me)return;const x=this.peers.get(pk);
  if(d.t=='inv'&&(this.st=='seek'||this.st=='acc'&&this.op==pk)&&x&&this.fit(x)&&/^[0-9a-f]{24}$/.test(d.g)){this.op=pk;this.g=d.g;this.s=d.s?0:1;this.st='acc';this.till=n+7000;this.p.pub(this.t,{t:'ok',to:pk,g:d.g});}
  else if(d.t=='ok'&&this.st=='inv'&&pk==this.op&&d.g==this.g){for(const k of[0,700,1800])setTimeout(()=>this.p.closed||this.p.pub(this.t,{t:'go',to:pk,g:d.g}),k);this.made(x);}
  else if(d.t=='go'&&this.st=='acc'&&pk==this.op&&d.g==this.g)this.made(x);}
 made(x){this.st='made';clearInterval(this.tm);setTimeout(()=>this.p.unsub('lob'),2500);this.onmatch?.({g:this.g,op:this.op,s:this.s,n:x?.n||'',R:x?.R||0,h:x?.h||''});}
 stop(){clearInterval(this.tm);this.idle();this.p.unsub('lob');}}
// 1局ぶんの通信。毎回、最初からの指し手を全部送るので、途中で届かなくても次の便で追いつく
class NetGame{
 constructor(pool,g,op){this.p=pool;this.g=g;this.op=op;this.t=NAPP+'-g-'+g;this.at=Date.now();this.last=0;pool.sub('game',this.t,(pk,d)=>{if(pk==op)this.on(d);});this.tm=setInterval(()=>this.tick(),1000);}
 state(){return this.get();}
 send(x={}){this.last=Date.now();this.p.pub(this.t,{t:'s',...this.get(),...x});}
 tick(){const n=Date.now();if(n-this.last>=(this.get().e?3000:5000))this.send();this.onlag?.(n-this.at);}
 on(d){this.at=Date.now();if(d.t!='s')return;const my=this.get().mv.length;this.onstate(d);if(Array.isArray(d.mv)&&d.mv.length<this.get().mv.length&&Date.now()-this.last>900)this.send();if(d.st!=null&&d.sn!=this.sn){this.sn=d.sn;this.onstamp?.(d.st|0);}}
 stop(){clearInterval(this.tm);this.p.unsub('game');}}
if(typeof module!='undefined')module.exports={NetPool,NetLobby,NetGame,netTxt};
