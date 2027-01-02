// ===== GOALS: standing orders, battle of the day, promotions. Orders come back 12 hours after they are finished. Nothing here expires or punishes a day off. =====
// key: [text, how many, supply, may it be offered now?, progress from one finished battle c]
const ORD={
 kill:['Destroy 45 enemy units',45,5,()=>1,c=>c.S.killed],
 armour:['Destroy 18 tanks',18,5,()=>prog.un>1,c=>c.t.v_hard||0],
 foot:['Destroy 27 squads on foot',27,5,()=>1,c=>c.t.v_soft||0],
 heli:['Shoot down 6 helicopters',6,5,()=>prog.un>12,c=>c.t.v_air||0],
 bytank:['Destroy 27 units with your tanks',27,5,()=>prog.army.some(t=>E.T[t].tank),c=>c.t.b_tank||0],
 byfoot:['Destroy 15 units with troops on foot',15,5,()=>prog.army.some(t=>E.T[t].foot),c=>c.t.b_foot||0],
 byair:['Destroy 18 units with helicopters',18,5,()=>prog.army.some(t=>E.T[t].air&&!E.T[t].no),c=>c.t.b_air||0],
 win:['Win 5 battles',5,3,()=>1,c=>c.win],
 waves:['Hold 12 waves in Endless',12,5,()=>prog.un>2,c=>c.S.wv?E.heldWaves(c.S):0],
 clean:['Win 3 battles, losing no more than 1 unit in each',3,5,()=>1,c=>c.win&&c.S.lost<2],
 nostrike:['Win 4 battles without an air strike',4,3,()=>1,c=>c.win&&!c.S.used?.air],
 bonus:['Complete 3 bonus objectives',3,3,()=>cp().un<=LAST,c=>c.win&&c.bonus],
 triple:['Destroy 3 units in one turn, in 3 battles',3,3,()=>1,c=>(c.t.best||0)>2],
 ace:['Get 4 kills with one unit, in 2 battles',2,3,()=>1,c=>(c.S.best||0)>3],
 day:['Win a battle of the day',1,3,()=>prog.un>1&&prog.day!==today(),c=>c.win&&c.day]};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
// A finished order leaves {w: when its replacement comes}, 12 hours later. Unfinished ones stay as long as they like
const OWAIT=12*36e5,oLeft=w=>{const m=Math.max(1,Math.ceil((w-Date.now())/6e4));return m<60?`${m} min`:`${m/60|0} h${m%60?` ${m%60} min`:''}`},oSwap=()=>prog.osw>1&&prog.osw>Date.now()?Math.min(prog.osw,Date.now()+OWAIT):0;
function orders(){const T=Date.now(),o=prog.ord=(Array.isArray(prog.ord)?prog.ord:[]).filter(x=>x&&(ORD[x.k]||x.w>0)).slice(0,3),has=()=>o.map(x=>x.k);for(let i=0;i<o.length;i++)if(o[i].w){/* a clock set back must not make the wait longer */o[i].w=Math.min(o[i].w,T+OWAIT);if(o[i].w<=T){const n=newOrder(has());if(n)o[i]=n}}while(o.length<3){const n=newOrder(has());if(!n)break;o.push(n)}return o}
function newOrder(not){const l=Object.keys(ORD).filter(k=>!not.includes(k)&&k!==prog.olast&&ORD[k][3]());return l.length?{k:l[Math.random()*l.length|0],p:0}:null}
// after a battle: move every order on, pay the finished ones and bring in new ones. Returns what to show.
function ordersAfter(c){const out=[];orders().forEach((o,i)=>{if(o.w)return;const[t,n,pay,,f]=ORD[o.k],was=o.p;o.p=Math.min(n,o.p+(+f(c)||0));const done=o.p>=n;out.push({t,n,was,now:o.p,pay,done});if(done){prog.extra+=pay;prog.odn=(prog.odn||0)+1;prog.olast=o.k;prog.ord[i]={w:Date.now()+OWAIT}}});return out}
function swapOrder(i){const o=orders();if(oSwap()||!o[i]||o[i].w)return;const n=newOrder(o.map(x=>x.k));if(!n)return;o[i]=n;prog.osw=Date.now()+OWAIT;SND.click();store();menuText();document.querySelector('[data-go],#cont')?.focus({preventScroll:true})}
// ---- battle of the day: one map and one borrowed army, the same for everyone that day ----
const DAYS=[['Heavy metal',['heavy','heavy','jumbo','tank','tank','recov','rifles','mg']],['Air cavalry',['gunship','gunship','rocketh','strike','lift','jump','jump','zook','quad']],['Boots on the ground',['guard','guard','flamer','missile','missile','sniper','general','medic','quad','mg']],['The big guns',['mtank','rtank','hmort','jumbo','jumbo','quad','officer','rifles','mg']],['The old firm',['tank','tank','tank','td','td','small','rifles','rifles','mg','truck']],['One Maus',['behemoth','quad','rifles','rifles','mg','truck','zook']],['The raiders',['raider','raider','raider','amph','amph','bike','jump','eng','zook','assault']],['Eyes in the sky',['skyfort','stealth','chief','rifles','rifles','quad','tank']]];
function dayOf(d=today()){let h=2166136261;for(const c of d)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;h=(Math.imul(h^h>>>15,2246822507)>>>0);const n=Math.round(Date.parse(d+'T12:00:00Z')/864e5)||0,[name,army]=DAYS[n%DAYS.length],goal=['capture','kill','hold'][n%3],F={capture:2.1,kill:2,hold:1.15}[goal];return{d,name,army,m:`sk|${goal}|${h%8}|${1+h%9998}|${Math.round(E.might(army)*F*({'Boots on the ground':.68,'The raiders':.8,'Eyes in the sky':.85}[name]||1))}`}}
const DAYD=-1;let dayGo=false;
function startDay(){const D=dayOf(),s=E.start(D.m,DAYD,{army:D.army,tk:0,up:[]});s.daily=D.d;s.dname=D.name;return s}
async function enterDay(){dayGo=true;try{const D=dayOf();E.ensure(D.m);await enter(D.m)}finally{dayGo=false}}
const miniOf=a=>`<div class="mini">${a.map(t=>`<div>${thumb(t,0,2)}${E.T[t].n}</div>`).join('')}</div>`;
// ---- the XP pass: one line of 50 steps, filled by the XP of every battle. A finished step pays at once; there is nothing to collect. ----
// prog.pass = {n: steps finished, g: steps paid, x: XP towards the next one}. prog.pp: the paints it has given
// A reward is a number of credits, a paint, unit+paint, c:<crate> or a:<ascension points>. The only unit is the last step
const PASS=[2,'c:common',2,'green','a:10', 3,'c:attach','tan',3,'c:rare', 3,'white','a:10',3,'c:attach', 'navy',4,'c:common','a:15','c:rare', 4,'teal','c:attach',4,'a:20',
 'ash',4,'c:rare',5,'olive', 'c:attach',5,'a:20','plum','c:rare', 5,'c:attach','black',6,'a:25', 'rust',6,'c:rare','a:25','c:mythic', 6,'crimson','c:rare','a:40','mammoth+gold'],PN=PASS.length;
// how much XP step i takes: 250 for the first ten, 75 more for every ten after that. 20,000 in all
const passNeed=i=>250+75*(i/10|0);
function passGift(i){const r=PASS[i];if(typeof r==='number')return{s:r,txt:CR(r)};if(r.startsWith('c:')){const c=r.slice(2);return{s:0,c,txt:`a free ${E.CRATE[c].n}`}}if(r.startsWith('a:')){const a=+r.slice(2);return{s:0,a,txt:`${a} ascension points`}}const[u,p]=PAINTS[r]?[null,r]:r.split('+');return{u,p,s:0,txt:[u&&E.T[u].n,p&&`${PAINTS[p][0]} paint`].filter(Boolean).join(' and ')}}
const paintHas=k=>k==='blue'||prog.pb.includes(k)||prog.pp.includes(k);
// the pass before this one had other steps. WASP: the step that gave each paint, so paints already collected stay. pv3 marks an account that has moved over
const WASP={green:2,tan:7,white:12,navy:17,teal:22,black:27,gold:29,ash:41,olive:49,plum:66,rust:74,crimson:99};
function passNorm(o){const q=o.pass&&typeof o.pass==='object'?o.pass:{},i=x=>Math.max(0,x|0),g0=i(q.g);let n=Math.min(PN,i(q.n)),g=Math.min(n,g0);o.pp=(Array.isArray(o.pp)?o.pp:[]).filter((k,i,a)=>k in WASP&&a.indexOf(k)===i);if(!(o.pv3>=1)){o.pv3=1;for(const k in WASP)if(WASP[k]<g0&&!o.pp.includes(k))o.pp.push(k)}o.pass={n,g,x:n>=PN?0:Math.min(passNeed(n)-1,i(q.x))}}
// pays every finished step. Returns what was given, and how much of the credits went straight into a unit
function passPay(){const P=prog.pass,got=[];let worth=0;while(P.g<P.n){const G=passGift(P.g++);prog.extra+=G.s;let t=G.txt;if(G.c==='common')prog.box.f++;else if(G.c)prog.box.st[G.c]=(prog.box.st[G.c]||0)+1;if(G.a)prog.asp=Math.min(99999,prog.asp+G.a);if(G.u){const u=G.u;prog.extra+=E.SHOP[u];worth+=E.SHOP[u];prog.own[u]=(prog.own[u]||0)+1;lvs(u);const room=prog.army.length<E.MAXA;if(room)putIn(prog.army.length,u);t+=` (in your ${room?'army':'reserve'})`}if(G.p&&!prog.pp.includes(G.p))prog.pp.push(G.p);got.push([P.g,t])}return{got,worth}}
// puts a battle's XP into the pass and pays what it finishes. Returns what to show: the step before and after, and how full they were
function passXp(v,news){const P=prog.pass,k=()=>P.n>=PN?1:P.x/passNeed(P.n),a={n:P.n,k:k()};if(P.n<PN){P.x+=v;while(P.n<PN&&P.x>=passNeed(P.n)){P.x-=passNeed(P.n);P.n++}if(P.n>=PN)P.x=0}const r=passPay();for(const[i,t]of r.got)news.push(`XP pass, step ${i}: ${t}`);return{a,worth:r.worth,b:{n:P.n,k:k(),x:P.x,need:P.n<PN?passNeed(P.n):0}}}
function setPaint(){const k=PAINTS[prog.pa]&&paintHas(prog.pa)?prog.pa:'blue';if(k===PNT)return;paintKit(k);if(menu&&S&&W)place2()}
const ascArt=()=>`<div class="pasc" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2.2l3 6.300 6.900.900-5 4.800 1.200 6.900L12 17.700 5.900 21.100l1.200-6.900-5-4.800 6.900-.900z"/></svg></div>`;
const giftArt=(G,big)=>G.a?ascArt():art(G.u||(G.c?'box-'+G.c:G.p?'pt-'+G.p:'sup'+Math.min(6,G.s)),big),giftName=G=>G.u?E.T[G.u].n:G.c?E.CRATE[G.c].n:G.a?`${G.a} ascension`:G.p?`${PAINTS[G.p][0]} paint`:CR(G.s);
// the whole pass is this one line, left to right. The gold part is how far you are
function passHtml(){const P=prog.pass,end=P.n>=PN,need=end?0:passNeed(P.n),k=end?1:P.x/need;return `<p class="pln0">${end?'All 50 steps done':`Step ${P.n+1} of ${PN}<span>${P.x} of ${need} XP</span>`}</p>
 <div class="pln" tabindex="0" role="group" aria-label="The XP pass, 50 steps"><ol>${PASS.map((_,i)=>{const G=passGift(i),st=i<P.n?'got':i===P.n?'nx':'';return `<li class="${st} ${G.u?'last':i%2?'lo':''}" style="--k:${i<P.n?1:i===P.n?k.toFixed(3):0}"><div class="pg">${giftArt(G,!!G.u)}<span>${giftName(G)}</span></div><i>${st==='got'?`${ic('check')}<span class="vh">Step ${i+1} done</span>`:i+1}</i></li>`}).join('')}</ol></div>`}
// starts where you are. A mouse wheel moves along the line
function passSee(){const L=document.querySelector('.pln'),x=L?.querySelector('.nx')||L?.querySelector('li:last-child');if(!L||!x)return;L.scrollLeft=x.offsetLeft-L.clientWidth*.4+x.offsetWidth/2;L.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;e.preventDefault();L.scrollLeft+=e.deltaY},{passive:false})}
// vehicle paint, at the end of the Army screen
const paintHtml=()=>`<section class="ptsec"><h2>Vehicle paint</h2><div class="paints">${Object.entries(PAINTS).filter(([k])=>!PAINTX.includes(k)||paintHas(k)).map(([k,[n]])=>{const o=paintHas(k),at=PASS.findIndex(r=>String(r).split('+').includes(k))+1;return `<button data-paint="${k}" aria-pressed="${k===PNT}" ${o?'':'disabled'}>${art('pt-'+k)}<span><b>${n}</b><em>${k===PNT?'In use':o?'Owned':`XP pass, step ${at}`}</em></span></button>`}).join('')}</div></section>`;
function passBtn(){const P=prog.pass,end=P.n>=PN;return `<button class="day" data-scr="pass"><span><b>${end?'XP pass finished':`XP pass: step ${P.n+1} of ${PN}`}</b><em>${end?'You have everything in it':`${passNeed(P.n)-P.x} XP to ${passGift(P.n).txt}`}</em></span>${ic(end?'medal':'go')}</button>`}
// ---- account levels: XP comes from every battle, won or lost, and never goes down ----
const XLV=100,xpNeed=n=>100+25*(n-1);
function xpBar(x){let n=1,l=Math.max(0,x|0);while(n<XLV&&l>=xpNeed(n)){l-=xpNeed(n);n++}const top=n>=XLV;return{n,at:top?0:l,need:top?0:xpNeed(n),k:top?1:l/xpNeed(n),top}}
// accounts from before XP start with what their battles so far would have earned
const xpOld=p=>Math.min(1e7,(p.wins|0)*50+(p.k|0)*5+[p.st,p.hd?.[0]?.st,p.hd?.[1]?.st].reduce((a,x)=>a+Object.values(x||{}).reduce((s,m)=>s+50+m*10,0),0));
// each new level pays: a crate on the big ones, credits on the rest
const XPAY=2,xpGift=n=>n%10===0?'mythic':n%5===0?'rare':'';
function xpAdd(v,news){v=Math.round(v*2/3);const a=xpBar(prog.xp);prog.xp=Math.min(1e7,prog.xp+v);const b=xpBar(prog.xp);for(let n=a.n+1;n<=b.n;n++){const g=xpGift(n);if(g){prog.box.st[g]=(prog.box.st[g]||0)+1;news.push(`Level ${n} reached: a free ${E.CRATE[g].n}`)}else{prog.extra+=XPAY;news.push(`Level ${n} reached: ${CR(XPAY)}`)}}return{v,a,b}}
const xpNext=n=>{const g=xpGift(n);return g?`a free ${E.CRATE[g].n}`:CR(XPAY)};
// ---- promotions ----
const RKPAY=4;
function rankBar(p=prog){const m=medals(p),i=rankN(p),a=RANK[i][0],b=RANK[i+1]?.[0];return{i,m,name:RANK[i][1],next:RANK[i+1]?.[1],a,b,k:b?Math.min(1,(m-a)/(b-a)):1}}
const bar=(k,from=k)=>`<span class="pb" style="--f:${Math.round(from*100)}%;--t:${Math.round(k*100)}%"><i></i></span>`;
function goalsHtml(){const R=rankBar(),D=dayOf(),won=prog.day===D.d,o=orders(),M=E.ensure(D.m)||E.MIS[D.m];return `<section><h2>${R.name}</h2>${bar(R.k)}<p>${R.next?`${R.b-R.m} more medal${R.b-R.m===1?'':'s'} to ${R.next}, for ${CR(RKPAY)}`:'The highest rank there is'}</p></section><section><h2>Orders</h2>${o.map((x,i)=>{if(x.w)return `<div class="or ow"><b>Order complete</b><span>New order in <i data-ow="${x.w}">${oLeft(x.w)}</i></span></div>`;const[t,n,p]=ORD[x.k],sw=oSwap();return `<div class="or"><b>${t}</b><em>${CR(p)}</em>${bar(x.p/n)}<span>${x.p} of ${n}</span><button data-swap="${i}" ${sw?`disabled title="You can swap again in ${oLeft(sw)}"`:''} aria-label="Swap this order: ${t}">Swap</button></div>`}).join('')}</section>${prog.un>1?`<button class="day" data-day="1"><span><b>Battle of the day: ${D.name}</b><em>${won?'Won today. Play again for fun.':`${M.obj}. Borrowed army, ${CR(DAYPAY)}.`}</em></span>${ic(won?'medal':'go')}</button>`:''}${passBtn()}`}
const DAYPAY=5;
// the countdowns on the front screen, and the new order when one runs out
setInterval(()=>{const L=document.querySelectorAll('[data-ow]');if(!L.length||document.hidden)return;if([...L].some(x=>+x.dataset.ow<=Date.now())){orders();store();menuText()}else for(const x of L)x.textContent=oLeft(+x.dataset.ow)},15e3);
// ---- callouts for good turns ----
let comboN=0,comboT='';
function killCall(v){const k=S.turn+'|'+S.side;if(S.side||menu)return;if(comboT!==k){comboT=k;comboN=0}comboN++;const boss=E.isBoss(E.MIS[S.m],v.t);if(boss)callout(`${E.T[v.t].n} destroyed`,'',1);else if(comboN>1)callout(['Double kill','Triple kill','Rampage','Unstoppable'][Math.min(comboN,5)-2],comboN>4?`${comboN} this turn`:'',comboN>3);if(boss||comboN>1)SND.combo(boss?5:Math.min(comboN,6))}
function callout(t,sub,big){let c=$('call');if(!c){c=document.createElement('div');c.id='call';c.setAttribute('role','status');$('hud').append(c)}c.innerHTML=`<b>${t}</b>${sub?`<span>${sub}</span>`:''}`;c.className='';void c.offsetWidth;c.className=big?'on big':'on'}
// ---- the result screen ----
function resultHtml(r){const{o,M,m,st,T,gain,news,ords,mvp,rk0,rk1,left,xp,ps}=r,sk=!!M.sk,go=o.win&&!sk&&m<LAST,up=rk1.i>rk0.i,R=rk1;
 return `<header>${o.win&&!sk?`<div class="big" role="img" aria-label="${st} of 3 medals">${[1,2,3].map(i=>`<svg class="ic ${i<=st?'y':''}" style="--d:${i*.28}s" aria-hidden="true"><use href="#i-medal"/></svg>`).join('')}</div>`:''}<h1>${M.def?(w=>`${w} wave${w===1?'':'s'} held`)(E.heldWaves(S)):M.goal==='endless'?`Held for ${T} turn${T===1?'':'s'}`:o.win?'Victory':'Defeat'}</h1><p>${o.why}${left?` ${left}`:''}</p></header>
 <div class="rc"><div>${mvp?`<div class="mvp">${thumb(mvp.t,0,S.tk||0)}<div><span>Best unit</span><b>${E.T[mvp.t].n}</b><em>${mvp.kills} kill${mvp.kills===1?'':'s'}</em></div></div>`:''}<dl><div><dt>Turns</dt><dd>${T}</dd></div><div><dt>Destroyed</dt><dd>${S.killed}</dd></div><div><dt>Lost</dt><dd>${S.lost}</dd></div>${M.def?`<div><dt>Best run</dt><dd>${prog.wave[S.d]||0}</dd></div>`:M.goal==='endless'?`<div><dt>Best</dt><dd>${prog.best[S.d]||T}</dd></div>`:''}</dl>${news.length?`<ul>${news.map(n=>`<li>${ic('medal')}${n}</li>`).join('')}</ul>`:''}</div>
 <div><div class="pay"><b data-count="${gain}">+${gain}</b><span>credits earned</span></div><div class="or rk xpr ${xp.b.n>xp.a.n?'done':''}"><b>${xp.b.n>xp.a.n?`Level ${xp.b.n} reached`:`Level ${xp.b.n}`}</b><em>+${xp.v} XP</em>${bar(xp.b.k,xp.b.n>xp.a.n?0:xp.a.k)}</div><div class="or rk xpr ${ps.b.n>ps.a.n?'done':''}"><b>${ps.b.n>=PN?'XP pass finished':`XP pass, step ${ps.b.n+1}`}</b><em>${ps.b.need?`${ps.b.x} of ${ps.b.need} XP`:''}</em>${bar(ps.b.k,ps.b.n>ps.a.n?0:ps.a.k)}</div>${S.duel?duRes():''}${ords.map(x=>`<div class="or ${x.done?'done':''}"><b>${x.t}</b><em>${x.done?`+${CR(x.pay)}`:`${x.now} of ${x.n}`}</em>${bar(x.now/x.n,x.was/x.n)}</div>`).join('')}${sk?'':`<div class="or rk ${up?'done':''}"><b>${up?`Promoted to ${R.name}`:R.next?`Next rank: ${R.next}`:R.name}</b><em>${up?`+${CR(RKPAY*(rk1.i-rk0.i))}`:R.b?`${R.m} of ${R.b} medals`:''}</em>${bar(up?1:R.k,up||rk0.i!==R.i?0:rk0.k)}</div>`}</div></div>
 <nav>${go?`<button class="main" data-go="${m+1}">Next battle: ${E.MIS[m+1].name}${ic('go')}</button>`:''}${S.duel?`<button class="main" data-scr="duel">${ic('duel')}${o.win?'Next rival':'Back to the arena'}</button>`:''}${S.duel&&o.win?'':`<button ${go||S.duel?'':'class="main"'} data-again>${ic('retry')}${o.win?'Play again':'Try again'}</button>`}${supply()&&!S.daily&&!S.duel?`<button data-scr="army">${ic('tank')}Army, ${CR(supply())}</button>`:''}${freeBox()?`<button data-scr="crate">${ic('crate')}Open free crate</button>`:''}<button data-go="menu">Main menu</button></nav>`}
function resultShow(gain){const b=document.querySelector('#res [data-count]');if(!b||RM||!gain)return;const t0=performance.now()+500;let last=0;b.textContent='+0';const f=t=>{if(!b.isConnected)return;const k=Math.max(0,Math.min(1,(t-t0)/900)),n=Math.round(gain*k);if(n!==last){last=n;b.textContent='+'+n;SND.tick(n)}if(k<1)requestAnimationFrame(f);else b.textContent='+'+gain};requestAnimationFrame(f);setTimeout(()=>{if(b.isConnected)b.textContent='+'+gain},2200)}
// ===== MUSIC: one track, music.mp3, looped. It is fetched whole, since some phones refuse to stream it, starts with the first tap, and waits while the game is hidden or muted =====
const MUS={a:null,g:null,url:'',load(){const on=u=>{MUS.url=u;if(MUS.a){MUS.a.src=u;MUS.tick()}};fetch('music.mp3').then(r=>r.ok?r.blob():Promise.reject()).then(b=>on(URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}))),()=>on('music.mp3'))},vol(v){if(MUS.g)MUS.g.gain.setTargetAtTime(v*.9,MUS.g.context.currentTime,.4);MUS.tick()},
 start(){const c=SND.ctx();if(!c||MUS.a)return;const a=MUS.a=new Audio();a.loop=true;if(MUS.url)a.src=MUS.url;/* through the sound engine, because phones ignore an audio element's own volume */MUS.g=c.createGain();MUS.g.gain.value=0;c.createMediaElementSource(a).connect(MUS.g).connect(c.destination);MUS.vol(cfg.m/100);setInterval(MUS.tick,900)},
 tick(){const a=MUS.a,c=SND.ctx();if(!a||!a.src||!c||a.error)return;const want=SND.on&&!document.hidden&&cfg.m>0;if(want&&a.paused)a.play().catch(()=>{});else if(!want&&!a.paused)a.pause()}};
setTimeout(MUS.load,1200);setTimeout(SND.load,300);setTimeout(SND.loadEng,500);setTimeout(()=>{if(prog.own.reaper||prog.army.includes('reaper'))eagleWarm()},2600);
// the music steps back for a moment under the big sounds
SND.dip=(d,to)=>{if(!MUS.g||!cfg.m)return;const g=MUS.g.gain,t=MUS.g.context.currentTime,v=cfg.m/100*.9;g.cancelScheduledValues(t);g.setTargetAtTime(v*to,t,.06);g.setTargetAtTime(v,t+d,.5)};
document.addEventListener('click',()=>MUS.tick());// phones only let sound begin on a tap
document.addEventListener('visibilitychange',()=>{const c=SND.ctx();if(c&&SND.on)document.hidden?c.suspend():c.resume();MUS.tick()});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;setTimeout(MUS.start,0);if(b.dataset.swap)swapOrder(+b.dataset.swap);if(b.dataset.paint){prog.pa=b.dataset.paint;setPaint();SND.fix();store();show('army',1);document.querySelector(`[data-paint="${prog.pa}"]`)?.focus({preventScroll:true})}if(b.dataset.day){SND.click();const s=saved();if(s&&!s.daily&&(s.turn>1||s.units.some(u=>u.moved||u.acted)))ask('Play the battle of the day?',`Your battle at ${E.MIS[s.m].name}, turn ${s.turn}, will be replaced once this one begins.`,'Play it',enterDay);else enterDay()}});
document.addEventListener('input',e=>{if(e.target.id==='smus'){cfg.m=+e.target.value;MUS.vol(cfg.m/100);lsSet(KEY+'cfg',cfg)}});
