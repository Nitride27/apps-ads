// Shared by the pages of Pavlume, Flipday, Brakko, Text Messages to PDF and Dog Whistle.
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
const seen=(el,fn,o)=>{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.disconnect();fn()}}),o||{threshold:.35});io.observe(el)};
{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{rootMargin:"0px 0px -6% 0px"});$$("[data-rv]").forEach(e=>io.observe(e))}
// A group of buttons where one is on: calls fn(button) when it changes.
const pick=(root,fn)=>{const all=$$("button",root);all.forEach(b=>b.addEventListener("click",()=>{all.forEach(x=>x.setAttribute("aria-pressed",x===b));fn(b)}))};
// Paper bits in the app's colors, for the good moments.
function confetti(colors,x=.5,y=.35){if(still)return;const c=document.createElement("canvas"),g=c.getContext("2d");c.width=innerWidth;c.height=innerHeight;c.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:50";c.setAttribute("aria-hidden","true");document.body.append(c);
const P=Array.from({length:90},(_,i)=>({x:c.width*x,y:c.height*y,a:Math.random()*6.3,v:4+Math.random()*11,r:Math.random()*6,s:5+Math.random()*7,c:colors[i%colors.length]})).map(p=>({...p,vx:Math.cos(p.a)*p.v,vy:Math.sin(p.a)*p.v-6}));const t0=performance.now();
(function f(t){const k=(t-t0)/2400;g.clearRect(0,0,c.width,c.height);if(k>=1)return c.remove();g.globalAlpha=Math.min(1,(1-k)*3);for(const p of P){p.vy+=.28;p.vx*=.985;p.x+=p.vx;p.y+=p.vy;p.r+=.14;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.c;g.fillRect(-p.s/2,-p.s/4,p.s,p.s/2*Math.abs(Math.cos(p.r*1.7))+1);g.restore()}requestAnimationFrame(f)})(t0)}
// Privacy pages: chips fly into their bin, a tap says where that thing goes, the list of parts follows the reading.
{const chips=$$(".chip");if(chips.length){const say=$("#say");
if(!still)seen($(".bins"),()=>chips.forEach((c,i)=>c.animate([{transform:`translate(${Math.random()*240-120}px,-${160+Math.random()*160}px) rotate(${Math.random()*50-25}deg)`,opacity:0},{opacity:1,offset:.4},{transform:"none",opacity:1}],{duration:750,delay:i*70,easing:"cubic-bezier(.2,1.1,.4,1)",fill:"backwards"})),{threshold:.1});
const go=(c,quiet)=>{chips.forEach(x=>x.setAttribute("aria-pressed",x===c));say.textContent=c.dataset.say;window.onPick&&onPick(+c.closest(".bin").dataset.bin,quiet)};
chips.forEach(c=>c.addEventListener("click",()=>go(c)));addEventListener("DOMContentLoaded",()=>go(chips[0],true));
const links=$$(".toc a"),io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle("on",a.hash==="#"+e.target.id))}),{rootMargin:"-10% 0px -75% 0px"});$$(".pol h2").forEach(h=>io.observe(h))}}
// Motion: easing helpers, headlines that arrive word by word (each site.css says how), and the short films.
const Mo={cl:(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),seg:(t,a,b)=>Mo.cl((t-a)/(b-a)),out:k=>1-(1-k)**3,io:k=>k<.5?4*k**3:1-(2-2*k)**3/2,back:k=>1+2.7*(k-1)**3+1.7*(k-1)**2,lerp:(a,b,k)=>a+(b-a)*k,rnd:i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)}};
const attrs=(e,o)=>{for(const k in o)e.setAttribute(k,o[k])};
const size=(g,w,h)=>attrs($("svg",g),{width:w,height:h});
if(!still)$$("h1,h2[data-rv]").forEach(h=>{let i=0;const cut=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===1)return cut(c);if(c.nodeType!==3)return;const f=document.createDocumentFragment();c.data.split(/(\s+)/).forEach(w=>{if(!w.trim())return f.append(w);const s=document.createElement("span");s.className="wd";s.style.setProperty("--i",i++);s.textContent=w;f.append(s)});c.replaceWith(f)})};cut(h);if(h.tagName==="H1")requestAnimationFrame(()=>h.classList.add("in"))});
// film(box, seconds, world width, captions [[from,text]], build): build(svg) returns draw(t 0..1, visible width) which returns where the camera looks.
function film(sel,secs,world,caps,build){const box=$(sel);if(!box)return;const svg=$("svg",box),bar=$("input",box),btn=$("button",box),cap=$("p",box),draw=build(svg);let t=0,on=false,vis=false,W=1200,last=0,said="",hold=0,raf=0;
const show=()=>{const c=draw(t,W),x=W>=world?world/2:Mo.cl(c,W/2,world-W/2);svg.setAttribute("viewBox",`${(x-W/2).toFixed(1)} 0 ${W.toFixed(1)} 560`);bar.value=t*1000;const s=caps.filter(c=>c[0]<=t).pop()[1];if(s!==said)cap.textContent=said=s;bar.setAttribute("aria-valuetext",s)};
const f=now=>{raf=0;if(!on||!vis)return;const dt=Mo.cl(now-last,0,100);last=now;if(t>=1){if((hold+=dt)>1800){t=0;hold=0}}else t=Math.min(1,t+dt/secs/1000);show();raf=requestAnimationFrame(f)};
const go=()=>{if(on&&vis&&!raf){last=performance.now();raf=requestAnimationFrame(f)}},set=v=>{on=v;btn.textContent=v?"Pause":"Play";go()};
btn.addEventListener("click",()=>{if(t>=1&&!on)t=0;set(!on)});bar.addEventListener("input",()=>{set(false);t=bar.value/1000;hold=0;show()});
new ResizeObserver(()=>{const r=svg.getBoundingClientRect();if(r.height){W=560*r.width/r.height;show()}}).observe(svg);
new IntersectionObserver(e=>{vis=e[0].isIntersecting;go()},{threshold:.15}).observe(svg);if(still){t=.5;show()}else set(true)}
