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
