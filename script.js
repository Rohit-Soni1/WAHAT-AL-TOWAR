{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
// Menu opens from its button and closes on Escape, outside press or scroll away
const b=$('.burger'),n=$('#nav'),menu=o=>{n.classList.toggle('open',o);b.setAttribute('aria-expanded',o)};
b.onclick=()=>menu(!n.classList.contains('open'));
addEventListener('keydown',e=>{if(e.key==='Escape'&&n.classList.contains('open')){menu(false);b.focus()}});
const drop=$('.drop');addEventListener('pointerdown',e=>{if(!e.target.closest('.top'))menu(false);if(!e.target.closest('.drop'))drop.open=false});
addEventListener('keydown',e=>{if(e.key==='Escape'&&drop.open){drop.open=false;drop.firstElementChild.focus()}});
drop.addEventListener('focusout',e=>{if(e.relatedTarget&&!drop.contains(e.relatedTarget)&&innerWidth>960)drop.open=false});
drop.addEventListener('click',e=>{if(e.target.closest('a')){drop.open=false;menu(false)}});

// The pinned scene only exists when motion is welcome; otherwise the page lists every step
const scene=$('.scene'),floors=$$('.floor').reverse(),beats=$$('.beats li'),lift=$$('.lift button'),city=$('.city'),rings=$('.rings');
// beat i starts at at[i]; floors are beats 1 to 5
const at=[0,.1,.25,.4,.55,.7,.85];let beat=-1;
if(scene){if(still)scene.removeAttribute('data-sc-act');else scene.classList.add('live')}
const top=$('.top'),tones=$$('[data-tone]'),float=$('.float'),hero=$('.hero');
const paint=()=>{
 const y=46;for(const s of tones){const r=s.getBoundingClientRect();if(r.top<=y&&r.bottom>y){if(top.dataset.on!==s.dataset.tone)top.dataset.on=s.dataset.tone;break}}
 const sr=scene?.getBoundingClientRect(),inScene=sr&&scene.classList.contains('live')&&sr.top<innerHeight*.5&&sr.bottom>innerHeight*.6;
 // always on screen on desktop; on phones it steps aside where it would cover the first screen's text or the floor buttons
 float.classList.toggle('away',innerWidth<=860&&(!!(hero&&scrollY<innerHeight*.6)||!!inScene));
 if(scene){scene.classList.toggle('seen',sr.top<innerHeight&&sr.bottom>0);
  if(scene.classList.contains('live')&&sr.top<innerHeight&&sr.bottom>0){
   const p=clamp(-sr.top/(sr.height-innerHeight));let sig='';
   floors.forEach((f,i)=>{const t=(p-at[i+1])/.15,w=clamp((t+.12)/.4),l=clamp((t-.14)/.3);f.style.setProperty('--w',w.toFixed(3));f.style.setProperty('--f',l.toFixed(3));lift[4-i].classList.toggle('lit',l>.5);sig+=w.toFixed(2)+l.toFixed(2)});
   const feed=p<at[1]?.45+p*2.4:.69+clamp((p-at[1])/(.62))*.31;city.style.setProperty('--feed',feed.toFixed(3));city.style.setProperty('--lit',clamp((p-.1)/.75).toFixed(3));
   scene.dataset.scVerifyState=sig+feed.toFixed(2);
   let k=0;at.forEach((a,i)=>{if(p>=a-.004)k=i});
   if(k!==beat){beat=k;beats.forEach((x,i)=>{x.classList.toggle('on',i===k);x.classList.toggle('past',i<k)});lift.forEach(x=>+x.dataset.b===k?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current'))}
  }}
 if(rings&&!still){const r=rings.getBoundingClientRect();rings.style.setProperty('--draw',clamp((innerHeight-r.top)/(innerHeight*.5+r.height*.55)).toFixed(3))}
};
lift.forEach(x=>x.onclick=()=>scrollTo({top:scene.offsetTop+(at[+x.dataset.b]+.09)*(scene.offsetHeight-innerHeight),behavior:'smooth'}));
let due=false;const ask=()=>{if(!due){due=true;requestAnimationFrame(()=>{due=false;paint()})}};
addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);
if(window.ScrollCraft)ScrollCraft.mount();
paint();addEventListener('load',paint);

// Hero planes lean slightly toward the pointer and settle like a damped spring
if(hero&&!still&&matchMedia('(hover:hover) and (pointer:fine)').matches){let tx=0,ty=0,x=0,y=0,on=false;const go=()=>{x+=(tx-x)*.07;y+=(ty-y)*.07;hero.style.setProperty('--mx',x.toFixed(3));hero.style.setProperty('--my',y.toFixed(3));if(Math.abs(tx-x)+Math.abs(ty-y)>.002)requestAnimationFrame(go);else on=false};
 const set=(a,c)=>{tx=a;ty=c;if(!on){on=true;requestAnimationFrame(go)}};hero.addEventListener('pointermove',e=>set(e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1));hero.addEventListener('pointerleave',()=>set(0,0))}

// Quotes: native momentum scrolling, buttons move one card and stop at the ends
const q=$('#quotes');
if(q){const prev=$('#prev'),next=$('#next'),w=()=>q.children[1].offsetLeft-q.children[0].offsetLeft,ends=()=>{prev.disabled=q.scrollLeft<8;next.disabled=q.scrollLeft>q.scrollWidth-q.clientWidth-8};
 const go=d=>q.scrollTo({left:(Math.round(q.scrollLeft/w())+d)*w(),behavior:still?'auto':'smooth'});prev.onclick=()=>go(-1);next.onclick=()=>go(1);q.addEventListener('scroll',ends,{passive:true});addEventListener('resize',ends);ends()}

// Map: nothing is requested from Google until the visitor says yes
const mapBox=$('.map'),loadMap=()=>{if(mapBox)mapBox.innerHTML='<iframe title="Map to Wahat Al Towar, Naif, Deira" src="https://maps.google.com/maps?q=25.27112,55.3111298&z=16&output=embed"></iframe>'};
const store={get:()=>{try{return localStorage.maps==='1'}catch{return false}},set:v=>{try{v?localStorage.maps='1':localStorage.removeItem('maps')}catch{}}};
if(mapBox){if(store.get())loadMap();else $('#showmap').onclick=()=>{store.set(true);loadMap()}}
const ck=$('#cookies'),sw=$('#maps-ok');$$('[data-cookies]').forEach(x=>x.onclick=()=>{sw.checked=store.get();ck.showModal()});
sw.onchange=()=>{store.set(sw.checked);if(sw.checked)loadMap();else if(mapBox?.querySelector('iframe'))location.reload()};
ck.addEventListener('click',e=>{if(e.target===ck)ck.close()});

// Form: check a field when the visitor leaves it, explain the fix beside it, clear it as soon as it is right
const f=$('#form');
if(f){const q=new URLSearchParams(location.search),pick=(el,v)=>{if(v)for(const o of el.options)if(o.text===v||o.text.toLowerCase().includes(v.toLowerCase())){el.value=o.value;break}};
 pick(f.elements.type,q.get('type'));pick(f.elements.service,q.get('service'));
 const say={service:'Choose a service, or "Multiple services".',contact:'Enter your name.',company:'Enter your company name.',email:'Enter an email like name@example.com.',mobile:'Enter a phone number, for example +971 50 000 0000.',location:'Tell us where the project is.',msg:'Describe what you need in a sentence or two.',ok:'Tick the box so that we can reply to you.'};
 const fields=[...f.elements].filter(x=>say[x.name]);
 const bad=x=>!x.validity.valid||(x.name==='mobile'&&x.value.replace(/\D/g,'').length<7)||(x.type!=='checkbox'&&!x.value.trim());
 const check=x=>{const b=bad(x);b?x.setAttribute('aria-invalid','true'):x.removeAttribute('aria-invalid');$('#'+x.id+'-e').textContent=b?say[x.name]:'';return !b};
 fields.forEach(x=>{x.addEventListener('blur',()=>{if(x.value&&x.type!=='checkbox')check(x)});x.addEventListener('input',()=>{if(x.hasAttribute('aria-invalid'))check(x)})});
 f.onsubmit=ev=>{ev.preventDefault();const wrong=fields.filter(x=>!check(x));if(wrong.length){wrong[0].focus();$('#note').textContent=wrong.length===1?'One field needs your attention.':wrong.length+' fields need your attention.';return}
  const d=new FormData(f),t=`${d.get('type')}: ${d.get('service')}\nName: ${d.get('contact')}\nCompany: ${d.get('company')}\nEmail: ${d.get('email')}\nMobile: ${d.get('mobile')}\nLocation: ${d.get('location')}\n\n${d.get('msg')}`;
  if(ev.submitter?.value==='mail')location.href=`mailto:${d.get('type')==='Technical support'?f.dataset.support:d.get('type')==='General enquiry'?f.dataset.info:f.dataset.sales}?subject=${encodeURIComponent(d.get('type')+': '+d.get('service'))}&body=${encodeURIComponent(t)}`;
  else open(`https://wa.me/${f.dataset.wa}?text=${encodeURIComponent(t)}`,'_blank','noopener');
  $('#note').textContent='Your message is ready. Press send in the app that opened.'}}
}
