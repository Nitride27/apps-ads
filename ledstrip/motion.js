// The film: one house, 5 PM to 7 AM, lit the way the app lights it.
film("#reel",24,1600,[[0,"5 PM. Daylight white for the last bit of work."],[.22,"Dinner. One feather, and the room turns orange."],[.36,"Then the strip hears the music."],[.52,"Movie time: deep blue, turned down."],[.68,"Bed. The light fades out by itself."],[.84,"6:40. A slow sunrise instead of a noise."]],svg=>{
const RX={desk:190,tv:610,bed:1030},DARK="#3A3456";
const dots=Array.from({length:42},(_,i)=>`<circle cx="${190+i*29.8}" cy="80" r="5" fill="#fff"/>`).join("");
svg.innerHTML=`<rect id="f-sky" x="-1000" width="3600" height="560"/><g id="f-st" fill="#fff">${Array.from({length:60},(_,i)=>`<circle cx="${-400+Mo.rnd(i)*2400}" cy="${Mo.rnd(i+90)*470}" r="${1+Mo.rnd(i+7)*2}"/>`).join("")}</g><circle id="f-sun" r="44" fill="#FFD33D"/><g id="f-moon"><circle r="34" fill="#FFF1E0"/><circle cx="14" cy="-8" r="30" class="bite"/></g>
<path d="M-1000 500H2600V560H-1000z" fill="${INK}"/><path d="M1290 92V40h54v52z" fill="${INK}"/><path d="M150 84H1450V146H150zM170 140H1430V506H170z" fill="${INK}"/>
${Object.keys(RX).map(k=>`<svg x="${RX[k]}" y="146" width="380" height="354" viewBox="0 0 390 363" preserveAspectRatio="xMidYMid slice"><rect id="f-${k}" width="390" height="372"/><g id="f-r${k}">${roomSvg(k)}</g></svg>`).join("")}
<g id="f-dots">${dots}</g><text id="f-ck" y="127" text-anchor="middle" fill="#fff" font-family="Familjen" font-weight="700" font-size="40" letter-spacing="-1"></text>
<g id="f-notes" fill="#fff">${Array.from({length:7},()=>`<path d="M0 0a8 6 0 1 1-4-5V-32l20-5V-9a8 6 0 1 1-4-5V-26L0-23z"/>`).join("")}</g><g id="f-riv">${bird(15,false)}</g>`;
const g=i=>$("#f-"+i,svg),dt=$$("circle",g("dots")),nt=$$("path",g("notes")),riv=g("riv"),q=$$(":scope>g:not(.bd)",riv),SKY=[[17,"#8FB7E8"],[18.3,"#F08A5B"],[19.6,"#3A2B66"],[23,"#17122E"],[30.3,"#1E1A40"],[30.75,"#A8506A"],[31,"#FFB98A"]],SUN=[["#171329",0],["#5B1E1E",.2],["#E0561F",.45],["#FFA24A",.7],["#FFE3C4",1]];
const ramp=(L,v,ci,vi)=>{let i=L.findIndex(c=>c[vi]>=v);i=i<0?L.length-1:Math.max(1,i);const a=L[i-1],b=L[i];return mix(a[ci],b[ci],Mo.cl((v-a[vi])/(b[vi]-a[vi])))};
return t=>{const s=Mo.seg,h=t<.66?17+t/.66*6:t<.8?23+(t-.66)/.14*.9:t<.84?23.9+(t-.8)/.04*6.77:30.67+(t-.84)/.16*.33,m=Math.floor(h*60)%1440,hh=Math.floor(m/60);
g("ck").textContent=`${hh%12||12}:${String(m%60).padStart(2,"0")} ${hh<12?"AM":"PM"}`;
g("sky").setAttribute("fill",ramp(SKY,h,1,0));g("st").setAttribute("opacity",s(h,19,20.5)*(1-s(h,30,30.8)));
const beat=Math.abs(Math.sin(t*24*Math.PI*1.87)),b=Math.floor(t*24*1.87),movie=.62+.38*Mo.rnd(Math.floor(t*24*5));
const L={desk:mix(DARK,"#F5F6FF",1-s(t,.18,.22)),tv:t<.22?DARK:t<.36?mix(DARK,"#FF8A1F",Mo.out(s(t,.22,.25))):t<.52?mix(GELS[b%9][1],INK,.5*(1-beat)):t<.66?mix(INK,"#2B50E8",movie*.8):mix("#2B2560",DARK,s(t,.66,.68)),bed:t<.68?DARK:t<.82?mix("#FFC27D","#171329",s(t,.7,.8)):ramp(SUN,s(t,.84,1),0,1)};
for(const k in L){g(k).setAttribute("fill",L[k])}
$(".rim",g("rdesk")).setAttribute("opacity",.8*(1-s(t,.18,.22)));$(".rim",g("rtv")).setAttribute("opacity",t<.22||t>.67?.05:t<.36?.7:t<.52?.3+beat*.6:movie*.5);$(".rim",g("rbed")).setAttribute("opacity",t<.68?.05:t<.82?.6*(1-s(t,.7,.8)):.8*s(t,.84,1));
const jump=s(t,.18,.24)+s(t,.66,.71),x=t<.45?Mo.lerp(300,790,Mo.io(s(t,.18,.24))):Mo.lerp(790,1090,Mo.io(s(t,.66,.71))),hops=(jump%1)?Math.abs(Math.sin((jump%1)*Math.PI*(jump<1?3:1)))*70:0,dance=t>.36&&t<.52?beat*16:0,sleep=s(t,.74,.8)*(1-s(t,.86,.92));
riv.setAttribute("transform",`translate(${x} ${356-hops-dance+sleep*6}) rotate(${t>.36&&t<.52?Math.sin(t*24*Math.PI*.935)*7:0} 80 140)`);q.forEach((e,i)=>e.setAttribute("transform",`rotate(${(i-4)*(15-sleep*13-(hops?7:0)-(dance?beat*4:0))} 80 112)`));
$(".bd",riv).innerHTML!==""&&riv.dataset.z!==String(sleep>.5||dance>0)&&(riv.dataset.z=String(sleep>.5||dance>0),$(".bd",riv).innerHTML=RIVET.BODY+RIVET.WING+RIVET.HEAD+(sleep>.5||dance>0?RIVET.GLAD:RIVET.WHITES+RIVET.PUPILS));
dt.forEach((d,i)=>{const cx=190+i*29.8,c=L[cx<580?"desk":cx<1000?"tv":"bed"];d.setAttribute("fill",c);d.setAttribute("r",4+2.5*Math.max(0,Math.sin(t*150-i*.7)))});
nt.forEach((n,i)=>{const u=(t*14+i/7)%1,on=t>.37&&t<.52;n.setAttribute("opacity",on?Math.sin(u*Math.PI):0);n.setAttribute("transform",`translate(${650+Mo.rnd(i+3)*300+Math.sin(u*7+i)*14} ${400-u*210}) scale(1.1) rotate(${Math.sin(u*6)*14})`)});
attrs(g("sun"),{cx:h<25?76:1530,cy:h<25?Mo.lerp(70,560,s(h,17,19.2)):Mo.lerp(560,250,s(h,30.6,31))});const ma=(h-19)/11.5;g("moon").setAttribute("transform",`translate(${Mo.lerp(-60,1660,ma)} ${300-Math.sin(ma*Math.PI)*255})`);$(".bite",g("moon")).setAttribute("fill",ramp(SKY,h,1,0));
const cam=x+80;g("ck").setAttribute("x",Mo.cl(cam,320,1280));return cam}});

if($("#fan")&&!still){
// Rivet's eyes follow the pointer
const eyes=$$("#fan .bd,#dancer .bd").map(b=>{const c=$$("circle",b).filter(c=>+c.getAttribute("cy")>=60&&+c.getAttribute("r")<5&&+c.getAttribute("cx")<92&&+c.getAttribute("cx")>70);return{b,c}});
addEventListener("pointermove",e=>eyes.forEach(({b,c})=>{const r=b.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight)return;const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height*.2,d=Math.hypot(x,y)||1,k=Math.min(3,d/60);c.forEach(o=>o.setAttribute("transform",`translate(${x/d*k} ${y/d*k})`))}),{passive:true});
// a pulled feather throws its color across the room
const hero=$(".hero"),fan=$("#fan");const wash=(el,x,y)=>{const i=document.createElement("i"),r=el.getBoundingClientRect();i.className="wash";i.style.cssText=`left:${x-r.left}px;top:${y-r.top}px;background:${light.hex}`;el.append(i);i.animate([{transform:"scale(0)",opacity:.9},{transform:"scale(1)",opacity:0}],{duration:850,easing:"cubic-bezier(.1,.7,.3,1)"}).onfinish=()=>i.remove()};
fan.addEventListener("click",e=>e.target.closest(".quill")&&wash(fan.closest("section"),e.clientX,e.clientY));$("#remote").addEventListener("click",e=>{const b=e.target.closest("button");if(b&&b.style.getPropertyValue("--k")){const r=b.getBoundingClientRect();wash($(".ir"),r.left+r.width/2,r.top+r.height/2)}});
// photo colors drop out of the picture
const got=$("#got");const fall=()=>$$("button",got).forEach((b,i)=>b.animate([{transform:`translateY(-${120+i*24}px) scale(.3)`,opacity:0},{transform:"none",opacity:1}],{duration:620,delay:i*90,easing:"cubic-bezier(.2,1.4,.4,1)",fill:"backwards"}));seen(got,fall);new MutationObserver(fall).observe(got,{childList:true});
}
