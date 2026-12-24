const DAY=864e5,MARKS=[1,3,7,14,30,50,100,150,200,250,300,350,365,400,450,500,600,700,730,800,900,1000,1095];
const day0=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()),iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n),gap=(a,b)=>Math.round((day0(b)-day0(a))/DAY),next=n=>MARKS.find(m=>m>n)??n+250-n%250;
const PAPER=["#C8102E","#FFFFFF","#2A2520","#E6DDCB"];
if($("#pad")){
const sheet=$("#sheet"),num=$("#num"),stamp=$("#stamp"),tal=$("#tal"),what=$("#what"),when=$("#when");
let now=day0(new Date()),start=add(now,-143),unit="days",torn=[121,38],moodT;
when.value=iso(start);
const mood=(p,n)=>{tally(tal,p,n>999?"1k":n);clearTimeout(moodT);if(p!=="idle")moodT=setTimeout(()=>tally(tal,"idle",$("#num").dataset.v),2600)};
function draw(flip){const d=gap(start,now),ahead=d<0,abs=Math.abs(d);let v=abs,rest="";
if(!ahead&&unit==="weeks"){v=Math.floor(abs/7);rest=abs%7?`+ ${abs%7} days`:""}
if(!ahead&&unit==="months"){v=(now.getFullYear()-start.getFullYear())*12+now.getMonth()-start.getMonth();let m=new Date(start.getFullYear(),start.getMonth()+v,start.getDate());if(m>now){v--;m=new Date(start.getFullYear(),start.getMonth()+v,start.getDate())}const r=gap(m,now);rest=r?`+ ${r} days`:""}
const s=v.toLocaleString("en-US"),old=num.dataset.s||"";num.className="num"+(s.length>3?" w4":"");num.innerHTML=[...s].map((c,i)=>`<span${flip&&old[i]!==c?' class="fl"':""}>${c}</span>`).join("");num.dataset.s=s;num.dataset.v=v;
$("#kind").textContent=ahead?"Countdown":"Days since";$("#mon").textContent=now.toLocaleDateString("en-US",{month:"long",year:"numeric"});
$("#lab").textContent=ahead?(v===1?"Day to go":"Days to go"):{days:"Day",weeks:v===1?"Week":"Weeks",months:v===1?"Month":"Months"}[unit];
$("#ttl").textContent=what.value||"Something";$("#wk").textContent=now.toLocaleDateString("en-US",{weekday:"long"});
const m=next(abs);$("#due").textContent=ahead?"Until "+start.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}):rest||(m-abs===1?`Day ${m} tomorrow`:`${m-abs} to go to ${m}`);
const best=torn.length&&!ahead&&abs>Math.max(...torn),mark=!ahead&&MARKS.includes(abs);stamp.hidden=!(best||mark);stamp.textContent=mark?`Day ${abs}!`:"New best";
$("#stats").textContent=ahead?"":`Best run ${Math.max(abs,...torn)} · ${torn.reduce((a,b)=>a+b,0)+abs} days in all · ${torn.length} page${torn.length===1?"":"s"} torn`;$("#tear").disabled=ahead;return{abs,mark,ahead}}
const slip=(n,note)=>{const li=document.createElement("li");li.style.setProperty("--r",(Math.random()*14-7).toFixed(1)+"deg");li.innerHTML=`<b>${n}</b><span>${note}</span>`;$("#pile").append(li);while($("#pile").children.length>9)$("#pile").firstChild.remove()};
torn.forEach((n,i)=>slip(n,["Dad’s party","Bad Monday"][i]));
const NOTES=["Long week","It happens","Best mate’s wedding","Stress at work","No excuse","Rainy Sunday"];
let busy=false;
function tear(from=0){const n=gap(start,now);if(busy||n<0)return;busy=true;const g=sheet.cloneNode(true);g.removeAttribute("id");$$("[id]",g).forEach(e=>e.removeAttribute("id"));g.setAttribute("aria-hidden","true");
g.style.cssText="position:absolute;left:0;right:0;top:52px;z-index:5;pointer-events:none;box-shadow:none;clip-path:polygon(0 3%,4% 0,9% 4%,15% 0,21% 3%,27% 0,33% 4%,39% 0,45% 3%,51% 0,57% 4%,63% 0,69% 3%,74% 0,80% 4%,86% 0,91% 3%,96% 0,100% 3%,100% 100%,0 100%)";$("#pad").append(g);
torn.push(n);start=now;when.value=iso(start);draw();mood("oops",0);const land=()=>{g.remove();slip(n,NOTES[torn.length%NOTES.length]);busy=false};
if(still)land();else{g.animate([{transform:`translateY(${from}px) rotate(${from/18}deg)`},{transform:`translate(-20px,${from+60}px) rotate(9deg)`,offset:.25},{transform:"translate(40px,620px) rotate(-24deg) scale(.5)",opacity:.9}],{duration:900,easing:"cubic-bezier(.5,0,.8,.6)"}).onfinish=land;const p=$("#pad");p.classList.remove("sw");void p.offsetWidth;p.classList.add("sw")}}
$("#tear").addEventListener("click",()=>tear());
$("#plus").addEventListener("click",()=>{now=add(now,1);const r=draw(true);if(r.mark||(!r.abs)){mood("cheer",r.abs);stamp.classList.remove("hit");void stamp.offsetWidth;stamp.classList.add("hit");confetti(PAPER,.7,.35)}else mood("idle",num.dataset.v)});
// pull the page down
{let y0=null,dy=0;const back=()=>{y0=null;sheet.style.transition="transform .4s cubic-bezier(.3,1.6,.5,1)";sheet.style.transform="";setTimeout(()=>sheet.style.transition="",400)};
sheet.addEventListener("pointerdown",e=>{if(busy||gap(start,now)<0)return;y0=e.clientY;dy=0;sheet.setPointerCapture(e.pointerId)});
sheet.addEventListener("pointermove",e=>{if(y0===null)return;dy=Math.max(0,e.clientY-y0);sheet.style.transform=`translateY(${dy*.5}px) rotate(${dy/22}deg)`;if(dy>150){y0=null;sheet.style.transform="";tear(dy*.5)}});
sheet.addEventListener("pointerup",()=>y0!==null&&back());sheet.addEventListener("pointercancel",()=>y0!==null&&back())}
$("#make").addEventListener("submit",e=>e.preventDefault());what.addEventListener("input",()=>draw());
when.addEventListener("change",()=>{const p=when.value.split("-").map(Number);if(p.length!==3||p[0]<1000)return;now=day0(new Date());start=new Date(p[0],p[1]-1,p[2]);torn=[];$("#pile").innerHTML="";const r=draw(true);mood(r.ahead?"point":"wave",r.abs)});
pick($("#unit"),b=>{unit=b.dataset.u;draw(true)});draw();mood("wave",143);

// the wall of pads: time passes for all of them at once
{const T=day0(new Date()),xmas=(()=>{const y=T.getFullYear(),d=new Date(y,11,25);return gap(T,d)>=0?d:new Date(y+1,11,25)})();
const P=[["Without a cigarette",-143,0,"#2A2520"],["Watered the plants",-5,7,"#2C6B4F"],["Last haircut",-24,42,"#8A5A1E"],["Together",-1031,0,"#5E3A78"],["Called mum",-6,14,"#1F4E79"],["Christmas",xmas,0,"#A50D26"]];
const box=$("#pads");box.innerHTML=P.map(p=>`<button class="mp" style="--b:${p[3]}"><i></i><small></small><b></b><strong>${p[0]}</strong><em></em></button>`).join("");const el=$$(".mp",box),done=P.map(()=>0);
const go=$("#go");const run=()=>{const k=+go.value,at=add(T,k);$("#gone").textContent=k?`${k} day${k>1?"s":""} later`:"today";let late=[],party=[];
P.forEach((p,i)=>{const e=el[i],s=p[1]instanceof Date?p[1]:add(T,p[1]),n=done[i]&&k>=done[i][0]?k-done[i][0]:gap(s,at),down=n<0;$("small",e).textContent=down?"Days to go":n===0&&p[1]instanceof Date?"Today":"Day";const s2=Math.abs(n).toLocaleString("en-US"),b=$("b",e);if(b.textContent!==s2)b.textContent=s2;b.style.fontSize=s2.length>3?"3.4rem":"";
const l=p[2]?n-p[2]:-1;e.classList.toggle("late",p[2]&&l>0);if(p[2]&&l>0)late.push(p[0].toLowerCase());if(MARKS.includes(n)&&n>2)party.push(`day ${n} ${p[0].toLowerCase()}`);
$("em",e).textContent=p[2]?(l>0?`${l} day${l>1?"s":""} late. Tap when done`:l===0?"due today":`due in ${-l} days`):down?"counting down":n===0?"the day is here":`${next(n)-n} to go to ${next(n)}`});
$("#wallsay").textContent=(party.length?`Tally throws a party: ${party.join(", ")}. `:"")+(late.length?`Red pads want you: ${late.join(", ")}.`:k?"Nothing late.":"Drag the slider. Pads with a nudge turn red when they’re due.")};
go.addEventListener("input",run);el.forEach((e,i)=>e.addEventListener("click",()=>{e.classList.remove("sw");void e.offsetWidth;e.classList.add("sw");if(P[i][2]){done[i]=[+go.value];run()}}));run();
if(!still)seen(box,()=>{const t0=performance.now();let user=false;go.addEventListener("pointerdown",()=>user=true,{once:true});(function f(t){if(user)return;const k=Math.min(1,Math.max(0,(t-t0)/3600));go.value=Math.round(k*12);run();if(k<1)requestAnimationFrame(f)})(t0)},{threshold:.5})}

// the year
{const N=364,g=$("#grid"),t=new Set([58,59,140,199]);g.innerHTML=Array.from({length:N},(_,i)=>`<button tabindex="${i===N-1?0:-1}"></button>`).join("");const b=$$("button",g),T=day0(new Date());const cost=$("#cost");
const run=()=>{let best=0,r=0;b.forEach((e,i)=>{const x=t.has(i);e.className=x?"t":"";r=x?0:r+1;best=Math.max(best,r)});const kept=N-t.size;$("#g-kept").textContent=Math.floor(kept/N*100)+"%";$("#g-best").textContent=best;$("#g-tot").textContent=kept;$("#g-sav").textContent="$"+(kept*cost.value).toLocaleString("en-US");$("#costv").textContent="$"+cost.value};
b.forEach((e,i)=>{const d=add(T,i-N+1).toLocaleDateString("en-US",{month:"short",day:"numeric"});e.title=d;e.setAttribute("aria-label",d+", tap to tear or put back")});
g.addEventListener("click",e=>{const i=b.indexOf(e.target);if(i<0)return;t.has(i)?t.delete(i):t.add(i);run()});
g.addEventListener("keydown",e=>{const i=b.indexOf(document.activeElement),rows=getComputedStyle(g).gridTemplateRows.split(" ").length,d={ArrowRight:rows,ArrowLeft:-rows,ArrowDown:1,ArrowUp:-1}[e.key];if(d&&b[i+d]){e.preventDefault();b[i].tabIndex=-1;b[i+d].tabIndex=0;b[i+d].focus()}});cost.addEventListener("input",run);run();
if(!still)seen(g,()=>b.forEach((e,i)=>e.animate([{opacity:0,transform:"translateY(-14px)"},{opacity:1,transform:"none"}],{duration:260,delay:i*3,fill:"backwards"})),{threshold:.2})}

// live clock
{const t0=Date.now(),f=$("#flaps");f.innerHTML=["Days","Hours","Minutes","Seconds"].map(n=>`<div><b><span>0</span></b>${n}</div>`).join("");const b=$$("b",f);const run=()=>{const s=Math.floor((Date.now()-t0)/1000);[s/86400,s/3600%24,s/60%60,s%60].forEach((v,i)=>{v=String(Math.floor(v));const x=b[i];if(x.textContent!==v){x.innerHTML=`<span>${v}</span>`;x.classList.remove("fl");void x.offsetWidth;x.classList.add("fl")}})};setInterval(run,1000)}

// widgets
{const w=$("#wid");tally($("#wtal"),"proud",143);pick($("#wsize"),b=>{w.classList.remove("s","m","l");w.classList.add(b.dataset.s)});
const tog=(id,fn)=>$(id).addEventListener("click",e=>{const on=e.currentTarget.getAttribute("aria-pressed")!=="true";e.currentTarget.setAttribute("aria-pressed",on);fn(on)});tog("#wdark",on=>w.classList.toggle("dark",on));tog("#wpriv",on=>$("#wname").textContent=on?"Private":"Without a cigarette")}
}
window.onPick=bin=>tally($(".who"),["proud","point","worried"][bin],["0","1","2"][bin]);
