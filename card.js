/* 結果を画像にする。端末の中だけで作り、どこにも送らない。me=自分の結果 race=得点レース fin=最終結果 ans=正解 */
const KD="'Dela Gothic One','Hiragino Sans',sans-serif",KZG="'Zen Kaku Gothic New','Hiragino Sans','Yu Gothic',sans-serif",INK='#1f1b1e',PAP='#f5f6f3',CW=1080,CP=64;
const KINDS=[['me','自分の結果','称号と、品目ごとの答え合わせ'],['race','得点レース','1品目ごとの順位の動き'],['fin','最終結果','全員の順位と、品目ごとの点数'],['ans','正解','商品名、値段、写真']];
function sheet(H){const c=document.createElement('canvas');c.width=CW;c.height=Math.ceil(H);const x=c.getContext('2d');x.fillStyle=INK;x.fillRect(0,0,CW,H);x.textBaseline='alphabetic';
 /* 幅に入らない文字は、少しだけ縮め、それでも長ければ末尾を省く */
 const t=(s,X,Y,z,f,c1,w=CW,al='left')=>{s=String(s);const F=n=>x.font=(f===KZG?'700 ':'')+n+'px '+f;F(z);let n=z;while(x.measureText(s).width>w&&n>z*.72)F(--n);if(x.measureText(s).width>w){while(s.length>1&&x.measureText(s+'…').width>w)s=s.slice(0,-1);s+='…'}x.fillStyle=c1;x.textAlign=al;x.fillText(s,X,Y);return x.measureText(s).width};
 return{c,x,t}}
const fgOf=it=>wine(it.color)?PAP:INK,ended=()=>S.items.every(open_);
function headOf(t,name){t('格付けチェック',CP,100,40,KD,PAP);t(ended()?'':'ここまでの結果',CW-CP,100,32,KZG,PAP,400,'right');if(name)t(name,CP,178,58,KD,PAP,CW-2*CP)}
const DRAW={
 me(pid){const T=table(),me=T.find(r=>r.p.id===pid),done=doneItems().filter(open_),all=ended(),rows=[...T].sort((a,b)=>a.rank-b.rank||a.i-b.i),head=500,BH=296,{c,x,t}=sheet(head+done.length*BH+130+rows.length*76+CP);
  headOf(t);t(pn(me.p,me.i),CP,196,50,KZG,PAP,CW-2*CP);t(all?title(me.rate):me.rank+'位',CP-6,410,190,KD,PAP,560);if(all)t(me.rank+'位',CW-CP,316,76,KD,PAP,340,'right');t(me.t+'点',CW-CP,410,76,KD,PAP,340,'right');let y=head;
  for(const it of done){const bg=col(it.color),fg=fgOf(it),k=key(it),n=k.length,a=ansOf(it.id)[pid]||'',ok=a.length===n,b=it.samples[0];x.fillStyle=bg;x.fillRect(0,y,CW,BH);
   t(it.name+(it.mult>1?`　${it.mult}倍`:''),CP,y+66,44,KD,fg,CW-2*CP-230);t(ok?pts(it,a)+'点':'答えなし',CW-CP,y+68,54,KD,fg,220,'right');t(`1位　${b.mark}　${[b.name,yen(b.price)].filter(Boolean).join('　')}`,CP,y+112,30,KZG,fg,CW-2*CP);
   const row=(s,Y,l,hit)=>{t(l,CP,Y+37,30,KZG,fg);const g=Math.min(92,(CW-2*CP-120)/n),w=g-8;[...s].forEach((m,i)=>{const X=CP+120+i*g,on=hit&&m===k[i];x.fillStyle=fg;x.strokeStyle=fg;x.lineWidth=3;if(on)x.fillRect(X,Y,w,54);else if(hit)x.strokeRect(X+1.5,Y+1.5,w-3,51);t(m,X+w/2,Y+41,34,KD,on?bg:fg,w,'center')})};
   row(k,y+132,'正解');if(ok)row(a,y+206,'自分',1);else t('自分　答えなし',CP,y+243,30,KZG,fg);y+=BH}
  y+=86;t('全員の順位',CP,y,40,KD,PAP);y+=44;
  for(const r of rows){const on=r===me;if(on){x.fillStyle=PAP;x.fillRect(CP-20,y,CW-2*CP+40,68)}const f=on?INK:PAP;t(r.rank+'位',CP,y+48,38,KD,f,110);t(pn(r.p,r.i),CP+130,y+47,36,KZG,f,430);if(all)t(title(r.rate),CW-CP-170,y+48,34,KD,f,170,'right');t(r.t+'点',CW-CP,y+48,38,KD,f,150,'right');y+=76}
  return c},
 race(){const it=doneItems().filter(open_),n=it.length,m=act().length,L=[];for(let k=1;k<=n;k++)L.push(standing(k));const top=Math.max(1,...L.flat().map(r=>r.t)),RH=54,PH=76+m*RH+44,gap=40,w=(CW-2*CP-gap)/2,{c,x,t}=sheet(236+Math.ceil(n/2)*PH+CP-30);
  headOf(t,'得点レース');L.forEach((rs,k)=>{const wide=n%2&&k===n-1,X=wide||k%2===0?CP:CP+w+gap,W=wide?CW-2*CP:w,y=236+Math.floor(k/2)*PH,q=it[k],bg=col(q.color),prev=k?L[k-1]:null;
   x.fillStyle=bg;x.fillRect(X,y,W,56);t(`${k+1}　${q.name}${q.mult>1?`　${q.mult}倍`:''}`,X+16,y+40,30,KD,fgOf(q),W-32);
   for(const r of [...rs].sort((a,b)=>a.pos-b.pos)){const Y=y+66+r.pos*RH,d=r.t-(prev?.find(z=>z.id===r.id).t||0),bx=X+206,bw=W-206-140;t(r.rank+'位',X,Y+36,25,KD,PAP,60);t(r.name,X+66,Y+35,25,KZG,PAP,132);x.fillStyle='#3b3539';x.fillRect(bx,Y+12,bw,30);x.fillStyle=q.color==='#a3172b'?'#c93a4e':bg;x.fillRect(bx,Y+12,Math.max(0,r.t)/top*bw,30);t(r.t,X+W-72,Y+37,28,KD,PAP,62,'right');t(d>0?'+'+d:d,X+W,Y+36,23,KZG,PAP,60,'right')}});
  return c},
 fin(){const T=table(),rows=[...T].sort((a,b)=>a.rank-b.rank||a.i-b.i),it=doneItems().filter(open_),n=it.length,all=ended(),R1=116,TR=70,{c,x,t}=sheet(236+rows.length*R1+130+84+rows.length*TR+100+CP);headOf(t,all?'最終結果':'順位');let y=236;const top=Math.max(1,...T.map(r=>r.t));
  for(const r of rows){const w1=r.rank===1;x.fillStyle=w1?'#ffd84a':'#3b3539';x.fillRect(CP,y,CW-2*CP,R1-12);const f=w1?INK:PAP;t(r.rank+'位',CP+24,y+70,52,KD,f,130);t(pn(r.p,r.i),CP+180,y+68,46,KZG,f,330);if(all)t(title(r.rate),CW-CP-210,y+69,46,KD,f,190,'right');t(r.t+'点',CW-CP-24,y+70,52,KD,f,170,'right');y+=R1}
  y+=66;t('品目ごとの点数',CP,y,40,KD,PAP);y+=34;const X0=CP+180,W0=112,g=(CW-CP-W0-X0)/n;
  it.forEach((q,j)=>{const X=X0+j*g,f=fgOf(q);x.fillStyle=col(q.color);x.fillRect(X,y,g-4,84);const cut=/.ジュース$/.test(q.name),a=cut?q.name.slice(0,-4):q.name;t(a,X+(g-4)/2,y+(cut?36:q.mult>1?36:52),21,KD,f,g-12,'center');if(cut||q.mult>1)t([cut?'ジュース':'',q.mult>1?q.mult+'倍':''].filter(Boolean).join(' '),X+(g-4)/2,y+66,19,KZG,f,g-10,'center')});t('合計',CW-CP,y+54,28,KD,PAP,W0,'right');y+=84;
  for(const r of rows){x.fillStyle='#57504f';x.fillRect(CP,y+TR-2,CW-2*CP,2);t(pn(r.p,r.i),CP,y+46,30,KZG,PAP,170);it.forEach((q,j)=>{const v=pts(q,ansOf(q.id)[r.p.id]);t(v??'なし',X0+j*g+(g-4)/2,y+47,v===null?22:32,KD,PAP,g-8,'center')});t(r.t,CW-CP,y+48,36,KD,PAP,W0,'right');y+=TR}
  t('1品目10点満点。同点なら、1位を多く当てた人が上。',CP,y+52,26,KZG,PAP,CW-2*CP);return c},
 async ans(pid){const done=doneItems().filter(open_),RH=66,HH=pid?204:158,{c,x,t}=sheet(226+done.reduce((a,i)=>a+HH+i.samples.length*RH+24,0));headOf(t,'正解');let y=226;
  const pic=s=>new Promise(o=>{const u=src(s);if(!u)return o(null);const i=new Image();i.onload=()=>o(i);i.onerror=()=>o(null);i.src=u});
  for(const it of done){const bg=col(it.color),fg=fgOf(it),k=key(it),n=k.length,A=ansOf(it.id),h=HH+n*RH+24,P=await Promise.all(it.samples.map(s=>pic(s.photo))),any=P.some(Boolean);x.fillStyle=bg;x.fillRect(0,y,CW,h);
   t(it.name+(it.mult>1?`　${it.mult}倍`:''),CP,y+70,46,KD,fg,CW-2*CP);t('1位を当てた人：'+(act().map((p,j)=>(A[p.id]||'').length===n&&A[p.id][0]===k[0]?pn(p,j):'').filter(Boolean).join('、')||'なし'),CP,y+118,28,KZG,fg,CW-2*CP);
   if(pid){const a=A[pid]||'',v=pts(it,a);t(`自分の答え：${[...a].join(' ')||'なし'}　${v??0}点`,CP,y+164,30,KZG,fg,CW-2*CP)}
   it.samples.forEach((s,j)=>{const Y=y+HH-20+j*RH,p=P[j],X=any?CP+270:CP+190;x.fillStyle=fg;x.fillRect(CP,Y,CW-2*CP,2);t(j+1+'位',CP,Y+45,32,KZG,fg,90);x.fillStyle=fg;x.fillRect(CP+100,Y+10,60,48);t(s.mark,CP+130,Y+46,32,KD,bg,56,'center');if(p){const q=Math.min(76/p.width,60/p.height);x.drawImage(p,CP+180+(76-p.width*q)/2,Y+4+(60-p.height*q)/2,p.width*q,p.height*q)}t(s.name||'商品名なし',X,Y+45,32,KZG,fg,CW-CP-170-X);t(yen(s.price),CW-CP,Y+45,32,KZG,fg,160,'right')});y+=h}
  return c}};
async function cardOf(kind,pid){
 const done=doneItems().filter(open_),txt=done.map(i=>i.name+i.samples.map(s=>s.name).join('')).join('')+act().map(pn).join('')+KINDS.map(k=>k[1]).join('')+'格付けチェック一流二三皿洗いここまで結果順位点倍0123456789.,+-ABCDEFGHIJKL正解自分答えなし円全員の合計品目ごと数満同なら多く当てた人が上、。：（）';
 try{await Promise.race([Promise.all([document.fonts.load(`40px 'Dela Gothic One'`,txt),document.fonts.load(`700 40px 'Zen Kaku Gothic New'`,txt)]),new Promise(o=>setTimeout(o,4000))])}catch{}
 const c=await DRAW[kind](pid),jp=kind==='ans',url=jp?c.toDataURL('image/jpeg',.92):c.toDataURL('image/png'),bin=atob(url.split(',')[1]),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
 const w=act().findIndex(p=>p.id===pid),label=KINDS.find(k=>k[0]===kind)[1],who=w>=0&&(kind==='me'||kind==='ans')?pn(act()[w],w).replace(/[\\/:*?"<>|.\s]/g,'')+'_':'',name=`格付けチェック_${who}${label}.${jp?'jpg':'png'}`;return{kind,label,url,name,file:new File([u8],name,{type:jp?'image/jpeg':'image/png'})}}
/* スマホは共有の画面を開き(「画像を保存」が選べる)、使えない端末ではダウンロードする */
const phone=()=>matchMedia('(pointer:coarse)').matches;
async function saveCards(cs){const files=cs.map(c=>c.file);if(phone()&&navigator.canShare?.({files})){try{await navigator.share({files});return'share'}catch(x){if(x.name==='AbortError')return''}}
 for(const c of cs){const a=document.createElement('a'),u=URL.createObjectURL(c.file);a.href=u;a.download=c.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),20000);if(cs.length>1)await new Promise(o=>setTimeout(o,500))}return'dl'}
