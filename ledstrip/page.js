const GELS=[["Signal red","#F23A2E"],["Tangerine","#FF8A1F"],["Straw","#FFD33D"],["Fresh lime","#A9DC3A"],["Sea green","#1FC79A"],["Sky blue","#35BDF2"],["Deep blue","#2B50E8"],["Night violet","#7A3BE0"],["Rose pink","#FF6FA8"]];
const WHITES=[["Candle","#FFB057"],["Lamp","#FFC27D"],["Warm white","#FFD3A1"],["Soft white","#FFE3C4"],["Paper","#FFF1E0"],["Daylight","#F5F6FF"],["Cloudy","#DDE7FF"],["Cool white","#CBDBFF"],["Ice","#B9CFFF"]];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hexOf=c=>"#"+c.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,"0")).join("");
const mix=(a,b,k)=>{a=rgb(a);b=rgb(b);return hexOf(a.map((v,i)=>v+(b[i]-v)*k))};
const root=document.documentElement.style,INK="#1C1830";
const light={hex:"#F23A2E",level:100,on:true};let stop=()=>{};
// the wall dims towards ink exactly as in the app: art.ts shade() and glowOf()
function paint(hex=light.hex,level=light.level){root.setProperty("--gel",hex);root.setProperty("--wall",light.on?mix(hex,INK,(100-level)/100*.6):"#5A5478");root.setProperty("--glow",light.on?.25+level/200:0)}
const roomSvg=k=>{const[x,y,w,h,r]=RIM[k];return `<rect class="rim" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="#fff"/><path d="M-900 336H1300V372H-900z" fill="${INK}" opacity=".16"/>`+ROOMS[k]};
$$("[data-room]").forEach(s=>s.innerHTML=roomSvg(s.dataset.room));

const bird=(sp,glad,live)=>GELS.map((g,i)=>`<g transform="rotate(${(i-4)*sp} 80 112)"${live?` class="quill" role="radio" tabindex="${i?-1:0}" aria-checked="${!i}" aria-label="${g[0]}" data-i="${i}"`:""}><g class="in"><rect x="66" y="6" width="28" height="108" rx="6" fill="${g[1]}" opacity=".95"${live?` style="mix-blend-mode:multiply"`:""}/><circle cx="80" cy="20" r="8" fill="${INK}"/><circle cx="80" cy="20" r="3.8" fill="#fff"/></g></g>`).join("")+`<g class="bd" pointer-events="none">${RIVET.BODY+RIVET.WING+RIVET.HEAD+(glad?RIVET.GLAD:RIVET.WHITES+RIVET.PUPILS)}</g>`;

if($("#room")){
const hero=$(".hero"),room=$("#room"),fan=$("#fan"),level=$("#level"),now=$("#now");
room.innerHTML=roomSvg("tv");pick($("#rooms"),b=>{room.innerHTML=roomSvg(b.dataset.k);hero.dataset.k=b.dataset.k});
fan.setAttribute("role","radiogroup");fan.setAttribute("aria-label","Colors");fan.innerHTML=bird(15,false,true);
const quills=$$(".quill",fan),whites=$("#whites");
whites.innerHTML=WHITES.map(w=>`<button style="background:${w[1]}" aria-pressed="false" aria-label="${w[0]}" title="${w[0]}"></button>`).join("");
const clearMarks=()=>{quills.forEach(q=>q.setAttribute("aria-checked",false));$$("[aria-pressed=true]",whites).concat($$(".scn[aria-pressed=true]"),$$("#got [aria-pressed=true]")).forEach(b=>b.setAttribute("aria-pressed",false));$("#scname").textContent="Pick a scene"};
const power=on=>{light.on=on;const p=$("#power");p.setAttribute("aria-pressed",on);p.textContent=on?"Light is on":"Light is off";paint()};
function set(hex,name,lv){stop();stop=()=>{};clearMarks();light.hex=hex;if(lv){light.level=lv;level.value=lv}power(true);now.textContent=name+"."}
const pull=i=>{set(GELS[i][1],GELS[i][0]);quills.forEach((q,j)=>{q.setAttribute("aria-checked",i===j);q.tabIndex=i===j?0:-1})};
quills.forEach((q,i)=>{q.addEventListener("click",()=>pull(i));q.addEventListener("keydown",e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();const n=(i+d+9)%9;pull(n);quills[n].focus()}else if(e.key===" "||e.key==="Enter"){e.preventDefault();pull(i)}})});
// slide a finger over the tail
fan.addEventListener("pointermove",e=>{if(!e.buttons)return;const q=document.elementFromPoint(e.clientX,e.clientY)?.closest(".quill");if(q&&q.getAttribute("aria-checked")!=="true")pull(+q.dataset.i)});
$$("button",whites).forEach((b,i)=>b.addEventListener("click",()=>{set(WHITES[i][1],WHITES[i][0]);b.setAttribute("aria-pressed",true)}));
level.addEventListener("input",()=>{light.level=+level.value;paint()});
$("#power").addEventListener("click",()=>{stop();stop=()=>{};power(!light.on)});
paint();
// opening: Rivet fans his tail out and the room runs through his colors once
if(!still){let i=0;const t=setInterval(()=>{if(++i>8||light.hex!=="#F23A2E"){clearInterval(t);return paint()}paint(GELS[9-i][1])},170);
quills.forEach((q,i)=>q.animate([0,(i-4)*15].map(a=>({transform:`translate(80px,112px) rotate(${a}deg) translate(-80px,-112px)`})),{duration:900,delay:150,easing:"cubic-bezier(.2,1.4,.4,1)",fill:"backwards"}))}

// scenes, played like the app plays them
function play({cols,how,secs},lv){const t0=performance.now();let last=0,flick=lv,to=lv,alive=true;
const at=k=>{const n=cols.length,x=(k%1)*n,i=Math.floor(x);return mix(cols[i],cols[(i+1)%n],x-i)};
const f=t=>{if(!alive)return;requestAnimationFrame(f);if(t-last<45)return;last=t;const s=Math.max(0,t-t0)/1000,k=s/secs;
if(how==="fade")paint(at(k),lv);else if(how==="jump")paint(cols[Math.floor(s/(secs/cols.length)*.5)%cols.length],lv);
else if(how==="breathe")paint(cols[Math.floor(k)%cols.length],lv*(.5-.5*Math.cos(k*2*Math.PI)));
else if(how==="flicker"){if(Math.random()<.16)to=lv*(.55+Math.random()*.45);flick+=(to-flick)*.2;paint(mix(cols[0],cols[1],flick/lv),flick)}
else{const p=s%secs;paint(p>4&&p<4.25||p>4.6&&p<4.7?cols[1]:cols[0],p>4&&p<4.7?lv:14)}};
if(still)paint(cols[0],lv);else requestAnimationFrame(f);stop=()=>{alive=false;paint()}}
$("#sclist").innerHTML=SCENES.map(([g,list],a)=>`<h3>${g}</h3><div>${list.map((s,b)=>`<button class="scn" aria-pressed="false" data-s="${a},${b}"><i aria-hidden="true">${(s.light.act?s.light.act.cols:[s.light.hex]).map(c=>`<b style="background:${mix(c,INK,(100-s.light.level)/100*.6)}"></b>`).join("")}</i>${s.name}</button>`).join("")}</div>`).join("");
$$(".scn").forEach(b=>b.addEventListener("click",()=>{const[x,y]=b.dataset.s.split(","),s=SCENES[x][1][y],l=s.light;set(l.act?l.act.cols[0]:l.hex,s.name,l.level);if(l.act)play(l.act,l.level);b.setAttribute("aria-pressed",true);$("#scname").textContent=s.name}));

// music: a small beat made in the browser; its loudness moves the light and Rivet
{const btn=$("#beat"),dancer=$("#dancer"),bars=$("#bars");dancer.innerHTML=bird(13,true);bars.innerHTML="<i></i>".repeat(20);const bi=$$("i",bars),qs=$$(":scope>g:not(.bd)",dancer),bd=$(".bd",dancer);let ac,timer,raf;
const halt=()=>{clearInterval(timer);cancelAnimationFrame(raf);ac&&ac.close();ac=null;btn.textContent="Play a beat";btn.setAttribute("aria-pressed",false);bi.forEach(b=>b.style.transform="");bd.setAttribute("transform","")};
btn.addEventListener("click",()=>{if(ac)return halt(),stop=()=>{},paint();set(light.hex,"Music");ac=new(window.AudioContext||webkitAudioContext)();stop=halt;btn.textContent="Stop the beat";btn.setAttribute("aria-pressed",true);
const out=ac.createGain(),an=ac.createAnalyser();out.gain.value=.35;an.fftSize=64;out.connect(an);an.connect(ac.destination);
const note=(f,t,d,type,v,to)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d)};
let n=0,at=ac.currentTime+.05;const S=60/112/2,bass=[55,55,65.4,55,82.4,82.4,73.4,65.4],lead=[440,0,523,659,0,587,523,0,440,523,0,784,659,0,587,0];
const sch=()=>{while(at<ac.currentTime+.25){if(n%4===0)note(150,at,.22,"sine",1,42);if(n%2)note(6000,at,.04,"square",.06);note(bass[(n>>1)%8],at,S*.9,"triangle",.5);const l=lead[n%16];if(l)note(l,at,.2,"square",.09);n++;at+=S}};sch();timer=setInterval(sch,60);
const buf=new Uint8Array(32);let hue=0,was=0,lift=0;(function f(){raf=requestAnimationFrame(f);an.getByteFrequencyData(buf);const loud=(buf[1]+buf[2])/510;if(loud>.72&&was<=.72)hue=(hue+1)%9;was=loud;lift+=(loud-lift)*.3;bi.forEach((b,i)=>b.style.transform=`scaleY(${Math.max(.06,buf[i+1]/255)})`);if(still)return;light.hex=GELS[hue][1];paint(light.hex,30+lift*70);bd.setAttribute("transform",`translate(0 ${-lift*9})`);qs.forEach((q,i)=>q.setAttribute("transform",`rotate(${(i-4)*(9+lift*8)} 80 112)`))})()});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&ac){halt();stop=()=>{};paint()}})}

// sunrise
{const d=$("#dawn"),box=$("#sun"),ck=$("#clock"),C=[["#171329",0],["#5B1E1E",.2],["#E0561F",.45],["#FFA24A",.7],["#FFE3C4",1]];let raf;
const show=v=>{const k=v/100;let i=C.findIndex(c=>c[1]>=k);i=Math.max(1,i);const[a,x]=C[i-1],[b,y]=C[i];box.style.setProperty("--dawn",mix(a,b,(k-x)/(y-x)));box.style.setProperty("--dg",k*.8);const m=40+Math.round(k*20);ck.textContent=m===60?"7:00":"6:"+m;d.setAttribute("aria-valuetext",ck.textContent)};
d.addEventListener("input",()=>{cancelAnimationFrame(raf);show(+d.value)});
const run=()=>{cancelAnimationFrame(raf);const t0=performance.now();(function f(t){const k=still?1:Math.min(1,Math.max(0,(t-t0)/6000));d.value=k*100;show(k*100);if(k<1)raf=requestAnimationFrame(f)})(t0)};
$("#dawnplay").addEventListener("click",run);show(0);seen(box,run,{threshold:.6})}

// the 24 key remote
{const K=[["Brighter"],["Dimmer"],["Turn off"],["Turn on"],["Red","#F23A2E"],["Green","#1FC73A"],["Blue","#5B78FF","#2B50E8"],["White","#FFFFFF"],["Light red","#FF5A2A"],["Light green","#3ED67A"],["Deep blue","#7F80FF","#3A3BE0"],["Flash"],["Orange","#FF8A1F"],["Turquoise","#1FC79A"],["Purple","#A97BF0","#7A3BE0"],["Strobe"],["Amber","#FFB52E"],["Cyan","#35BDF2"],["Magenta","#DA6FE2","#C63BD0"],["Fade"],["Yellow","#FFD33D"],["Aqua","#6FD0F5"],["Pink","#FF6FA8"],["Smooth"]],R=$("#remote"),all=GELS.map(g=>g[1]);
R.insertAdjacentHTML("beforeend",K.map(k=>`<button${k[1]?` style="--k:${k[1]}"`:""}>${k[0]}</button>`).join(""));
$$("button",R).forEach((b,i)=>b.addEventListener("click",()=>{R.classList.remove("go");void R.offsetWidth;R.classList.add("go");const[n,c,real]=K[i];if(c)return set(real||c,n);if(i<2){light.level=Math.max(10,Math.min(100,light.level+(i?-15:15)));level.value=light.level;return paint()}if(i<4){if(i===2){stop();stop=()=>{}}return power(i===3)}
set(light.hex,n);play(n==="Smooth"?{cols:all,how:"fade",secs:14}:n==="Fade"?{cols:[light.hex],how:"breathe",secs:4}:{cols:n==="Flash"?["#F23A2E","#1FC73A","#2B50E8"]:all,how:"jump",secs:n==="Flash"?2:4},light.level||100)}))}

// colors from a photo
{const c=$("#pic"),g=c.getContext("2d",{willReadFrequently:true}),got=$("#got");
const read=()=>{const d=g.getImageData(0,0,c.width,c.height).data,m=new Map();for(let i=0;i<d.length;i+=64){const p=[d[i],d[i+1],d[i+2]],hi=Math.max(...p),lo=Math.min(...p),sat=hi?(hi-lo)/hi:0,k=p.map(v=>v>>5).join();const e=m.get(k)||{n:0,s:[0,0,0]};e.n+=.15+sat*(hi/255);p.forEach((v,j)=>e.s[j]+=v);e.c=(e.c||0)+1;m.set(k,e)}
const L=[...m.values()].sort((a,b)=>b.n-a.n).map(e=>e.s.map(v=>v/e.c)),out=[];for(const p of L){if(out.length>4)break;if(out.every(o=>Math.hypot(...o.map((v,i)=>v-p[i]))>62))out.push(p)}
got.innerHTML=out.map(p=>`<button style="background:${hexOf(p)}" aria-pressed="false" aria-label="Use ${hexOf(p)}"></button>`).join("");$$("button",got).forEach((b,i)=>b.addEventListener("click",()=>{set(hexOf(out[i]),"From the photo");b.setAttribute("aria-pressed",true)}))};
const sky=g.createLinearGradient(0,0,0,250);sky.addColorStop(0,"#3B2A78");sky.addColorStop(.55,"#E8568A");sky.addColorStop(1,"#FFB347");g.fillStyle=sky;g.fillRect(0,0,560,250);g.fillStyle="#FFE08A";g.beginPath();g.arc(350,205,48,0,7);g.fill();g.fillStyle="#14606E";g.fillRect(0,236,560,144);g.fillStyle="#FF9C54";[[300,262,100],[322,284,62],[280,306,130],[330,330,44]].forEach(r=>g.fillRect(r[0],r[1],r[2],7));g.fillStyle="#17243A";g.beginPath();g.moveTo(0,250);g.quadraticCurveTo(90,120,200,250);g.fill();g.beginPath();g.moveTo(420,250);g.quadraticCurveTo(520,160,640,250);g.fill();read();
$("#file").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{const b=await createImageBitmap(f),k=Math.max(560/b.width,380/b.height);g.drawImage(b,(560-b.width*k)/2,(380-b.height*k)/2,b.width*k,b.height*k);read()}catch{g.fillStyle=INK;g.fillRect(0,0,560,380);g.fillStyle="#fff";g.font="700 26px Familjen";g.fillText("That file isn’t a picture this browser can read.",24,190,512)}})}

// does your strip work: the names the app's find screen knows
{const inp=$("#bt"),v=$("#verdict"),OK=["ELK-BLEDOM","ELK-BULB","MELK","LEDBLE","BJ_LED","SP110E","LEDDMX","KS03","KS04","QHM"];
const say=()=>{const s=inp.value.trim().toUpperCase();if(!s)return v.textContent="Type a name, or tap one.";const hit=s.length>2&&OK.find(o=>s.startsWith(o)||o.startsWith(s));
v.textContent=hit?`Yes. The app knows strips whose name starts with ${hit}.`:/^LEDNET/.test(s)?"Some of them. The app works with some LEDnetWF models, and tells you when it connects.":/WI-?FI|TUYA|GOVEE|HUE/.test(s)?"If it only works over Wi-Fi: no. Pavlume speaks Bluetooth and infrared.":"Not on the list yet. The app can still try it, and you can share the strip’s details so it can be added."};
inp.addEventListener("input",say);$$("#names button").forEach(b=>b.addEventListener("click",()=>{inp.value=b.textContent;say()}))}
}
// privacy page: the room's light shows where a thing goes
if($("#proom")){$("#proom").innerHTML=roomSvg("tv");const who=$(".who");window.onPick=(bin)=>{light.hex=["#1FC79A","#FFD33D","#FF8A1F"][bin];paint();who.innerHTML=`<svg viewBox="-10 -4 180 156" aria-hidden="true">${bird([15,10,4][bin],bin===0)}</svg>`}}
