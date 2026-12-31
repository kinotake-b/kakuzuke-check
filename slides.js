/* 点数の計算と、スライド・得点表の描画(進行画面と参加者のスマホで共通) */
let S={players:[],items:[],answers:{},room:null},cur='cover',step=0;
/* ゲームに入っている人。名前もスマホもない空の枠は数えない */
const act=()=>{const a=S.players.filter(p=>p.name||p.cid);return a.length?a:S.players};
const ansOf=id=>S.answers[id]||(S.answers[id]={});
/* 点数 */
const key=it=>it.samples.map(s=>s.mark).join('');const marks=it=>[...key(it)].sort();
function pts(it,a){const c=key(it),n=c.length;if(!a||a.length<n)return null;
 if(!it.ready)return 0;let v=a[0]===c[0]?5:a[0]===c[n-1]?-2:a[0]===c[1]?2:0;if(a[n-1]===c[n-1])v+=3;if(a===c)v+=2;return v*it.mult}
const open_=it=>it.revealed&&it.ready;
const shown=()=>S.items.filter(open_);
function table(){const done=shown(),max=done.reduce((t,i)=>t+10*i.mult,0);
 const r=act().map((p,i)=>{let t=0,hits=0;done.forEach(it=>{const a=ansOf(it.id)[p.id];t+=pts(it,a)||0;if(a&&a.length===it.samples.length&&a[0]===key(it)[0])hits++});return{p,i,t,hits,rate:max?t/max:0}});
 r.forEach(x=>x.rank=1+r.filter(y=>y.t>x.t||(y.t===x.t&&y.hits>x.hits)).length);return r}
const pn=(p,i)=>p.name||(i+1)+'人目';
const title=r=>r>=.7?'一流':r>=.45?'二流':r>=.2?'三流':'皿洗い';
const STR='<svg viewBox="0 0 26 24" role="img" aria-label="全部正解"><path d="M2 3L13 12L2 21ZM24 3L13 12L24 21Z"/></svg>',HALF='<svg viewBox="0 0 26 24" role="img" aria-label="一番高いものを正解"><path d="M23 3V21H3Z"/></svg>';
function boardHTML(edit){const t0=table(),rows=edit?S.players.map((p,i)=>({...(t0.find(r=>r.p===p)||{p,idle:1}),i})):t0,any=shown().length;
 return `<table class="bd" style="--n:${S.items.length}"><thead><tr><th class="nm" scope="col">名前</th>${inOrder().map(it=>{const b=`${nm(it.name||'名前なし')}${it.mult>1?`<small>${it.mult}倍</small>`:''}${edit?`<small class="rd">${it.ready?'正解ずみ':'正解まだ'}</small>`:''}`;return `<th scope="col" style="background:${col(it.color)};${wine(it.color)?'color:#f5f6f3':''}">${edit?`<button data-ed="${e(it.id)}" title="品目を編集">${b}</button>`:b}</th>`}).join('')}<th class="tt" scope="col">合計</th>${edit?'<th class="ad"><button data-add aria-label="品目を追加">追加</button></th>':''}</tr></thead><tbody>${rows.map(r=>{let c=0;return `<tr><th class="nm" scope="row">${edit?`<div class="pl"><input type="text" id="n-${e(r.p.id)}" data-n="${e(r.p.id)}" value="${e(r.p.name)}" placeholder="${r.i+1}人目の名前" aria-label="${r.i+1}人目の名前" maxlength="12"><button data-dp="${e(r.p.id)}" aria-label="${e(pn(r.p,r.i))}を外す">×</button></div>`:e(pn(r.p,r.i))}</th>${inOrder().map(it=>{const a=ansOf(it.id)[r.p.id];if(r.idle||!open_(it))return `<td class="fr"><div class="w">${a&&a.length>=it.samples.length?'回答済み':''}</div></td>`;const v=pts(it,a);c+=v||0;const k=key(it);return `<td class="fr"><div class="p">${v===null?'':a===k?STR:a[0]===k[0]?HALF:''}<b>${v===null?'－':v}</b></div><div class="c d">${c}</div></td>`}).join('')}<td class="tt d">${any&&!r.idle?r.t:''}${any&&!r.idle?`<small>${r.rank}位</small>`:''}</td>${edit?'<td class="ad"></td>':''}</tr>`}).join('')}</tbody></table>`}

/* スライド */
/* 出題順は決めない。終わった品目は出した順、次の品目は「品目を選ぶ」で決める */
const doneItems=()=>{const p=(S.played||[]).map(id=>S.items.find(x=>x.id===id)).filter(x=>x?.revealed);return[...p,...S.items.filter(x=>x.revealed&&!p.includes(x))]};
const nowItem=()=>S.items.find(x=>x.id===S.now&&!x.revealed);
const inOrder=()=>{const d=doneItems(),n=nowItem();return[...d,...(n?[n]:[]),...S.items.filter(x=>!d.includes(x)&&x!==n)]};
function slides(){const a=[{k:'cover',n:'表紙'},{k:'join',n:'参加する'},{k:'rules',n:'ルール'},{k:'points',n:'点数'}],d=doneItems(),now=nowItem();
 const put=(it,i,T)=>T.forEach(([t,n])=>a.push({k:t+':'+it.id,t,it,i,n:`${it.name||'名前なし'}：${n}`})),T=[['q','出題'],['in','回答'],['rv','正解'],['sb','得点表']];
 d.forEach((it,i)=>put(it,i,T));if(S.items.some(x=>!x.revealed))a.push({k:'pick',n:'品目を選ぶ'});if(now)put(now,d.length,T.slice(0,3));
 if(d.length)a.push({k:'sum',n:'これまでの正解'});a.push({k:'fin',n:'結果発表'});return a}
/* 終わった品目の正解を、1画面に並べる */
function recapHTML(view){const d=doneItems().filter(open_),n=d.length,c=n<2?1:n<5?2:n<7?3:4;
 return `<section class="s dark rc"><div class="rg" style="--c:${c};--m:${Math.ceil(n/c)}">${d.map(it=>{const k=key(it)[0],A=ansOf(it.id),hit=act().map((p,j)=>(A[p.id]||'').length===it.samples.length&&A[p.id][0]===k?pn(p,j):'').filter(Boolean).join('、')||'なし';
  return `<div class="rp${wine(it.color)?' w':''}" style="background:${col(it.color)};--k:${col(it.color)}"><div class="rh"><h2>${nm(it.name)}</h2><p>1位を当てた人：${e(hit)}</p>${S.me?`<p class="mine">自分の答え：<b class="d">${e([...(A[S.me]||'')].join(' ')||'なし')}</b>　${pts(it,A[S.me])??0}点</p>`:''}</div><ol${it.samples.length>6?' class="mn"':''}>${it.samples.map((x,j)=>`<li${j?'':' class="t1"'}><span>${j+1}位</span><b class="d">${e(x.mark)}</b><i>${img(x.photo,x.name)}</i><em>${e(x.name||'商品名なし')}</em><strong>${yen(x.price)}</strong></li>`).join('')}</ol></div>`}).join('')}</div></section>`}
const link=(f,...a)=>new URL(f,location.href.split('#')[0]).href+'#'+a.join('.');
const qr=t=>{const q=qrcode(0,'M');q.addData(t);q.make();return q.createSvgTag({cellSize:4,margin:16,scalable:true})};
const lab=(i,n)=>i===0?'一番高い':i===n-1?'一番安い':(i+1)+'番目';
const online=()=>act().some(p=>p.cid);
function steps(s){return s.t==='rv'?(s.it.ready?s.it.samples.length:0):s.t==='in'?(online()?1:0):s.k==='fin'?Math.min(2,shown().length):0}
function sty(it){return `style="background:${col(it.color)};--c:${col(it.color)};--bg:${col(it.color)}"`}
/* 結果発表: 出した順に点を足しながら、棒と順位を動かす */
const LAP=1700;
function laps(){const it=doneItems().filter(open_),n=it.length,m=Math.min(2,n),at=k=>k<=0?0:k>=m?n:n-1;return{it,from:at(step-1),to:at(step)}}
function standing(k){const it=laps().it.slice(0,k),end=k===laps().it.length&&k>0;const r=act().map((p,i)=>({id:p.id,i,name:pn(p,i),t:it.reduce((a,x)=>a+(pts(x,ansOf(x.id)[p.id])||0),0)}));
 if(end)for(const x of table()){const y=r.find(z=>z.id===x.p.id);y.rank=x.rank;y.ti=title(x.rate)}else r.forEach(x=>x.rank=1+r.filter(y=>y.t>x.t).length);
 [...r].sort((a,b)=>a.rank-b.rank||a.i-b.i).forEach((x,j)=>x.pos=j);return r}
function finHTML(){const{it,from,to}=laps(),n=act().length,r=standing(from),top=Math.max(1,...standing(it.length).map(x=>x.t),...standing(to).map(x=>x.t));
 return `<section class="s dark fn" data-race="${from},${to},${top}"><div class="hdr"><h2>結果発表</h2><span class="lap">${it.length?`${it.length}品目の合計`:'まだ点数がありません'}</span></div><div class="race" style="--n:${n}">${r.map(x=>`<div data-id="${e(x.id)}" style="--r:${x.pos}"><span class="rk d">${from?x.rank+'位':''}</span><span class="nn">${e(x.name)}</span><span class="tr"><i style="width:${Math.max(0,x.t)/top*100}%"></i></span><span class="to d">${x.t}</span><span class="ti d"></span></div>`).join('')}</div></section>`}
const raceTime=()=>{const{from,to}=laps();return to>from?(to-from)*LAP+300:0};
/* 描いたあとに呼ぶ。画面が描き直されたら自然に止まる */
async function race(root){const el=root.querySelector('[data-race]');if(!el||el.dataset.on)return;el.dataset.on=1;const[from,to,top]=el.dataset.race.split(',').map(Number),{it}=laps(),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,wait=t=>new Promise(o=>setTimeout(o,t));
 const row=Object.fromEntries([...el.querySelectorAll('[data-id]')].map(x=>[x.dataset.id,x])),lap=el.querySelector('.lap');let was=standing(from);
 if(to===from){if(to===it.length&&to)finish();return}if(!calm)await wait(300);
 for(let k=from+1;k<=to;k++){if(!el.isConnected)return;const x=it[k-1],now=standing(k);lap.textContent=x.name+(x.mult>1?'　'+x.mult+'倍':'');lap.style.background=col(x.color);lap.style.color=wine(x.color)?'#f5f6f3':'#1f1b1e';lap.classList.add('on');
  for(const y of now){const d=row[y.id],a=was.find(z=>z.id===y.id).t,b=d.querySelector('.to'),bar=d.querySelector('i');bar.style.background=col(x.color);bar.style.width=Math.max(0,y.t)/top*100+'%';d.classList.toggle('up',y.t>a);
   const t0=performance.now(),D=calm?1:900,f=t=>{const q=Math.min(1,Math.max(0,(t-t0)/D));b.textContent=Math.round(a+(y.t-a)*(1-(1-q)**3));if(q<1)requestAnimationFrame(f);else b.textContent=y.t};requestAnimationFrame(f)}
  if(!calm)await wait(650);if(!el.isConnected)return;for(const y of now){row[y.id].style.setProperty('--r',y.pos);row[y.id].querySelector('.rk').textContent=y.rank+'位'}was=now;if(!calm)await wait(LAP-650)}
 if(to===it.length)finish();
 function finish(){el.classList.add('end');lap.textContent='決着';lap.style.background='#f5f6f3';lap.style.color='#1f1b1e';for(const y of standing(to)){const d=row[y.id];d.querySelector('.ti').textContent=y.ti;d.classList.toggle('win',y.rank===1)}
  if(calm)return;const c=document.createElement('div');c.className='cf';c.setAttribute('aria-hidden','true');c.innerHTML=Array.from({length:70},(_,i)=>`<i style="left:${Math.random()*100}%;background:${COL[i%COL.length]};animation-delay:${Math.random()*1.2}s;animation-duration:${2.2+Math.random()*1.8}s"></i>`).join('');el.append(c);setTimeout(()=>c.remove(),5500)}}
/* view: 参加者のスマホで見るとき。押すボタンを出さない */
function slideHTML(anim,view){const s=slides().find(x=>x.k===cur)||slides()[0],it=s.it,W=it?(wine(it.color)?' wine':'')+(it.samples.length>5?' many':''):'';let h='';
 if(s.k==='cover')h=`<section class="s dark cv"><div class="l"><h2>格付け<br>チェック</h2><p class="sub">一番高いのは、どれだ。</p><p class="who">${act().length}人で挑戦、全${S.items.length}問</p></div><div class="r">${S.items.map((x,j)=>`<div style="background:${col(x.color)};height:${40+60*(j+1)/S.items.length}%;${wine(x.color)?'color:#f5f6f3':''}">${nm(x.name)}</div>`).join('')}</div></section>`;
 else if(s.k==='join'){const u=view?'':link('join.html',S.room.id,S.room.key);h=`<section class="s jn"><div class="t"><h2>スマホで参加</h2><p class="sub">${view?'参加している人':'カメラでQRコードを読み取り、名前を入れる。アプリも登録もいりません。'}</p><ul>${act().map((p,j)=>p.cid?`<li>${e(pn(p,j))}</li>`:'').join('')||'<li class="no">まだ誰も参加していません</li>'}</ul>${view?'':'<p class="fine">進行役と正解係も、同じQRから入れます。</p>'}</div>${view?'':`<div class="qr"><div>${qr(u)}</div><button data-copy="${e(u)}">参加リンクをコピー</button></div>`}</section>`}
 else if(s.k==='pick'){const d=doneItems();h=`<section class="s dark pk"><div class="pkh"><h2>次の品目</h2>${!view&&d.length?'<button data-sum>これまでの正解</button>':''}</div><div class="tl">${S.items.map(x=>{const u=x.revealed,c=`<span class="im">${img(x.photo,x.name)||art(x)}</span><span class="d">${nm(x.name||'名前なし')}</span><span>${u?`${d.indexOf(x)+1}問目に終了`:`${x.samples.length}種類${x.mult>1?`、点数${x.mult}倍`:''}`}</span>`,st=`class="${u?'dn':''}${wine(x.color)?' w':''}" style="background:${col(x.color)}"`;return view||u?`<div ${st}>${c}</div>`:`<button data-pick="${e(x.id)}" ${st}>${c}</button>`}).join('')}</div></section>`}
 else if(s.k==='sum')h=recapHTML(view);
 else if(s.k==='rules')h=`<section class="s"><h2>ルール</h2><div class="li"><p>目隠しで食べて、飲んで、高いと思う順を決める。</p><p>スマホで、高い順に並べ替えて出す。</p><p>全員が出すまで、味の感想は口に出さない。</p></div><p class="fine">食物アレルギーがある人は、始める前に進行役へ。</p></section>`;
 else if(s.k==='points'){const m=S.items.filter(x=>x.mult>1).map(x=>`${e(x.name)}は${x.mult}倍`).join('、');h=`<section class="s"><h2>点数のつけ方</h2><div class="li">${[['5点','一番高いものを当てた'],['2点','2番目に高いものを、一番高いと答えた'],['3点','一番安いものを当てた'],['+2点','順番が全部合っていた'],['-2点','一番安いものを、一番高いと答えた']].map(x=>`<div class="sr"><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div><p class="fine">1品目10点満点。${m?m+'。':''}同点なら、一番高いものを多く当てた人が上。</p></section>`}
 else if(s.t==='q')h=`<section class="s q${W}" ${sty(it)}><div class="t"><p class="sub">${s.i+1}問目${it.mult>1?`　点数${it.mult}倍`:''}</p><p class="d n${it.name.replace(/ジュース$/,'').length>5?' long':''}">${nm(it.name||'名前なし')}</p><p class="ask">一番高いのは、どれ？</p><div class="pls">${marks(it).map(m=>`<span class="pt">${e(m)}</span>`).join('')}</div></div><div class="pic" data-drop="${e(it.id)}">${img(it.photo,it.name)||art(it)}${view?'':`<label>${it.photo?'写真を変える':'写真を入れる'}<input type="file" id="qph" accept="image/*" data-iph="${e(it.id)}"></label>`}</div></section>`;
 else if(s.t==='in'){const M=marks(it),A=ansOf(it.id),left=act().filter(p=>(A[p.id]||'').length<M.length).length,hide=step<steps(s)||(view&&/\?/.test(Object.values(A).join('')));
  h=`<section class="s${W}" ${sty(it)}><h2>${e(it.name)}の答え</h2><p class="fine" style="margin-top:4px">${hide||view&&!online()?'答えは、全員が出してから見せます。':view?'左ほど高いと思った順。':[...act()].every(p=>(A[p.id]||'').length>=M.length)?'左が一番高いと思ったもの、右が一番安いと思ったもの。':'高いと思う順に記号を押す。もう一度押すと取り消し。'}${left?`あと${left}人。`:'全員そろいました。'}</p><div class="ans">${act().map((p,j)=>`<div><span class="who">${e(pn(p,j))}</span>${hide&&(p.cid||(A[p.id]||'').length>=M.length)?`<span class="st${(A[p.id]||'').length<M.length?' no':''}">${(A[p.id]||'').length<M.length?'考え中':'出した'}</span>`:!view&&(A[p.id]||'').length>=M.length&&S.fix!==p.id+it.id?`<span class="od">${[...A[p.id]].map((m,q)=>`<span class="pt">${e(m)}</span>`).join('')}</span><button class="fx" data-fx="${e(p.id)}" aria-label="${e(pn(p,j))}の答えを直す">直す</button>`:view?`<span class="d ord">${e(M.length>5?A[p.id]||'答えなし':[...(A[p.id]||'')].join('＞')||'答えなし')}</span>`:M.map(m=>{const n=(A[p.id]||'').indexOf(m);return `<button data-a="${e(p.id)}" data-k="${e(m)}" aria-pressed="${n>=0}" aria-label="${e(pn(p,j))} ${e(m)}">${e(m)}<small>${n>=0?n+1+'番':'\u00a0'}</small></button>`}).join('')}</div>`).join('')}</div></section>`}
 else if(s.t==='rv'&&!it.ready)h=`<section class="s${W}" ${sty(it)}><h2>${e(it.name)}の正解</h2><div class="li"><p>正解がまだ入力されていません。</p><p>正解係に、全部の値段を入れてもらってください。入力が終わると、ここで発表できます。</p></div></section>`;
 else if(s.t==='rv'){const n=it.samples.length,A=ansOf(it.id),c=key(it),who=f=>act().map((p,j)=>[A[p.id],pn(p,j)]).filter(x=>x[0]&&x[0].length>=n&&f(x[0])).map(x=>x[1]).join('、')||'なし',mi=act().map((p,j)=>(A[p.id]||'').length<n?pn(p,j):'').filter(Boolean);
  h=`<section class="s${W}" ${sty(it)}><h2>${e(it.name)}の正解</h2><div class="rv">${it.samples.map((x,j)=>{const on=j>=n-step,now=anim&&j===n-step?' on':'';return `<div><span class="k">${lab(j,n)}</span>${on?`<span class="pt${now}">${e(x.mark)}</span>${img(x.photo,x.name)}<span class="g">${e([x.name,yen(x.price)].filter(Boolean).join('　'))}${j===0?`<span class="hit">当てた人：${e(who(a=>a[0]===c[0]))}</span>`:j===n-1?`<span class="hit">当てた人：${e(who(a=>a[n-1]===c[n-1]))}</span>`:''}</span>`:'<span class="pt z">？</span>'}</div>`}).join('')}</div>${mi.length&&step<n?`<p class="fine">まだ答えがない人（0点になります）：${e(mi.join('、'))}</p>`:''}</section>`}
 else if(s.t==='sb')h=`<section class="s sb"><h2>${s.i+1}問目までの得点</h2><div class="scroll">${boardHTML(false)}</div></section>`;
 else h=finHTML();
 return h}
const nextLabel=s=>s.k==='pick'?'結果発表へ':s.k==='sum'?(S.items.some(x=>!x.revealed)?'品目を選ぶ':'結果発表へ'):s.t==='rv'&&!s.it.ready?'品目を選ぶ':step<steps(s)?(s.t==='rv'?'正解を開く':s.t==='in'?'答えを見せる':step===0&&steps(s)>1?'得点レースを始める':'最後の品目を開く'):'次へ';
