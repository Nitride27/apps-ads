const KIT=["#C8371F","#1F4FA3","#FFC83D","#2B2B2B","#7A3BA8","#0E8A7A","#E77A1C","#7FB2E5","#9B1B45","#5C8A1E","#D94F8C","#4A3728","#1FA34A","#8C8C8C","#143C78","#B58B00"];
const GOLD=["#FFC83D","#FBF6E8","#B8401F","#1D8A63"],rnd=n=>Math.floor(Math.random()*n),esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
if($("#view")){
const view=$("#view"),me=$("#gus"),bub=$("#bub");let gt;
const pose=(p,t,ms=2600)=>{gus(me,p);if(t)bub.textContent=t;clearTimeout(gt);if(p!=="idle")gt=setTimeout(()=>gus(me,"idle"),ms)};gus(me,"idle");me.addEventListener("click",()=>pose("cheer","Meh-heh-heh! I’m Gus."));
const NAME={single:"Friday pool cup",double:"Office arcade cup",league:"Sunday 5-a-side",groups:"Neighborhood cup",swiss:"Chess club night"};
const START=["Back Attack","High Exit","Cue Tips","Chalk Dust","Bank Job","Eight Ballers","The Breakers","Side Pocket"];
let t={teams:START,res:{},format:"single",created:0,name:NAME.single},hist=[],told=null;
const step=res=>{hist.push(t);t={...t,res};render()};
const all=d=>d.sections.flatMap(s=>s.rounds.flat());
function put(m,win,scores){const res={...t.res};if(win===undefined)delete res[m.key];else res[m.key]={winner:win,...(scores?{scores}:{})};step(res)}
const drawsOk=(d,s)=>d.league||s.title==="Groups"||(d.swiss&&!d.cut);
function row(m,sl,ok){const w=sl&&m.winner===sl.team,l=sl&&m.winner!==null&&m.winner>=0&&!w,on=sl&&m.a&&m.b&&!m.bye;
return `<div class="s${w&&!m.bye?" w":l?" l":""}"><button class="nm" data-m="${m.key}" data-t="${sl?sl.team:""}" ${on?`aria-pressed="${w}"`:"disabled"}>${sl?`<i style="--k:${KIT[sl.team%16]}"></i><span>${esc(sl.name)}</span>`:`<span>${m.bye?"Bye":"To be decided"}</span>`}</button>${on?`<button class="sc" data-m="${m.key}" data-g="${sl.team}" aria-label="Goal for ${esc(sl.name)}, now ${sl.score??0}">${sl.score??"–"}</button>`:""}</div>`}
const table=(rows,q)=>`<table class="tb"><thead><tr><th>#</th><th>Team</th><th>P</th><th>W</th><th>D</th><th>L</th><th>±</th><th>Pts</th></tr></thead><tbody>${rows.map((r,i)=>`<tr data-r="${r.team}"${i<q?' class="q"':""}><td>${i+1}</td><td>${esc(r.name)}</td><td>${r.p}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td>${r.f-r.a}</td><td>${r.pts}</td></tr>`).join("")}</tbody></table>`;
let had=new Set();
function render(){const d=B.draw(t),old=new Map($$("[data-r]",view).map(e=>[e.dataset.r,e.getBoundingClientRect().top])),sx=$$(".sec",view).map(e=>e.scrollLeft),vx=view.scrollLeft;
let h="";if(d.tables)h+=`<div class="tbls">${d.tables.map((r,i)=>`<div>${d.tables.length>1?`<p class="lab">Group ${"ABCDEFGH"[i]} · top two go through</p>`:""}${table(r,d.tables.length>1?2:1)}</div>`).join("")}</div>`;
h+=d.sections.map((s,i)=>`<div class="sec">${d.sections.length>1?`<h4>${s.title}</h4>`:""}<div class="cols" data-s="${i}"><svg aria-hidden="true"></svg>${s.rounds.map((r,j)=>`<div class="col"><p class="lab">${s.labels[j]}</p><div>${r.map(m=>`<div class="m${m.bye?" bye":""}" data-k="${m.key}">${row(m,m.a)}${row(m,m.b)}</div>`).join("")}</div></div>`).join("")}</div></div>`).join("");
view.innerHTML=h;view.scrollLeft=vx;$("#tname").textContent=t.name;
const p=B.progress(d);$("#prog").textContent=p.played===p.total?`All ${p.total} games played`:`${p.played} of ${p.total} games played · ${B.stage(d)}`;$("#undo").disabled=!hist.length;
// a team that just reached a new round slides in
const nowIn=new Set();all(d).forEach(m=>[m.a,m.b].forEach(x=>{if(x&&!m.bye)nowIn.add(m.key+":"+x.team)}));if(had.size)$$(".nm[data-t]",view).forEach(b=>{const k=b.dataset.m+":"+b.dataset.t;if(b.dataset.t&&nowIn.has(k)&&!had.has(k))b.classList.add("pop")});had=nowIn;
if(!still)$$("[data-r]",view).forEach(e=>{const o=old.get(e.dataset.r),n=e.getBoundingClientRect().top;if(o!==undefined&&Math.abs(o-n)>2)e.animate([{transform:`translateY(${o-n}px)`},{transform:"none"}],{duration:450,easing:"cubic-bezier(.2,.9,.3,1)"})});
lines(d);
const c=d.champion;$("#won").hidden=c===null;if(c!==null&&told!==c){told=c;$("#cname").textContent=t.teams[c];gus($("#champ"),"champ");pose("champ",`${t.teams[c]} take it!`,5000);confetti(GOLD)}if(c===null)told=null}
function lines(d){d.sections.forEach((s,i)=>{const box=$(`.cols[data-s="${i}"]`,view),b=box.getBoundingClientRect(),at=k=>$(`[data-k="${CSS.escape(k)}"]`,box)?.getBoundingClientRect(),win=new Map(s.rounds.flat().map(m=>[m.key,m.winner!==null&&m.winner>=0]));
box.firstChild.innerHTML=s.rounds.flat().flatMap(m=>m.from.map(k=>{const a=at(k),z=at(m.key);if(!a||!z)return"";const x1=a.right-b.left,y1=a.top+a.height/2-b.top,x2=z.left-b.left,y2=z.top+z.height/2-b.top,mx=(x1+x2)/2;return `<path pathLength="1" ${win.get(k)?'class="w"':""} d="M${x1} ${y1}H${mx}V${y2}H${x2}"/>`})).join("")})}
view.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||b.disabled)return;const d=B.draw(t),s=d.sections.find(s=>s.rounds.flat().some(m=>m.key===b.dataset.m)),m=s.rounds.flat().find(m=>m.key===b.dataset.m);
if(b.classList.contains("nm")){const x=+b.dataset.t;put(m,m.winner===x?undefined:x);if(t.res[m.key])pose("point")}
else{const g=+b.dataset.g,sc={[m.a.team]:m.a.score??0,[m.b.team]:m.b.score??0};sc[g]=(sc[g]+1)%10;const[x,y]=[sc[m.a.team],sc[m.b.team]];put(m,x===y?(drawsOk(d,s)?-1:-2):x>y?m.a.team:m.b.team,sc)}
$(`button.${b.classList[0]}[data-m="${CSS.escape(m.key)}"][data-${b.dataset.g?"g":"t"}="${b.dataset.g||b.dataset.t}"]`,view)?.focus({preventScroll:true})});
let auto;const stopAuto=()=>{clearInterval(auto);auto=null;$("#auto").textContent="Play it for me"};
const one=()=>{const d=B.draw(t),m=B.upNext(d);if(!m)return stopAuto();const s=d.sections.find(s=>s.rounds.flat().includes(m));let x=rnd(5),y=rnd(4);if(x===y&&!drawsOk(d,s))x++;put(m,x===y?-1:x>y?m.a.team:m.b.team,{[m.a.team]:x,[m.b.team]:y})};
$("#auto").addEventListener("click",()=>{if(auto)return stopAuto();if(!B.upNext(B.draw(t)))t={...t,res:{}};$("#auto").textContent="Stop";pose("cheer","Off we go!");one();auto=setInterval(one,B.progress(B.draw(t)).total>16?260:620)});
$("#undo").addEventListener("click",()=>{stopAuto();if(hist.length){t=hist.pop();render()}});
$("#reset").addEventListener("click",()=>{stopAuto();step({})});
const fresh=(teams,f=t.format)=>{stopAuto();hist=[];had=new Set();const g=f==="groups"?B.groupOptions(teams.length)[0]:undefined;t={teams,res:{},format:f,groups:g,third:f==="single"&&teams.length>4,created:0,name:NAME[f]};render()};
pick($("#fmt"),b=>{if(b.dataset.f==="groups"&&t.teams.length<6){pose("point","Groups need six teams or more. I’ll add some.");return fresh([...new Set([...t.teams,...START])].slice(0,8),"groups")}fresh(t.teams,b.dataset.f);pose("point",{single:"Lose once and you’re out.",double:"Everyone gets a second life.",league:"Everybody plays everybody.",groups:"Top two of each group go through.",swiss:"Winners meet winners. Nobody goes home early."}[b.dataset.f])});
$("#edit").addEventListener("click",e=>{const f=$("#teams"),o=f.hidden;f.hidden=!o;e.currentTarget.setAttribute("aria-expanded",o);if(o){$("#names").value=t.teams.join("\n");$("#names").focus()}});
const readTeams=()=>{const l=B.parseTeams($("#names").value).slice(0,16),min=t.format==="groups"?6:3;$("#terr").textContent=l.length<min?`Type at least ${min} teams for this format.`:new Set(l.map(s=>s.toLowerCase())).size<l.length?"Two teams have the same name.":"";return $("#terr").textContent?null:l};
$("#teams").addEventListener("submit",e=>{e.preventDefault();const l=readTeams();if(l){fresh(l);$("#teams").hidden=true;$("#edit").setAttribute("aria-expanded",false);pose("cheer",`${l.length} teams. Let’s go!`)}});
$("#shuf").addEventListener("click",()=>{const l=readTeams();if(l)$("#names").value=B.shuffle(l).join("\n")});
addEventListener("resize",()=>lines(B.draw(t)));document.fonts?.ready.then(()=>lines(B.draw(t)));render();
if(!still)seen($(".board"),()=>{let n=0;const i=setInterval(()=>{if(hist.length>n||n>2)return clearInterval(i);one();n=hist.length},700)},{threshold:.3});

// the poster: a real picture, made here
$("#poster").addEventListener("click",()=>{const d=B.draw(t),c=document.createElement("canvas"),g=c.getContext("2d");c.width=1080;c.height=1350;const fit=(s,max,size,f)=>{do g.font=f.replace("#",size);while(g.measureText(s).width>max&&(size-=3)>14)};
g.fillStyle="#0E3B2C";g.fillRect(0,0,1080,1350);g.fillStyle="#FFC83D";g.fillRect(0,1326,1080,24);g.fillStyle="#FBF6E8";const nm=t.name.toUpperCase();fit(nm,940,84,"italic 900 #px 'Archivo Black'");g.fillText(nm,70,150);g.fillStyle="#FFC83D";g.font="700 40px 'Archivo Narrow'";g.fillText("CHAMPION",70,250);const w=t.teams[d.champion].toUpperCase();fit(w,940,150,"italic 900 #px 'Archivo Black'");g.fillText(w,70,390);
const last=d.sections.at(-1).title==="3rd place"?d.sections.at(-2):d.sections.at(-1);g.font="700 34px 'Archivo Narrow'";let y=480;const L=d.tables&&d.tables.length===1?d.tables[0].slice(0,12).map((r,i)=>[`${i+1}. ${r.name}`,`${r.pts} pts`]):last.rounds.flat().filter(m=>!m.bye&&m.a&&m.b).slice(-12).map(m=>[`${m.a.name} v ${m.b.name}`,m.a.score!==undefined?`${m.a.score}–${m.b.score}`:`${t.teams[m.winner]??""} won`]);
for(const[a,b]of L){g.fillStyle="#1D5341";g.fillRect(70,y,940,56);g.fillStyle="#FBF6E8";g.fillText(a.slice(0,38),90,y+40);g.textAlign="right";g.fillText(b.slice(0,20),990,y+40);g.textAlign="left";y+=66}g.fillStyle="#CFE0D3";g.fillText("Made with Brakko",70,1290);
const a=document.createElement("a");a.download="brakko-poster.png";a.href=c.toDataURL("image/png");a.click()});

// the draw
{const s=$("#slots"),btn=$("#hat");let run;const blank=()=>s.innerHTML=[0,1,2,3].map(()=>"<li><b>?</b><em>v</em><b>?</b></li>").join("");blank();
const go=()=>{clearInterval(run);blank();const names=B.shuffle(t.teams.length>=8?t.teams.slice(0,8):START),cell=$$("b",s);let i=0;btn.disabled=true;run=setInterval(()=>{cell[i].textContent=names[i];cell[i].className="slam";if(++i>=8){clearInterval(run);btn.disabled=false;btn.textContent="Draw again";confetti(GOLD,.7,.5)}},still?60:680)};btn.addEventListener("click",go)}

// three tables, called by the app's own assignCourts
{let c={teams:["Cue Tips","High Exit","Bank Job","Chalk Dust","Side Pocket","The Breakers","Back Attack","Eight Ballers","Rack City","Scratch"],res:{},format:"league",created:0,name:"",courts:3,on:[]};const box=$("#tabs3");
const run=()=>{c={...c,on:B.assignCourts(c)};const d=B.draw(c),ms=d.sections[0].rounds.flat(),open=ms.filter(m=>m.winner===null&&!c.on.includes(m.key)),old=$$(".ct",box).map(e=>e.dataset.k);
box.innerHTML=c.on.map((k,i)=>{const m=ms.find(m=>m.key===k);return `<div class="ct" data-k="${k}"><h3>Table ${i+1}</h3>${m?`<button data-w="${m.a.team}">${m.a.name}</button><span>against</span><button data-w="${m.b.team}">${m.b.name}</button>`:"<p>Free. All done here.</p>"}</div>`}).join("");
if(old.length&&!still)$$(".ct",box).forEach((e,i)=>{if(e.dataset.k!==old[i])e.animate([{transform:"rotateX(80deg)",opacity:0},{transform:"none",opacity:1}],{duration:380,easing:"cubic-bezier(.2,1.3,.4,1)"})});
const p=B.progress(d),top=d.tables[0][0];$("#cnext").textContent=`${p.played} of ${p.total} games done. `+(p.played?`${top.name} lead with ${top.pts} points. `:"")+(open[0]?`Still to come: ${open.slice(0,2).map(m=>m.a.name+" against "+m.b.name).join(", ")}.`:"")};
box.addEventListener("click",e=>{const b=e.target.closest("[data-w]");if(!b)return;const i=$$(".ct",box).indexOf(b.closest(".ct"));c={...c,res:{...c.res,[c.on[i]]:{winner:+b.dataset.w}}};run();$$(".ct",box)[i]?.querySelector("button")?.focus({preventScroll:true})});run()}

// net run rate, by the app's own table
{const inn=$("#inn"),T=["Lions","Rovers"],v=[164,120,158,120];const ov=b=>`${Math.floor(b/6)}.${b%6}`;
inn.innerHTML=T.map((n,i)=>`<label>${n} runs<input type="range" min="40" max="240" value="${v[i*2]}" data-i="${i*2}"><output></output></label><label>in overs<input type="range" min="30" max="120" value="${v[i*2+1]}" data-i="${i*2+1}"><output></output></label>`).join("");
const run=()=>{$$("output",inn).forEach((o,i)=>o.textContent=i%2?ov(v[i]):v[i]);const w=v[0]===v[2]?-1:v[0]>v[2]?0:1,q={teams:T,format:"league",rules:"cricket",created:0,name:"",res:{"R0-0":{winner:w,scores:{0:v[0],1:v[2]},balls:{0:v[1],1:v[3]}}}};
$("#ntab").innerHTML=B.standings(q).map(r=>`<tr><td>${r.name}</td><td>${r.p}</td><td>${r.pts}</td><td>${r.nrr>0?"+":r.nrr<0?"−":""}${Math.abs(r.nrr).toFixed(3)}</td></tr>`).join("")};
inn.addEventListener("input",e=>{v[+e.target.dataset.i]=+e.target.value;run()});run()}
}
window.onPick=bin=>gus($(".who"),["cheer","point","idle"][bin]);
