/* =====================================================================
   PAY OUTLOOK — year-by-year projection from the income-page profile
   ===================================================================== */
const PROMO_TYPICAL={ // years of service at which the next grade is typically pinned on (planning estimates)
  "O-1":[["O-2",2],["O-3",4],["O-4",10],["O-5",16],["O-6",22]],"O-2":[["O-3",4],["O-4",10],["O-5",16],["O-6",22]],"O-3":[["O-4",10],["O-5",16],["O-6",22]],"O-4":[["O-5",16],["O-6",22]],"O-5":[["O-6",22]],
  "O-1E":[["O-2E",2],["O-3E",4],["O-4",10],["O-5",16],["O-6",22]],"O-2E":[["O-3E",4],["O-4",10],["O-5",16],["O-6",22]],"O-3E":[["O-4",10],["O-5",16],["O-6",22]],
  "E-1":[["E-2",0.5],["E-3",1.5],["E-4",3],["E-5",5],["E-6",10],["E-7",15],["E-8",20],["E-9",23]],"E-2":[["E-3",1.5],["E-4",3],["E-5",5],["E-6",10],["E-7",15],["E-8",20],["E-9",23]],"E-3":[["E-4",3],["E-5",5],["E-6",10],["E-7",15],["E-8",20],["E-9",23]],
  "E-4":[["E-5",5],["E-6",10],["E-7",15],["E-8",20],["E-9",23]],"E-5":[["E-6",10],["E-7",15],["E-8",20],["E-9",23]],"E-6":[["E-7",15],["E-8",20],["E-9",23]],"E-7":[["E-8",20],["E-9",23]],"E-8":[["E-9",23]],
  "W-1":[["W-2",2],["W-3",7],["W-4",13],["W-5",20]],"W-2":[["W-3",7],["W-4",13],["W-5",20]],"W-3":[["W-4",13],["W-5",20]],"W-4":[["W-5",20]]
};
function defaultEntry(){const d=new Date();const y=d.getFullYear(),m=d.getMonth()+1;const yos=n(plan.p.yos);const dd=new Date(y,m-1-Math.round(yos*12),1);return `${dd.getFullYear()}-${String(dd.getMonth()+1).padStart(2,"0")}`}
function entryDate(){const v=plan.o.entry||defaultEntry();const [y,m]=v.split("-").map(Number);return new Date(y,(m||1)-1,1)}
function yosAt(date){const e=entryDate();return Math.max(0,(date-e)/(365.25*24*3600*1000))}
function promoSchedule(){
  const g=plan.p.grade;if(plan.o.path==="stay")return [];
  const typ=PROMO_TYPICAL[g]||[];
  return typ.map(([gr,y],i)=>[gr,has(plan.o.promo[gr])?n(plan.o.promo[gr]):y]).sort((a,b)=>a[1]-b[1]);
}
function gradeAtYos(yos){let g=plan.p.grade;for(const [gr,y] of promoSchedule())if(yos>=y)g=gr;return g}
function renderPromoFields(){
  const box=$("#o-promos");const sched=plan.o.path==="stay"?[]:(PROMO_TYPICAL[plan.p.grade]||[]);
  if(!sched.length){box.innerHTML="";$("#o-promo-note").textContent=plan.o.path==="stay"?"":"No further grades to model from this rank.";return}
  box.innerHTML=`<div class="grid3" style="gap:10px">${sched.map(([gr,y])=>`<div class="field"><label for="o-p-${gr}">${gr} · ${RANK[gr].name}</label><div style="display:flex;align-items:center;gap:6px"><input type="number" id="o-p-${gr}" data-k="o.promo.${gr}" min="0" max="40" step="0.5" inputmode="decimal" placeholder="${y}" style="width:90px"><span class="hint">yrs of service</span></div></div>`).join("")}</div>`;
  sched.forEach(([gr])=>{const el=$(`#o-p-${gr}`);if(has(plan.o.promo[gr]))el.value=plan.o.promo[gr]});
  $("#o-promo-note").textContent="Typical planning estimates for the Air Force and Space Force (officers: DOPMA timelines; enlisted: service averages). Edit any year to match your situation.";
}
function calcOutlook(){
  const g0=plan.p.grade;$("#o-who").textContent=`${g0} · ${RANK[g0].name}, ${yosLabel(plan.p.yos)}, ${mhaName(plan.p.mha)}`;
  if(!$("#o-entry").value)$("#o-entry").value=defaultEntry();
  const H=n(plan.o.horizon)||10,raise=n(plan.o.raise)/100,bahg=n(plan.o.bahg)/100,now=new Date();
  const rows=[];const pts=[],ptsT=[];
  for(let y=0;y<=H;y++){const date=new Date(now.getFullYear()+y,now.getMonth(),1);const yos=yosAt(date);const g=gradeAtYos(yos);
    const p=Object.assign({},plan.p,{grade:g,yos:String(Math.floor(yos))});const c=computePay(p);const f=Math.pow(1+raise,y),fb=Math.pow(1+bahg,y);
    const base=c.base*f,bah=c.bah*fb,bas=c.bas*f,ded=(c.fed+c.fica+c.state+c.tsp)*f+c.sgli,take=base+bah+bas+c.oTax*f+c.oFree*f-ded;
    rows.push({y,year:date.getFullYear(),yos,g,base,bah,bas,gross:base+bah+bas+c.oTax*f+c.oFree*f,take});pts.push([y,base]);ptsT.push([y,take])}
  const r5=rows[Math.min(5,H)];$("#o-k").textContent=`Monthly take-home in ${Math.min(5,H)} years`;$("#o-v").textContent=fmt(r5.take);
  $("#o-s").textContent=`${r5.g} with ${yosLabel(Math.floor(r5.yos))} · ${raise?`${plan.o.raise}% raises assumed`:"today's dollars"} · ${fmt(r5.take-rows[0].take)} more than today`;
  lineChart("#o-chart",[{name:"Basic pay",color:"#6cb4ff",pts},{name:"Take-home",color:"#5fd6e4",pts:ptsT}],"Monthly pay by year");
  // milestones
  const e=entryDate(),add=(yrs)=>{const d=new Date(e);d.setMonth(d.getMonth()+Math.round(yrs*12));return d};
  const fmtD=d=>d.toLocaleDateString("en-US",{month:"short",year:"numeric"});
  const ms=[{l:"TSP match begins (2 years of service)",v:fmtD(add(2))},...promoSchedule().filter(([,y])=>y<=H+yosAt(now)).map(([gr,y])=>({l:`${gr} ${RANK[gr].name} (at ${y} yrs)`,v:fmtD(add(y))})),
    {l:"Continuation pay window (7–12 years)",v:`${fmtD(add(7))} – ${fmtD(add(12))}`},{l:"20 years of service",v:fmtD(add(20))}];
  $("#o-miles").innerHTML=`<tr><th colspan="2">Milestone dates from your pay entry date</th></tr>`+ms.map(m=>`<tr><td>${esc(m.l)}</td><td class="t" style="font-family:inherit">${esc(m.v)}</td></tr>`).join("");
  $("#o-table").innerHTML=`<thead><tr><th>Year</th><th>Grade</th><th>Yrs of service</th><th>Basic pay</th><th>BAH</th><th>BAS</th><th>Gross</th><th>Take-home</th></tr></thead><tbody>${rows.map(r=>`<tr><th scope="row">${r.year}${r.y===0?" (now)":""}</th><td class="n" style="text-align:left">${r.g}</td><td class="n">${r.yos.toFixed(1)}</td><td class="n">${fmt(r.base)}</td><td class="n">${fmt(r.bah)}</td><td class="n">${fmt(r.bas)}</td><td class="n">${fmt(r.gross)}</td><td class="n"><b>${fmt(r.take)}</b></td></tr>`).join("")}</tbody>`;
  const f=[];const promos=rows.filter((r,i)=>i&&r.g!==rows[i-1].g);
  if(promos.length)f.push(["info",`Promotions in this window: ${promos.map(r=>`${r.g} in ${r.year}`).join(", ")}. Each is a good time to raise your TSP percentage.`]);
  if(!raise)f.push(["info","Shown in today's dollars. Add a raise assumption to see nominal figures; costs rise too, so today's dollars are usually the better planning view."]);
  if(plan.p.live==="quarters")f.push(["info","BAH is shown as $0 because you're in government quarters; it would start when you move out or gain dependents."]);
  f.push(["warn","Planning estimate only. Promotion timing, pay raises and BAH all change; your LES is the only number that counts."]);
  flags("#o-flags",f);
  LAST.outlook={rows,ms,raise:plan.o.raise,H};
}
function initOutlook(){
  renderPromoFields();
  document.addEventListener("change",e=>{if(e.target.id==="o-path"||(e.target.name==="o-path"))renderPromoFields()});
  const grade=$("#p-grade");grade.addEventListener("change",()=>{plan.o.promo={};renderPromoFields();calcOutlook()});
}
