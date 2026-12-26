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
  const box=$('#next'),sale=$('#sale'),past=document.getElementById(next.id);if(past)past.hidden=true;
  if(box||sale?.dataset.show===next.id){
    const fmt=(d,o)=>new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',...o}).format(d);
    const day={weekday:'long',month:'long',day:'numeric'},hour={hour:'numeric',minute:'2-digit'};
    const ul=el('ul','perfs');
    next.performances.forEach(p=>{
      const d=new Date(p),li=el('li');
      li.append(el('b','',fmt(d,day)),el('small','',fmt(d,hour).toLowerCase()));
      if(d<=now){li.className='done';li.append(el('span','','Played'));}
      else{const a=el('a','btn','Tickets');a.href=next.tickets;a.setAttribute('aria-label',`Tickets for ${fmt(d,{...day,...hour})}`);li.append(a);}
      ul.append(li);
    });
    if(box){
      box.className='next live';
      const wrap=el('div','in'),info=el('div'),h=el('h2','',next.title);h.id='next-h';
      if(next.poster){const fig=el('figure'),im=el('img');im.src=`img/${next.poster}-1200.webp`;im.alt=`Poster for ${next.title}`;im.width=1200;im.height=1598;fig.append(im);wrap.append(fig);}
      const facts=[next.with,`${next.venue}, ${next.address}`,next.length,next.ages].filter(Boolean).join('. ')+'.';
      info.append(h,el('p','lead',next.blurb),el('p','meta',facts),ul);if(next.extra)info.append(el('p','',next.extra));
      wrap.append(info);box.replaceChildren(wrap);
    }else{
      const after=$('[data-after]');sale.append(ul);sale.hidden=false;
      if(after){if(next.extra)after.textContent=next.extra;else after.hidden=true;}
    }
  }
}

/* ---------- forms: post to a form service if one is set, otherwise open a ready-written email ---------- */
$$('form[data-form]').forEach(f=>f.addEventListener('submit',async ev=>{
  ev.preventDefault();
  const msg=$('.msg',f);let bad=null;
  $$('[required]',f).forEach(i=>{
    const blank=!i.value.trim(),no=blank||!i.checkValidity(),id=i.id+'-err';$('#'+id)?.remove();
    i.setAttribute('aria-invalid',no);i.removeAttribute('aria-describedby');if(!no)return;
    const n=el('p','err',i.type!=='email'?'Please enter your name.':blank?'Please enter your email address.':'Please check your email address and try again.');
    n.id=id;i.setAttribute('aria-describedby',id);(i.closest('.row')||i).after(n);bad??=i;
  });
  msg.textContent='';if(bad){bad.focus();return;}
  const d=Object.fromEntries(new FormData(f)),list=f.dataset.form==='list';
  msg.textContent='This form opens at launch.';return;                 // preview: nothing may send a message yet
  if(FD.endpoint){
    msg.textContent='Sending…';
    try{const r=await fetch(FD.endpoint,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}});if(!r.ok)throw new Error(r.status);f.reset();msg.textContent=list?'Thank you. You are on the list.':'Thank you. We will be in touch soon.';}
    catch{msg.textContent=`Your message could not be sent. Please write to ${FD.email}.`;}
    return;
  }
  const sub=list?'Please add me to your list':`Booking inquiry: ${d.type}`;
  const body=list?`Please let me know when the next show is announced. My email address is ${d.email}.`:[`Name: ${d.name}`,`Email: ${d.email}`,`Event: ${d.type}`,`Date: ${d.date||'to be decided'}`,`Location: ${d.place||'to be decided'}`,'',d.note].join('\n');
  msg.textContent=`Your email app will open with a note ready to send. If it does not, please write to ${FD.email}.`;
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
  i.src=`https://www.instagram.com/reel/${a.dataset.reel}/embed/`;i.title=a.dataset.title||a.textContent;i.allow='autoplay; encrypted-media; fullscreen';
  d.append(f,i);d.setAttribute('aria-label',i.title);document.body.append(d);
  d.addEventListener('close',()=>{d.remove();a.focus();});d.showModal();
}));

/* ---------- silent loops: play on screen, pause off screen, stay still for people who ask for less motion ---------- */
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const watch=new IntersectionObserver(es=>es.forEach(({target:v,isIntersecting:on})=>{if(on&&!v.dataset.held)v.play().catch(()=>{});else v.pause();}),{threshold:.25});
$$('.loop').forEach(b=>{
  const v=$('video',b),p=$('.pause',b),say=()=>{p.classList.toggle('off',v.paused);p.setAttribute('aria-label',v.paused?'Play video':'Pause video');};
  p.hidden=false;if(still)v.dataset.held=1;
  p.addEventListener('click',()=>{if(v.paused){delete v.dataset.held;v.play().catch(()=>{});}else{v.dataset.held=1;v.pause();}});
  v.addEventListener('play',say);v.addEventListener('pause',say);say();watch.observe(v);
});

/* ---------- class filter ---------- */
$$('[data-level]').forEach(b=>b.addEventListener('click',()=>{
  const l=b.dataset.level;$$('[data-level]').forEach(x=>x.setAttribute('aria-pressed',x===b));
  $$('.day').forEach(d=>{let n=0;$$('li',d).forEach(li=>{li.hidden=l!=='All'&&li.dataset.l!==l;n+=!li.hidden;});d.hidden=!n;});
}));
}
