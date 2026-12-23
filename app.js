// Public wording: describes relative strength, never a buy or sell call.
function sw(x){const a=x.p.slice(0,3),b=x.p.slice(3);if(a==="XAU")return x.bias==="Long"?"Gold supported":x.bias==="Short"?"Gold under pressure":"Mixed";return x.bias==="Long"?a+" stronger":b+" stronger"}
{
const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const COL={USD:"#4C8DFF",EUR:"#F5C542",GBP:"#B57BFF",JPY:"#FF5A5F",AUD:"#2ED3A0",NZD:"#FF9F43",CAD:"#FF6BB5",CHF:"#C9D1DC",XAU:"#E8B04B"};
const tag={hawk:["hawk","Hawkish"],dove:["dove","Dovish"],neut:["neut","Neutral"]};
const dot=k=>`<i class="cd" style="background:${COL[k]}"></i>`;
const hex=(h,a)=>`rgba(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)},${a})`;
const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const ml=m=>MON[+m.slice(5,7)-1]+" "+m.slice(2,4);
const fd=d=>{if(!d)return"—";if(d.length===7)return MON[+d.slice(5,7)-1]+" "+d.slice(0,4);const x=new Date(d+"T00:00:00");return x.getDate()+" "+MON[x.getMonth()]+" "+x.getFullYear()};
const sg=v=>(v>0?"+":"")+v;
let D,C,by,months,menu;

/* routing (works before data loads) */
const side=$("#side"),scrim=$("#scrim"),burger=$("#burger");
menu=o=>{side.classList.toggle("open",o);scrim.classList.toggle("on",o);burger.setAttribute("aria-expanded",o)};
burger.addEventListener("click",()=>menu(!side.classList.contains("open")));scrim.addEventListener("click",()=>menu(false));
document.addEventListener("keydown",e=>{if(e.key==="Escape")menu(false)});
const go=v=>{document.querySelectorAll(".view").forEach(s=>s.classList.toggle("on",s.id==="v-"+v));document.querySelectorAll("#nav button").forEach(b=>b.dataset.v===v?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"));menu(false);window.scrollTo({top:0});if(v==="cmp"&&D)drawCmp();if(v==="cot"&&D)drawCot();if(location.hash.slice(1)!==v)history.replaceState(null,"","#"+v)};
window.go=go;
$("#nav").addEventListener("click",e=>{const b=e.target.closest("button");if(b)go(b.dataset.v)});
document.addEventListener("click",e=>{const b=e.target.closest("[data-go]");if(b){e.preventDefault();go(b.dataset.go)}});
window.addEventListener("hashchange",()=>{const v=location.hash.slice(1);if($("#v-"+v))go(v)});

$("#refresh").addEventListener("click",async e=>{const b=e.currentTarget;b.disabled=true;b.textContent="Checking…";try{const r=await fetch("data.json",{cache:"no-store"});if(!r.ok)throw 0;const n=await r.json();if(D&&n.built===D.built){b.textContent="Already up to date";setTimeout(()=>{b.textContent="Refresh data";b.disabled=false},2500)}else location.reload()}catch(x){b.textContent="Couldn't refresh, try again";b.disabled=false}});

/* header */
const h=new Date().getHours();$("#greet").textContent=h<12?"Good morning":h<17?"Good afternoon":"Good evening";
$("#today").textContent=new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"})+" · G8 currencies";

fetch("data.json",{cache:"no-store"}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(init).catch(e=>{$("#upd").textContent="Couldn't load data. Refresh to try again.";$("#upd").classList.add("smp")});

function series(arr){const m=Object.fromEntries(arr);return months.map(x=>x in m?m[x]:null)}

function init(d){
 D=d;C=d.cur;by=k=>C.find(c=>c.k===k);
 const all=C.flatMap(c=>[...c.rate,...c.cpi,...c.un].map(x=>x[0]));const end=all.sort().at(-1);
 months=[];{let y=+end.slice(0,4),m=+end.slice(5,7);for(let i=0;i<37;i++){months.unshift(`${y}-${String(m).padStart(2,"0")}`);if(--m===0){m=12;y--}}}
 $("#range").textContent=ml(months[0])+" – "+ml(months.at(-1));
 $("#upd").textContent="Updated "+d.built;document.querySelectorAll(".upd2").forEach(x=>x.textContent="Updated "+d.built);
 $("#built").textContent="Data "+d.built;$("#lastUpd").textContent="Last run: "+d.built;

 const srt=[...C].sort((a,b)=>b.s-a.s);const top=d.plans[0];const ev=d.events[0];
 const K=[
  {l:"Strongest currency",v:dot(srt[0].k)+srt[0].k,d:`${sg(srt[0].s)} score · ${esc(srt[0].lastAction)}`,c:"up"},
  {l:"Weakest currency",v:dot(srt.at(-1).k)+srt.at(-1).k,d:`${sg(srt.at(-1).s)} score · ${esc(srt.at(-1).lastAction)}`,c:"dn"},
  {l:"Widest divergence",v:top?esc(top.p):"—",d:top?`${sw(top)} · gap ${top.gap} points`:"No pair above 3 points",c:"up"},
  {l:"Next high-impact event",v:ev?dot(ev.c)+esc(ev.e.replace(/ \(.*\)/,"")):"—",d:ev?`${evTime(ev.t)} · ${esc(ev.f)}`:"",c:"fl"}];
 $("#kpis").innerHTML=K.map(k=>`<div class="kpi"><div class="l">${k.l}</div><div class="v mono" style="font-size:${k.v.length>60?"18px":""}">${k.v}</div><div class="d"><i class="dot g-${k.c}"></i>${k.d}</div></div>`).join("");

 $("#strength").innerHTML=srt.map(c=>`<span class="mono" style="white-space:nowrap">${dot(c.k)}${c.k}</span><div class="bar"><span class="${c.s>=0?"pos":"neg"}" style="width:0;background:${COL[c.k]};opacity:${c.s>=0?1:.55}" data-w="${Math.abs(c.s)/10*50}"></span></div><span class="mono ${c.s>0?"up":c.s<0?"dn":"fl"}" style="text-align:right">${sg(c.s)}</span>`).join("");
 setTimeout(()=>document.querySelectorAll(".bar span").forEach(b=>b.style.width=b.dataset.w+"%"),150);

 /* risk ring */
 const R=d.risk;$("#moodV").textContent=R.vix?R.vix.toFixed(1):"—";$("#vixL").textContent=R.asOf?"as of "+fd(R.asOf):"";
 $("#moodTag").textContent=R.regime?R.regime[0].toUpperCase()+R.regime.slice(1):"—";$("#moodTag").className="tag "+(R.regime==="risk-off"?"dove":R.regime==="risk-on"?"hawk":"neut");
 {const N=60,on=Math.round((5-(R.mood??0))/10*N);let g="";for(let i=0;i<N;i++){const a=(-220+i*(260/(N-1)))*Math.PI/180,r1=86,r2=i%5?102:106;g+=`<line x1="${(110+r1*Math.cos(a)).toFixed(1)}" y1="${(110+r1*Math.sin(a)).toFixed(1)}" x2="${(110+r2*Math.cos(a)).toFixed(1)}" y2="${(110+r2*Math.sin(a)).toFixed(1)}" stroke="${i<on?"#F4F4F4":"#2E2E2E"}" stroke-width="3" stroke-linecap="round" style="opacity:0;transition:opacity .3s ${i*12}ms"/>`}
  $("#ticks").innerHTML=g;setTimeout(()=>$("#ticks").querySelectorAll("line").forEach(l=>l.style.opacity=1),100)}
 document.querySelector(".leg2").innerHTML=`<span><i class="dot" style="background:var(--ink)"></i> Fear level</span><span>Above 23 = risk-off · below 17 = risk-on</span>`;

 /* insight */
 const I=d.insight;$("#ins").innerHTML=I?`Widest gap: <b>${esc(I.strong)} stronger than ${esc(I.weak)}</b>, score gap <b>${I.gap}</b>, with <b>${I.pro} of 4 pillars</b> agreeing. ${dot(I.strong)}${esc(I.strong)}: ${esc(I.sAct.toLowerCase())}. ${dot(I.weak)}${esc(I.weak)}: ${esc(I.wAct.toLowerCase())}.`:"No pair shows a meaningful divergence today.";

 $("#nextEv").innerHTML=d.events.slice(0,5).map(e=>`<div class="it"><div><span class="mono">${dot(e.c)}${esc(e.c)}</span> · ${esc(e.e)}<small>${evTime(e.t)}</small></div><span class="fl" style="text-align:right;font-size:12px;max-width:45%">${esc(e.f)}</span></div>`).join("")||`<p class="fl">No events scheduled.</p>`;
 $("#calT").innerHTML=`<tr><th>Time (IST)</th><th>Ccy</th><th>Event</th><th class="n">Now / expected</th></tr>`+d.events.map(e=>`<tr><td class="mono fl">${evTime(e.t)}</td><td class="mono">${dot(e.c)}${esc(e.c)}</td><td>${esc(e.e)}</td><td class="n" style="font-size:12px">${esc(e.f)}</td></tr>`).join("");

 drawGap();buildCompare();buildCountries();buildFeed();buildPlans();buildCot();buildDrivers();buildNew();
 $("#srcList").innerHTML=[["Policy rates","BIS central bank policy rates; Fed target range via FRED; latest decisions from each central bank"],["Inflation","OECD consumer prices (national CPI y/y); euro area HICP from the ECB"],["Unemployment","OECD harmonised unemployment rate; euro area from the ECB"],["Big players","CFTC Commitments of Traders (Traders in Financial Futures; Disaggregated for gold)"],["Market drivers","Brent, US 2-year and 10-year real yields, VIX via FRED; gold spot via gold-api.com"],["Guidance and themes","Official statements, press conferences, speeches and major news; summaries written by TradeO'Clock Macro Terminal"]].map(x=>`<div class="it"><div>${x[0]}<small>${x[1]}</small></div></div>`).join("");
 const v=location.hash.slice(1);if(v&&$("#v-"+v))go(v);
}
function evTime(t){const x=new Date(t);return x.toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"})+" "+t.slice(11,16)+" IST"}

/* charts */
Chart.defaults.color="#6A6A6A";Chart.defaults.font.family="Geist";Chart.defaults.font.size=11;
const opts=()=>({responsive:true,maintainAspectRatio:false,spanGaps:true,interaction:{mode:"index",intersect:false},animation:{duration:800,easing:"easeOutQuart"},
 plugins:{legend:{display:false},tooltip:{backgroundColor:"#F4F4F4",titleColor:"#000",bodyColor:"#222",padding:10,cornerRadius:8,displayColors:true,boxWidth:8,boxHeight:8,usePointStyle:true,callbacks:{label:c=>c.parsed.y==null?"":`${c.dataset.label}: ${c.parsed.y.toFixed(2)}%`}}},
 scales:{x:{grid:{display:false},border:{display:false},ticks:{maxTicksLimit:6,maxRotation:0}},y:{grid:{color:"#1C1C1C"},border:{display:false},ticks:{callback:v=>+v.toFixed(2)+"%",maxTicksLimit:6}}}});
const area=col=>ctx=>{const g=ctx.chart.ctx.createLinearGradient(0,0,0,ctx.chart.height);g.addColorStop(0,hex(col,.28));g.addColorStop(1,hex(col,0));return g};
const ff=a=>{let l=null;return a.map(v=>v==null?l:(l=v))};
const lineDS=(A,B,m)=>{const st=m==="rate"?"before":false;const pa=m==="rate"?ff(series(A.rate)):series(A[m]),pb=m==="rate"?ff(series(B.rate)):series(B[m]);
 const q=x=>(m==="cpi"&&x.cpiFreq==="quarterly")||(m==="un"&&x.unFreq==="quarterly");
 return[{label:A.k,data:pa,borderColor:COL[A.k],backgroundColor:area(COL[A.k]),fill:true,tension:.3,borderWidth:2,pointRadius:q(A)?2.5:0,pointBackgroundColor:COL[A.k],stepped:st},
        {label:B.k,data:pb,borderColor:COL[B.k],borderDash:[6,3],tension:.3,borderWidth:1.6,pointRadius:q(B)?2.5:0,pointBackgroundColor:COL[B.k],stepped:st}]};

const PAIRS=[["EUR","USD"],["GBP","USD"],["USD","JPY"],["AUD","USD"],["USD","CAD"],["AUD","NZD"]];let gp=0,chG;
function drawGap(){
 if(!$("#gapPick").innerHTML)$("#gapPick").innerHTML=PAIRS.map((p,i)=>`<button class="chip" data-g="${i}" aria-pressed="${i===0}">${p[0]}${p[1]}</button>`).join("");
 const[a,b]=PAIRS[gp],A=by(a),B=by(b);const ra=ff(series(A.rate)),rb=ff(series(B.rate));const dd=ra.map((v,i)=>v==null||rb[i]==null?null:+(v-rb[i]).toFixed(2));
 $("#gapPair").innerHTML=`${dot(a)}${a} − ${dot(b)}${b}`;const now=dd.at(-1);$("#gapNow").textContent=sg(now.toFixed(2))+"%";
 const ch=+(now-dd[dd.length-13]).toFixed(2);$("#gapDot").className="dot "+(ch>=0?"g-up":"g-dn");$("#gapChg").textContent=`${sg(ch.toFixed(2))} vs 12 months ago · favours ${now>=0?a:b}`;
 const ds=[{label:`${a}−${b}`,data:dd,borderColor:COL[a],backgroundColor:area(COL[a]),fill:true,tension:0,borderWidth:2,pointRadius:0,stepped:"before"}];
 if(chG){chG.data.labels=months.map(ml);chG.data.datasets=ds;chG.update()}else chG=new Chart($("#chGap"),{type:"line",data:{labels:months.map(ml),datasets:ds},options:opts()})}
$("#gapPick").addEventListener("click",e=>{const b=e.target.closest("[data-g]");if(!b)return;gp=+b.dataset.g;$("#gapPick").querySelectorAll(".chip").forEach(x=>x.setAttribute("aria-pressed",x===b));drawGap()});

let metric="side",chM,chD;const TRI={};const ML={rate:"Policy rate",cpi:"Inflation · CPI y/y",un:"Unemployment rate"};
function buildCompare(){
 ["cA","cB"].forEach((id,j)=>{$("#"+id).innerHTML=C.map(c=>`<option value="${c.k}">${c.k} · ${esc(c.n)}</option>`).join("");$("#"+id).value=j?"EUR":"USD";$("#"+id).addEventListener("change",drawCmp)});
 document.querySelectorAll("[data-m]").forEach(b=>b.addEventListener("click",()=>{metric=b.dataset.m;document.querySelectorAll("[data-m]").forEach(x=>x.setAttribute("aria-pressed",x===b));drawCmp()}));
}
const lastOf=(x,m)=>{const a=x[m];return a.length?a.at(-1):[null,null]};
function drawCmp(){
 const A=by($("#cA").value),B=by($("#cB").value);$("#lgA").textContent=A.k;$("#lgB").textContent=B.k;$("#liA").style.background=COL[A.k];$("#liB").style.background=`repeating-linear-gradient(90deg,${COL[B.k]} 0 6px,transparent 6px 9px)`;
 $("#cmpGrid").classList.toggle("one",metric!=="side");renderSnap(A,B);const L=months.map(ml);
 if(metric==="side"){["rate","cpi","un"].forEach(m=>{const ds=lineDS(A,B,m);if(TRI[m]){TRI[m].data.datasets=ds;TRI[m].update()}else{const o=opts();o.scales.x.ticks.maxTicksLimit=4;TRI[m]=new Chart($("#t-"+m),{type:"line",data:{labels:L,datasets:ds},options:o})}
  const[pa,a]=lastOf(A,m),[pb,b]=lastOf(B,m),g=a-b;$("#f-"+m).innerHTML=`<span>${dot(A.k)}${A.k} <b>${a.toFixed(2)}%</b> · ${dot(B.k)}${B.k} <b>${b.toFixed(2)}%</b></span><span>Gap <b class="${g>0?"up":g<0?"dn":""}">${sg(g.toFixed(2))}</b></span>`});return}
 $("#cmpTitle").textContent=ML[metric];$("#diffTitle").textContent=`${A.k} − ${B.k} · ${ML[metric].toLowerCase()} differential`;
 const ds=lineDS(A,B,metric);if(chM){chM.data.datasets=ds;chM.update()}else chM=new Chart($("#chMain"),{type:"line",data:{labels:L,datasets:ds},options:opts()});
 const fa=ff(ds[0].data),fb=ff(ds[1].data);const d=fa.map((v,i)=>v==null||fb[i]==null?null:+(v-fb[i]).toFixed(2));
 const dd=[{label:`${A.k}−${B.k}`,data:d,backgroundColor:d.map(v=>v>=0?hex(COL[A.k],.75):hex(COL[B.k],.6)),borderRadius:2}];
 if(chD){chD.data.datasets=dd;chD.update()}else chD=new Chart($("#chDiff"),{type:"bar",data:{labels:L,datasets:dd},options:opts()})}
function renderSnap(A,B){const r=(l,a,b)=>`<tr><td class="fl">${l}</td><td class="n">${a}</td><td class="n">${b}</td></tr>`;
 const v=(x,m,dp)=>{const[p,val]=lastOf(x,m);return`${val.toFixed(dp)}% <span style="color:var(--ink-3);font-size:11px">${ml(p)}</span>`};
 $("#snap").innerHTML=`<tr><th></th><th class="n">${dot(A.k)}${A.k}</th><th class="n">${dot(B.k)}${B.k}</th></tr>`+r("Policy rate",esc(A.rateLabel),esc(B.rateLabel))+r("Inflation",v(A,"cpi",1),v(B,"cpi",1))+r("Inflation target",A.target,B.target)+r("Unemployment",v(A,"un",1),v(B,"un",1))+r("Stance",`<span class="tag ${A.st}">${tag[A.st][1]}</span>`,`<span class="tag ${B.st}">${tag[B.st][1]}</span>`)+r("Next meeting",fd(A.next),fd(B.next))+r("Score",sg(A.s),sg(B.s))+
 `<tr><td colspan="3" class="fl" style="padding-top:14px">Score gap <b class="mono" style="color:var(--ink)">${Math.abs(A.s-B.s)}</b> — ${A.s===B.s?"no divergence, no edge.":`fundamentals favour <b style="color:var(--ink)">${A.s>B.s?A.k:B.k}</b>.`}</td></tr>`}

function buildCountries(){
 const CN={stance:"Stance",rateTrend:"Rate trend",inflVsTarget:"Infl. vs target",inflTrend:"Infl. trend",jobs:"Jobs",cot:"Big players",news:"News",risk:"Risk mood"};
 $("#ctyGrid").innerHTML=C.map(c=>{const[pc,cv]=lastOf(c,"cpi"),[pu,uv]=lastOf(c,"un");return`<article class="panel pb cc" tabindex="0" data-k="${c.k}"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><div><div class="code">${dot(c.k)}${c.k} <span class="mono ${c.s>0?"up":c.s<0?"dn":"fl"}" style="font-size:13px">${sg(c.s)}</span></div><div style="color:var(--ink-3);font-size:12px">${esc(c.b)}</div></div><span class="tag ${c.st}">${tag[c.st][1]}</span></div>
 <div class="st"><div>Rate<b>${c.rate.at(-1)[1].toFixed(2)}%</b></div><div>CPI · ${ml(pc)}<b>${cv.toFixed(1)}%</b></div><div>Jobless · ${ml(pu)}<b>${uv.toFixed(1)}%</b></div></div>
 <div style="color:var(--ink-2);font-size:12px;margin-top:12px;line-height:1.5">${esc(c.summary)}</div>
 <div style="display:flex;justify-content:space-between;gap:8px;color:var(--ink-3);font-size:11px;margin-top:12px;padding-top:10px;border-top:1px solid var(--line)"><span>Last: ${esc(c.lastAction)} · ${fd(c.decisionDate)}</span><span>Next: ${fd(c.next)}</span></div>
 <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:10px">${Object.entries(c.comp).map(([k,v])=>`<span class="tag" style="font-size:10px;padding:2px 6px"><span class="${v>0?"up":v<0?"dn":"fl"}">${sg(v)}</span>${CN[k]}</span>`).join("")}</div></article>`}).join("");
 const toCmp=k=>{$("#cA").value=k;$("#cB").value=k==="USD"?"EUR":"USD";go("cmp")};
 $("#ctyGrid").addEventListener("click",e=>{const c=e.target.closest(".cc");if(c)toCmp(c.dataset.k)});
 $("#ctyGrid").addEventListener("keydown",e=>{const c=e.target.closest(".cc");if(c&&(e.key==="Enter"||e.key===" ")){e.preventDefault();toCmp(c.dataset.k)}});
}

let gf="All";
function buildFeed(){
 const fi=g=>`<article class="panel fi"><div class="when">${fd(g.d)}</div><div><div class="bank">${dot(g.k)}${esc(by(g.k).b)} · <span class="mono">${esc(g.k)}</span></div><div class="ttl">${esc(g.t)}</div><p class="ln">${esc(g.ln)}</p>${g.src?`<a href="${esc(g.src)}" target="_blank" rel="noopener" style="color:var(--ink-3);font-size:11px">Source ↗</a>`:""}</div><div><span class="tag ${g.ty}">${tag[g.ty][1]}</span><div class="cf">${g.cf}% conf.</div></div></article>`;
 const render=()=>{$("#feed").innerHTML=D.feed.filter(g=>gf==="All"||g.k===gf).map(fi).join("")||`<p class="fl">No entries for this bank yet.</p>`};
 $("#gdFilter").innerHTML=["All",...C.map(c=>c.k)].map(k=>`<button class="chip" data-f="${k}" aria-pressed="${k==="All"}">${k}</button>`).join("");
 $("#gdFilter").addEventListener("click",e=>{const b=e.target.closest("[data-f]");if(!b)return;gf=b.dataset.f;$("#gdFilter").querySelectorAll(".chip").forEach(x=>x.setAttribute("aria-pressed",x===b));render()});
 render();
}
const PN={fund:"Fundamentals",cot:"Big players",news:"News",risk:"Risk mood"};
function planCard(x,isX){
 const pills=isX?Object.entries(x.comp).map(([k,v])=>`<span><b class="${v>0?"up":v<0?"dn":"fl"}">${sg(v)}</b>${{realYield:"Real yield",usd:"Dollar",risk:"Risk mood",cot:"Big players",news:"News",cbBuying:"CB buying"}[k]}</span>`).join("")
  :Object.entries(x.agree).map(([k,v])=>`<span><b class="${v>0?"up":v<0?"dn":"fl"}">${v>0?"✓":v<0?"✗":"–"}</b>${PN[k]}</span>`).join("");
 const head=isX?`${dot("XAU")}XAUUSD`:`${dot(x.p.slice(0,3))}${dot(x.p.slice(3))}${esc(x.p)}`;
 const sub=isX?`Gold score <span class="mono" style="color:var(--ink)">${sg(x.score)}</span>${x.spot?` · spot $${x.spot.toLocaleString("en-US")}`:""}`:`Score gap <span class="mono" style="color:var(--ink)">${x.gap}</span> · ${x.pro} of 4 pillars agree · confidence <b style="color:var(--ink)">${esc(x.conf)}</b>`;
 const list=a=>`<ul>${a.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>`;
 const tg=!isX||x.bias==="Long"?"hawk":x.bias==="Short"?"dove":"neut";
 return`<article class="panel pb plan"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span class="pair">${head}</span><span class="tag ${tg}">${esc(sw(x))}</span></div>
 <div style="color:var(--ink-3);font-size:12px;margin-top:4px">${sub}</div><div class="pil">${pills}</div>
 <div class="blk"><h4>Fundamentals</h4>${isX?list(x.fund):`<p>${esc(x.fund)}</p>`}</div>
 <div class="blk"><h4>Big players (COT)</h4>${list(x.cot)}</div>
 <div class="blk"><h4>News and geopolitics</h4>${x.news.length?list(x.news):"<p>No major theme in play.</p>"}</div>
 <div class="blk"><h4>Risk mood</h4><p>${esc(x.risk)}</p></div>
 ${x.warn&&x.warn.length?`<div class="warn">${x.warn.map(w=>esc(w.replace(/(the move may be late); size down or wait for a pullback/,"$1"))).join("<br>")}</div>`:""}
 <div class="blk"><h4>What could change this</h4><p>${esc(x.inv.replace(" (bearish case fails)",""))}</p></div>
 ${x.ev?`<div class="blk"><h4>Next meetings</h4><p>${esc(x.ev.replace(/(\d{4}-\d{2}(-\d{2})?)/g,m=>fd(m)))}</p></div>`:""}</article>`}
function buildPlans(){
 $("#xauPlan").innerHTML=D.xau?planCard(D.xau,true):"";
 $("#plans").innerHTML=D.plans.map(x=>planCard(x,false)).join("")||`<p class="fl">No pair has a score gap of 4 or more today.</p>`;
}
let cp="EUR",chC;
function buildCot(){
 const keys=["EUR","GBP","JPY","AUD","NZD","CAD","CHF","USD","XAU"].filter(k=>D.cot[k]);
 $("#cotPick").innerHTML=keys.map(k=>`<button class="chip" data-c="${k}" aria-pressed="${k===cp}">${k==="XAU"?"Gold":k}</button>`).join("");
 $("#cotPick").addEventListener("click",e=>{const b=e.target.closest("[data-c]");if(!b)return;cp=b.dataset.c;$("#cotPick").querySelectorAll(".chip").forEach(x=>x.setAttribute("aria-pressed",x===b));drawCot()});
 const tr={1:"Adding longs",[-1]:"Adding shorts",0:"Flat"};
 $("#cotT").innerHTML=`<tr><th>Market</th><th class="n">Hedge funds</th><th class="n">Asset mgrs</th><th class="n">4-wk change</th><th>1-year range</th><th>Read</th></tr>`+keys.map(k=>{const c=D.cot[k];
  return`<tr><td>${dot(k)}${esc(c.market)}</td><td class="n">${c.lev.toLocaleString("en-US")}<br><span class="${c.levChg>=0?"up":"dn"}" style="font-size:11px">${sg(c.levChg.toLocaleString("en-US"))}</span></td><td class="n">${c.kind==="disagg"?"—":c.am.toLocaleString("en-US")+`<br><span class="${c.amChg>=0?"up":"dn"}" style="font-size:11px">${sg(c.amChg.toLocaleString("en-US"))}</span>`}</td><td class="n ${c.t4>=0?"up":"dn"}">${sg(c.t4.toLocaleString("en-US"))}</td><td><div class="pctbar"><i style="left:calc(${c.pct}% - 1px)"></i></div><span style="font-size:11px;color:var(--ink-3)">${c.pct}%</span></td><td style="font-size:12px">${c.comb>=0?"Net long":"Net short"} · ${tr[c.trend]}${c.crowd?` · <span style="color:var(--amber)">crowded ${c.crowd}</span>`:""}</td></tr>`}).join("");
 $("#cotSub").textContent=`CFTC Commitments of Traders · positions as of ${fd(D.cot.EUR.date)}`;
 drawCot();
}
function drawCot(){const c=D.cot[cp];$("#cotName").innerHTML=`${dot(cp)}${esc(c.market)}`;$("#cotNow").textContent=sg(c.comb.toLocaleString("en-US"));
 $("#cotDot").className="dot "+(c.t4>=0?"g-up":"g-dn");$("#cotChg").textContent=`${sg(c.t4.toLocaleString("en-US"))} contracts over 4 weeks · ${c.pct}% of 1-year range`;
 const ds=[{label:cp,data:c.hist.map(x=>x[1]),borderColor:COL[cp],backgroundColor:area(COL[cp]),fill:true,tension:.3,borderWidth:2,pointRadius:0}];
 const o=opts();o.scales.y.ticks.callback=v=>(v/1000).toFixed(0)+"k";o.plugins.tooltip.callbacks.label=x=>`Net: ${x.parsed.y.toLocaleString("en-US")}`;
 const L=c.hist.map(x=>fd(x[0]));if(!$("#v-cot").classList.contains("on"))return;if(chC){chC.data.labels=L;chC.data.datasets=ds;chC.update()}else chC=new Chart($("#chCot"),{type:"line",data:{labels:L,datasets:ds},options:o})}
function buildNew(){
 const B=new Date(D.built.slice(0,10)+"T00:00:00"),age=d=>(B-new Date(String(d).slice(0,10)+"T00:00:00"))/864e5;
 let st={};try{st=JSON.parse(localStorage.getItem("md-seen")||"{}")}catch(e){}
 const ids={};let base=st.base,baseB=st.baseBuilt,cnt=0;if(st.built!==D.built){base=st.ids;baseB=st.built}
 const nw=id=>{ids[id]=1;if(base&&!base[id]){cnt++;return`<br><span class="tag nw">New</span>`}return""};
 const nm=k=>k==="XAU"?"Gold":k;
 const chip=(k,v)=>`<span class="tag">${dot(k)}${nm(k)} <b class="${v>0?"up":v<0?"dn":"fl"}">${v>0?"▲":v<0?"▼":"–"}</b></span>`;
 const read=imp=>{const u=Object.keys(imp).filter(k=>imp[k]>0).map(nm),w=Object.keys(imp).filter(k=>imp[k]<0).map(nm);const s=[u.length?"could support "+u.join(", "):"",w.length?"could weigh on "+w.join(", "):""].filter(Boolean).join(" · ")||"little directional signal for "+Object.keys(imp).map(nm).join(", ");return s[0].toUpperCase()+s.slice(1)};
 const items=[...D.themes.map(t=>({d:t.d,id:"th-"+t.title,ttl:t.title,sub:t.cat,ln:t.summary,src:t.src,imp:t.impact})),
  ...D.feed.map(g=>({d:g.d,id:"fd-"+g.k+g.d+g.t,ttl:g.t,sub:by(g.k).b+" · "+tag[g.ty][1],ln:g.ln,src:g.src,imp:{[g.k]:g.ty==="hawk"?1:g.ty==="dove"?-1:0}}))].filter(x=>age(x.d)<=7).sort((a,b)=>b.d.localeCompare(a.d));
 $("#nwNews").innerHTML=items.map(x=>`<article class="panel fi"><div class="when">${fd(x.d)}${nw(x.id)}</div><div><div class="bank">${esc(x.sub)}</div><div class="ttl">${esc(x.ttl)}</div><p class="ln">${esc(x.ln)}</p><p class="ln" style="color:var(--ink);margin-top:6px">Impact: ${esc(read(x.imp))}</p>${x.src?`<a href="${esc(x.src)}" target="_blank" rel="noopener" style="color:var(--ink-3);font-size:11px">Source ↗</a>`:""}</div><div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:flex-end;max-width:180px">${Object.entries(x.imp).map(([k,v])=>chip(k,v)).join("")}</div></article>`).join("")||`<p class="fl">No news or guidance in the last 7 days.</p>`;
 const R=[];C.forEach(c=>{
  if(age(c.decisionDate)<=30){const a=c.lastAction,v=/^hike/i.test(a)?1:/^cut/i.test(a)?-1:0;R.push(`<tr><td class="mono">${dot(c.k)}${c.k}</td><td>Policy decision${nw("rt-"+c.k+c.decisionDate)}</td><td class="fl">${fd(c.decisionDate)}</td><td class="n">${esc(c.rateLabel)}</td><td class="${v>0?"up":v<0?"dn":"fl"}" style="text-align:right;font-size:12px">${esc(a)}</td><td style="font-size:12px;padding-left:12px">${v>0?"Tighter policy — can support "+c.k:v<0?"Easier policy — can weigh on "+c.k:"No change — guidance matters more"}</td></tr>`)}
  [["cpi","Inflation (CPI y/y)"],["un","Unemployment"]].forEach(([m,lab])=>{const a=c[m];if(a.length<2)return;const[p,x]=a.at(-1),d=+(x-a.at(-2)[1]).toFixed(2),fl=Math.abs(d)<.05,v=fl?0:(m==="cpi"?1:-1)*Math.sign(d);
   const rd=fl?"Steady — little new signal":m==="cpi"?(d>0?"Hotter — adds hike pressure, can support ":"Cooler — eases hike pressure, can weigh on ")+c.k:(d>0?"Jobs softer — can weigh on ":"Jobs firmer — can support ")+c.k;
   R.push(`<tr><td class="mono">${dot(c.k)}${c.k}</td><td>${lab}${nw(m+"-"+c.k+p)}</td><td class="fl">${ml(p)}</td><td class="n">${x.toFixed(1)}%</td><td class="n ${v>0?"up":v<0?"dn":"fl"}">${sg(d.toFixed(1))} pts</td><td style="font-size:12px;padding-left:12px">${rd}</td></tr>`)})});
 $("#nwData").innerHTML=`<tr><th>Ccy</th><th>Data</th><th>Period</th><th class="n">Latest</th><th class="n">Change</th><th style="padding-left:12px">What it could mean</th></tr>`+R.join("");
 const ks=["EUR","GBP","JPY","AUD","NZD","CAD","CHF","USD","XAU"].filter(k=>D.cot[k]);
 $("#nwCot").innerHTML=`<tr><th>Market</th><th>Week of</th><th class="n">Weekly change</th><th style="padding-left:12px">What it could mean</th></tr>`+ks.map(k=>{const c=D.cot[k],ch=c.levChg+(c.kind==="disagg"?0:c.amChg);
  return`<tr><td>${dot(k)}${esc(c.market)}${nw("cot-"+k+c.date)}</td><td class="fl">${fd(c.date)}</td><td class="n ${ch>=0?"up":"dn"}">${sg(ch.toLocaleString("en-US"))}</td><td style="font-size:12px;padding-left:12px">${ch>=0?"Net buying — can support ":"Net selling — can weigh on "}${nm(k)}${c.crowd?` · <span style="color:var(--amber)">crowded ${c.crowd}, reversal risk</span>`:""}</td></tr>`}).join("");
 $("#nwSum").textContent=!base?"First check on this device — from the next refresh, anything added since will be marked New.":cnt?`${cnt} new item${cnt>1?"s":""} since the ${baseB} refresh.`:`Nothing new since the ${baseB} refresh.`;
 try{localStorage.setItem("md-seen",JSON.stringify({built:D.built,ids,base:base||null,baseBuilt:baseB||null}))}catch(e){}
}
function buildDrivers(){
 const M=D.markets,ord=[["brent",v=>"$"+v.toFixed(2)],["us2y",v=>v.toFixed(2)+"%"],["real10",v=>v.toFixed(2)+"%"],["vix",v=>v.toFixed(1)],["gold",v=>"$"+v.toLocaleString("en-US")]];
 $("#mkts").innerHTML=ord.filter(([k])=>M[k]).map(([k,fm])=>{const m=M[k];const ch=m.chg1m;return`<div class="kpi"><div class="l">${esc(m.name)}</div><div class="v mono">${fm(m.last)}</div><div class="d">${ch!=null?`<i class="dot ${ch>=0?"g-up":"g-dn"}"></i>${sg(ch.toFixed(2))} in 1 month · `:""}${esc(m.asOf?fd(String(m.asOf).slice(0,10)):"")}</div></div>`}).join("");
 $("#themes").innerHTML=D.themes.map(t=>`<article class="panel fi"><div class="when">${fd(t.d)}<br><span class="tag" style="margin-top:6px">${esc(t.cat)}</span></div><div><div class="ttl">${esc(t.title)}</div><p class="ln">${esc(t.summary)}</p><a href="${esc(t.src)}" target="_blank" rel="noopener" style="color:var(--ink-3);font-size:11px">Source ↗</a></div><div style="display:flex;flex-wrap:wrap;gap:4px;justify-content:flex-end;max-width:180px">${Object.entries(t.impact).map(([k,v])=>`<span class="tag">${dot(k)}${k==="XAU"?"Gold":k} <b class="${v>0?"up":"dn"}">${v>0?"▲":"▼"}</b></span>`).join("")}</div></article>`).join("");
}
}
