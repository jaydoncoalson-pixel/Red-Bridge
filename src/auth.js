// ===== SIGNING IN: every account has a username and a password. =====
// The password itself is never kept, only a salted PBKDF2 result (a.pw = {s: salt, h: result, n: rounds, t: when it was set}).
// This keeps people who share the game out of each other's accounts. It is a lock on the game's door, not bank security: say so in the text.
const GATE=1,PWMIN=6,PWMAX=100,b64=u=>btoa(String.fromCharCode(...u)),unb=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const okPw=p=>p&&typeof p==='object'&&typeof p.s==='string'&&typeof p.h==='string'&&p.s.length<60&&p.h.length<60&&p.n>=1e4&&p.n<=2e6?{s:p.s,h:p.h,n:p.n|0,t:+p.t||0}:null;
async function pwBits(pw,salt,n){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw.normalize('NFC')),'PBKDF2',false,['deriveBits']);return b64(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:n},k,256)))}
async function pwMake(pw){const s=crypto.getRandomValues(new Uint8Array(16)),n=2e5;return{s:b64(s),h:await pwBits(pw,s,n),n,t:Date.now()}}
// wrong tries are counted per account and kept, so reloading does not reset the wait
async function pwTry(a,pw){const T=AC.tr=AC.tr||{},r=T[a.id]||{c:0,u:0},left=Math.ceil((r.u-Date.now())/1000);if(left>0&&left<=60)return`Too many wrong tries. Wait ${left} second${left===1?'':'s'}.`;const h=await pwBits(pw,unb(a.pw.s),a.pw.n);if(h===a.pw.h){delete T[a.id];lsSet(KEY+'acc',AC);return''}r.c++;if(r.c>=5){r.c=0;r.u=Date.now()+30000}T[a.id]=r;lsSet(KEY+'acc',AC);return r.u>Date.now()?'Too many wrong tries. Wait 30 seconds.':'That password is not right.'}
const pwBad=(p,q)=>p.length<PWMIN?`Use at least ${PWMIN} characters for the password.`:p!==q?'The two passwords are not the same.':'';
const pwIn=(n,l,k,x='')=>`<div class="afn"><label for="${n}">${l}</label><span class="pwf"><input id="${n}" name="${k}" type="password" maxlength="${PWMAX}" autocomplete="${k==='old'?'current-password':'new-password'}" ${x}><button type="button" data-eye="${n}" aria-pressed="false">Show</button></span></div>`;
const pwTwo=id=>`${pwIn('pw1-'+id,'Password','pw',`placeholder="At least ${PWMIN} characters"`)}${pwIn('pw2-'+id,'Password again','pw2')}<p class="pwn">Pick one you don't use anywhere else. It can't be shown again, so write it down.${ONL?' It can\'t be reset by email either. Don\'t use your real name as your username.':''}</p>`;
// ---- the sign-in screen, on top of everything until somebody is in ----
let gMode='',gId='',gSwitch=false;
const gateOn=()=>!$('gate').hidden;
function gate(mode,id='',sw=false){if(!GATE)return;gMode=mode;gId=id;gSwitch=sw;const L=alive().filter(a=>!a.auto).sort((a,b)=>b.t-a.t),a=L.find(x=>x.id===id);let h='';
 if(mode==='list')h=`<h2>Who is playing?</h2><div class="gl">${L.map(x=>`<button data-gate="login" data-id="${x.id}">${badge(x)}<span><b>${hs(x.name)}</b><em>${rank(x.prog)}</em></span>${ic(x.pw?'lock':'go')}</button>`).join('')}</div>${L.length<8?`<button class="wide" data-gate="new">Create an account</button>`:''}`;
 if(mode==='login'&&a)h=`<div class="gw">${badge(a)}<div><h2>${hs(a.name)}</h2><p>${rank(a.prog)}, ${wonN(a.prog)} of ${LAST+1} battles won</p></div></div><form data-login="${a.id}"><input type="text" name="username" autocomplete="username" value="${hs(a.name)}" hidden>${pwIn('gpw','Password','old')}<p class="acerr" role="alert"></p><button class="main wide">Log in</button></form><div class="gb">${sw?'<button data-gate="close">Cancel</button>':'<button data-gate="list">Choose another account</button>'}</div>`;
 if(mode==='set'&&a)h=`<div class="gw">${badge(a)}<div><h2>Set a password</h2><p>For ${hs(a.name)}</p></div></div><p>Every account now needs a password. All your progress stays as it is.</p><form data-setpw="${a.id}"><input type="text" name="username" autocomplete="username" value="${hs(a.name)}" hidden>${pwTwo('s')}<p class="acerr" role="alert"></p><button class="main wide">Save password</button></form>${sw?'<div class="gb"><button data-gate="close">Cancel</button></div>':L.length>1?'<div class="gb"><button data-gate="list">Choose another account</button></div>':''}`;
 if(mode==='new')h=`<h2>Create an account</h2>${acForm(null,L.length?'<button type="button" data-gate="list">Log in instead</button>':'')}`;
 if(ONL)h=ONL.html(mode);
 $('gin').innerHTML=h;$('gate').hidden=false;for(const e of document.body.children)if(e.id!=='gate'&&e.id!=='load'&&e.tagName!=='SCRIPT'&&e.tagName!=='STYLE')e.inert=true;$('gsync').textContent=ONL?'':Cloud.text();$('gate').scrollTop=0;const f=$('gin').querySelector('input:not([hidden]),button');f?.focus({preventScroll:true})}
function gateClose(){$('gate').hidden=true;$('gin').innerHTML='';gMode='';for(const e of document.body.children)e.inert=false}
// what this visitor has to do before playing, if anything
function gateCheck(){if(!GATE||ONL)return;const c=cur(),L=alive().filter(a=>!a.auto);if(AC.out||c.auto)return gate(L.length?'list':'new');if(!c.pw)return gate('set',c.id);if(gateOn()&&!gSwitch)gateClose()}
// news from the online copy while the screen is up. Never wipes something being typed.
function gateSync(){if(!gateOn())return;$('gsync').textContent=Cloud.text();if(ONL)return;if([...$('gin').querySelectorAll('input:not([hidden]):not([type=radio])')].some(i=>i.value))return;if(gMode==='set'&&!gSwitch&&cur().pw)AC.out=1;if(!gSwitch)gateCheck()}
function logIn(a){AC.out=0;a.auto=0;const left=AC.cur!==a.id;if(left||menu)useAcc(a);lsSet(KEY+'acc',AC);gateClose();SND.flag();if(left||menu){if(!menu)S.over=S.over||{win:0,why:''};toMenu()}}
async function logOut(){if(ONL)await ONL.out();AC.out=1;acEdit=acDel=null;lsSet(KEY+'acc',AC);shut();toMenu();gate('list')}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;if(D.eye){const i=$(D.eye),on=i.type==='password';i.type=on?'text':'password';b.textContent=on?'Hide':'Show';b.setAttribute('aria-pressed',on);i.focus()}
 if(D.gate==='login'){SND.click();const a=AC.list.find(x=>x.id===D.id);if(a)gate(a.pw?'login':'set',a.id,gSwitch)}else if(D.gate==='close'){SND.click();gateClose();show('acct')}else if(D.gate){SND.click();gate(D.gate)}});
document.addEventListener('submit',async e=>{const f=e.target,D=f.dataset;if(!(D.login||D.setpw||D.kill))return;e.preventDefault();const b=f.querySelector('button.main'),er=f.querySelector('.acerr'),V=k=>f.elements[k]?.value||'',bad=(t,k)=>{er.textContent=t;const i=f.elements[k];i.value='';i.focus()};if(b.disabled)return;er.textContent='';b.disabled=true;
 try{if(D.login){const a=alive().find(x=>x.id===D.login);if(!a?.pw)return gateCheck();const t=await pwTry(a,V('old'));return t?bad(t,'old'):logIn(a)}
  if(D.setpw){const a=alive().find(x=>x.id===D.setpw),t=pwBad(V('pw'),V('pw2'));if(!a)return gateCheck();if(t)return bad(t,V('pw').length<PWMIN?'pw':'pw2');if(a.pw)return gate('login',a.id,gSwitch);a.pw=await pwMake(V('pw'));touch(a);return logIn(a)}
  const a=cur();if(ONL){const q=await ONL.kill(a,V('old'));return q&&bad(q,'old')}let t=await pwTry(a,V('old'));if(t)return bad(t,'old');
  return acKill(a)}
 catch(x){console.error(x);er.textContent='This browser could not check the password. Reload the page and try again.'}finally{b.disabled=false}});
