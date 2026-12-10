// V10 motion layer: Lenis + GSAP ScrollTrigger scenes, liquid glass nav, living buttons, first-task reward.
// Source of <script id="motion-v10-js">. All product data stays local; no network requests.
(()=>{
'use strict';
const T=window.tododay=window.tododay||{};
const root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const fine=matchMedia('(hover: hover) and (pointer: fine)');
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const G=window.gsap,ST=window.ScrollTrigger,hasG=!!(G&&ST);
const steps=T.steps||$$('[data-step]');
const C=steps.map(s=>s.dataset.theme);
const NAMES=['Задачи','Привычки','Проекты','Финансы','Заметки'];
const nav=$('.nav'),navShell=$('.nav-shell');

/* Glass lens of the module switcher (v9), dragging selects without repeated scroll requests. */
const selector=$('.mode-switcher');const lensButtons=$$('button',selector);
const lens=document.createElement('span');lens.className='glass-lens';lens.setAttribute('aria-hidden','true');selector.prepend(lens);
function moveLens(){if(selector.classList.contains('dragging'))return;const b=lensButtons.find(b=>b.getAttribute('aria-pressed')==='true')||lensButtons[0];lens.style.transform=`translateX(${b.offsetLeft-4}px)`;}
new MutationObserver(moveLens).observe(selector,{attributes:true,subtree:true,attributeFilter:['aria-pressed']});new ResizeObserver(moveLens).observe(selector);moveLens();
let pointer=null,moved=false,lastIdx=-1;
function selectAt(x){const box=selector.getBoundingClientRect();const local=x-box.left;const idx=clamp(Math.floor((local-4)/48),0,4);if(idx!==lastIdx){lastIdx=idx;lensButtons[idx].click();}lens.style.transform=`translateX(${clamp(local-26,0,192)}px)`;}
selector.addEventListener('pointerdown',e=>{if(e.button!==0)return;pointer={id:e.pointerId,x:e.clientX};moved=false;lastIdx=-1;selector.setPointerCapture(e.pointerId);selector.classList.add('dragging');selectAt(e.clientX);});
selector.addEventListener('pointermove',e=>{if(!pointer||e.pointerId!==pointer.id)return;if(Math.abs(e.clientX-pointer.x)>5)moved=true;selectAt(e.clientX);});
function release(e){if(!pointer||e.pointerId!==pointer.id)return;pointer=null;selector.classList.remove('dragging');moveLens();setTimeout(()=>{lastIdx=-1;moved=false;},0);}
selector.addEventListener('pointerup',release);selector.addEventListener('pointercancel',release);
selector.addEventListener('click',e=>{if(e.isTrusted&&(moved||lastIdx>=0)){e.preventDefault();e.stopImmediatePropagation();moved=false;lastIdx=-1;moveLens();}},true);

/* Kinetic letters (v9). */
const heading=$('.capabilities h2');heading.setAttribute('aria-label',heading.textContent);
$$('.heading-line',heading).forEach(line=>{const txt=line.textContent;line.setAttribute('aria-hidden','true');line.replaceChildren();txt.split(' ').forEach((word,i)=>{if(i)line.append(' ');const w=document.createElement('span');w.className='kinetic-word';[...word].forEach(c=>{const span=document.createElement('span');span.className='kinetic-letter';span.textContent=c;w.append(span);});line.append(w);});});
const letters=$$('.kinetic-letter',heading);
heading.addEventListener('pointermove',e=>{if(reduced.matches)return;letters.forEach(l=>{const r=l.getBoundingClientRect(),d=Math.hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2),a=Math.max(0,1-d/130);l.style.transform=`translateY(${-a*12}px) rotateY(${a*18}deg) rotateZ(${a*-5}deg)`;l.style.color=a>.5?'#446a7e':'';});});
heading.addEventListener('pointerleave',()=>letters.forEach(l=>{l.style.transform='';l.style.color='';}));
const hint=document.createElement('p');hint.className='kinetic-hint';hint.textContent='Каждой идее — своё место.';heading.after(hint);

/* Text splitting: story headings by line. The text stays in the DOM. */
$$('.story-step h3').forEach(h=>{const parts=h.textContent.split('\n');h.replaceChildren(...parts.map(p=>{const m=document.createElement('span');m.className='line-mask';const i=document.createElement('span');i.className='line-in';i.style.display='block';i.textContent=p.trim();m.append(i);return m;}));});

/* Smooth scrolling: Lenis only for a fine pointer without reduced motion. */
let lenis=null;
function lenisRaf(t){if(lenis)lenis.raf(t*1000);}
function setupLenis(){const want=hasG&&!!window.Lenis&&fine.matches&&!reduced.matches;if(want&&!lenis){lenis=new Lenis({lerp:.1,smoothWheel:true,autoRaf:false,anchors:false});lenis.on('scroll',ST.update);G.ticker.add(lenisRaf);G.ticker.lagSmoothing(0);T.lenis=lenis;if($('dialog[open]'))lenis.stop();}else if(!want&&lenis){G.ticker.remove(lenisRaf);lenis.destroy();lenis=null;T.lenis=null;G.ticker.lagSmoothing(500,33);}}
setupLenis();reduced.addEventListener('change',setupLenis);fine.addEventListener('change',setupLenis);
const navOffset=()=>innerWidth<=640?76:96;
function scrollToY(y,instant){y=Math.max(0,Math.round(y));if(lenis)lenis.scrollTo(y,{immediate:!!instant,duration:1.15,easing:t=>1-Math.pow(1-t,4),force:true});else window.scrollTo({top:y,behavior:instant||reduced.matches?'instant':'smooth'});}
T.scrollToEl=(el,instant)=>{const top=el.id==='top'?0:el.getBoundingClientRect().top+scrollY-navOffset();scrollToY(top,instant);if(el.id!=='top'){if(!el.hasAttribute('tabindex'))el.setAttribute('tabindex','-1');el.focus({preventScroll:true});}};

/* Viewed sections counter (real session data). */
const seen=new Set();const seenWrap=$('.seen'),seenLine=$('#seen-line'),dotsWrap=$('.seen-dots');
const dots=NAMES.map((n,i)=>{const b=document.createElement('button');b.type='button';b.className='seen-dot';b.style.setProperty('--dot',C[i]);b.addEventListener('click',()=>{if(T.goToStep)T.goToStep(i);else steps[i].scrollIntoView();});dotsWrap.append(b);return b;});
function renderSeen(){const n=seen.size;seenLine.textContent=n>=5?'Вы посмотрели все разделы. Осталось одно — записать первое дело.':'Вы посмотрели '+n+' из 5 разделов';dots.forEach((b,i)=>{const s=seen.has(i);b.classList.toggle('is-seen',s);b.setAttribute('aria-label',NAMES[i]+(s?' — просмотрено. Перейти к разделу':' — ещё не просмотрено. Перейти к разделу'));});}
function markSeen(i){if(!seen.has(i)){seen.add(i);renderSeen();}}
seenWrap.hidden=false;renderSeen();

/* Reward: one canvas, one rAF loop, brand colours only. */
const PALETTE=[['#F3A294',25],['#264C61',20],['#D7634F',13.75],['#89A78D',13.75],['#DDB85D',13.75],['#FFFDF9',13.75]];
const pick=()=>{let r=Math.random()*100;for(const [c,w] of PALETTE){if((r-=w)<0)return c;}return PALETTE[0][0];};
const rnd=(a,b)=>a+Math.random()*(b-a);
let parts=[],sparks=[],cv=null,cx=null,running=false,last=0,dpr=1;
function sizeCanvas(){dpr=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*dpr;cv.height=innerHeight*dpr;}
function celebrate(origin,opt={}){
 if(reduced.matches||!origin)return;
 const host=$('dialog[open]')||document.body;
 if(!cv||cv.parentNode!==host){if(cv)cv.remove();cv=document.createElement('canvas');cv.className='burst';cv.setAttribute('aria-hidden','true');host.append(cv);cx=cv.getContext('2d');sizeCanvas();}
 const r=origin.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,small=innerWidth<=640;
 const n=Math.min(opt.count||(small?44:64),80-sparks.length-parts.length);
 for(let i=0;i<n;i++){const a=(-90+rnd(-38,38))*Math.PI/180,v=rnd(620,1080),k=Math.random();
  parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c:k>=.9?'#264C61':pick(),shape:k<.4?0:k<.75?1:k<.9?2:3,rot:rnd(0,6.28),vr:rnd(-6,6),tilt:rnd(0,6.28),vt:rnd(8,16),wob:rnd(0,6.28),vw:rnd(5,7),life:rnd(1.4,1.9),age:0});}
 const ns=small?8:10;for(let i=0;i<ns;i++){const a=i/ns*Math.PI*2,v=rnd(300,380);sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c:i%2?'#DDB85D':'#F3A294',age:0});}
 if(!running){running=true;last=performance.now();requestAnimationFrame(loop);}
}
function drawPart(p){const o=p.age/p.life<.55?1:Math.max(0,1-(p.age/p.life-.55)/.45);cx.globalAlpha=o;cx.save();cx.translate(p.x,p.y);cx.rotate(p.rot);cx.scale(Math.cos(p.tilt),1);cx.fillStyle=p.c;cx.strokeStyle=p.c;
 if(p.shape===0){cx.fillRect(-3.5,-5.5,7,11);}else if(p.shape===1){cx.beginPath();cx.roundRect?cx.roundRect(-1.5,-7,3,14,1.5):cx.rect(-1.5,-7,3,14);cx.fill();}else if(p.shape===2){cx.beginPath();cx.arc(0,0,3,0,6.283);cx.fill();}else{cx.lineWidth=2;cx.lineCap='round';cx.lineJoin='round';cx.beginPath();cx.moveTo(-5,0);cx.lineTo(-1.5,3.5);cx.lineTo(5,-4);cx.stroke();}
 if(p.c==='#FFFDF9'&&p.shape<3){cx.lineWidth=1;cx.strokeStyle='#1F30381F';if(p.shape===0)cx.strokeRect(-3.5,-5.5,7,11);else cx.stroke();}
 cx.restore();}
function loop(now){
 const dt=Math.min(.033,(now-last)/1000);last=now;
 if(cv.width!==Math.round(innerWidth*dpr))sizeCanvas();
 cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,innerWidth,innerHeight);
 const drag=Math.pow(.9,dt*60),sdrag=Math.pow(.86,dt*60);
 parts=parts.filter(p=>(p.age+=dt)<p.life);
 for(const p of parts){p.vy+=1600*dt;p.vx*=drag;p.vy*=drag;p.wob+=p.vw*dt;p.x+=p.vx*dt+Math.cos(p.wob)*.9;p.y+=p.vy*dt;p.tilt+=p.vt*dt;p.rot+=p.vr*dt;drawPart(p);}
 sparks=sparks.filter(s=>(s.age+=dt)<.6);
 for(const s of sparks){s.vx*=sdrag;s.vy*=sdrag;s.x+=s.vx*dt;s.y+=s.vy*dt;const t=s.age/.6,sc=t<.35?t/.35*1.2:1.2*(1-(t-.35)/.65);cx.globalAlpha=1;cx.strokeStyle=s.c;cx.lineWidth=2;cx.lineCap='round';cx.beginPath();cx.moveTo(s.x-5*sc,s.y);cx.lineTo(s.x+5*sc,s.y);cx.moveTo(s.x,s.y-5*sc);cx.lineTo(s.x,s.y+5*sc);cx.stroke();}
 cx.globalAlpha=1;
 if(parts.length||sparks.length)requestAnimationFrame(loop);else{running=false;cv.remove();cv=null;}
}
T.celebrate=celebrate;

/* Achievement toast. */
const ach=document.createElement('div');ach.className='achievement';ach.setAttribute('role','status');ach.setAttribute('aria-live','polite');ach.hidden=true;
ach.innerHTML='<span class="ach-medal" aria-hidden="true"><span class="ach-ring"></span><svg viewBox="0 0 24 24"><path d="m6 12 4 4 8-8"/></svg></span><span><b class="ach-title"></b><span class="ach-text"></span></span><a class="text-link" href="#demo-note" data-open>Открыть демо</a>';
document.body.append(ach);
const medal=$('.ach-medal',ach),medalPath=$('path',ach),ring=$('.ach-ring',ach);
let achTimer=0,achLeft=0,achStart=0,achHold=0;
function hideAch(){clearTimeout(achTimer);if(ach.hidden)return;if(!hasG||reduced.matches){ach.hidden=true;return;}G.to(ach,{y:-12,opacity:0,duration:.24,ease:'power2.in',overwrite:true,onComplete:()=>{ach.hidden=true;G.set(ach,{clearProps:'transform,opacity'});}});}
function armAch(ms){clearTimeout(achTimer);achLeft=ms;achStart=performance.now();achTimer=setTimeout(hideAch,ms);}
function pauseAch(){if(ach.hidden)return;achHold++;clearTimeout(achTimer);achLeft-=performance.now()-achStart;}
function resumeAch(){achHold=Math.max(0,achHold-1);if(!achHold&&!ach.hidden)armAch(Math.max(1500,achLeft));}
ach.addEventListener('pointerenter',pauseAch);ach.addEventListener('pointerleave',resumeAch);
ach.addEventListener('focusin',pauseAch);ach.addEventListener('focusout',resumeAch);
ach.addEventListener('keydown',e=>{if(e.key==='Escape'){achHold=0;hideAch();$('#first-task-title').focus();}});
function showAch(first,title,when){
 ach.classList.toggle('is-repeat',!first);$('.ach-title',ach).textContent=first?'Достижение: первый шаг':'Ещё одно дело в плане';
 $('.ach-text',ach).textContent='«'+title+'» — в плане на '+when+'.';
 ach.hidden=false;achHold=0;
 if(hasG){G.killTweensOf([ach,medal,medalPath,ring]);
  if(reduced.matches){G.fromTo(ach,{opacity:0},{opacity:1,duration:.15});G.set(medalPath,{strokeDashoffset:0});}
  else{G.fromTo(ach,{y:-24,scale:.96,opacity:0},{y:0,scale:1,opacity:1,duration:.42,ease:'expo.out'});G.fromTo(medal,{scale:.4,rotation:-40},{scale:1,rotation:0,duration:.52,delay:.08,ease:'back.out(2.2)'});G.fromTo(medalPath,{strokeDashoffset:24},{strokeDashoffset:0,duration:.24,delay:.26,ease:'power2.out'});if(first)G.fromTo(ring,{scale:1,opacity:1},{scale:1.35,opacity:0,duration:.6,delay:.3,ease:'power2.out'});}
 }else medalPath.style.strokeDashoffset=0;
 armAch(4500);
}

/* First task form. */
const form=$('#first-task'),ftInput=$('#first-task-title'),ftErr=$('#first-task-error'),ftBtn=$('.ft-submit'),ftList=$('.task-previews'),ftLive=$('#first-task-live');
const WHEN={morning:['Утром','завтра утром'],day:['Днём','завтра днём'],evening:['Вечером','завтра вечером']};
let added=0,busy=false;
ftBtn.disabled=false;
function setErr(msg,invalid){ftErr.textContent=msg;if(msg&&invalid){ftInput.setAttribute('aria-invalid','true');ftInput.setAttribute('aria-describedby','first-task-error');}else{ftInput.removeAttribute('aria-invalid');ftInput.removeAttribute('aria-describedby');}}
ftInput.addEventListener('input',()=>{if(ftErr.textContent)setErr('');});
form.addEventListener('submit',e=>{
 e.preventDefault();if(busy)return;
 const v=ftInput.value.trim();const motion=hasG&&!reduced.matches;
 if(v.length<2){setErr('Напишите, что хотите сделать — хотя бы пару слов.',true);if(motion)G.fromTo(ftInput,{x:0},{keyframes:{x:[0,-8,8,-4,0]},duration:.32,ease:'none'});ftInput.focus();return;}
 if(added>=5){setErr('В демо можно добавить до 5 дел.');return;}
 setErr('');busy=true;added++;
 const first=added===1,w=WHEN[(form.querySelector('input[name=when]:checked')||{}).value]||WHEN.morning;
 ftBtn.style.minWidth=ftBtn.offsetWidth+'px';ftBtn.classList.add('is-done');
 const li=document.createElement('li');li.className='task-preview';
 li.innerHTML='<span class="tp-check" aria-hidden="true"><span class="tp-fill"></span><svg viewBox="0 0 24 24"><path d="m6 12 4 4 8-8"/></svg></span><span class="tp-title"></span><span class="tp-when"></span>';
 $('.tp-title',li).textContent=v;$('.tp-when',li).textContent=w[0];ftList.append(li);
 if(motion)G.fromTo(li,{y:12,opacity:0},{y:0,opacity:1,duration:.32,ease:'power3.out'});
 ftLive.textContent='Добавлено дело: '+v;
 if(T.addDemoTask)T.addDemoTask(v);
 const later=(ms,fn)=>setTimeout(fn,motion?ms:0);
 later(380,()=>li.classList.add('is-checked'));
 if(motion)setTimeout(()=>celebrate($('.tp-check',li)),420);
 later(520,()=>showAch(first,v,w[1]));
 setTimeout(()=>{ftBtn.classList.remove('is-done');ftBtn.style.minWidth='';ftInput.value='';ftInput.focus({preventScroll:true});busy=false;if(hasG)ST.refresh();},2200);
});

/* FAQ: grid-rows open/close; native <details> without JS. */
let faqRefresh=0;const refreshSoon=()=>{if(!hasG)return;clearTimeout(faqRefresh);faqRefresh=setTimeout(()=>ST.refresh(),420);};
$$('.faq details').forEach(d=>{const sum=$('summary',d),body=$('.faq-body',d);if(d.open)d.classList.add('is-open');
 sum.addEventListener('click',e=>{e.preventDefault();
  if(d.open&&d.classList.contains('is-open')){d.classList.remove('is-open');const done=()=>{if(!d.classList.contains('is-open'))d.open=false;refreshSoon();};if(reduced.matches){done();return;}setTimeout(done,380);}
  else{d.open=true;requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.add('is-open')));refreshSoon();}
 });});

/* Buttons: periodic shimmer on the two main CTAs, magnet on primary CTAs. */
$$('.hero-cta,.ft-submit').forEach(b=>{let vis=false;if('IntersectionObserver' in window)new IntersectionObserver(es=>{vis=es[0].isIntersecting;}).observe(b);
 setInterval(()=>{if(!vis||reduced.matches||b.disabled||b.matches(':hover'))return;b.classList.remove('is-shining');void b.offsetWidth;b.classList.add('is-shining');},7000);
 b.addEventListener('animationend',()=>b.classList.remove('is-shining'));});
if(hasG&&fine.matches){
 const mags=$$('.hero-cta,.nav .button,.ft-submit');let raf=0,px=-1e4,py=-1e4;
 const tick=()=>{raf=0;const ok=!reduced.matches&&innerWidth>640;mags.forEach(b=>{if(!b.offsetParent)return;const r=b.getBoundingClientRect();const inside=ok&&!b.disabled&&px>r.left-24&&px<r.right+24&&py>r.top-24&&py<r.bottom+24;
  if(inside){const mx=clamp((px-r.left-r.width/2)*.25,-8,8),my=clamp((py-r.top-r.height/2)*.3,-8,8);b._on=true;G.to(b,{'--mx':mx+'px','--my':my+'px',duration:.35,ease:'power3.out',overwrite:true});}
  else if(b._on){b._on=false;G.to(b,{'--mx':'0px','--my':'0px',duration:.6,ease:'elastic.out(1,.5)',overwrite:true});}});};
 addEventListener('pointermove',e=>{px=e.clientX;py=e.clientY;if(!raf)raf=requestAnimationFrame(tick);},{passive:true});
 document.addEventListener('pointerleave',()=>{px=py=-1e4;if(!raf)raf=requestAnimationFrame(tick);});
}

/* Nav: cursor sheen and the droplet indicator. */
const links=$$('.nav-links a'),ind=$('.nav-indicator');let activeLink=null,hoverLink=null;
if(fine.matches){let raf=0,mx=0,my=0;nav.addEventListener('pointerenter',()=>nav.classList.add('is-lit'));nav.addEventListener('pointerleave',()=>nav.classList.remove('is-lit'));
 nav.addEventListener('pointermove',e=>{const r=nav.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;if(!raf)raf=requestAnimationFrame(()=>{raf=0;nav.style.setProperty('--mx',mx+'px');nav.style.setProperty('--my',my+'px');});});}
function moveInd(link,op=1,instant){
 if(!hasG)return;
 if(!link){G.to(ind,{opacity:0,scaleX:.8,duration:instant||reduced.matches?0:.3,overwrite:'auto'});return;}
 const x=link.offsetLeft,w=link.offsetWidth;
 if(instant||reduced.matches){G.set(ind,{x,width:w,opacity:op,scaleX:1,scaleY:1});return;}
 if(G.getProperty(ind,'opacity')<.05)G.set(ind,{x,width:w,scaleX:.8});
 G.to(ind,{x,width:w,opacity:op,scaleX:1,duration:.55,ease:'elastic.out(1,.75)',overwrite:'auto'});
 G.fromTo(ind,{scaleY:1},{scaleY:.82,duration:.14,yoyo:true,repeat:1,ease:'power2.out',overwrite:'auto'});
}
function setActive(link){if(link===activeLink)return;activeLink=link;links.forEach(l=>l===link?l.setAttribute('aria-current','true'):l.removeAttribute('aria-current'));if(!hoverLink)moveInd(link);}
if(fine.matches){links.forEach(l=>l.addEventListener('pointerenter',()=>{hoverLink=l;moveInd(l,l===activeLink?1:.7);}));$('.nav-links').addEventListener('pointerleave',()=>{hoverLink=null;moveInd(activeLink);});}

if(!hasG)return;

/* ---------------- Scroll scenes ---------------- */
G.registerPlugin(ST);ST.config({ignoreMobileResize:true,autoRefreshEvents:'visibilitychange,resize'});
let storyTl=null,stops=[],rmTheme=false,lastBg='',compactOK=false;
// Background is written to html/body directly: a custom property on :root would restyle the whole tree on every frame.
const mix=(a,b,t)=>rmTheme?(t>=.5?b:a):G.utils.interpolate(a,b,clamp(t,0,1));
function pinColor(){const t=storyTl?storyTl.time():0,i=Math.min(4,Math.floor(t)),l=t-i;return i<4&&l>.55?mix(C[i],C[i+1],(l-.55)/.45):C[i];}
function paint(){
 if(!stops.length)return;const y=scrollY;let c=stops[0].color;
 for(let k=1;k<stops.length;k++){const s=stops[k],st=s.st;if(y<st.start)break;const t=(y-st.start)/Math.max(1,st.end-st.start);if(t<1){c=mix(stops[k-1].pin?C[4]:stops[k-1].color,s.pin?C[0]:s.color,t);break;}c=s.pin?pinColor():s.color;}
 if(c!==lastBg){lastBg=c;root.style.backgroundColor=c;document.body.style.backgroundColor=c;}
}
// The nav slides away while reading downwards and returns on any upward scroll, so it never sits on top of the text being read.
let lastY=0;const burger=$('.menu-toggle');
function onFrame(){paint();const y=scrollY,d=y-lastY;navShell.classList.toggle('is-compact',compactOK&&y>80);
 if(Math.abs(d)>6){lastY=y;navShell.classList.toggle('is-away',d>0&&y>innerHeight*.8&&!navShell.matches(':hover')&&!navShell.contains(document.activeElement)&&!(burger&&burger.getAttribute('aria-expanded')==='true'));}}
navShell.addEventListener('focusin',()=>navShell.classList.remove('is-away'));

function hero(desk,mob,cleanup){
 const lines=$$('.hero h1 .heading-line'),rest=$$('.hero-copy > :not(h1)'),phone=$('.hero-phone'),rig=$('.hero-rig'),note=$('.floating-note'),idx=$$('.hero-index a'),heroEl=$('.hero');
 const intro=G.timeline({defaults:{ease:'expo.out'}});
 intro.from(lines,{yPercent:110,duration:.7,stagger:.09},.08)
  .from(rest,{y:16,opacity:0,duration:.4,stagger:.06,ease:'power2.out'},.32)
  .fromTo(phone,{y:80,rotationZ:-12,rotationY:mob?0:-20,opacity:0},{y:0,rotationZ:-5,rotationY:mob?0:-10,opacity:1,duration:.9},.15)
  .from(note,{scale:.9,opacity:0,duration:.36,ease:'back.out(1.6)'},.65)
  .from(idx,{y:8,opacity:0,duration:.4,stagger:.05,ease:'power2.out'},.7);
 G.timeline({scrollTrigger:{trigger:heroEl,start:'top top',end:'bottom top',scrub:.8,invalidateOnRefresh:true}})
  .fromTo(rig,{y:0,rotationZ:0,scale:1},{y:()=>innerHeight*(mob?.10:.18),rotationZ:5,scale:mob?1:1.03,ease:'none',duration:1,immediateRender:false},0)
  .fromTo('.hero-copy',{y:0,opacity:1},{y:()=>-innerHeight*.08,opacity:0,ease:'none',duration:.4,immediateRender:false},.6)
  .fromTo(note,{x:0,autoAlpha:1},{x:-40,autoAlpha:0,ease:'none',duration:.5,immediateRender:false},0);
 if(desk&&fine.matches){
  const qy=G.quickTo(phone,'rotationY',{duration:.6,ease:'power3.out'}),qx=G.quickTo(phone,'rotationX',{duration:.6,ease:'power3.out'});
  let ready=false,raf=0,nx=0,ny=0;intro.eventCallback('onComplete',()=>{ready=true;});
  const move=e=>{if(!ready)return;const r=heroEl.getBoundingClientRect();nx=clamp((e.clientX-r.left)/r.width*2-1,-1,1);ny=clamp((e.clientY-r.top)/r.height*2-1,-1,1);if(!raf)raf=requestAnimationFrame(()=>{raf=0;qy(-10+nx*6);qx(ny*-4);});};
  const leave=()=>{if(ready){qy(-10);qx(0);}};
  heroEl.addEventListener('pointermove',move);heroEl.addEventListener('pointerleave',leave);
  cleanup.push(()=>{heroEl.removeEventListener('pointermove',move);heroEl.removeEventListener('pointerleave',leave);});
 }
}
function drops(mob){
 const tl=G.timeline({scrollTrigger:{trigger:'.module-drops',start:'top 90%',end:'top 45%',scrub:.6,invalidateOnRefresh:true}});
 $$('.module-drops li').forEach((li,i)=>{const at=i*(mob?.08:.12),rot=(i%2?-1:1)*(25+(i*7)%21);
  tl.fromTo(li,{y:()=>-innerHeight*(mob?.2:.38)},{y:0,duration:1,ease:'bounce.out'},at)
   .fromTo(li,{rotation:rot},{rotation:0,duration:1,ease:'power2.out'},at)
   .fromTo($('.drop-token',li),{opacity:0},{opacity:1,duration:.15},at)
   .fromTo($('.drop-label',li),{opacity:0},{opacity:1,duration:.2},at+.8);});
}
function storyPin(cfg){
 root.classList.add('story-pin');
 const layout=$('.story-layout'),rig=$('.story-phone-rig'),phone=$('.story-phone'),shadow=$('.phone-shadow'),controls=$('.story-controls'),bar=$('.sp-bar i'),count=$('.sp-count b');
 const s=i=>i%2?-1:1,X=cfg.X,d=.45;
 G.set(steps.slice(1),{autoAlpha:0});G.set(steps[0],{autoAlpha:1});
 const tl=G.timeline({defaults:{ease:'none'}});
 for(let i=0;i<4;i++){
  const t0=i+.55,s0=s(i),s1=s(i+1),ir=i===0,a=steps[i],b=steps[i+1];
  tl.fromTo([rig,shadow],{x:()=>s0*X()},{x:()=>s1*X(),duration:d,ease:'power2.inOut',immediateRender:ir},t0)
   .to(rig,{y:28,duration:d/2,ease:'sine.inOut'},t0).to(rig,{y:0,duration:d/2,ease:'sine.inOut'},t0+d/2)
   .fromTo(phone,{scale:1},{scale:.94,duration:d/2,ease:'sine.inOut',immediateRender:ir},t0).to(phone,{scale:1,duration:d/2,ease:'sine.inOut'},t0+d/2)
   .fromTo(phone,{rotationY:-s0*cfg.rest},{rotationY:-s1*cfg.over,duration:d*.7,ease:'power2.inOut',immediateRender:ir},t0).to(phone,{rotationY:-s1*cfg.rest,duration:d*.3,ease:'power1.out'},t0+d*.7)
   .fromTo(phone,{rotationZ:0},{rotationZ:s0*cfg.rz,duration:d/2,ease:'sine.inOut',immediateRender:ir},t0).to(phone,{rotationZ:0,duration:d/2,ease:'sine.inOut'},t0+d/2)
   .fromTo(shadow,{scaleX:1,opacity:.55},{scaleX:.78,opacity:.3,duration:d/2,immediateRender:ir},t0).to(shadow,{scaleX:1,opacity:.55,duration:d/2},t0+d/2)
   .fromTo(a,{autoAlpha:1,y:0},{autoAlpha:0,y:-24,duration:d*.35,ease:'power1.in',immediateRender:false},t0)
   .fromTo(b,{autoAlpha:0},{autoAlpha:1,duration:.001,immediateRender:false},t0+d*.55)
   .fromTo($$('.line-in',b),{yPercent:110},{yPercent:0,duration:d*.45,stagger:.025,ease:'expo.out'},t0+d*.55)
   .fromTo([...b.children].filter(c=>c.tagName!=='H3'),{y:24,autoAlpha:0},{y:0,autoAlpha:1,duration:d*.45,stagger:.015,ease:'power2.out'},t0+d*.55);
 }
 tl.to(rig,{x:0,y:()=>-innerHeight*.06,duration:.6,ease:'power2.inOut'},5)
  .to(shadow,{x:0,opacity:0,duration:.6,ease:'power2.inOut'},5)
  .to(phone,{rotationY:0,scale:.86,duration:.6,ease:'power2.inOut'},5)
  .fromTo(steps[4],{autoAlpha:1,y:0},{autoAlpha:0,y:-24,duration:.6*.35,ease:'power1.in',immediateRender:false},5)
  .fromTo(controls,{autoAlpha:1},{autoAlpha:0,duration:.3,immediateRender:false},5.3);
 const st=ST.create({trigger:layout,start:'top top',end:()=>'+='+innerHeight*cfg.mult,pin:true,scrub:.8,anticipatePin:1,invalidateOnRefresh:true,animation:tl});
 tl.eventCallback('onUpdate',()=>{const t=tl.time();let idx=0;for(let i=0;i<4;i++)if(t>=i+.775)idx=i+1;if(idx!==T.mode)T.setMode(idx);if(st.progress>0)markSeen(idx);count.textContent='0'+(idx+1);bar.style.transform='scaleX('+tl.progress().toFixed(4)+')';paint();});
 storyTl=tl;
 T.goToStep=(i,instant)=>scrollToY(st.start+(st.end-st.start)*(i+.3)/5.6,instant);
 return ()=>{root.classList.remove('story-pin');storyTl=null;};
}
function storyFlow(mob){
 const rig=$('.story-phone-rig'),phone=$('.story-phone');
 steps.forEach((step,i)=>ST.create({trigger:step,start:'top 50%',onEnter:()=>{T.setMode(i,1);markSeen(i);},onLeaveBack:()=>{if(i){T.setMode(i-1,-1);markSeen(i-1);}}}));
 if(mob){
  const xs=i=>(i%2?-1:1)*innerWidth*.08;
  G.set(rig,{x:()=>xs(0)});G.set(phone,{rotationY:-5,rotationZ:0});
  steps.forEach((step,i)=>{if(!i)return;const sa=(i-1)%2?-1:1,sb=i%2?-1:1;
   G.timeline({scrollTrigger:{trigger:step,start:'top 70%',end:'top 30%',scrub:.6,invalidateOnRefresh:true}})
    .fromTo(rig,{x:()=>xs(i-1)},{x:()=>xs(i),duration:1,ease:'power2.inOut',immediateRender:false},0)
    .fromTo(phone,{rotationY:-sa*5},{rotationY:-sb*10,duration:.6,ease:'power2.inOut',immediateRender:false},0).to(phone,{rotationY:-sb*5,duration:.4,ease:'power1.out'},.6)
    .fromTo(phone,{rotationZ:0},{rotationZ:sa*2,duration:.5,ease:'sine.inOut',immediateRender:false},0).to(phone,{rotationZ:0,duration:.5,ease:'sine.inOut'},.5);});
 }
 T.goToStep=(i,instant)=>scrollToY(steps[i].getBoundingClientRect().top+scrollY-innerHeight*.4,instant);
}
// Staircase: slabs fly in from the lower left and settle up-and-right of the previous one.
function stairs(pinned){
 const slabs=$$('.step-slab'),head=$$('.manifest-head>*');
 if(pinned){
  const tl=G.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'.manifest-stage',start:'top top',end:()=>'+='+Math.round(innerHeight*3),pin:true,scrub:.7,anticipatePin:1}});
  tl.fromTo(head,{y:24,opacity:0},{y:0,opacity:1,duration:.5,stagger:.12,ease:'power2.out'},0);
  slabs.forEach((el,k)=>{const at=.35+k*.8;
   tl.fromTo(el,{x:-140,y:200,rotation:-7,scale:.92,opacity:0},{x:0,y:0,rotation:0,scale:1,opacity:1,duration:.75,ease:'back.out(1.5)',immediateRender:true},at);
   if(k)tl.fromTo(slabs.slice(0,k),{y:0},{y:6,duration:.18,ease:'power2.out',yoyo:true,repeat:1,immediateRender:false},at+.55);});
  tl.to({},{duration:.6});
  return;
 }
 slabs.forEach((el,k)=>G.from(el,{x:-36,y:48,rotation:-4,opacity:0,duration:.6,ease:'back.out(1.6)',scrollTrigger:{trigger:el,start:'top 88%',toggleActions:'play none none reverse'}}));
}
function devices(mob){
 G.fromTo('.laptop-screen',{rotationX:-86},{rotationX:0,ease:'none',scrollTrigger:{trigger:'.device-scene',start:'top 80%',end:'center 60%',scrub:.7}});
 G.fromTo('.laptop',{scale:.82,y:32},{scale:1.04,y:0,ease:'none',scrollTrigger:{trigger:'.device-scene',start:'top 90%',end:'bottom 35%',scrub:.7}});
 G.fromTo('.devices-phone',{x:()=>innerWidth*(mob?.3:.4),rotationY:mob?0:-28,rotationZ:12,y:60},{x:0,rotationY:mob?0:-6,rotationZ:4,y:0,ease:'none',scrollTrigger:{trigger:'.device-scene',start:'top 70%',end:'center 55%',scrub:.8,invalidateOnRefresh:true}});
}
function ribbon(mob){
 const a=mob?45:30,cfg={trigger:'#ribbon',start:'top bottom',end:'bottom top',scrub:1};
 G.fromTo('.ribbon-row:not(.is-reverse) .ribbon-track',{xPercent:0},{xPercent:-a,ease:'none',scrollTrigger:cfg});
 G.fromTo('.ribbon-row.is-reverse .ribbon-track',{xPercent:-a},{xPercent:0,ease:'none',scrollTrigger:{...cfg}});
}
function reveals(){
 const rows=$$('.capability-row'),trig={trigger:rows[0],start:'top 80%',toggleActions:'play none none reverse'};
 G.from(rows,{x:24,opacity:0,duration:.42,stagger:.1,ease:'power3.out',scrollTrigger:trig});
 G.from(rows.map(r=>$('.icon',r)),{scale:.6,rotation:-20,duration:.42,stagger:.1,ease:'back.out(1.8)',scrollTrigger:{...trig}});
 G.fromTo(letters,{rotationX:65,y:16,opacity:.5},{rotationX:0,y:0,opacity:1,stagger:.025,ease:'none',scrollTrigger:{trigger:heading,start:'top 90%',end:'top 50%',scrub:.5}});
 G.from('.faq details',{y:16,opacity:0,duration:.4,stagger:.07,ease:'power2.out',scrollTrigger:{trigger:'.faq details',start:'top 80%',once:true}});
 const ls=$$('.fw-l>span'),dot=$('.fw-dot>span');let bounced=false;
 G.timeline({scrollTrigger:{trigger:'.footer',start:'top 90%',end:'clamp(top 40%)',scrub:.6},onComplete:()=>{if(bounced)return;bounced=true;G.timeline().to(dot,{y:'-0.35em',duration:.24,ease:'power2.out'}).to(dot,{y:0,duration:.36,ease:'bounce.out'}).fromTo(dot,{scaleY:1},{scaleY:.8,duration:.07,yoyo:true,repeat:1,ease:'power1.out'},.3);}})
  .from(ls,{yPercent:100,duration:.5,stagger:.04,ease:'power3.out'});
}
// Dark sections (manifest, FAQ, footer) paint their own background, so the page colour only travels between light themes.
function themes(pinned,rm){
 rmTheme=rm;
 const list=[$('.hero'),$('#product'),...(pinned?[$('.story-layout')]:steps),$('#devices'),$('#ribbon'),$('#features'),$('#start')];
 stops=list.map((el,k)=>({el,color:el.dataset.theme,pin:pinned&&el.classList.contains('story-layout'),st:k?ST.create({trigger:el,start:'top 65%',end:'top 15%'}):null}));
 ST.create({start:0,end:'max',onUpdate:onFrame,onRefresh:onFrame});
}
function navScroll(){
 const tone=$$('#manifest,#faq,.footer').map(el=>ST.create({trigger:el,start:'top 40px',end:'bottom 40px',onToggle:()=>{nav.dataset.tone=tone.some(t=>t.isActive)?'dark':'light';}}));
 const map=[['#product',0],['#features',0],['#devices',1],['#faq',2]].map(([sel,n])=>({n,st:ST.create({trigger:sel,start:'top 50%',end:'bottom 50%',onToggle:()=>{const hit=map.find(m=>m.st.isActive);setActive(hit?links[hit.n]:null);}})}));
 const bar=$('.nav-progress');
 ST.create({trigger:'#start',start:0,end:'center center',onUpdate:s=>{bar.style.transform='scaleX('+s.progress.toFixed(4)+')';},onRefresh:s=>{bar.style.transform='scaleX('+s.progress.toFixed(4)+')';}});
}

const mm=G.matchMedia();let booted=false,lateH=0;
// Refresh again only if fonts or images changed the page height after the scenes were built.
const reH=()=>{if(lateH&&document.documentElement.scrollHeight!==lateH){lateH=document.documentElement.scrollHeight;ST.refresh();}};
addEventListener('load',reH);document.fonts&&document.fonts.ready.then(reH);
mm.add({desk:'(min-width: 1024px) and (prefers-reduced-motion: no-preference)',tab:'(min-width: 641px) and (max-width: 1023px) and (prefers-reduced-motion: no-preference)',mob:'(max-width: 640px) and (prefers-reduced-motion: no-preference)',rm:'(prefers-reduced-motion: reduce)'},ctx=>{
 const {desk,tab,mob,rm}=ctx.conditions,pinned=!!(desk||tab),cleanup=[];
 compactOK=pinned;
 if(!rm)hero(desk,mob,cleanup);
 // Everything below the fold is built in a second task, so the first paint is not blocked by ~60 ScrollTriggers.
 const late=setTimeout(()=>ctx.add(()=>{
  if(!rm)drops(mob);
  if(pinned)cleanup.push(storyPin(desk?{X:()=>Math.min(innerWidth*.22,320),rest:8,over:16,rz:3,mult:4.6}:{X:()=>innerWidth*.2,rest:6,over:12,rz:2,mult:4}));
  else storyFlow(mob);
  if(!rm){stairs(pinned);devices(mob);ribbon(mob);reveals();}
  themes(pinned,rm);navScroll();
  ST.refresh();lateH=document.documentElement.scrollHeight;
 }),0);
 cleanup.push(()=>clearTimeout(late));
 if(!booted){booted=true;addEventListener('load',()=>{const h=location.hash,el=h.length>1&&document.getElementById(h.slice(1));if(!el)return;steps.includes(el)?T.handleHash(true):T.scrollToEl(el,true);},{once:true});}
 return ()=>{cleanup.forEach(f=>f());stops=[];compactOK=false;navShell.classList.remove('is-compact','is-away');T.goToStep=null;};
});
ST.addEventListener('refresh',()=>{if(activeLink)moveInd(activeLink,1,true);onFrame();});
})();
