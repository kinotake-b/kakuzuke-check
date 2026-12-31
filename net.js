/* 端末どうしのやりとり。
   公開の中継所(MQTT)を3つ同時に使い、どれかが止まっても届くようにする。
   中身は送る前に暗号化し、鍵はリンクの # より後ろにだけ入れる(中継所には渡らない)。 */
{
const LOCAL=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const URLS=LOCAL?['ws://localhost:9001']:['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const subs=new Map(),seen=new Set();let clients=null;
const b64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
const un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const rnd=n=>b64(crypto.getRandomValues(new Uint8Array(n)));
function start(){if(clients)return;clients=[];if(!window.mqtt)return;
 for(const u of URLS){const c=mqtt.connect(u,{clientId:'kkz'+rnd(9),clean:true,reconnectPeriod:2000,connectTimeout:8000,keepalive:20});
  c.on('connect',()=>{for(const[t,s]of subs){c.subscribe(t,{qos:0},()=>s.up())}});
  c.on('message',(t,p)=>subs.get(t)?.got(new Uint8Array(p)));c.on('error',()=>{});clients.push(c)}
 const kick=()=>{if(document.visibilityState==='visible')for(const c of clients)if(!c.connected)try{c.reconnect()}catch{}};document.addEventListener('visibilitychange',kick);addEventListener('online',kick)}
/* side: 自分の側の名前, peer: 相手の側の名前 */
const EC={name:'ECDH',namedCurve:'P-256'};
window.KZ={rnd,
 pair:()=>crypto.subtle.generateKey(EC,false,['deriveKey']),
 pubOf:async p=>b64(new Uint8Array(await crypto.subtle.exportKey('raw',p.publicKey))),
 shared:async(priv,pub)=>crypto.subtle.deriveKey({name:'ECDH',public:await crypto.subtle.importKey('raw',un64(pub),EC,false,[])},priv,{name:'AES-GCM',length:256},false,['encrypt','decrypt']),
 async seal(k,o){const iv=crypto.getRandomValues(new Uint8Array(12));return b64(iv)+'.'+b64(new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify(o)))))},
 async unseal(k,t){const[a,b]=t.split('.');return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(a)},k,un64(b))))},
 connected:()=>!!clients?.some(c=>c.connected),
 async open({room,key,side,peer,onmsg,onup}){
  const k=await crypto.subtle.importKey('raw',un64(key),'AES-GCM',false,['encrypt','decrypt']);
  const inT=`kkz1/${room}/${side}`,outT=`kkz1/${room}/${peer}`;
  const got=async u=>{try{const id=b64(u.slice(0,12));if(seen.has(id))return;seen.add(id);if(seen.size>3000)seen.delete(seen.values().next().value);
    const d=await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},k,u.slice(12));onmsg(JSON.parse(new TextDecoder().decode(d)))}catch{}};
  let bc=null;try{bc=new BroadcastChannel(inT);bc.onmessage=ev=>got(ev.data)}catch{}
  let out=null;try{out=new BroadcastChannel(outT)}catch{}
  subs.set(inT,{got,up:()=>onup?.()});start();clients.forEach(c=>c.connected&&c.subscribe(inT,()=>onup?.()));onup?.();
  return{async send(o){const iv=crypto.getRandomValues(new Uint8Array(12)),d=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify(o)))),m=new Uint8Array(12+d.length);m.set(iv);m.set(d,12);
   out?.postMessage(m);clients.forEach(c=>c.connected&&c.publish(outT,m,{qos:0}))}}}};
let lock;const wake=async()=>{try{if(document.visibilityState==='visible')lock=await navigator.wakeLock.request('screen')}catch{}};
KZ.wake=()=>{wake();document.addEventListener('visibilitychange',wake)};
}
