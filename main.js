'use strict';{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n;};

/* ---------- menu ---------- */
const top=$('.top'),menu=$('.menu');
const setMenu=o=>{top.classList.toggle('open',o);menu.setAttribute('aria-expanded',o);menu.textContent=o?'Close':'Menu';};
menu.addEventListener('click',()=>setMenu(!top.classList.contains('open')));
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&top.classList.contains('open')){setMenu(false);menu.focus();}});
$$('#nav a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));

/* ---------- what is on sale is decided by the dates ----------
   Add ?date=2026-10-20 to any address to see the site as it would look that day. */
const asked=new URLSearchParams(location.search).get('date');
const fake=/^\d{4}-\d\d-\d\d$/.test(asked||'')?new Date(asked+'T12:00:00-05:00'):null;
const now=fake&&!isNaN(fake)?fake:new Date();
const next=JSON.parse($('#shows').textContent).filter(s=>new Date(s.performances.at(-1))>now).at(-1);
if(next){
  $$('[data-cta]').forEach(a=>{a.textContent='Get tickets';});
  const box=$('#next'),past=document.getElementById(next.id);if(past)past.hidden=true;
  if(box){
    const fmt=(d,o)=>new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',...o}).format(d);
    const day={weekday:'long',month:'long',day:'numeric'},hour={hour:'numeric',minute:'2-digit'};
    box.className='next live band';
    const wrap=el('div','in'),info=el('div'),h=el('h2','',next.title),ul=el('ul','perfs');h.id='next-h';
    if(next.poster){const fig=el('figure'),im=el('img');im.src=`img/${next.poster}-1200.webp`;im.alt=`Poster for ${next.title}`;im.width=1200;im.height=1598;fig.append(im);wrap.append(fig);}
    const facts=[next.with,`${next.venue}, ${next.address}`,next.length,next.ages].filter(Boolean).join('. ')+'.';
    next.performances.forEach(p=>{
      const d=new Date(p),li=el('li');
      li.append(el('b','',fmt(d,day)),el('small','',fmt(d,hour).toLowerCase()));
      if(d<=now){li.className='done';li.append(el('span','','Played'));}
      else{const a=el('a','btn','Tickets');a.href=next.tickets;a.setAttribute('aria-label',`Tickets for ${fmt(d,{...day,...hour})}`);li.append(a);}
      ul.append(li);
    });
    info.append(h,el('p','lead',next.blurb),el('p','meta',facts),ul);if(next.extra)info.append(el('p','',next.extra));
    wrap.append(info);box.replaceChildren(wrap);
  }
}

/* ---------- forms: post to a form service if one is set, otherwise open a ready-written email ---------- */
$$('form[data-form]').forEach(f=>f.addEventListener('submit',async ev=>{
  ev.preventDefault();
  const msg=$('.msg',f);let bad=null;
  $$('[required]',f).forEach(i=>{
    const blank=!i.value.trim(),no=blank||!i.checkValidity(),id=i.id+'-err';$('#'+id)?.remove();
    i.setAttribute('aria-invalid',no);i.removeAttribute('aria-describedby');if(!no)return;
    const n=el('p','err',i.type!=='email'?'Please add your name.':blank?'Please add your email.':'That email doesn’t look right. Check it and try again.');
    n.id=id;i.setAttribute('aria-describedby',id);(i.closest('.row')||i).after(n);bad??=i;
  });
  msg.textContent='';if(bad){bad.focus();return;}
  const d=Object.fromEntries(new FormData(f)),list=f.dataset.form==='list';
  if(FD.endpoint){
    msg.textContent='Sending…';
    try{const r=await fetch(FD.endpoint,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}});if(!r.ok)throw new Error(r.status);f.reset();msg.textContent=list?'You’re on the list.':'Sent. We’ll write back soon.';}
    catch{msg.textContent=`That didn’t send. Please email ${FD.email}.`;}
    return;
  }
  const sub=list?'Tell me about the next show':`Booking: ${d.type}`;
  const body=list?`Please add me to the list for the next show: ${d.email}`:[`Name: ${d.name}`,`Email: ${d.email}`,`Event: ${d.type}`,`Date: ${d.date||'not set'}`,`Where: ${d.place||'not set'}`,'',d.note].join('\n');
  msg.textContent=`Your email app should open with a note ready to send. If it doesn’t, write to ${FD.email}.`;
  location.href=`mailto:${FD.email}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(body)}`;
}));

/* ---------- bios ---------- */
const openBio=id=>{const b=$(`[data-bio="${CSS.escape(id)}"]`),d=b&&b.nextElementSibling;if(d&&!d.open)d.showModal();};
$$('[data-bio]').forEach(b=>b.addEventListener('click',()=>openBio(b.dataset.bio)));
const fromHash=()=>{let id='';try{id=decodeURIComponent(location.hash.slice(1));}catch{}if(id)openBio(id);};
if($('.people')){fromHash();addEventListener('hashchange',fromHash);}
document.addEventListener('click',ev=>{if(ev.target.nodeName==='DIALOG')ev.target.close();});

/* ---------- clips load from Instagram only when asked for ---------- */
$$('[data-reel]').forEach(a=>a.addEventListener('click',ev=>{
  if(ev.metaKey||ev.ctrlKey||ev.shiftKey)return;ev.preventDefault();
  const d=el('dialog','reel'),f=el('form'),i=el('iframe');f.method='dialog';f.append(el('button','','Close'));
  i.src=`https://www.instagram.com/reel/${a.dataset.reel}/embed/`;i.title=$('span',a).textContent;i.allow='autoplay; encrypted-media; fullscreen';
  d.append(f,i);d.setAttribute('aria-label',i.title);document.body.append(d);
  d.addEventListener('close',()=>{d.remove();a.focus();});d.showModal();
}));

/* ---------- class filter ---------- */
$$('[data-level]').forEach(b=>b.addEventListener('click',()=>{
  const l=b.dataset.level;$$('[data-level]').forEach(x=>x.setAttribute('aria-pressed',x===b));
  $$('.day').forEach(d=>{let n=0;$$('li',d).forEach(li=>{li.hidden=l!=='All'&&li.dataset.l!==l;n+=!li.hidden;});d.hidden=!n;});
}));

/* ---------- the floor: four taps set a tempo, a time step answers ---------- */
const pad=$('#pad');
if(pad){
  const counts=$$('.count i'),steps=$$('.steps li'),out=$('.bpm'),lbl=$('.lbl'),minute=$('.minute',pad),hour=$('.hour',pad);
  let ac,buf,taps=[],timers=[],live=[],ang=0,hr=-60;
  const audio=()=>{
    if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();buf=ac.createBuffer(1,Math.ceil(ac.sampleRate*.12),ac.sampleRate);const d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
    if(ac.state==='suspended')ac.resume();
  };
  /* metal plate on wood: a bright click, two short rings, and a low knock from the floor */
  const VOICE={toe:[3100,.034,.4,170],heel:[1900,.05,.6,115],stomp:[1500,.085,.8,82]};
  const shoe=(t,k)=>{
    const [q,len,vol,low]=VOICE[k],g=ac.createGain();g.gain.value=vol;g.connect(ac.destination);
    const play=(n,peak,l,via)=>{const v=ac.createGain();v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(peak,t+.001);v.gain.exponentialRampToValueAtTime(.0001,t+l);if(via)n.connect(via).connect(v);else n.connect(v);v.connect(g);n.start(t);n.stop(t+l+.02);live.push(n);};
    const n=ac.createBufferSource(),f=ac.createBiquadFilter();n.buffer=buf;f.type='bandpass';f.frequency.value=q;f.Q.value=1.1;play(n,1.1,len,f);
    [[1.31,.09],[1.87,.05]].forEach(([m,p])=>{const o=ac.createOscillator();o.frequency.value=q*m;play(o,p,.045);});
    const o=ac.createOscillator();o.frequency.setValueAtTime(low*1.6,t);o.frequency.exponentialRampToValueAtTime(low,t+.03);play(o,.7,.09);
  };
  const stop=()=>{timers.forEach(clearTimeout);timers=[];live.forEach(n=>{try{n.stop();}catch{}});live=[];steps.forEach(s=>s.classList.remove('on'));};
  const tick=()=>{ang+=90;hr+=7.5;minute.style.setProperty('--a',ang+'deg');hour.style.setProperty('--a',hr+'deg');};
  const ring=()=>{const r=el('span','ring');pad.append(r);setTimeout(()=>r.remove(),720);};
  const light=i=>counts.forEach((c,j)=>c.classList.toggle('on',j===i));
  const rest=t=>{light(-1);timers=[];steps.forEach(s=>s.classList.remove('on'));lbl.textContent=t;lbl.classList.remove('gone');};
  /* single time step, counted 8, 1, 2, & 3 &. Four times through. */
  const STEP=[[0,'stomp'],[1,'toe'],[2,'toe'],[2.5,'toe'],[3,'toe'],[3.5,'heel']];
  const dance=ms=>{
    const s=ms/1000,t0=ac?ac.currentTime+s:0;
    for(let r=0;r<4;r++){
      STEP.forEach(([b,k],i)=>{const at=(r*4+b)*s;if(ac)shoe(t0+at,k);timers.push(setTimeout(()=>steps.forEach((x,j)=>x.classList.toggle('on',j===i)),ms+at*1000));});
      for(let b=0;b<4;b++)timers.push(setTimeout(()=>{light(b);tick();ring();},ms+(r*4+b)*ms));
    }
    timers.push(setTimeout(()=>rest('Again?'),ms*17.2));
  };
  /* t is when the finger landed, so a slow first sound can't bend the tempo */
  const hit=t=>{
    const last=taps.at(-1);
    if(timers.length){stop();taps=[];}
    else if(last&&t-last<140)return;
    else if(last&&t-last>2000)taps=[];
    audio();if(ac)shoe(ac.currentTime+.002,taps.length%2?'heel':'toe');
    taps.push(t);lbl.classList.add('gone');light(taps.length-1);tick();ring();pad.classList.add('hit');setTimeout(()=>pad.classList.remove('hit'),90);
    if(taps.length<4){out.textContent='';return;}
    const ms=(taps[3]-taps[0])/3,bpm=Math.round(60000/ms);taps=[];
    out.textContent=`${bpm} beats a minute. ${bpm<75?'Slow and heavy.':bpm<130?'A good walking tempo.':bpm<200?'Quick feet.':'That’s fast. Hold on.'}`;
    dance(ms);
  };
  let lastDown=-1e4;
  /* starting the sound engine takes a moment: do it on the first touch anywhere on the page */
  ['pointerdown','keydown'].forEach(n=>document.addEventListener(n,ev=>{if(!pad.contains(ev.target))audio();},{once:true,passive:true}));
  pad.addEventListener('pointerdown',ev=>{if(ev.button===0){lastDown=performance.now();hit(ev.timeStamp);}});
  pad.addEventListener('keydown',ev=>{if((ev.key===' '||ev.key==='Enter')&&!ev.repeat){ev.preventDefault();lastDown=performance.now();hit(ev.timeStamp);}});
  pad.addEventListener('keyup',ev=>{if(ev.key===' ')ev.preventDefault();});
  /* screen readers send a click with no pointer or key before it */
  pad.addEventListener('click',()=>{if(performance.now()-lastDown>700)hit(performance.now());});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&(timers.length||taps.length)){stop();taps=[];rest('Tap here');}});
}
}
