/* 結果を1枚の画像にする。写真は使わない。端末の中だけで作り、どこにも送らない */
const KD="'Dela Gothic One','Hiragino Sans',sans-serif",KZG="'Zen Kaku Gothic New','Hiragino Sans','Yu Gothic',sans-serif";
async function cardOf(pid){
 const W=1080,P=64,ink='#1f1b1e',pap='#f5f6f3',T=table(),me=T.find(r=>r.p.id===pid),done=doneItems().filter(open_),all=S.items.every(open_),rows=[...T].sort((a,b)=>a.rank-b.rank||a.i-b.i),
  txt=done.map(i=>i.name+i.samples.map(s=>s.name).join('')).join('')+rows.map(r=>pn(r.p,r.i)).join('')+'格付けチェック一流二三皿洗いここまで結果位点倍0123456789-ABCDEFGHIJKL正解自分答えなし円全員の';
 try{await Promise.race([Promise.all([document.fonts.load(`40px 'Dela Gothic One'`,txt),document.fonts.load(`700 40px 'Zen Kaku Gothic New'`,txt)]),new Promise(o=>setTimeout(o,4000))])}catch{}
 const BH=it=>me?296:206,head=me?500:210,H=head+done.reduce((a,i)=>a+BH(i),0)+130+rows.length*76+P,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 x.fillStyle=ink;x.fillRect(0,0,W,H);x.textBaseline='alphabetic';
 /* 幅に入らない文字は、少しだけ縮め、それでも長ければ末尾を省く */
 const t=(s,X,Y,z,f,col_,w=W,al='left')=>{const F=n=>x.font=(f===KZG?'700 ':'')+n+'px '+f;F(z);let n=z;while(x.measureText(s).width>w&&n>z*.72)F(--n);if(x.measureText(s).width>w){while(s.length>1&&x.measureText(s+'…').width>w)s=s.slice(0,-1);s+='…'}x.fillStyle=col_;x.textAlign=al;x.fillText(s,X,Y);return x.measureText(s).width};
 t('格付けチェック',P,104,44,KD,pap);t(all?'':'ここまでの結果',W-P,104,34,KZG,pap,400,'right');
 let y=head;
 if(me){t(pn(me.p,me.i),P,196,50,KZG,pap,W-2*P);t(all?title(me.rate):me.rank+'位',P-6,410,190,KD,pap,560);if(all)t(me.rank+'位',W-P,316,76,KD,pap,340,'right');t(me.t+'点',W-P,410,76,KD,pap,340,'right')}else t('全員の結果',P,176,50,KD,pap);
 for(const it of done){const bg=col(it.color),fg=wine(it.color)?pap:ink,k=key(it),n=k.length,a=me?ansOf(it.id)[pid]||'':'',ok=a.length===n,h=BH(it),b=it.samples[0];
  x.fillStyle=bg;x.fillRect(0,y,W,h);
  t(it.name+(it.mult>1?`　${it.mult}倍`:''),P,y+66,44,KD,fg,me?W-2*P-230:W-2*P);if(me)t(ok?pts(it,a)+'点':'答えなし',W-P,y+68,54,KD,fg,220,'right');
  t(`1位　${b.mark}　${[b.name,yen(b.price)].filter(Boolean).join('　')}`,P,y+112,30,KZG,fg,W-2*P);
  const row=(s,Y,l,hit)=>{t(l,P,Y+37,30,KZG,fg);const g=Math.min(92,(W-2*P-120)/n),w=g-8;[...s].forEach((m,i)=>{const X=P+120+i*g,on=hit&&m===k[i];x.fillStyle=fg;x.strokeStyle=fg;x.lineWidth=3;if(on)x.fillRect(X,Y,w,54);else if(hit)x.strokeRect(X+1.5,Y+1.5,w-3,51);t(m,X+w/2,Y+41,34,KD,on?bg:fg,w,'center')})};
  row(k,y+132,'正解');if(me){if(ok)row(a,y+206,'自分',1);else t('自分　答えなし',P,y+243,30,KZG,fg)}y+=h}
 y+=86;t('全員の順位',P,y,40,KD,pap);y+=44;
 for(const r of rows){const on=r===me;if(on){x.fillStyle=pap;x.fillRect(P-20,y,W-2*P+40,68)}const f=on?ink:pap;t(r.rank+'位',P,y+48,38,KD,f,110);t(pn(r.p,r.i),P+130,y+47,36,KZG,f,430);if(all)t(title(r.rate),W-P-170,y+48,34,KD,f,170,'right');t(r.t+'点',W-P,y+48,38,KD,f,150,'right');y+=76}
 const url=c.toDataURL('image/png'),bin=atob(url.split(',')[1]),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
 const name=`格付けチェック_${(me?pn(me.p,me.i):'全員').replace(/[\\/:*?"<>|.\s]/g,'')}.png`;return{url,name,file:new File([u8],name,{type:'image/png'})}}
/* スマホは共有の画面を開き(「画像を保存」が選べる)、使えない端末ではダウンロードする */
const phone=()=>matchMedia('(pointer:coarse)').matches;
async function saveCard(c){if(phone()&&navigator.canShare?.({files:[c.file]})){try{await navigator.share({files:[c.file]});return'share'}catch(x){if(x.name==='AbortError')return''}}
 const a=document.createElement('a'),u=URL.createObjectURL(c.file);a.href=u;a.download=c.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),20000);return'dl'}
