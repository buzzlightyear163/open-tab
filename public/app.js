const $=i=>document.getElementById(i),B=document.body,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// Sample numbers only ever show in the Claude preview, never on the real site.
const DEMO=/(^|\.)(claude|claudeusercontent|anthropic)\.(ai|com)$/.test(location.hostname)||!!window.claude||location.protocol==='file:'||(location.hostname==='localhost'&&location.hash==='#demo');
const S={bud:0,cnt:0,spent:0,funded:0,shut:!DEMO,known:DEMO,night:(h=>h<8||h>=17)(new Date().getHours()),busy:false,perDay:20};
const EST=.00016,money=(n,d=5)=>'$'+(+n).toFixed(d),usd=n=>'$'+(+n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),avg=()=>S.cnt?S.spent/S.cnt:EST;
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let ins=[],outs=[],drawBoard=()=>{},onCoin=()=>{},onGuest=()=>{},printPaper=()=>{};
if(DEMO){const now=Date.now();S.bud=42.1837;S.cnt=18204;S.spent=2.9163;S.funded=45.1;
 ins=[[3,8.4],[21,12.2],[47,9.5],[70,15]].map(([h,v])=>({at:now-h*36e5,usd:v,note:'Creator fees'}));
 outs=[[2,.00019,241,331],[3,.00011,233,174],[5,.00031,612,498],[6,.00006,228,75],[9,.00012,240,192],[12,.00024,305,419],[14,.00009,236,133]].map(([m,cost,i,o],k)=>({no:18204-k,at:now-m*6e4,cost,in:i,out:o}))}
const boardRows=()=>outs.slice(0,5).map(r=>['No. '+r.no,+r.cost]);

function nums(){$('bud').textContent=S.known?money(S.bud,3):'-';$('cnt').textContent=S.known?S.cnt.toLocaleString('en-US'):'-';$('avg').textContent=S.cnt?money(avg()):'-';books();dollar()}
function pay(who,c,i=230+Math.random()*200|0,o=80+Math.random()*350|0){S.bud=Math.max(0,S.bud-c);S.cnt++;S.spent+=c;outs.unshift({no:S.cnt,at:Date.now(),cost:c,in:i,out:o});outs.length=Math.min(outs.length,50);nums();drawBoard();if(pop.kind)openPop(pop.kind,1)}
function fund(c){S.bud+=c;S.funded+=c;ins.unshift({at:Date.now(),usd:c,note:'Creator fees'});ins.length=Math.min(ins.length,50);nums();onCoin();if(pop.kind)openPop(pop.kind,1)}

/* live numbers */
function apply(d){const had=S.known,oldNo=outs[0]?.no||0,oldFunded=S.funded;S.known=true;S.bud=+d.budget;S.cnt=+d.calls;S.spent=+d.spent;S.funded=+d.funded;S.perDay=d.per_day;S.paused=d.paused;ins=d.funding;outs=d.receipts;
 if(had&&outs[0]&&outs[0].no>oldNo){onGuest();printPaper()}if(had&&S.funded>oldFunded){onCoin();say(usd(S.funded-oldFunded)+' just landed in the jar.')}
 if(S.shut===d.open)setShut(!d.open,had);nums();drawBoard();stamps();document.querySelectorAll('.pd').forEach(e=>e.textContent=S.perDay);if(pop.kind)openPop(pop.kind,1)}
async function poll(){if(DEMO)return;try{if(!document.hidden){const r=await fetch('api/state'),d=await r.json();if(d.live)apply(d)}}catch{}setTimeout(poll,4000)}

/* speech */
let sayT,sayAt='tab';function say(t,ms=3200,who='tab'){$('say').textContent=t;$('say').classList.add('on');sayAt=who;clearTimeout(sayT);if(ms)sayT=setTimeout(()=>$('say').classList.remove('on'),ms)}

/* small windows in the room */
const pop={kind:null};
function openPop(k,keep){if(pop.kind===k&&!keep)return closePop();pop.kind=k;const p=$('pop');
 const rows=(a,f,none)=>a.length?`<ul>${a.slice(0,4).map(f).join('')}</ul>`:`<p><b>${none}</b></p>`,left=Math.floor(S.bud/avg()/100)*100;
 p.innerHTML='<button class="x">Close</button>'+(k==='in'?`<h2>Money in</h2><p>Creator fees from $TAB trades go in the jar, and the jar pays for answers.</p>${rows(ins,r=>`<li><span>${esc(r.note)}, ${ago(r.at)}</span><b>${usd(r.usd)}</b></li>`,'Nothing in the jar yet.')}`
 :k==='out'?`<h2>Money out</h2><p>What each answer really cost, down to the token.</p>${rows(outs,r=>`<li><span>No. ${+r.no}, ${ago(r.at)}</span><b>${money(r.cost)}</b></li>`,'No receipts yet.')}`
 :`<h2>About ${left.toLocaleString('en-US')} answers left</h2><p>That is what ${usd(S.bud)} buys at ${S.cnt?"the average so far":'list price'}. At zero, Tab stops until new fees arrive.</p>${DEMO?`<button class="go" id="dry">${S.shut?'Refill the tab':'See an empty tab'}</button>`:''}`);
 p.hidden=false;p.style.animation=keep?'none':'';p.querySelector('.x').onclick=closePop;if($('dry'))$('dry').onclick=()=>{closePop();shut(!S.shut)}}
function closePop(){pop.kind=null;$('pop').hidden=true}
$('b1').onclick=()=>openPop('in');$('b2').onclick=()=>openPop('out');$('b3').onclick=()=>openPop('avg');
addEventListener('keydown',e=>e.key==='Escape'&&closePop());

/* light and closing time */
function mood(){B.classList.toggle('night',S.night);B.classList.toggle('shut',S.shut);$('lights').setAttribute('aria-pressed',S.night)}
$('lights').onclick=lights;function lights(){if(S.shut)return say('No money, no lights.');S.night=!S.night;mood();say(S.night?'Cosy.':'Morning already?')}
function setShut(v,talk){S.shut=v;if(v&&radio.on)radio.toggle();if(talk)say(v?(S.paused?'Closed for a moment. Back soon.':'Tab is empty. Back when fees land.'):'And we are open!',5000);
 $('ask').disabled=v;$('send').disabled=v||S.busy;$('ask').placeholder=v?(S.paused?'Closed for a moment':'Closed until new fees land'):'Ask Tab anything';mood();drawBoard()}
let keepBud=0;function shut(v){if(v){keepBud=S.bud;S.bud=0}else S.bud=keepBud;setShut(v,true);nums();if(!v)onCoin()}

/* menu */
const MENU=[['straight','Straight answer','No warm-up, no small talk.','Ask anything'],['five','Like I am five','Big ideas in small words.','What should Tab explain?'],['roast','House roast','Your plan, lightly burned. One real tip on the side.','What should Tab roast?'],
['second','Second opinion','The best case for it and the best case against it.','What are you thinking of doing?'],['name','Name it','Six names for a pet, a project or a boat.','What needs a name?'],['dinner','What is in the fridge','Say what you have. Tab makes it dinner.','What do you have at home?']];
let style='';
$('items').innerHTML=MENU.map(([k,n,d])=>`<li><button data-k="${k}"><span class="n"><span>${n}</span><i>$0</i></span><span class="d">${d}</span></button></li>`).join('');
function order(k){const m=MENU.find(x=>x[0]===k);style=m?k:'';$('order').hidden=!m;if(m)$('order').firstElementChild.textContent='You ordered: '+m[1];if(!S.shut)$('ask').placeholder=m?m[3]:'Ask Tab anything'}
$('items').onclick=e=>{const b=e.target.closest('button');if(!b)return;order(b.dataset.k);scrollTo({top:0,behavior:calm?'auto':'smooth'});if(S.shut)say('Kitchen is closed until fees land.');else{setTimeout(()=>$('ask').focus({preventScroll:true}),calm?0:500);say('Coming right up. Tell me more.')}};
$('unorder').onclick=()=>order('');

/* asking */
const canned={'Explain a black hole to a five year old':"Imagine a drain in space so strong that even light goes down it. That's why it looks black. It was once a giant star that got very, very squished.",
'Name my cat after a cheese':'Brie if she is soft. Gouda if he is good. Halloumi if there is squeaking at 5 am.','What can I cook with eggs and rice?':'Egg fried rice. Cook the rice, let it cool, fry it hot in oil, push it aside and scramble two eggs in the gap. Mix, add soy sauce, done in ten minutes.'};
$('chips').innerHTML=Object.keys(canned).map(t=>`<button type="button">${t}</button>`).join('');
$('chips').onclick=e=>{if(e.target.tagName==='BUTTON')run(e.target.textContent)};
$('form').onsubmit=e=>{e.preventDefault();const t=$('ask').value.trim();if(t&&!S.busy){$('ask').value='';run(t)}};
let hist=[],turn=0,last=null,ctl=null;
$('clear').onclick=()=>{hist=[];turn++;ctl?.abort();S.busy=false;$('talk').hidden=$('after').hidden=true;$('intro').hidden=$('chips').hidden=false;$('send').disabled=S.shut;$('say').classList.remove('on')};
const ai=DEMO?(async()=>window.claude?.use?await window.claude.use('sample'):null)().catch(()=>null):null;
const SYS="You are Tab, the friendly AI host of Open Tab, a public AI paid for by a shared pot of trading fees. Answer directly and accurately in the visitor's language, plain text, no markdown, under 90 words, warm with dry wit. Never give trading advice or promise gains.";
const OOPS={empty:'The tab is empty, so nothing was charged. Tab opens again when new fees land.',paused:'Closed for a moment. Try again soon.',limit:'That was your last question today. Your card gets fresh stamps at midnight UTC.',slow:'Easy. Wait a minute, then ask again.',busy:'The tab has hit its ceiling for this hour. Try again a little later.',model:'The AI did not answer. Your question was not counted, so ask it again.',books:'The books are not reachable right now, so Tab will not spend anything. Try again in a minute.',bad:'That question could not be sent. Keep it under 600 characters.'};
async function run(t){if(S.busy)return;if(S.shut)return say(S.paused?'Closed for a moment.':'I would love to. The jar is empty.');S.busy=true;const me=++turn,sty=style;$('send').disabled=true;closePop();
 $('intro').hidden=$('chips').hidden=true;$('talk').hidden=false;$('rc').hidden=$('after').hidden=true;$('q').textContent=t;$('ans').textContent='Tab is thinking...';say('Hmm.',0);
 const msgs=[...hist,{role:'user',content:t}].slice(-7),show=x=>{if(me===turn)$('ans').textContent=x};let out='',bill=null,err=null;
 if(DEMO){const s=await Promise.race([ai,new Promise(r=>setTimeout(r,2500,null))]);
  try{if(!s||canned[t])throw 0;const m=msgs.map(x=>({...x}));m[0].content=SYS+(sty?'\nStyle ordered: '+MENU.find(x=>x[0]===sty).slice(1,3).join('. '):'')+'\n\nVisitor: '+m[0].content;out=(await s(m,{cache:false,onText:({text})=>show(text)})).text}
  catch{out=canned[t]||'This preview has no AI connected here, so I can only answer the example questions.';for(let i=0;i<out.length&&me===turn;i+=2){show(out.slice(0,i));await new Promise(r=>setTimeout(r,16))}}
  const a=Math.ceil((SYS.length+msgs.reduce((n,x)=>n+x.content.length,0))/4),b=Math.ceil(out.length/4);bill={cost:a*1e-7+b*5e-7,in:a,out:b,left:Math.max(0,left()-1)}}
 else{ctl=new AbortController();
  try{const r=await fetch('api/ask',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({messages:msgs,style:sty}),signal:ctl.signal});
   if(!r.ok){const d=await r.json().catch(()=>({}));err=d.error||'model';if(d.left!=null)setLeft(d.left)}
   else{const rd=r.body.getReader(),dec=new TextDecoder();let buf='';for(;;){const{done,value}=await rd.read();buf+=done?'\n':dec.decode(value,{stream:true});let i;while((i=buf.indexOf('\n'))>=0){const l=buf.slice(0,i).trim();buf=buf.slice(i+1);if(!l)continue;const o=JSON.parse(l);if(o.t){out+=o.t;show(out)}else if(o.done)bill=o;else if(o.error)err=o.error}if(done)break}if(!bill&&!err&&!out)err='model'}}
  catch(e){if(me!==turn)return;if(!out)err='books'}}
 if(me!==turn)return;S.busy=false;$('send').disabled=S.shut;
 if(err){show(OOPS[err]||OOPS.model);say(err==='limit'?'See you tomorrow.':'Hm. No luck.');$('chips').hidden=false;$('ask').value=t;return}
 show(out+(bill?.cut?'\n\n(The answer was cut off.)':''));hist=[...msgs,{role:'assistant',content:out.slice(0,4000)}].slice(-6);order('');if(!bill)return;
 if(DEMO)pay('You',bill.cost,bill.in,bill.out);else if(bill.no){S.bud=+bill.budget;S.cnt=bill.calls;S.spent=+bill.spent;outs.unshift({no:bill.no,at:Date.now(),cost:bill.cost,in:bill.in,out:bill.out});nums();drawBoard()}
 $('rc').innerHTML=`<div><span>Question</span><span>${+bill.in} tokens</span></div><div><span>Answer</span><span>${+bill.out} tokens</span></div><div><b>Paid by the tab${bill.estimated?' (estimated)':''}</b><b>${money(bill.cost)}</b></div><div><span>You pay</span><span>$0.00</span></div>`;
 $('rc').hidden=$('after').hidden=false;last={q:t,a:out,...bill,no:bill.no||S.cnt};setLeft(bill.left);printPaper();say('On the house.')}

/* the visitor's card */
const day=()=>new Date().toISOString().slice(0,10);
function left(){const c=store.get('tab-card');return c&&c.d===day()?c.n:S.perDay}
function setLeft(n){store.set('tab-card',{d:day(),n});memLeft=n;stamps()}let memLeft=null;
function stamps(){const n=memLeft??left(),used=S.perDay-n;$('cardN').textContent=`${n} of ${S.perDay} left`;$('left').textContent=`${n} questions left today`;
 $('stamps').innerHTML=Array.from({length:S.perDay},(_,i)=>`<svg viewBox="-1 -1 36 30" class="${i<used?'u':''}" aria-hidden="true"><path d="M0 28c4 0 5-2 5-6V9c0-6 3-9 9-9h6c6 0 9 3 9 9v13c0 4 1 6 5 6z"/><ellipse cx="13.5" cy="13" rx="2" ry="3.4"/><ellipse cx="21" cy="13" rx="2" ry="3.4"/></svg>`).join('')}

/* share a receipt */
const TABP='M0 28c4 0 5-2 5-6V9c0-6 3-9 9-9h6c6 0 9 3 9 9v13c0 4 1 6 5 6z';
function receipt(o){const w=1080,c=document.createElement('canvas'),x=c.getContext('2d');c.width=w;c.height=10;const sans='"Familjen Grotesk",sans-serif',mono='"Sometype Mono",monospace';
 const wrap=(t,font,mw,max)=>{x.font=font;const L=[];for(const para of t.split('\n')){let l='';for(let word of para.split(' ')){while(x.measureText(word).width>mw){let k=word.length;while(x.measureText(word.slice(0,k)).width>mw)k--;if(l){L.push(l);l=''}L.push(word.slice(0,k));word=word.slice(k)}if(x.measureText(l+' '+word).width>mw&&l){L.push(l);l=word}else l=l?l+' '+word:word}L.push(l)}if(L.length>max){L.length=max;L[max-1]=L[max-1].replace(/.{0,3}$/,'...')}return L};
 const Q=wrap(o.q,'700 52px '+sans,780,4),A=wrap(o.a,'500 36px '+sans,780,11),ph=250+Q.length*58+30+A.length*50+262,h=Math.max(1080,ph+150);c.height=h;
 x.fillStyle='#ffc62e';x.fillRect(0,0,w,h);const px=100,pw=880,py=(h-ph)/2;x.fillStyle='rgba(20,38,31,.14)';x.fillRect(px+14,py+18,pw,ph-10);x.fillStyle='#fffdf6';x.beginPath();x.moveTo(px,py);x.lineTo(px+pw,py);x.lineTo(px+pw,py+ph);for(let i=0;i<20;i++){x.lineTo(px+pw-(i+.5)*44,py+ph-22);x.lineTo(px+pw-(i+1)*44,py+ph)}x.fill();
 let y=py+64;x.save();x.translate(px+50,y);x.scale(2.7,2.7);x.fillStyle='#2450f0';x.fill(new Path2D(TABP));x.fillStyle='#fff';for(const e of[13.5,21]){x.beginPath();x.ellipse(e,13,2,3.4,0,0,7);x.fill()}x.restore();
 x.fillStyle='#14261f';x.textBaseline='alphabetic';x.font='700 54px '+sans;x.fillText('Open Tab',px+165,y+56);x.font='500 30px '+mono;x.textAlign='right';x.fillText('No. '+o.no,px+pw-50,y+52);x.textAlign='left';
 y+=170;x.font='700 52px '+sans;for(const l of Q){x.fillText(l,px+50,y);y+=58}y+=20;x.font='500 36px '+sans;x.fillStyle='#33443c';for(const l of A){x.fillText(l,px+50,y);y+=50}
 y+=4;x.strokeStyle='#c9c1a5';x.lineWidth=4;x.setLineDash([14,10]);x.beginPath();x.moveTo(px,y);x.lineTo(px+pw,y);x.stroke();y+=66;
 const row=(a,b,f,col)=>{x.font=f+' 36px '+mono;x.fillStyle=col;x.fillText(a,px+50,y);x.textAlign='right';x.fillText(b,px+pw-50,y);x.textAlign='left';y+=56};row('Tokens',String(+o.in+ +o.out),'400','#14261f');row('Paid by the tab',money(o.cost),'600','#2450f0');row('You pay','$0.00','400','#14261f');return c}
$('share').onclick=async()=>{if(!last)return;await Promise.all([document.fonts.load('700 50px "Familjen Grotesk"'),document.fonts.load('600 36px "Sometype Mono"')]).catch(()=>{});$('shot').src=receipt(last).toDataURL('image/png');
 const q=last.q.length>110?last.q.slice(0,107)+'...':last.q;$('post').href='https://x.com/intent/post?text='+encodeURIComponent(`I asked Tab: "${q}"\n\nThe answer cost ${money(last.cost)}. The tab paid.`+(DEMO?'':'\n\n'+location.origin));$('save').hidden=DEMO;$('dlg').showModal()};
$('save').onclick=()=>{const a=document.createElement('a');a.href=$('shot').src;a.download=`open-tab-${last.no}.png`;a.click()};$('dx').onclick=()=>$('dlg').close();$('dlg').onclick=e=>{if(e.target===$('dlg'))$('dlg').close()};

/* radio: a small generated loop */
const radio={on:false,toggle(){this.on=!this.on;$('music').setAttribute('aria-pressed',this.on);$('music').textContent=this.on?'Radio off':'Radio';
 if(this.on){try{this.c=this.c||new(window.AudioContext||webkitAudioContext)();this.c.resume()}catch(e){return}
  this.g=this.c.createGain();this.g.gain.value=.16;const f=this.c.createBiquadFilter();f.type='lowpass';f.frequency.value=1500;this.g.connect(f);f.connect(this.c.destination);this.n=0;this.beat();this.t=setInterval(()=>this.beat(),380);say('Good song, this.')}
 else{clearInterval(this.t);this.g?.gain.setTargetAtTime(0,this.c.currentTime,.1)}},
 note(fr,at,len,v,ty='triangle'){const o=this.c.createOscillator(),g=this.c.createGain();o.type=ty;o.frequency.value=fr;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+.02);g.gain.exponentialRampToValueAtTime(.001,at+len);o.connect(g);g.connect(this.g);o.start(at);o.stop(at+len)},
 beat(){const ch=[[53,57,60,64],[52,55,59,62],[50,53,57,60],[55,59,62,65]][(this.n>>3)%4],hz=m=>440*2**((m-69)/12),t=this.c.currentTime+.03,k=this.n%8;
  if(k===0||k===5)ch.forEach((m,i)=>this.note(hz(m),t+i*.018,1.7,.3));if(k%4===0)this.note(hz(ch[0]-12),t,.7,.7,'sine');
  if(k%2&&Math.random()<.6)this.note(hz(ch[Math.random()*4|0]+12),t+.05,.6,.22,'sine');this.n++}};
$('music').onclick=()=>S.shut?say('No power for that right now.'):radio.toggle();

/* the books */
function ago(t){const m=Math.max(0,(Date.now()-new Date(t))/6e4);return m<1?'just now':m<60?Math.floor(m)+' min ago':m<1440?Math.floor(m/60)+' h ago':Math.floor(m/1440)+' d ago'}
let sig='';function books(){const f=S.funded||0;$('bSpent').textContent=S.known?money(S.spent,3):'-';$('bLeft').textContent=S.known?usd(S.bud):'-';$('bar').querySelector('i').style.width=f?Math.min(100,S.spent/f*100)+'%':'0';
 const k=ins.length+'|'+ins[0]?.at+'|'+outs[0]?.no+'|'+Math.floor(Date.now()/6e4);if(k===sig)return;sig=k;
 $('tin').innerHTML='<thead><tr><th>When</th><th>From</th><th>Amount</th></tr></thead><tbody>'+(ins.length?ins.map(r=>`<tr><td>${ago(r.at)}</td><td>${/^[1-9A-HJ-NP-Za-km-z]{64,90}$/.test(r.tx||'')?`<a href="https://solscan.io/tx/${r.tx}" target="_blank" rel="noopener">${esc(r.note)}</a>`:esc(r.note)}</td><td>${usd(r.usd)}</td></tr>`).join(''):'<tr><td colspan="3">Nothing yet. The first fees will show up here.</td></tr>')+'</tbody>';
 $('tout').innerHTML='<thead><tr><th>No.</th><th>When</th><th>In/out</th><th>Cost</th></tr></thead><tbody>'+(outs.length?outs.map(r=>`<tr><td>${+r.no}</td><td>${ago(r.at)}</td><td>${+r.in}/${+r.out}</td><td>${r.estimated?'~':''}${money(r.cost)}</td></tr>`).join(''):'<tr><td colspan="4">No answers yet. The first receipt could be yours.</td></tr>')+'</tbody>'}
$('raw').innerHTML=DEMO?'Preview with sample numbers.':'Showing the latest 50. In/out is tokens. <a href="api/state">See the raw numbers</a>';
$('note').textContent=DEMO?'Preview with sample numbers':'Updates live from the books';

/* what a dollar buys */
const crowd=(()=>{const cv=$('crowd'),x=cv.getContext('2d'),P=new Path2D(TABP),C=['#ffc62e','#ff9fc0','#fff6df','#35b37e','#ef4a2a'];let n=25,W=0,H=0,mx=-999,my=-999,T=[],vis=false,run=0;
 const lay=()=>{const d=Math.min(devicePixelRatio,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0);const cols=Math.max(4,Math.ceil(Math.sqrt(n*W/H*.86))),rows=Math.ceil(n/cols),s=Math.min(W/cols,H/rows*1.12,120);
  for(let i=0;i<n;i++){const o=T[i]||(T[i]={x:W/2,y:H,s:0,j:0,b:Math.random()*5});const r=Math.floor(i/cols),inrow=Math.min(cols,n-r*cols);o.tx=W/2+(i%cols-(inrow-1)/2)*s;o.ty=H-(r+.08)*s*.89;o.ts=s*.92}for(let i=n;i<T.length;i++)T[i].ts=0;draw(1)};
 function draw(once){x.clearRect(0,0,W,H);let mov=false;const t=performance.now()/1000;for(let i=T.length;i--;){const o=T[i];const k=calm?1:.16;o.x+=(o.tx-o.x)*k;o.y+=(o.ty-o.y)*k;o.s+=(o.ts-o.s)*k;if(Math.abs(o.ts-o.s)>.4)mov=true;if(o.ts===0&&o.s<1){if(i>=n)T.splice(i,1);continue}
   o.j=Math.max(0,o.j-.03);const hop=Math.sin(o.j*Math.PI)*o.s*.5,q=o.s/36,ex=Math.max(-1,Math.min(1,(mx-o.x)/160)),ey=Math.max(-1,Math.min(1,(my-o.y+o.s/2)/160));x.save();x.translate(o.x-17*q,o.y-28*q-hop);x.scale(q,q);x.fillStyle=C[(i*7)%5];x.fill(P);x.fillStyle='#0d1430';const bl=!calm&&(t+o.b)%5<.12?.15:1;for(const e of[13.5,21]){x.beginPath();x.ellipse(e+(mx>-900?ex*1.6:0),13+(mx>-900?ey*1.6:0),1.9,3.2*bl,0,0,7);x.fill()}x.restore()}
  return mov}
 const loop=()=>{if(!vis){run=0;return}draw();run=requestAnimationFrame(loop)};new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis&&!run&&!calm)loop();if(vis&&calm)draw()}).observe(cv);new ResizeObserver(lay).observe(cv);
 const at=e=>{const r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;if(calm)draw()};cv.addEventListener('pointermove',at);cv.addEventListener('pointerleave',()=>{mx=my=-999});cv.addEventListener('pointerdown',e=>{at(e);T.forEach(o=>{const d=Math.hypot(o.x-mx,o.y-o.s/2-my);if(d<o.s*1.7)setTimeout(()=>o.j=1,d)})});
 return v=>{if(v!==n){n=v;if(W)lay()}}})();
function dollar(){const v=+$('usd').value,a=Math.floor(v/avg()/100)*100;$('ansN').textContent=a.toLocaleString('en-US');$('usdN').textContent='$'+v;$('usd').style.setProperty('--p',(v-1)/199*100+'%');$('usd').setAttribute('aria-valuetext',`$${v}, about ${a} answers`);$('basis').textContent=S.cnt?`Based on the average answer so far, ${money(avg())}.`:'Based on the list price of a normal question and answer.';crowd(v)}
$('usd').oninput=dollar;

/* the coin */
const T0=window.TAB||{};if(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(T0.ca||'')){$('ca').hidden=false;$('ca').querySelector('code').textContent=T0.ca;$('ca').querySelector('button').onclick=async e=>{try{await navigator.clipboard.writeText(T0.ca);e.target.textContent='Copied'}catch{e.target.textContent='Select it'}setTimeout(()=>e.target.textContent='Copy',1600)};$('buyl').href=T0.buy||'https://pump.fun/coin/'+T0.ca;$('buyl').hidden=false}
if(T0.x){$('xl').href=T0.x.startsWith('http')?T0.x:'https://x.com/'+T0.x.replace('@','');$('xl').hidden=false}
$('askl').onclick=()=>setTimeout(()=>$('ask').focus({preventScroll:true}),600);
addEventListener('pointermove',e=>{const r=$('giant').getBoundingClientRect();if(r.top>innerHeight)return;const k=Math.max(-1,Math.min(1,(e.clientX-r.left-r.width/2)/400)),v=Math.max(-1,Math.min(1,(e.clientY-r.top-r.height/2)/300));$('ge').setAttribute('transform',`translate(${k*30} ${v*22})`)});
$('giant').onclick=()=>{const e=$('ge');e.querySelectorAll('.ey').forEach(g=>{g.style.transformOrigin='0 160px';g.style.transform='scaleY(.1)'});setTimeout(()=>e.querySelectorAll('.ey').forEach(g=>g.style.transform=''),160)};

stamps();setShut(S.shut);nums();poll();
