/* =====================================================================
   STATE — kept only in memory. Never written to storage or sent anywhere.
   ===================================================================== */
const DEF = {
  p:{grade:"O-1",yos:"0",deps:"0",mha:"CO046",live:"off",filing:"single",kids:"0",stateCode:"",state:"0",stateManual:false,tsp:"5",tsptype:"roth",sgli:"500",otherTax:"",otherFree:"",les:""},
  b:{rent:"",util:"",homeins:"",ptaxm:"",hoa:"",repairs:"",carpay:"",autoins:"",fuel:"",groc:"",dine:"",phone:"",subs:"",otherins:"",child:"",other:"",efund:"",save:"",cards:"",student:"",loans:""},
  h:{mha:"",escrow:"yes",value:"",balance:"",rentOut:"",mgmt:"10",lease:"",futUtil:"",futRins:"",baseUtil:"yes",rent:"",rentOther:"",price:"",rate:"",down:"0",loan:"va1",ptax:"",hins:"",hoa:"",flood:"",maint:"1",years:"3",app:"3",rentg:"3",close:"3",sell:"7",ret:"4",cash:"",baseAvail:"",stay:""},
  m:{miles:"",type:"pds",povs:"1",quarters:"no",d12:"0",du:"0"},
  t:{years:"20",ret:"5",bal:"",delay:"5",promo:"typical"},
  r:{amt:"250",spouse:false,years:"20",ret:"5",bal:"",delay:"5"},
  o:{entry:"",horizon:"10",raise:"0",bahg:"0",path:"typical",promo:{}},
  e:{cur:"",ess:"",months:"3"},
  x:{bal:"",apr:"",pay:"",extra:""},
  v:{cash:"",pts:"",fees:"",base:"1"},
  meta:{name:""},
  cards:[],
  q:{noWaiver:false,budgetGoal:"",d_student:false,d_auto:false,d_card:false,d_other:false,d_none:false,housing:"",planMove:false,stage:"",efund:"",retire:""},
  inc:[]
};
let plan = clone(DEF), touched = {}, checks = {}, LAST = {}, incSeq = 0;
function clone(o){return JSON.parse(JSON.stringify(o))}
const INC_CATS=[["spouseMil","Spouse: active-duty military"],["spouseCiv","Spouse: civilian job"],["part","Part-time job"],["side","Side business or gig"],["rental","Rental income"],["invest","Investment or other recurring"],["other","Other"]];
const INC_LABEL=Object.fromEntries(INC_CATS);
const PAYROLL={spouseMil:.0765,spouseCiv:.0765,part:.0765,side:.1413,rental:0,invest:0,other:0};
const SIT_LABEL={own:"Owns a home",rent:"Rents",gov:"Lives in base housing",family:"Lives with family or another arrangement",move:"Needs to find housing",unsure:"Not sure yet"};
const STAGE_LABEL={none:"No assignment yet",assigned:"Assignment received, no orders yet",orders:"Orders in hand, preparing to PCS",settled:"Arrived or settled at duty station"};

/* ===== helpers ===== */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const n=v=>{const x=parseFloat(v);return isFinite(x)?x:0};
const has=v=>v!==""&&v!=null&&isFinite(parseFloat(v));
const fmt=(x,d=0)=>(x<0?"−":"")+"$"+Math.abs(x).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});
const pct=x=>(isFinite(x)?Math.round(x*100):0)+"%";
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const isOfficer=g=>g.startsWith("O-")||g.startsWith("W-");
const KEEP_UP=new Set(["AFB","SFB","NAS","MCB","MCAS","NWS","JB","MR","DC","CO.","ST","SFS","NAVTRACEN","NAVORDSTA","A.P.","G.","PT","AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY"]);
function prettyMha(s){return s.split(/(\s+|\/|-)/).map(w=>KEEP_UP.has(w)||KEEP_UP.has(w.replace(/,$/,""))||!/[A-Z]/.test(w)?w:w.charAt(0)+w.slice(1).toLowerCase()).join("").replace(/Mcguire/,"McGuire")}
function mhaName(code){const s=SF_SITES.find(x=>x[0]===code);return s?s[1]:(BAH[code]?prettyMha(BAH[code].n):"")}
function yosLabel(k){return +k===0?"under 2 years":`over ${k} years`}
function show(el,on){if(el)el.hidden=!on}

/* ===== pay engine ===== */
function payCol(grade,yos){const ks=Object.keys(PAY[grade]).map(Number).sort((a,b)=>a-b);let c=ks[0];for(const k of ks)if(yos>=k)c=k;return c}
function basePay(grade,yos){return PAY[grade][payCol(grade,yos)]}
function bahGrade(g){return ["O-8","O-9","O-10"].includes(g)?"O-7":g}
function bahFor(code,grade,deps){const m=BAH[code];if(!m)return 0;const i=BAH_GRADES.indexOf(bahGrade(grade));return (deps?m.w:m.wo)[i]||0}
function fedTax(taxable,filing){let t=0,prev=0;for(const [cap,r] of RATES.brackets[filing]){if(taxable>prev)t+=(Math.min(taxable,cap)-prev)*r;prev=cap}return t}
function dutyState(code){const m=BAH[code];return m?m.n.trim().slice(-2):""}
function stateRule(){const st=STATES.find(s=>s[0]===plan.p.stateCode);if(!st)return null;const [code,name,tr,note,rate]=st;const away=dutyState(plan.p.mha)!==code;
  let eff=0,why="";const effOf=r=>Math.round(r*0.85*10)/10; // effective ≈ 85% of the marginal rate after state deductions and lower brackets
  if(tr==="none")why=`${name}: ${note}`;
  else if(tr==="exempt")why=`${name} doesn't tax active-duty pay.`;
  else if(tr==="out"){if(away){why=`${name}: ${note} Your duty station is in ${dutyState(plan.p.mha)||"another state"}, so no state tax is estimated.`}else{eff=effOf(rate);why=`${name}: ${note} You're stationed in ${name}, so about ${eff}% is estimated.`}}
  else{eff=effOf(rate);why=`${name}: ${note} About ${eff}% of basic pay is estimated (${rate}% bracket).`}
  return {code,name,tr,note,rate,eff,why,away}}
function applyState(){const r=stateRule();const hint=$("#p-statehint");if(!r){if(hint)hint.textContent="Pick the state on your LES (state of legal residence), not where you're stationed. The rate fills in automatically; edit it if you know yours.";return}
  if(!plan.p.stateManual)plan.p.state=String(r.eff);if(hint)hint.textContent=r.why+(plan.p.stateManual?" (You've entered your own rate.)":"")}
function fedNet(taxable,filing,kids){return Math.max(0,fedTax(taxable,filing)-n(kids)*RATES.ctc)}
function marginalRate(taxable,filing){let prev=0;for(const [cap,r] of RATES.brackets[filing]){if(taxable<=cap)return r;prev=cap}return .37}
function fica(baseMonthly,filing){const a=baseMonthly*12;return (Math.min(a,RATES.ssWageBase)*RATES.ssRate+a*RATES.medicare+Math.max(0,a-RATES.addlMedicareThreshold[filing])*RATES.addlMedicare)/12}
function computePay(p,o={}){
  const grade=p.grade,yos=n(p.yos),deps=p.deps==="1";
  const base=basePay(grade,yos);
  const noBah=!o.fullBah&&p.live==="quarters"&&!deps;
  const mha=o.mha||p.mha;
  const bah=noBah?0:bahFor(mha,grade,deps);
  const bas=isOfficer(grade)?RATES.basOfficer:RATES.basEnlisted;
  const oTax=n(p.otherTax),oFree=n(p.otherFree);
  const tspPct=Math.min(100,Math.max(0,n(p.tsp)));
  const tsp=Math.min(base*tspPct/100,RATES.tspElectiveLimit/12);
  const annualTaxable=Math.max(0,base*12-(p.tsptype==="trad"?tsp*12:0)+oTax*12);
  const fedTaxable=Math.max(0,annualTaxable-RATES.stdDeduction[p.filing]);const fedGross=fedTax(fedTaxable,p.filing)/12;const ctc=Math.min(fedGross,n(p.kids)*RATES.ctc/12);const fed=fedGross-ctc;const marginal=marginalRate(fedTaxable,p.filing);
  const fc=fica(base,p.filing);
  const state=Math.max(0,base*12-(p.tsptype==="trad"?tsp*12:0))*Math.max(0,n(p.state))/100/12;
  const sgliAmt=n(p.sgli);const sgli=sgliAmt?sgliAmt*RATES.sgliPer1000+RATES.tsgli:0;
  const take=base+oTax+bah+bas+oFree-fed-fc-state-sgli-tsp;
  return {grade,yos,deps,base,oTax,oFree,bah,bas,noBah,mha,fed,fedGross,ctc,fedTaxable,marginal,fica:fc,state,sgli,sgliAmt,tsp,tspPct,take,annualTaxable,taxes:fed+fc+state,
    taxable:base+oTax,taxfree:bah+bas+oFree,gross:base+oTax+bah+bas+oFree};
}
function spouseMil(s,code){
  const g=s.grade||"E-4",y=n(s.yos);const base=basePay(g,y);
  const bah=s.bahMode==="none"?0:bahFor(code||plan.p.mha,g,s.bahMode==="w");const bas=isOfficer(g)?RATES.basOfficer:RATES.basEnlisted;
  return {base,bah,bas,gross:base+bah+bas,taxableAnnual:base*12,payroll:fica(base,plan.p.filing),sgli:26};
}
/* Household: primary pay is built from components; each extra source is counted once on its own basis. */
function household(pay,o={}){
  const p=plan.p,useLes=!o.mha&&has(p.les)&&n(p.les)>0;
  const primTake=useLes?n(p.les):pay.take;
  const rows=plan.inc.map(s=>{
    const r={s,cat:s.cat,label:INC_LABEL[s.cat]+(s.name?` (${s.name})`:""),pattern:s.pattern||"steady",gross:null,taxableAnnual:0,pre:0,bah:0,basis:s.basis};
    if(s.cat==="spouseMil"&&s.est){const m=spouseMil(s,o.mha);r.gross=m.gross;r.taxableAnnual=m.taxableAnnual;r.pre=m.gross-m.payroll-m.sgli;r.bah=m.bah;r.basis="est";r.detail=`${s.grade}, ${yosLabel(s.yos)}: basic ${fmt(m.base)} + BAH ${fmt(m.bah)} + BAS ${fmt(m.bas)}`}
    else{const a=Math.max(0,n(s.amt));
      if(s.basis==="gross"){const tf=s.cat==="spouseMil"?Math.min(a,n(s.taxfree)):0;r.gross=a;r.taxableAnnual=(a-tf)*12;r.pre=a-PAYROLL[s.cat]*(a-tf);r.bah=0}
      else{r.pre=a;r.takeOnly=a}}
    return r});
  const std=RATES.stdDeduction[p.filing];const T0=pay.annualTaxable,Tx=rows.reduce((t,r)=>t+r.taxableAnnual,0);
  const inc=(fedNet(Math.max(0,T0+Tx-std),p.filing,p.kids)-fedNet(Math.max(0,T0-std),p.filing,p.kids))/12;
  rows.forEach(r=>{r.fed=Tx?inc*r.taxableAnnual/Tx:0;r.take=r.pre-r.fed});
  const addTake=rows.reduce((t,r)=>t+r.take,0);
  const takeOnlySum=rows.reduce((t,r)=>t+(r.takeOnly||0),0);
  const hhGross=pay.gross+rows.reduce((t,r)=>t+(r.gross!=null?r.gross:r.takeOnly||0),0);
  const hhTaxFree=pay.taxfree+rows.reduce((t,r)=>t+r.bah,0);const hhTaxes=(useLes?Math.max(0,pay.gross-primTake):pay.taxes+pay.sgli+pay.tsp)+rows.reduce((t,r)=>t+(r.gross!=null?r.gross-r.take:0),0);
  const recurring=primTake+rows.filter(r=>r.pattern!=="temp").reduce((t,r)=>t+r.take,0);
  const recGross=pay.gross+rows.filter(r=>r.pattern!=="temp").reduce((t,r)=>t+(r.gross!=null?r.gross:r.takeOnly||0),0);
  return {primTake,useLes,rows,addTake,hhTake:primTake+addTake,hhGross,hhTaxFree,hhTaxes,recurring,recGross,takeOnlySum,
    temp:rows.filter(r=>r.pattern==="temp").reduce((t,r)=>t+r.take,0),variable:rows.filter(r=>r.pattern==="var").reduce((t,r)=>t+r.take,0),
    hhBah:pay.bah+rows.reduce((t,r)=>t+r.bah,0),spouseRows:rows.filter(r=>r.cat.startsWith("spouse"))};
}

/* =====================================================================
   UI: selects, binding
   ===================================================================== */
function rankOptions(sel){
  sel.innerHTML="";
  [["off","Officers"],["offe","Officers with over 4 years prior enlisted service"],["wo","Warrant officers (Army, Navy, Marine Corps, Coast Guard)"],["enl","Enlisted"]].forEach(([g,l])=>{
    const og=document.createElement("optgroup");og.label=l;RANKS.filter(r=>r[3]===g).forEach(r=>og.appendChild(new Option(`${r[0]} · ${r[1]}`,r[0])));sel.appendChild(og)});
}
function yosOptions(sel,grade,cur){const ks=Object.keys(PAY[grade]).map(Number).sort((a,b)=>a-b);sel.innerHTML="";
  ks.forEach(k=>sel.appendChild(new Option(k===0?"Under 2":"Over "+k,String(k))));
  let v=n(cur);if(!ks.includes(v)){let best=ks[0];for(const k of ks)if(k<=v)best=k;v=best}sel.value=String(v);return String(v)}
function fillYos(){plan.p.yos=yosOptions($("#p-yos"),plan.p.grade,plan.p.yos)}
function fillMha(sel,withFollow){
  sel.innerHTML="";if(withFollow)sel.appendChild(new Option("Same as my duty station",""));
  const g1=document.createElement("optgroup");g1.label="Space Force locations";SF_SITES.forEach(([c,l])=>{if(BAH[c])g1.appendChild(new Option(l,c))});sel.appendChild(g1);
  const g2=document.createElement("optgroup");g2.label="All military housing areas";
  Object.entries(BAH).sort((a,b)=>a[1].n.localeCompare(b[1].n)).forEach(([c,m])=>g2.appendChild(new Option(prettyMha(m.n),c)));sel.appendChild(g2);
}
const BCOL=["#6cb4ff","#9b8cff","#c9d3df","#5cc995","#f2847b"];
const BFIELDS=[
  ["Housing",[["rent","Rent or mortgage payment","e.g. 1,400"],["util","Utilities + internet","e.g. 200"],["homeins","Renters or homeowners insurance","your quote"],["ptaxm","Property tax, if not in payment","owners"],["hoa","HOA or condo fees","owners"],["repairs","Home repair set-aside","owners"]]],
  ["Transportation",[["carpay","Car payment",""],["autoins","Auto insurance","your quote"],["fuel","Gas, parking, upkeep","e.g. 150"]]],
  ["Living",[["groc","Groceries","e.g. 400"],["dine","Dining out","e.g. 200"],["phone","Phone","e.g. 60"],["subs","Subscriptions","e.g. 40"],["otherins","Other insurance","life, disability"],["child","Childcare and kids’ costs","if you have kids"],["other","Personal, uniforms, other","e.g. 200"]]],
  ["Saving beyond TSP",[["efund","Emergency fund","e.g. 500"],["save","Other saving or investing",""]]],
  ["Debt payments",[["cards","Credit cards",""],["student","Student loans",""],["loans","Car and other loans",""]]]
];
const BLAB=Object.fromEntries(BFIELDS.flatMap(([,it])=>it.map(([k,l])=>[k,l.toLowerCase()])));
const OWNER_KEYS=["ptaxm","hoa","repairs"];
function ownerFieldsOn(){const s=plan.q.housing;return s==="own"||s===""}
function keyOn(k){if(OWNER_KEYS.includes(k)&&!ownerFieldsOn())return false;if(k==="homeins"&&plan.q.housing==="own"&&plan.h.escrow==="yes")return false;return true}
function activeKeys(gi){return BFIELDS[gi][1].map(x=>x[0]).filter(keyOn)}
function buildBudgetFields(){
  const box=$("#b-fields");
  BFIELDS.forEach(([g,items],gi)=>{
    const h=document.createElement("div");h.className="eyebrow";h.style.marginTop="6px";h.innerHTML=`<i style="width:9px;height:9px;border-radius:2px;background:${BCOL[gi]};display:inline-block"></i>${g}`;box.appendChild(h);
    const grid=document.createElement("div");grid.className="grid2";
    items.forEach(([k,l,ph])=>{const d=document.createElement("div");d.className="field";d.dataset.bk=k;
      d.innerHTML=`<label for="b-${k}">${l}</label><div class="money"><input type="number" id="b-${k}" data-k="b.${k}" min="0" step="1" inputmode="decimal" placeholder="${ph}"></div>`;grid.appendChild(d)});
    box.appendChild(grid)});
}

/* ===== income source rows ===== */
function newSource(){return {id:++incSeq,cat:"spouseCiv",name:"",amt:"",basis:"take",pattern:"steady",est:false,grade:"E-4",yos:"0",bahMode:"wo",taxfree:""}}
function renderIncome(){
  const box=$("#inc-list");box.innerHTML="";
  plan.inc.forEach((s,i)=>{
    const row=document.createElement("div");row.className="inc-row";row.dataset.i=i;
    const id=x=>`inc${s.id}-${x}`;
    const named=["part","side","rental","invest","other"].includes(s.cat);
    const est=s.cat==="spouseMil"&&s.est;
    row.innerHTML=`
      <div class="field"><label for="${id("cat")}">Income source</label><select id="${id("cat")}" data-inc="${i}.cat">${INC_CATS.map(([v,l])=>`<option value="${v}">${l}</option>`).join("")}</select></div>
      ${est?`
      <div class="field"><label for="${id("grade")}">Spouse's rank</label><select id="${id("grade")}" data-inc="${i}.grade"></select></div>
      <div class="field"><label for="${id("yos")}">Years of service</label><select id="${id("yos")}" data-inc="${i}.yos"></select></div>
      <div class="field"><label for="${id("bah")}">Spouse's BAH</label><select id="${id("bah")}" data-inc="${i}.bahMode"><option value="wo">Without-dependents rate</option><option value="w">With-dependents rate</option><option value="none">None</option></select></div>`:`
      <div class="field"><label for="${id("amt")}">Monthly amount</label><div class="money"><input type="number" id="${id("amt")}" data-inc="${i}.amt" min="0" step="1" inputmode="decimal"></div></div>
      <div class="field"><label for="${id("basis")}">This amount is</label><select id="${id("basis")}" data-inc="${i}.basis"><option value="take">Take-home (after taxes)</option><option value="gross">Before taxes</option></select></div>
      <div class="field"><label for="${id("pat")}">Pattern</label><select id="${id("pat")}" data-inc="${i}.pattern"><option value="steady">Steady</option><option value="var">Varies month to month</option><option value="temp">Temporary</option></select></div>`}
      <button class="btn sm ghost rm" type="button" data-rm="${i}" aria-label="Remove this income source">Remove</button>
      ${(named||s.cat==="spouseMil")?`<div class="wide">
        ${named?`<div class="field"><label for="${id("name")}">Description <span class="opt">(optional)</span></label><input type="text" id="${id("name")}" data-inc="${i}.name" maxlength="40"></div>`:""}
        ${s.cat==="spouseMil"?`<label class="check" style="align-self:end"><input type="checkbox" id="${id("est")}" data-inc="${i}.est"${s.est?" checked":""}> <span>Estimate from rank and years of service</span></label>`:""}
        ${s.cat==="spouseMil"&&!s.est&&s.basis==="gross"?`<div class="field"><label for="${id("tf")}">Tax-free part <span class="opt">(BAH, BAS)</span></label><div class="money"><input type="number" id="${id("tf")}" data-inc="${i}.taxfree" min="0" step="1" inputmode="decimal"></div></div>`:""}
        ${est?`<div class="field"><label for="${id("pat")}">Pattern</label><select id="${id("pat")}" data-inc="${i}.pattern"><option value="steady">Steady</option><option value="temp">Temporary</option></select></div>`:""}
      </div>`:""}`;
    box.appendChild(row);
    row.querySelector(`[data-inc="${i}.cat"]`).value=s.cat;
    if(est){rankOptions(row.querySelector(`[data-inc="${i}.grade"]`));row.querySelector(`[data-inc="${i}.grade"]`).value=s.grade;s.yos=yosOptions(row.querySelector(`[data-inc="${i}.yos"]`),s.grade,s.yos);row.querySelector(`[data-inc="${i}.bahMode"]`).value=s.bahMode}
    row.querySelectorAll("input[type=number],input[type=text]").forEach(el=>{const f=el.dataset.inc.split(".")[1];el.value=s[f]});
    row.querySelectorAll("select[data-inc]").forEach(el=>{const f=el.dataset.inc.split(".")[1];if(f!=="grade"&&f!=="yos")el.value=s[f]});
  });
  show($("#inc-empty"),!plan.inc.length);
}

/* ===== binding ===== */
function onField(e){
  const el=e.target;if(!el.dataset)return;
  const sec=el.closest("[data-sec]");
  if(el.dataset.inc){const [i,f]=el.dataset.inc.split(".");const s=plan.inc[+i];if(!s)return;
    s[f]=el.type==="checkbox"?el.checked:el.value;touched.income=true;
    if(["cat","est","basis","grade"].includes(f)&&e.type==="change"){if(f==="cat"){s.est=false}renderIncome();const again=$(`[data-inc="${i}.${f}"]`);if(again)again.focus()}
    recalc();return}
  const k=el.dataset.k;if(!k)return;
  if(el.type==="radio"&&!el.checked)return;
  const parts=k.split(".");const [s,f]=parts;if(parts.length===3){plan[s][f][parts[2]]=el.value}else plan[s][f]=el.type==="checkbox"?el.checked:el.value;
  if(s==="q"&&f.startsWith("d_")){if(f==="d_none"&&el.checked){["d_student","d_auto","d_card","d_other"].forEach(x=>plan.q[x]=false)}else if(el.checked)plan.q.d_none=false}
  if(sec)touched[sec.dataset.sec]=true;
  if(k==="p.grade")fillYos();
  if(["h.mha","p.mha","p.grade","p.deps","p.kids"].includes(k))setTimeout(refreshExampleHousing);
  if(k==="p.state")plan.p.stateManual=true;if(k==="p.stateCode"){plan.p.stateManual=false}if(k==="p.stateCode"||k==="p.mha"||k==="p.state")applyState();
  syncInputs(el);
  if(s==="q"||k==="h.escrow"||k==="p.live")renderAdaptive();
  recalc();
}
function syncInputs(except){
  $$("[data-k]").forEach(el=>{if(el===except||(el.id==="q-planMove"&&el.disabled))return;const parts=el.dataset.k.split(".");const [s,f]=parts;const v=parts.length===3?(plan[s][f]||{})[parts[2]]:plan[s][f];
    if(el.type==="radio")el.checked=(el.value===v);else if(el.type==="checkbox")el.checked=!!v;else if(el.value!==String(v??""))el.value=v??""});
}

/* =====================================================================
   ADAPTIVE SECTIONS (show/hide only; no data is lost)
   ===================================================================== */
function planMoveEffective(){return plan.q.stage==="assigned"||plan.q.stage==="orders"||plan.q.planMove}
/* ===== step flow: one path; Move only when the member is moving ===== */
const FLOW_LABEL={pay:"Your income",budget:"Your budget",housing:"Plan your housing",move:"Prepare to move",wealth:"Build your savings",outlook:"Project your pay"};
const SKIP_LABEL={budget:"your budget",housing:"housing",move:"moving",wealth:"savings",outlook:"your pay outlook",summary:"your summary"};
function moveNeeded(){return planMoveEffective()||plan.q.housing==="move"}
function flowSteps(){return ["pay","budget","housing",...(moveNeeded()?["move"]:[]),"wealth","outlook"]}
function renderFlow(){
  const S=flowSteps();
  Object.keys(FLOW_LABEL).forEach(id=>{const sec=$(`[data-page="${id}"]`);if(!sec)return;
    const i=S.indexOf(id),inFlow=i>=0,prev=inFlow?(i?S[i-1]:"setup"):"housing",nx=(inFlow?S[i+1]:S[S.indexOf("housing")+1])||"summary";
    const eb=sec.querySelector(".head .eyebrow");if(eb)eb.textContent=inFlow?`Your plan · Step ${i+1} of ${S.length}`:"Your plan · Optional step";
    let top=sec.querySelector(".skipnav");if(!top){top=document.createElement("p");top.className="skipnav";sec.querySelector(".head").appendChild(top)}
    top.innerHTML=`Not needed right now? <a href="#${nx}">Skip to ${SKIP_LABEL[nx]} →</a>`;
    const nav=[...sec.querySelectorAll(".next")].pop();
    nav.innerHTML=`<a class="btn" href="#${prev}">← ${prev==="setup"?"Get started":FLOW_LABEL[prev]}</a><span class="next-r">${nx!=="summary"?`<a class="btn ghost" href="#summary">Skip to my summary</a>`:""}<a class="btn primary" href="#${nx}">${nx==="summary"?"Review my summary →":`Next: ${FLOW_LABEL[nx]} →`}</a></span>`})}
function renderAdaptive(){renderFlow();
  const q=plan.q,sit=q.housing,cur=["own","rent","gov","family"].includes(sit),pm=planMoveEffective();
  // housing modules
  const vis={none:sit==="",unsure:sit==="unsure",current:cur,sell:sit==="own"&&pm,plan:sit==="move"||(cur&&pm)};
  $$('[data-page="housing"] [data-mod]').forEach(el=>show(el,vis[el.dataset.mod]));
  $$('[data-mod="current"] [data-for]').forEach(el=>show(el,el.dataset.for.split(" ").includes(sit)));
  if(sit==="own")show($("#c-ownextra"),plan.h.escrow==="no");
  show($("#c-useBah"),sit==="gov"&&plan.p.live==="off");
  show($("#planMoveWrap"),cur);
  const fromStage=q.stage==="assigned"||q.stage==="orders";
  $("#q-planMove").disabled=fromStage;if(fromStage)$("#q-planMove").checked=true;
  show($("#planMoveNote"),cur&&fromStage);$("#planMoveNote").textContent="Shown because you said on Prepare to Move that you have an assignment.";
  const L={own:["Your current home costs","Monthly mortgage payment","Principal and interest, plus escrow if your lender collects it."],
    rent:["Your current rent","Monthly rent","Base rent from your lease."],
    gov:["Your base housing costs",plan.p.live==="off"?"Rent paid by allotment":"Monthly rent","In privatized housing, rent is usually your BAH, paid by allotment."],
    family:["Your living arrangement","Your monthly contribution","What you pay the household, if anything. Zero is fine."]}[sit]||["Your current housing costs","Monthly payment",""];
  $("#cur-title").textContent=L[0];$("#c-rent-l").textContent=L[1];$("#c-rent-h").textContent=L[2];
  $("#c-util-l").textContent=sit==="family"?"Shared bills you pay":sit==="gov"?"Utilities you pay (if any)":"Utilities + internet";
  $("#plan-title").textContent=sit==="move"?"Find your next home":"Plan your next home";
  const noAssign=q.stage===""||q.stage==="none";
  $("#plan-sub").textContent=noAssign?"Provisional: without an assignment, these use the location you pick as a placeholder. Revisit when you have orders.":"Use your new duty station as the location.";
  $("#insDetails").open=["own","rent","move"].includes(sit);
  // budget owner fields
  $$("[data-bk]").forEach(el=>show(el,keyOn(el.dataset.bk)));
  const rl={own:"Mortgage payment",rent:"Rent",gov:"Rent paid by allotment",family:"Housing contribution"}[sit]||"Rent or mortgage payment";
  $('[data-bk="rent"] label').textContent=rl;
  // moving stage
  const st=q.stage||"assigned";
  $$('[data-page="move"] [data-stage]').forEach(el=>show(el,el.dataset.stage.split(" ").includes(st)));
  // budget focus + debt
  renderFocus();renderDebt();
  // emergency + retirement
  show($("#ef-cur-wrap"),q.efund!=="none");
  const calc=$('[data-ret="calc"]'),info=$('[data-ret="info"]');calc.style.order=q.retire==="options"?2:1;info.style.order=q.retire==="options"?1:2;
  const side={options:["Roth or traditional?",`<ul><li><b>Roth:</b> pay tax now; qualified withdrawals in retirement are tax-free. Often attractive while your taxable income is low.</li><li><b>Traditional:</b> lowers taxable income now; withdrawals are taxed later.</li><li>You can split contributions between them, and DoD's contributions always go to traditional.</li><li>Outside the TSP, a Roth IRA (up to $7,500 in 2026) adds more fund choices.</li></ul>`],
    review:["Yearly review",`<ul><li>Is your contribution at least 5%, and rising toward 10–15% of income?</li><li>Raise it 1% at each promotion or pay raise.</li><li>Check your TSP beneficiaries; they're separate from SGLI.</li><li>Confirm your fund choice still fits (the L Fund adjusts automatically).</li><li>Decide on your Roth and traditional mix, and whether to add a Roth IRA.</li></ul>`]}[q.retire]||["Order of priorities",`<p><span class="kind guide">Guidance</span> A common sequence:</p><ol><li>A starter emergency fund of $1,000–$2,000.</li><li>Contribute 5% to the TSP.</li><li>Pay off debt above roughly 7–8% interest.</li><li>Build the emergency fund to three months of essentials.</li><li>Raise TSP contributions or open a Roth IRA.</li></ol>`];
  $("#ret-side-h").textContent=side[0];$("#ret-side").innerHTML=side[1];
}
function renderFocus(){
  const g=plan.q.budgetGoal,box=$("#b-focus");show(box,!!g);if(!g)return;
  const title={scratch:"Build it in this order",review:"How your budget compares",spend:"Where to look first",save:"Save more",flow:"Household cash flow"}[g];
  let body="";
  if(g==="scratch")body=`<ol class="prose" style="padding-left:1.2em"><li><b>Housing and utilities</b>: rent or mortgage, utilities, insurance.</li><li><b>Transportation</b>: car payment, insurance, gas.</li><li><b>Saving</b>: something toward an emergency fund, even $100.</li><li><b>Debt minimums</b>: every required payment.</li><li><b>Everyday spending</b>: groceries, phone, dining, personal.</li><li>Leave a small buffer for irregular costs.</li></ol><p class="hint">Not sure of your numbers? Use “Try an example” above, then replace each line with your own.</p>`;
  else if(g==="save")body=`<div class="grid2"><div class="field"><label for="x-extra">Extra saving per month</label><div class="money"><input type="number" id="x-extra" data-k="x.extra" min="0" step="10" inputmode="decimal" placeholder="e.g. 200"></div></div><div id="save-out" class="flags"></div></div>`;
  else body=`<div id="focus-out" class="flags"></div>`;
  box.innerHTML=`<div class="panel-bar"><h2>${title}</h2></div><div class="panel-in one">${body}</div>`;
  if(g==="save"){$("#x-extra").value=plan.x.extra}
}
const DEBT_TXT={
  student:["Student loans",["<span class='kind rule'>Rule</span> Active-duty service counts toward Public Service Loan Forgiveness on federal Direct Loans (120 qualifying payments).","<span class='kind rule'>Rule</span> The SCRA caps interest at 6% on loans taken out before active duty. Federal servicers usually apply it automatically.","<span class='kind rule'>Rule</span> Federal repayment plans changed in 2025–2026 and the SAVE plan has ended. Check <a href='https://studentaid.gov' target='_blank' rel='noopener'>studentaid.gov</a> before choosing a plan."]],
  auto:["Car loan",["<span class='kind rule'>Rule</span> The Military Lending Act's 36% cap doesn't cover a loan secured by the car you bought, so check your rate.","<span class='kind guide'>Guidance</span> If your rate is high, compare refinancing with a credit union. Avoid rolling an old loan's balance into a new car.","<span class='kind rule'>Rule</span> A loan from before active duty qualifies for the SCRA 6% cap; request it in writing with your orders."]],
  card:["Credit card balance",["<span class='kind guide'>Guidance</span> Pay more than the minimum, and put extra toward the highest-rate card first.","<span class='kind rule'>Rule</span> Balances from before active duty qualify for the SCRA 6% cap; ask each issuer in writing.","<span class='kind guide'>Guidance</span> Once it's paid off, set autopay for the full statement balance so interest never returns."]],
  other:["Other debt",["<span class='kind rule'>Rule</span> Payday, title and most installment loans are capped at a 36% Military APR under the MLA.","<span class='kind guide'>Guidance</span> In an emergency, the Air &amp; Space Forces Aid Society offers interest-free loans and grants.","<span class='kind guide'>Guidance</span> A Personal Financial Counselor can help build a payoff plan for free."]]
};
function renderDebt(){
  const q=plan.q,box=$("#debt-out"),types=["student","auto","card","other"].filter(t=>q["d_"+t]);
  if(q.d_none){box.hidden=false;box.innerHTML=`<div class="flag good"><span><b>No debt: keep it that way.</b> Pay cards in full every month, save for big purchases before you buy, and size any future car loan so total car costs stay near 10–15% of take-home.</span></div>`;return}
  if(!types.length){box.hidden=true;box.innerHTML="";return}
  box.hidden=false;
  box.innerHTML=`<div class="grid2" style="gap:18px">${types.map(t=>`<div class="section"><h3>${DEBT_TXT[t][0]}</h3><div class="prose small"><ul>${DEBT_TXT[t][1].map(x=>`<li>${x}</li>`).join("")}</ul></div></div>`).join("")}</div>
  <div class="panel" data-sec="debt"><div class="panel-bar"><h2>Payoff calculator</h2></div><div class="panel-in">
    <div class="fields"><div class="field"><label for="x-bal">Balance</label><div class="money"><input type="number" id="x-bal" data-k="x.bal" min="0" step="10" inputmode="decimal"></div></div>
    <div class="grid2"><div class="field"><label for="x-apr">Interest rate (APR)</label><div class="pct"><input type="number" id="x-apr" data-k="x.apr" min="0" max="60" step="0.1" inputmode="decimal"></div></div>
    <div class="field"><label for="x-pay">Monthly payment</label><div class="money"><input type="number" id="x-pay" data-k="x.pay" min="0" step="5" inputmode="decimal"></div></div></div>
    <span class="hint">Use one debt at a time, or your highest-rate debt first.</span></div>
    <div class="result" aria-live="polite"><div class="readout"><div class="k">Debt-free in</div><div class="v" id="x-v">—</div><div class="s" id="x-s"></div></div><div class="flags" id="x-flags"></div></div>
  </div></div>`;
  ["bal","apr","pay"].forEach(f=>{$("#x-"+f).value=plan.x[f]});
}

/* =====================================================================
   CALCULATIONS + RENDERING
   ===================================================================== */
function recalc(){
  const pay=computePay(plan.p);LAST.pay=pay;const hh=household(pay);LAST.hh=hh;
  renderPay(pay,hh);renderHousehold(pay,hh);
  const bud=calcBudget(pay,hh);LAST.bud=bud;calcFocus(pay,hh,bud);calcPayoff();
  LAST.cur=calcCurrent(pay,hh,bud);LAST.sell=calcSell();
  LAST.rent=calcRentRange(pay,hh,bud);LAST.cmp=calcCompare();LAST.rb=calcRentBuy();LAST.fit=calcFit(LAST.cmp);
  LAST.move=calcMove();LAST.ef=calcEf(hh,bud);LAST.tsp=calcTsp();retFlags(pay);LAST.roth=calcRoth(pay,hh);calcValue();calcOutlook();
  if(!$('[data-page="summary"]').hidden)renderSummary();
  updateSaveButtons();
}
function ledgerRows(rows){return rows.map(r=>{
  if(r.h)return `<tr><th colspan="2">${r.h}</th></tr>`;
  return `<tr${r.total?' class="total"':''}><td>${r.l}${r.s?`<small>${r.s}</small>`:""}</td><td class="${typeof r.v==="number"&&r.v<0?"neg":""}">${typeof r.v==="number"?fmt(r.v,r.d??2):r.v}</td></tr>`}).join("")}
function flags(sel,list){const el=$(sel);if(el)el.innerHTML=list.map(([c,t])=>`<div class="flag ${c}"><span>${t}</span></div>`).join("")}

const FILING_LABEL={single:"single",mfj:"married filing jointly",hoh:"head of household"};
function fmtPct(x){return (x*100).toFixed(1)+"%"}
function renderPay(r,hh){
  $("#pay-take").textContent=fmt(hh.primTake,2);
  $("#pay-k").textContent=hh.useLes?"Your monthly take-home (from your LES)":"Your estimated monthly take-home";
  $("#pay-mode").textContent=hh.useLes?"Using your LES take-home":"";
  $("#pay-takesub").textContent=`About ${fmt(hh.primTake/2)} each payday (1st and 15th)`+(hh.useLes?` · estimate would be ${fmt(r.take)}`:"");
  $("#pay-ledger").innerHTML=ledgerRows([
    {h:"Taxable pay"},{l:"Basic pay",s:`${r.grade}, ${yosLabel(r.yos)}`,v:r.base},...(r.oTax?[{l:"Special or incentive pay",v:r.oTax}]:[]),
    {h:"Tax-free allowances"},{l:"BAH",s:r.noBah?"not paid in government quarters":`${mhaName(r.mha)}, ${r.deps?"with":"without"} dependents`,v:r.bah},
    {l:"BAS",s:isOfficer(r.grade)?"officer rate":"enlisted rate",v:r.bas},...(r.oFree?[{l:"Other tax-free allowances",v:r.oFree}]:[]),
    {l:"Gross monthly compensation",s:`${fmt(r.taxable)} taxable + ${fmt(r.taxfree)} tax-free`,v:r.gross,total:true},
    {h:"Taxes (estimated)"},{l:"Federal income tax",s:`${fmtPct(r.fedTaxable?r.fed*12/r.annualTaxable:0)} effective on ${fmt(r.annualTaxable,0)}/yr taxable · ${Math.round(r.marginal*100)}% bracket · ${FILING_LABEL[plan.p.filing]}, standard deduction ${fmt(RATES.stdDeduction[plan.p.filing],0)}${r.ctc?` · after child tax credit of ${fmt(r.ctc*12,0)}/yr (${fmt(r.ctc)}/mo)`:""}${hh.rows.some(x=>x.taxableAnnual)?" · other household income taxed separately below":""}`,v:-r.fed},
    {l:"Social Security + Medicare",s:"7.65% of basic pay (allowances and special pays are exempt)",v:-r.fica},
    {l:"State income tax",s:n(plan.p.state)?`${plan.p.state}% of taxable basic pay${plan.p.stateCode?` (${plan.p.stateCode} estimate)`:""}`:plan.p.stateCode?`${plan.p.stateCode}: none on active-duty pay`:"no state chosen",v:-r.state},
    {l:"Total taxes",s:`${fmtPct(r.gross?r.taxes/r.gross:0)} of gross · ${fmt(r.taxfree)} of your pay is tax-free`,v:-r.taxes,total:true},
    {h:"Your deductions"},{l:"SGLI",s:r.sgliAmt?fmt(r.sgliAmt*1000)+" coverage":"declined",v:-r.sgli},{l:"TSP",s:`${r.tspPct}% ${plan.p.tsptype==="roth"?"Roth (taxed now, tax-free later)":"traditional (pre-tax)"} — your money, not a tax`,v:-r.tsp},
    {l:"Estimated take-home",v:r.take,total:true}
  ]);
  const f=[];
  if(r.tspPct<5)f.push(["warn",`At ${r.tspPct}% you'd leave part of the DoD match unclaimed once matching starts at 2 years of service. 5% captures all of it.`]);
  if(r.noBah)f.push(["info","Without dependents in government quarters, you don't receive full BAH (a small partial BAH may apply)."]);
  if(!r.sgliAmt)f.push(["warn","With SGLI declined, you have no military life insurance. Make sure that's deliberate."]);
  if(n(plan.p.kids)&&r.ctc<n(plan.p.kids)*RATES.ctc/12)f.push(["info",`The child tax credit (${fmt(RATES.ctc,0)} per child) is more than your federal tax, so it zeroes out withholding here; up to ${fmt(RATES.ctcRefundable,0)} per child of the rest can come back as a refund when you file.`]);
  if(plan.p.grade==="E-1")f.push(["info","E-1 pay is lower during the first 4 months of service ($2,225.70 in 2026)."]);
  if(["O-7","O-8","O-9","O-10"].includes(plan.p.grade))f.push(["info","Basic pay for general officers is capped at $18,999.90 a month in 2026."]);
  if(hh.useLes&&Math.abs(hh.primTake-r.take)>r.take*0.15)f.push(["info","Your LES amount differs from the estimate by more than 15%. Allotments, special pays or different withholding can explain it."]);
  flags("#pay-flags",f);
}
function renderHousehold(pay,hh){
  const t=$("#hh-table");
  if(!plan.inc.length){t.closest(".tbl").hidden=true;$("#hh-sum").hidden=true;flags("#hh-flags",[]);return}
  t.closest(".tbl").hidden=false;
  const patt={steady:"steady",var:"varies",temp:"temporary"};
  const ded=r=>r.gross!=null?fmt(r.gross-r.take):"—";
  t.innerHTML=`<thead><tr><th>Source</th><th>Entered as</th><th>Gross / month</th><th>Taxes + deductions</th><th>Take-home / month</th></tr></thead><tbody>
    <tr><th scope="row">You: military pay<br><span class="hint">${fmt(pay.taxable)} taxable + ${fmt(pay.taxfree)} tax-free</span></th><td>${hh.useLes?"LES take-home":"estimated"}</td><td class="n">${fmt(pay.gross)}</td><td class="n">${fmt(pay.gross-hh.primTake)}<br><span class="hint">${hh.useLes?"per your LES":`taxes ${fmt(pay.taxes)} + TSP/SGLI ${fmt(pay.tsp+pay.sgli)}`}</span></td><td class="n">${fmt(hh.primTake)}</td></tr>
    ${hh.rows.map(r=>`<tr><th scope="row">${esc(r.label)}${r.detail?`<br><span class="hint">${esc(r.detail)}</span>`:""}</th><td>${r.basis==="est"?"estimated from rank":r.basis==="gross"?"before taxes":"take-home"}, ${patt[r.pattern]}</td><td class="n">${r.gross!=null?fmt(r.gross):"—"}</td><td class="n">${ded(r)}${r.gross!=null?`<br><span class="hint">${r.fed?`federal ${fmt(r.fed)} + `:""}payroll ${fmt(r.gross-r.take-r.fed)}</span>`:""}</td><td class="n">${fmt(r.take)}${r.basis!=="take"?"<br><span class='hint'>est.</span>":""}</td></tr>`).join("")}
    <tr class="total"><th scope="row"><b>Household total</b><br><span class="hint">${fmt(hh.hhTaxFree)} of this is tax-free allowances</span></th><td></td><td class="n"><b>${fmt(hh.hhGross)}</b></td><td class="n"><b>${fmt(hh.hhTaxes)}</b><br><span class="hint">${fmtPct(hh.hhGross?hh.hhTaxes/hh.hhGross:0)} of gross</span></td><td class="n"><b>${fmt(hh.hhTake)}</b></td></tr></tbody>`;
  $("#hh-sum").hidden=false;$("#hh-sum .v").textContent=fmt(hh.hhTake);$("#hh-sum .s").textContent=`${fmt(hh.hhGross)} gross − ${fmt(hh.hhTaxes)} taxes and deductions · ${plan.inc.length+1} sources · about ${fmt(hh.hhTake*12,0)} a year`;
  const f=[];
  if(hh.takeOnlySum)f.push(["info",`Household gross includes ${fmt(hh.takeOnlySum)} entered as take-home, so the true gross is somewhat higher.`]);
  if(hh.spouseRows.length&&plan.p.filing!=="mfj")f.push(["warn",`You've added a spouse's income but your filing status is ${plan.p.filing==="single"?"single":"head of household"}. Married couples file jointly or separately; update it under “Other pay, taxes and deductions” for a better tax estimate.`]);
  if(hh.temp)f.push(["warn",`${fmt(hh.temp)} a month is temporary. Housing affordability leaves it out, and it's best not to base long-term commitments on it.`]);
  if(hh.variable)f.push(["info",`${fmt(hh.variable)} a month varies. Consider budgeting with a lower, typical month and saving the extra.`]);
  if(hh.rows.some(r=>r.cat==="side"&&r.basis==="gross"))f.push(["info","Side-business income includes an estimate of self-employment tax but not business expenses or quarterly estimated payments."]);
  if(hh.rows.some(r=>r.cat==="spouseMil"&&r.basis==="est"))f.push(["info","Your spouse's military pay is estimated at your duty station and excludes their TSP and state tax. Dual-military couples with children usually have one member at the with-dependents BAH rate."]);
  flags("#hh-flags",f);
}

function bv(k){return n(plan.b[k])}
function calcBudget(pay,hh){
  if(!LAST.exTouched)$("#b-exhh").value=exampleDefault();
  const income=hh.hhTake;
  const tot=BFIELDS.map((_,gi)=>activeKeys(gi).reduce((s,k)=>s+bv(k),0));
  const [hsg,trn,liv,sav,debt]=tot;const spend=hsg+trn+liv+debt,left=income-spend-sav;
  const entered=BFIELDS.some((_,gi)=>activeKeys(gi).some(k=>bv(k)>0));
  $("#b-income-src").innerHTML=plan.inc.length?
    `Household take-home <b class="num">${fmt(income)}</b>: your military pay ${fmt(hh.primTake)} + other income ${fmt(hh.addTake)} (${plan.inc.length} source${plan.inc.length>1?"s":""}). <a href="#pay">Edit income</a>`:
    `Take-home <b class="num">${fmt(income)}</b> from <a href="#pay">your pay</a>: ${fmt(pay.taxable)} taxable + ${fmt(pay.taxfree)} tax-free, minus deductions${hh.useLes?" (your LES amount)":""}. Add other household income on the income step.`;
  $("#b-left").textContent=entered?fmt(left):"—";$("#b-left").className="v"+(left<0&&entered?" neg":"");
  $("#b-leftsub").textContent=entered?`${fmt(spend+sav)} planned of ${fmt(income)} household take-home`:"Add your expenses to see what's left.";
  const base=Math.max(income,spend+sav)||1;
  $("#b-stack").innerHTML=tot.map((t,i)=>`<i style="width:${100*t/base}%;background:${BCOL[i]}"></i>`).join("");
  $("#b-legend").innerHTML=BFIELDS.map(([g],i)=>`<span><i style="background:${BCOL[i]}"></i>${g}</span>`).join("")+`<span><i style="background:var(--surface-2)"></i>Unplanned</span>`;
  const savingsRate=hh.hhGross?(sav+pay.tsp)/hh.hhGross:0;
  $("#b-ledger").innerHTML=ledgerRows([
    {h:"Income"},{l:"Household gross",s:plan.inc.length?`yours ${fmt(pay.gross)} + other ${fmt(hh.hhGross-pay.gross)}`:`${fmt(pay.taxable)} taxable + ${fmt(pay.taxfree)} tax-free`,v:hh.hhGross,d:0},
    {l:"Household take-home",v:income,d:0},
    {h:"Plan"},...BFIELDS.map(([g],i)=>({l:g,s:income?pct(tot[i]/income)+" of take-home":"",v:tot[i],d:0})),
    {l:"Left each month",v:left,d:0,total:true},
    {h:"Key measures"},{l:"Total saving incl. TSP",s:`${pct(savingsRate)} of household gross`,v:sav+pay.tsp,d:0},
    {l:"Housing vs. BAH",s:hh.hhBah?`household BAH ${fmt(hh.hhBah)}`:"no BAH",v:hsg?(hh.hhBah-hsg):"—",d:0}
  ]);
  const f=[];
  if(entered){
    if(left<0)f.push(["bad",`Your plan is ${fmt(-left)} more than household take-home each month. Start with the largest category.`]);
    else if(left<income*0.03)f.push(["warn",`Only ${fmt(left)} is left for surprises. A small buffer line helps with irregular costs.`]);
    else f.push(["good",`${fmt(left)} unassigned each month. Give it a job, such as your emergency fund or a goal.`]);
    if(income&&hsg/income>0.4)f.push(["warn",`Housing takes ${pct(hsg/income)} of take-home, which leaves less room for savings and unexpected costs.`]);
    if(hh.hhBah&&hsg>hh.hhBah)f.push(["info",`Housing costs exceed BAH by ${fmt(hsg-hh.hhBah)}; the difference comes from other pay.`]);
    if(income&&trn/income>0.15)f.push(["warn",`Transportation is ${pct(trn/income)} of take-home, above the 10–15% many planners suggest.`]);
    if(income&&debt/income>0.15)f.push(["warn",`Debt payments are ${pct(debt/income)} of take-home. Paying down high-interest debt frees up cash quickly.`]);
    if(!bv("efund"))f.push(["warn","No emergency saving planned. Even $100 a month builds a cushion over a year."]);
    if(savingsRate<0.10)f.push(["info",`Including TSP you're saving ${pct(savingsRate)} of household gross. 10–15% is a common long-term target.`]);
    else f.push(["good",`Including TSP you're saving ${pct(savingsRate)} of household gross.`]);
    if(bv("rent")&&!bv("homeins")&&plan.q.housing!=="family")f.push(["info","Add a renters or homeowners insurance quote. A landlord's policy doesn't cover your belongings."]);
    if(bv("carpay")&&!bv("autoins"))f.push(["info","Add your auto insurance cost; it often changes when you move."]);
    if(hh.temp&&left<hh.temp)f.push(["warn",`This budget relies on ${fmt(hh.temp)} of temporary income. Without it you'd have ${fmt(left-hh.temp)} left.`]);
  }
  if(LAST.bEx)f.unshift(["info",LAST.bEx]);
  flags("#b-flags",f);
  return {income,tot,spend,sav,left,entered,savingsRate,hsg,trn,liv,debt};
}
function calcFocus(pay,hh,bud){
  const g=plan.q.budgetGoal;if(!g||g==="scratch")return;
  if(g==="save"){const x=n(plan.x.extra);const fv=(m,y)=>{let b=0;for(let i=0;i<y*12;i++)b=b*(1+0.05/12)+m;return b};
    const f=[];if(x)f.push(["good",`${fmt(x)} more a month is ${fmt(x*12)} a year, or about ${fmt(fv(x,5))} after 5 years and ${fmt(fv(x,20))} after 20 at a 5% return.`]);
    f.push(["info",`Raising your TSP by 1% saves ${fmt(pay.base*0.01)} more a month from basic pay, before you see it.`]);
    if(bud.entered&&bud.left>0)f.push(["info",`Your budget has ${fmt(bud.left)} unassigned; moving part of it to savings is the easiest first step.`]);
    if(bud.entered){const top=[["dine","Dining out"],["subs","Subscriptions"],["other","Personal and other"]].filter(([k])=>bv(k)).map(([k,l])=>`${l} ${fmt(bv(k))}`);if(top.length)f.push(["info",`Flexible lines to trim first: ${top.join(", ")}.`])}
    flags("#save-out",f);return}
  const f=[];
  if(!bud.entered){flags("#focus-out",[["info","Fill in the budget above to see this."]]);return}
  if(g==="review"){const inc=bud.income||1;const items=[["Housing",bud.hsg/inc,.35,"of take-home; 30–35% or less leaves room for saving"],["Transportation",bud.trn/inc,.15,"of take-home; 10–15% is a common ceiling"],["Debt payments",bud.debt/inc,.15,"of take-home; lower is better"]];
    items.forEach(([l,v,lim,why])=>f.push([v>lim?"warn":"good",`${l}: ${pct(v)} ${why}.`]));
    f.push([bud.savingsRate>=0.1?"good":"warn",`Saving incl. TSP: ${pct(bud.savingsRate)} of household gross; 10–15% is a common long-term target.`]);
    f.push([bud.left>=0?"good":"bad",bud.left>=0?`Buffer: ${fmt(bud.left)} unassigned.`:`Shortfall: ${fmt(-bud.left)} a month.`]);}
  if(g==="spend"){const TIPS={child:"Military child development centers charge by total family income, and fee assistance (MCCYN) can offset off-base care. Ask your base’s Child and Youth Programs office.",rent:"Housing is usually the biggest lever: a roommate, a smaller place or on-base housing at your next move.",carpay:"A cheaper car or refinancing can free hundreds a month; avoid extending the loan term just to lower the payment.",groc:"Plan meals and use the commissary.",dine:"Set a weekly dining-out limit.",subs:"Cancel subscriptions you haven't used this month.",autoins:"Compare quotes and ask about military discounts.",other:"Track a month of personal spending to see where it goes.",util:"Ask about budget billing and check for unused services.",phone:"Check military discounts and cheaper plans.",cards:"Lower interest first: balance transfer or the SCRA cap on pre-service debt.",fuel:"Commute and errand planning lowers fuel and wear.",homeins:"Compare quotes; raise the deductible only if your emergency fund can cover it.",loans:"Refinancing a high-rate loan can lower the payment.",student:"Check income-driven options and PSLF at studentaid.gov."};
    const lines=BFIELDS.slice(0,3).concat([BFIELDS[4]]).flatMap(([,it],gi)=>it.map(([k,l])=>[k,l,bv(k)])).filter(x=>x[2]>0&&keyOn(x[0])).sort((a,b)=>b[2]-a[2]).slice(0,3);
    lines.forEach(([k,l,v])=>f.push(["info",`<b>${esc(l)}: ${fmt(v)}</b>. ${TIPS[k]||"Look for a cheaper option or a lower monthly amount."}`]));}
  if(g==="flow"){f.push(["info",`<b>Military pay:</b> ${fmt(hh.primTake/2)} on the 1st and ${fmt(hh.primTake/2)} on the 15th (moved to the prior workday on weekends and holidays).`]);
    hh.rows.forEach(r=>f.push([r.pattern==="steady"?"info":"warn",`<b>${esc(r.label)}:</b> about ${fmt(r.take)} a month on its own schedule${r.pattern==="var"?"; varies":r.pattern==="temp"?"; temporary":""}.`]));
    f.push([bud.left>=0?"good":"bad",`Money in ${fmt(bud.income)} · planned out ${fmt(bud.spend+bud.sav)} · ${bud.left>=0?"left":"short"} ${fmt(Math.abs(bud.left))}.`]);
    f.push(["info","Keep about a month of expenses in checking so bills due before a payday never overdraw the account."]);}
  flags("#focus-out",f);
}
function calcPayoff(){
  if(!$("#x-v"))return null;const B=n(plan.x.bal),r=n(plan.x.apr)/1200,P=n(plan.x.pay);
  if(!B||!P){$("#x-v").textContent="—";$("#x-s").textContent="Enter a balance, rate and payment.";flags("#x-flags",[]);return null}
  if(P<=B*r+0.005){$("#x-v").textContent="Never";$("#x-s").textContent=`The payment doesn't cover the ${fmt(B*r,2)} of monthly interest.`;flags("#x-flags",[["bad","Increase the payment above the monthly interest to make progress."]]);return {never:true}}
  let b=B,m=0,int=0;while(b>0.005&&m<600){const i=b*r;int+=i;b=b+i-P;m++}
  const d=new Date();d.setMonth(d.getMonth()+m);
  $("#x-v").textContent=`${m} month${m>1?"s":""}`;$("#x-s").textContent=`About ${d.toLocaleDateString("en-US",{month:"long",year:"numeric"})} · ${fmt(int)} in interest`;
  let b2=B,m2=0;while(b2>0.005&&m2<600){b2=b2*(1+r)-(P+50);m2++}
  flags("#x-flags",[["info",`Paying ${fmt(50)} more a month gets you there in ${m2} months.`]]);
  LAST.payoff={m,int,B,apr:n(plan.x.apr),P};return LAST.payoff;
}

/* ===== housing: current situation ===== */
function calcCurrent(pay,hh,bud){
  const sit=plan.q.housing;if(!["own","rent","gov","family"].includes(sit))return null;
  const own=sit==="own",esc_=plan.h.escrow==="yes";
  const parts=[["Housing payment",bv("rent")],["Utilities",bv("util")]];
  if(!(own&&esc_))parts.push([own?"Homeowners insurance":"Renters insurance",bv("homeins")]);
  if(own){if(!esc_)parts.push(["Property tax",bv("ptaxm")]);parts.push(["HOA",bv("hoa")],["Repair set-aside",bv("repairs")])}
  const total=parts.reduce((t,p)=>t+p[1],0),inc=hh.hhTake,bah=hh.hhBah;
  $("#cur-total").textContent=total?fmt(total):"—";
  $("#cur-sub").textContent=total?`${pct(total/(inc||1))} of household take-home${bah?` · BAH ${fmt(bah)}`:""}`:"Enter your costs to see the total.";
  $("#cur-ledger").innerHTML=ledgerRows([...parts.filter(p=>p[1]).map(([l,v])=>({l,v,d:0})),...(total?[{l:"Total",v:total,d:0,total:true},{l:"Compared with BAH",s:bah?"BAH minus total housing cost":"no BAH",v:bah?bah-total:"—",d:0}]:[])]);
  const f=[],val=n(plan.h.value);
  if(own){
    if(!bv("repairs"))f.push(["warn",val?`No repair set-aside yet. At 1–2% of ${fmt(val)} a year, that's about ${fmt(val*.01/12)}–${fmt(val*.02/12)} a month.`:"No repair set-aside yet. Owners commonly plan 1–2% of the home's value a year."]);
    if(!esc_&&!bv("homeins"))f.push(["warn","Add your homeowners insurance; it's required by your lender and isn't in your payment."]);
    f.push(["info","Keep enough savings for a major repair (roof, HVAC, water heater) on top of your emergency fund, or count it in your fund's target."]);
    if(planMoveEffective())f.push(["info","Planning a move: see “sell or rent it out?” below."]);
  }
  if(sit==="rent"&&bv("rent")){const R=rentRange(plan.p.mha,bv("util"),bv("homeins"),pay,hh,bud,true);
    if(R&&R.low>0)f.push([bv("rent")>R.low?"warn":"good",bv("rent")>R.low?`Your rent is above the comfortable range for your budget (${fmt(Math.floor(R.low*.85/10)*10)}–${fmt(Math.floor(R.low/10)*10)}). Consider it at renewal or your next move.`:`Your rent fits within the comfortable range for your budget (up to ${fmt(Math.floor(R.low/10)*10)}).`]);
    if(!bv("homeins"))f.push(["info","Add renters insurance. Your landlord's policy doesn't cover your belongings or liability."]);
    const ls=plan.h.lease;if(ls==="soon")f.push(["info","Your lease ends soon. If orders are possible in the next year, ask for a military clause or a shorter term before renewing."]);
    if(ls==="mtm")f.push(["info","Month-to-month gives flexibility; check how much notice your lease requires."]);
    f.push(["info","The SCRA lets you end a residential lease with PCS orders or a deployment of 90+ days."]);}
  if(sit==="gov"){
    if(plan.p.live==="off"){f.push(["info","In privatized housing, rent is usually equal to your BAH and paid by allotment, so out-of-pocket costs are mainly utilities above any allowance, renters insurance and fees."]);
      if(!bv("rent"))f.push(["info","Use “Use my BAH as the rent” so your budget reflects the allotment."]);}
    else f.push(["info","Without dependents in government quarters you don't receive full BAH. Your housing costs are mostly what you pay directly."]);
    f.push(["info","BAH and housing eligibility depend on your grade, dependents and installation policy; your housing office has the final word."]);}
  if(sit==="family"){
    if(pay.bah&&plan.p.live!=="quarters"){const gap=pay.bah-bv("rent")-bv("util");f.push([gap>0?"good":"info",gap>0?`You receive ${fmt(pay.bah)} in BAH and pay ${fmt(bv("rent")+bv("util"))} toward housing. Saving some of the ${fmt(gap)} difference builds a fund for your own place later.`:"Your contributions are at or above your BAH."])}
    f.push(["info","No need to move out to follow this plan. When you're ready for your own place, use “I'm also planning a move” above."]);}
  if(total&&inc&&total/inc>0.4)f.push(["warn",`Housing takes ${pct(total/inc)} of household take-home, which leaves less room for saving.`]);
  flags("#cur-flags",f);
  return {sit,parts,total,share:inc?total/inc:0,bah};
}
function calcSell(){
  if(plan.q.housing!=="own")return null;
  const v=n(plan.h.value),bal=n(plan.h.balance),sell=n(plan.h.sell)/100,ro=n(plan.h.rentOut),mg=n(plan.h.mgmt)/100;
  const carry=bv("rent")+(plan.h.escrow==="no"?bv("ptaxm")+bv("homeins"):0)+bv("hoa")+bv("repairs");
  const net=v?v*(1-sell)-bal:null;const cf=ro?ro-ro*mg-ro/12-carry:null;
  $("#sell-ledger").innerHTML=ledgerRows([{h:"Sell"},{l:"Estimated cash after sale",s:v?`${fmt(v)} − ${pct(sell)} selling costs − ${fmt(bal)} loan`:"enter value and balance",v:net==null?"—":net,d:0},
    {h:"Rent it out"},{l:"Rent",v:ro||"—",d:0},{l:"Management",v:ro?-ro*mg:"—",d:0},{l:"Vacancy reserve",s:"one month a year",v:ro?-ro/12:"—",d:0},{l:"Payment, taxes, HOA, repairs",v:carry?-carry:"—",d:0},{l:"Monthly cash flow",v:cf==null?"—":cf,d:0,total:true}]);
  const f=[];if(net!=null&&net<0)f.push(["warn",`A sale at this value wouldn't cover the loan; you'd need about ${fmt(-net)} at closing.`]);
  if(cf!=null)f.push(cf<0?["warn",`Renting it out would cost about ${fmt(-cf)} a month to keep, on top of housing at your next station.`]:["info",`About ${fmt(cf)} a month before income taxes. A vacancy or a major repair can erase a year of that.`]);
  if(!bv("rent"))f.push(["info","Enter your mortgage payment above to complete the rent-out estimate."]);
  flags("#sell-flags",f);return {net,cf,carry,v,bal,ro};
}

/* ===== housing: future planning ===== */
function housingMha(){return plan.h.mha||plan.p.mha}
function rentRange(code,util,ins,pay,hh,bud,current){
  const p2=computePay(plan.p,{mha:code,fullBah:true});const h2=household(p2,current?{}:{mha:code});
  const take=current?hh.recurring:(h2.recurring-(h2.primTake-p2.take)+0);// destination: estimated pay at that location
  const bah=current?hh.hhBah||p2.bah:h2.hhBah;const gross=current?hh.recGross:h2.recGross;
  const nonHousing=bud.trn+bud.liv+bud.sav+bud.debt;const m=[];
  if(bud.entered&&nonHousing>0)m.push(["Budget method",`household take-home ${fmt(take)} − other planned costs and saving ${fmt(nonHousing)} − utilities − insurance`,take-nonHousing-util-ins]);
  m.push(["BAH method",`BAH ${fmt(bah)} − utilities − insurance`,bah-util-ins]);
  m.push(["30% method",`30% of household gross ${fmt(gross)} − utilities − insurance`,0.3*gross-util-ins]);
  const low=Math.min(...m.map(x=>x[2]));return {low,which:m.find(x=>x[2]===low)[0],methods:m,bah,code,util,ins,take};
}
function calcRentRange(pay,hh,bud){
  const code=housingMha(),util=n(plan.h.futUtil),ins=n(plan.h.futRins);const R=rentRange(code,util,ins,pay,hh,bud,false);
  if(R.low<=0){$("#r-range").textContent="No room";$("#r-sub").textContent="Your other costs use up your take-home. Adjust your budget first."}
  else{$("#r-range").textContent=`${fmt(Math.floor(R.low*0.85/10)*10)} – ${fmt(Math.floor(R.low/10)*10)}`;$("#r-sub").textContent=`Base rent per month at ${mhaName(code)}, set by the ${R.which.toLowerCase()}. Utilities and insurance are extra.`}
  $("#r-ledger").innerHTML=R.methods.map(([a,b,v])=>`<tr><td>${a}<small>${b}</small></td><td class="${v<0?"neg":""}">${fmt(v)}</td></tr>`).join("");
  const f=[];
  if(plan.q.stage===""||plan.q.stage==="none")f.push(["warn","Provisional: you don't have an assignment yet, so this uses the location above as a placeholder."]);
  if(!has(plan.h.futUtil))f.push(["info","Add a utilities estimate for a more realistic range."]);
  if(!has(plan.h.futRins))f.push(["info","Add a renters insurance quote; the range doesn't include it yet."]);
  if(!(bud.entered&&bud.trn+bud.liv+bud.sav+bud.debt>0))f.push(["info",`Fill in your <a href="#budget">budget</a> to add a limit based on your own spending.`]);
  if(LAST.hh&&LAST.hh.temp)f.push(["info","Temporary income is left out of this range."]);
  flags("#r-flags",f);return {low:R.low>0?R.low:0,which:R.which,bah:R.bah,code,methods:R.methods,util,ins};
}
function pmt(P,r,k){return r?P*r/(1-Math.pow(1+r,-k)):P/k}
function buyNumbers(){
  const h=plan.h;const price=n(h.price);if(!price||!has(h.rate))return null;
  const down=price*n(h.down)/100;let loan=price-down,fee=0;
  if(h.loan!=="conv"){const t=RATES.vaFee[h.loan];fee=loan*(n(h.down)<5?t[0]:n(h.down)<10?t[1]:t[2])/100;loan+=fee}
  const pi=pmt(loan,n(h.rate)/1200,360);const pmi=(h.loan==="conv"&&n(h.down)<20)?loan*RATES.pmiRate/100/12:0;
  return {price,down,loan,fee,pi,pmi,ptax:n(h.ptax)/12,ins:(n(h.hins)+n(h.flood))/12,hoa:n(h.hoa),maint:price*n(h.maint)/100/12,upfront:down+price*n(h.close)/100};
}
function calcCompare(){
  const code=housingMha(),bah=bahFor(code,plan.p.grade,plan.p.deps==="1");
  const util=n(plan.h.futUtil),rins=n(plan.h.futRins),rent=n(plan.h.rent),other=n(plan.h.rentOther),B=buyNumbers();
  const cols=[{name:"On base",pay:bah,pmi:0,tax:0,ins:rins,hoa:0,maint:0,util:plan.h.baseUtil==="yes"?0:util,other:0,up:null}];
  if(rent)cols.push({name:"Renting",pay:rent,pmi:0,tax:0,ins:rins,hoa:0,maint:0,util,other,up:rent*2});
  if(B)cols.push({name:"Buying",pay:B.pi,pmi:B.pmi,tax:B.ptax,ins:B.ins,hoa:B.hoa,maint:B.maint,util,other:0,up:B.upfront});
  cols.forEach(c=>c.total=c.pay+c.pmi+c.tax+c.ins+c.hoa+c.maint+c.util+c.other);
  const row=(l,f,s)=>`<tr><th scope="row">${l}${s?`<br><span class="hint">${s}</span>`:""}</th>${cols.map(c=>`<td class="n">${f(c)}</td>`).join("")}</tr>`,money=v=>v?fmt(v):"—";
  $("#h-table").innerHTML=`<thead><tr><th>Monthly cost at ${esc(mhaName(code))}</th>${cols.map(c=>`<th>${c.name}</th>`).join("")}</tr></thead><tbody>`+
    row("Rent or principal + interest",c=>money(c.pay))+(B&&B.pmi?row("Mortgage insurance (PMI)",c=>money(c.pmi)):"")+(B?row("Property tax",c=>money(c.tax)):"")+
    row("Renters / homeowners insurance",c=>c.ins?fmt(c.ins):"add quote","from your quotes")+(B?row("HOA",c=>money(c.hoa)):"")+(B?row("Maintenance set-aside",c=>money(c.maint)):"")+
    row("Utilities",c=>c.name==="On base"&&plan.h.baseUtil==="yes"?"included":money(c.util))+(other?row("Parking, pets, other",c=>money(c.other)):"")+
    `<tr><th scope="row"><b>Total monthly cost</b></th>${cols.map(c=>`<td class="n"><b>${fmt(c.total)}</b></td>`).join("")}</tr>`+
    row("Compared with BAH",c=>`<span class="${bah-c.total<0?"neg":"pos"}">${bah-c.total<0?"":"+"}${fmt(bah-c.total)}</span>`,`your BAH ${fmt(bah)}`)+
    row("Cash needed up front",c=>c.up==null?"varies":fmt(c.up),"rent: first month + deposit (est.); buying: down payment + closing")+`</tbody>`;
  const f=[];
  if(!rent&&!B)f.push(["info","Enter a rent and/or a home price and lender rate to compare. Or choose “Try an example.”"]);
  if(B){const full=B.pi+B.pmi+B.ptax+B.ins+B.hoa+B.maint;
    f.push(["info",`The mortgage payment (${fmt(B.pi)}) is ${pct(B.pi/full)} of the full cost of owning (${fmt(full)} before utilities).`]);
    if(B.pi<=bah&&full+util>bah)f.push(["warn",`BAH covers the mortgage payment but not the full cost of owning. Taxes, insurance and upkeep add ${fmt(full+util-B.pi)} a month.`]);
    if(!has(plan.h.hins))f.push(["warn","Add a homeowners insurance quote; it isn't included yet. Lenders require it."]);
    if(!has(plan.h.ptax))f.push(["warn","Add the property tax from the listing or county assessor; it isn't included yet."]);
    if(B.fee)f.push(["info",`VA funding fee of ${fmt(B.fee)} added to the loan.`]);}
  if(rent&&!rins)f.push(["info","Add a renters insurance quote to see your full renting cost."]);
  if(LAST.exampleNote){const E=LAST.exampleNote;f.unshift(["info",E.where?`Example sized for ${/^W/.test(E.who)?"a":"an"} ${E.who} at ${E.where} (BAH ${fmt(E.bah)}): rent a little under BAH after utilities, and a home at about 21 times a year's rent. Illustration only: not current listings, rates or quotes.`:"Example values for illustration only: not current prices, rates or quotes."])}
  flags("#h-flags",f);show($("#h-useWrap"),!!rent);
  return {cols,bah,code,B};
}
function rbModel(Y,needRent=true){
  const h=plan.h,B=buyNumbers(),rent=n(h.rent);if(!B||(needRent&&!rent))return null;
  const r=n(h.rate)/1200,app=n(h.app)/100,rg=n(h.rentg)/100;let bal=B.loan,buy=0,rnt=0;const pts=[];
  for(let m=1;m<=Y*12;m++){const yr=Math.floor((m-1)/12),g=Math.pow(1+app,yr);bal-=B.pi-bal*r;
    const pmi=(h.loan==="conv"&&bal>0.8*B.price)?B.pmi:0;buy+=B.pi+pmi+(B.ptax+B.ins+B.maint)*g+B.hoa;rnt+=(rent+n(h.rentOther))*Math.pow(1+rg,yr);
    if(m%12===0){const y=m/12,v=B.price*Math.pow(1+app,y),net=v*(1-n(h.sell)/100)-bal,opp=B.upfront*(Math.pow(1+n(h.ret)/100,y)-1);pts.push({y,buy:B.upfront+buy-net+opp,rent:rnt})}}
  return pts;
}
function calcRentBuy(){
  const Y=Math.max(1,Math.min(15,Math.round(n(plan.h.years)||3))),pts=rbModel(15);
  if(!pts){$("#rb-v").textContent="—";$("#rb-s").textContent="Enter a rent and a home price with a lender rate above.";$("#rb-chart").innerHTML="";return null}
  const at=pts[Y-1],d=at.buy-at.rent,be=pts.find(p=>p.buy<=p.rent);
  $("#rb-k").textContent=`Over ${Y} year${Y>1?"s":""}`;$("#rb-v").textContent=d>0?`Renting costs ${fmt(d)} less`:`Buying costs ${fmt(-d)} less`;
  $("#rb-s").textContent=(be?`Buying breaks even after about ${be.y} year${be.y>1?"s":""} under these assumptions.`:"Buying doesn't break even within 15 years under these assumptions.")+` Net cost of owning ${fmt(at.buy)} vs. renting ${fmt(at.rent)}.`;
  lineChart("#rb-chart",[{name:"Own",color:"#9b8cff",pts:pts.slice(0,Math.max(Y,6)).map(p=>[p.y,p.buy])},{name:"Rent",color:"#6cb4ff",pts:pts.slice(0,Math.max(Y,6)).map(p=>[p.y,p.rent])}],"Net cost by year",Y);
  return {Y,at,d,be};
}

/* ===== which option fits: quiz + cost bars + lowest cost over the stay ===== */
const FIT_NAME={"On base":"Living on base","Renting":"Renting","Buying":"Buying"};
const FIT_SEGS=[["Rent or mortgage",c=>c.pay+c.pmi,"var(--accent)"],["Tax, insurance, HOA",c=>c.tax+c.ins+c.hoa,"var(--cyan)"],["Upkeep",c=>c.maint,"var(--silver)"],["Utilities and other",c=>c.util+c.other,"var(--ink-3)"]];
function stayCost(c,Y){const h=plan.h;
  if(c.name==="Buying"){const pts=rbModel(Y,false);return pts?pts[Y-1].buy+(c.util+c.other)*12*Y:null}
  if(c.name==="Renting"){const rg=n(h.rentg)/100;let t=0;for(let y=0;y<Y;y++)t+=(c.pay+c.other)*Math.pow(1+rg,y)*12;return t+(c.ins+c.util)*12*Y}
  return c.total*12*Y}
function costBars(cols,bah,best){
  const max=Math.max(bah,...cols.map(c=>c.total))*1.08||1,w=v=>(100*v/max).toFixed(2)+"%";
  const rows=cols.map(c=>`<div class="fb-row${c.off?" off":""}${best&&c.name===best.name?" best":""}"><div class="fb-h"><b>${esc(FIT_NAME[c.name])}</b>${c.off?`<span class="fb-out">Not available</span>`:`<span class="n">${fmt(c.total)}<small> a month</small></span>`}</div>${c.off?"":`<div class="fb-track"><div class="fb-fill">${FIT_SEGS.map(([l,f,col])=>{const v=f(c);return v>0?`<span style="width:${w(v)};background:${col}" title="${l}: ${fmt(v)}"></span>`:""}).join("")}</div><span class="fb-bah" style="left:${w(bah)}"></span></div>`}</div>`).join("");
  const label=cols.filter(c=>!c.off).map(c=>`${FIT_NAME[c.name]} ${fmt(c.total)} a month`).join("; ")+`; BAH ${fmt(bah)}`;
  return `<div class="fbars" role="img" aria-label="Monthly cost today by option: ${esc(label)}"><p class="fb-cap">Monthly cost today</p>${rows}<div class="fb-legend">${FIT_SEGS.map(([l,,col])=>`<span><i style="background:${col}"></i>${l}</span>`).join("")}<span><i class="dash"></i>Your BAH ${fmt(bah)}</span></div></div>`}
function fitCounts(a,b){const k=[a.name,b.name],p=[];if(k.includes("Renting")&&n(plan.h.rentg))p.push(`rent rising ${n(plan.h.rentg)}% a year`);if(k.includes("Buying"))p.push("buying and selling costs and what you'd get back at sale");return p.length?", counting "+p.join(" and "):""}
function calcFit(C){
  if(!$("#fit-v")||!C)return null;const h=plan.h,Y=Math.max(1,Math.min(15,Math.round(n(h.years)||3)));
  const cols=C.cols.map(c=>Object.assign({},c,{off:c.name==="On base"&&h.baseAvail==="no"}));
  cols.forEach(c=>{c.stay=c.off?null:stayCost(c,Y)});
  const live=cols.filter(c=>c.stay!=null).sort((a,b)=>a.stay-b.stay);let best=null,line="";
  $("#fit-k").textContent=`Costs least over ${Y} year${Y>1?"s":""}`;
  if(live.length<2){$("#fit-v").textContent="—";$("#fit-s").textContent="Enter a rent and/or a home price and lender rate above to compare, or choose Try an example."}
  else{best=live[0];const nx=live[1],d=nx.stay-best.stay,pm=d/(12*Y);
    $("#fit-v").textContent=FIT_NAME[best.name];
    line=pm<50?`Close call: ${FIT_NAME[best.name].toLowerCase()} and ${FIT_NAME[nx.name].toLowerCase()} are within ${fmt(d)} over ${Y} year${Y>1?"s":""}, so the trade-offs below matter more than the price.`
      :`About ${fmt(d)} less than ${FIT_NAME[nx.name].toLowerCase()} over ${Y} year${Y>1?"s":""} (${fmt(pm)} a month on average)${fitCounts(best,nx)}.`;
    $("#fit-s").textContent=line}
  $("#fit-bars").innerHTML=cols.length>1?costBars(cols,C.bah,best):"";
  const f=[],B=C.B,hasBuy=!!B,sell=n(h.sell),close=n(h.close);
  const left=[h.cash,h.baseAvail,h.stay].filter(x=>!x).length;if(left)f.push(["info",`Answer ${left} more question${left>1?"s":""} to see the trade-offs that apply to you.`]);
  if(h.baseAvail==="no")f.push(["info","Living on base is left out because you said it isn't offered or you aren't eligible."]);
  if(h.baseAvail==="wait")f.push(["warn","Base housing has a waitlist. You may need to rent or stay in temporary lodging until a home opens up."]);
  if(hasBuy&&Y<=2)f.push(["warn",`Selling after ${Y} years: selling costs of about ${sell}% plus ${close}% closing costs are hard to recover in a short stay.`]);
  if(hasBuy&&((h.cash==="lt5"&&B.upfront>5000)||(h.cash==="5to20"&&B.upfront>20000)))f.push(["warn",`Buying needs about ${fmt(B.upfront)} at closing (down payment plus closing costs), more than the cash you said you have. A VA loan can mean no down payment, but closing costs still apply.`]);
  if(h.stay==="maybe")f.push(["warn",`Orders could change. ${h.baseAvail==="no"?"Renting lets":"Renting or living on base lets"} you leave when orders come (the SCRA lets you end a lease for PCS orders); a home means selling or becoming a landlord.`]);
  if(hasBuy&&h.stay==="sure"&&Y>=4)f.push(["info","A long, steady stay is when owning has the best chance to pay off, as long as the full monthly cost fits your budget."]);
  if(best&&best.name!=="On base"&&h.baseAvail==="now")f.push(["good",`Living on base is open to you: no deposit${h.baseUtil==="yes"?", basic utilities included":""}, and maintenance is handled for you.`]);
  if(best){if(best.name==="On base")f.push(["good",`Living on base: no deposit${h.baseUtil==="yes"?", basic utilities included":""}, and maintenance is handled for you. Your BAH goes to housing.`]);
    if(best.name==="Renting")f.push(["good","Renting: the landlord pays for repairs, and the cash up front is usually just a deposit and first month."]);
    if(best.name==="Buying")f.push(["good","Buying: you build equity, but you pay for repairs and carry the risk that prices fall before you sell."]);
    if(best.total>C.bah)f.push(["warn",`Its monthly cost (${fmt(best.total)}) is more than your BAH (${fmt(C.bah)}). The difference comes out of the rest of your pay.`])}
  flags("#fit-notes",f);
  return best?{Y,best:best.name,line:`Costs least over ${Y} year${Y>1?"s":""}: ${FIT_NAME[best.name].toLowerCase()}. ${line}`}:null;
}

/* ===== moving ===== */
function travelDays(mi){const per=RATES.milesPerTravelDay;let d=Math.floor(mi/per);if(mi%per>50)d++;return Math.max(1,d)}
function calcMove(){
  const g=plan.p.grade,deps=plan.p.deps==="1",m=plan.m,mi=Math.max(0,n(m.miles));
  $("#m-who").textContent=`${g} · ${RANK[g].name}, ${deps?"with":"without"} dependents`;
  $("#m-depcounts").hidden=!deps;$("#m-quarters").closest(".field").hidden=deps;
  const d12=deps?Math.max(0,Math.round(n(m.d12))):0,du=deps?Math.max(0,Math.round(n(m.du))):0;
  let dla=RATES.dla[g][deps?1:0],why=`${g}, ${deps?"with":"without"} dependents`;
  if(m.type==="first"&&!deps){dla=0;why="Not paid for a move to a first duty station without dependents"}
  else if(!deps&&m.quarters==="yes"){dla=0;why="Not paid without dependents when assigned government quarters"}
  const days=mi?travelDays(mi):0,L=RATES.perDiem.lodging,M=RATES.perDiem.mie;
  const me=days===0?0:days===1?L+0.75*M:days*L+(days-2)*M+1.5*M;const pd=me*(1+0.75*d12+0.5*du);
  const malt=mi*RATES.maltPerMile*n(m.povs);const total=dla+malt+pd;
  $("#m-total").textContent=mi?fmt(total):"—";$("#m-sub").textContent=mi?`${days} travel day${days>1?"s":""} · ${mi.toLocaleString()} miles`:"Enter the official distance to estimate.";
  $("#m-ledger").innerHTML=ledgerRows([{l:"Dislocation Allowance",s:why,v:dla},{l:"Mileage",s:`${m.povs} vehicle${m.povs>1?"s":""} × ${mi.toLocaleString()} mi × $${RATES.maltPerMile}`,v:malt},
    {l:"Per diem",s:`you${d12?` + ${d12} at 75%`:""}${du?` + ${du} at 50%`:""}; lodging with receipts`,v:pd},{l:"Total estimate",v:mi?total:0,total:true}]);
  const f=[["warn","Most of this is paid after you file your travel voucher. Plan to cover deposits, travel and temporary lodging first."]];
  if(m.type==="first")f.push(["info","Confirm with finance whether your move counts as a move to a first duty station; it decides DLA."]);
  flags("#m-flags",f);
  const st=plan.q.stage,sf={none:[["warn","No assignment yet: any estimate here is provisional. Start a moving fund now; the full checklist appears once you have an assignment."]],
    assigned:[["info",`With an assignment, look up BAH for your new location and set a rent range in <a href="#housing">Plan Your Housing</a> before you start looking.`]],
    orders:[["info","With orders in hand: schedule your move in Plan My Move, give your landlord written notice, and set aside cash for upfront costs."]],
    settled:[["info","Welcome to your new duty station. Focus on the arrival tasks below; the estimator stays available if you need to check a reimbursement."]]}[st]||[];
  flags("#m-stageflags",sf);
  return {g,deps,dla,why,malt,pd,total,days,mi};
}

/* ===== emergency fund ===== */
const ESS_KEYS=["rent","util","homeins","ptaxm","hoa","carpay","autoins","fuel","groc","phone","otherins","child","cards","student","loans"];
function calcEf(hh,bud){
  const q=plan.q.efund;const fromBudget=ESS_KEYS.filter(keyOn).reduce((t,k)=>t+bv(k),0);
  const ess=has(plan.e.ess)&&n(plan.e.ess)>0?n(plan.e.ess):fromBudget;
  $("#e-ess").placeholder=fromBudget?`${fmt(fromBudget)} from your budget`:"from your budget";
  const months=n(plan.e.months)||3,target=ess*months,cur=q==="none"?0:n(plan.e.cur),add=bv("efund");
  const riskier=hh.variable>0||hh.temp>0||(plan.p.deps==="1"&&!plan.inc.length);
  $("#e-months-h").textContent=riskier?"Consider 6 months: your household relies on one income with dependents, or on income that varies or is temporary.":"Three months suits steady military pay; consider more if your household relies on less predictable income.";
  if(!ess){$("#ef-v").textContent="—";$("#ef-s").textContent="Enter essential expenses, or fill in your budget.";$("#ef-ledger").innerHTML="";$("#ef-bar").style.width="0";flags("#ef-flags",q==="none"?[["info","Start with a $1,000–$2,000 starter fund in a separate savings account."]]:[]);return {ess:0}}
  const gap=Math.max(0,target-cur),mt=add?Math.ceil(gap/add):null,cov=cur/ess;
  $("#ef-k").textContent=q==="have"?"Your fund covers":"Your target";
  $("#ef-v").textContent=q==="have"?`${cov.toFixed(1)} months`:fmt(target);
  $("#ef-s").textContent=q==="have"?`of essential expenses · target ${months} months (${fmt(target)})`:`${months} months × ${fmt(ess)} essential expenses`;
  $("#ef-bar").style.width=Math.min(100,100*cur/(target||1))+"%";
  $("#ef-ledger").innerHTML=ledgerRows([{l:"Saved so far",v:cur,d:0},{l:"Still to save",v:gap,d:0},{l:"At your monthly amount",s:add?`${fmt(add)} a month`:"no monthly amount set",v:add?(gap?`${mt} month${mt>1?"s":""}`:"done"):"—"}]);
  const f=[];
  if(q==="none"||cur<1000){const s=Math.max(0,1000-cur);f.push(["info",s&&add?`Starter goal: $1,000 in about ${Math.ceil(s/add)} month${Math.ceil(s/add)>1?"s":""} at ${fmt(add)} a month.`:"Starter goal: $1,000–$2,000 in a separate, federally insured savings account."])}
  if(q!=="have"&&!add)f.push(["warn","Set a monthly amount; it also fills the emergency fund line in your budget."]);
  if(q==="building"&&cur)f.push(["good",`${pct(cur/(target||1))} of the way to your target.`]);
  if(q==="have"){if(cov>=months)f.push(["good",`Fully funded for ${months} months.`]);else f.push(["warn",`${fmt(gap)} short of ${months} months.`]);
    if(cov>6)f.push(["info","Money well beyond six months of expenses may grow more in the TSP or an IRA."]);}
  if(plan.q.housing==="own")f.push(["info","Homeowners: plan for a major repair on top of this, or raise your target."]);
  if(planMoveEffective())f.push(["info","Keep a separate moving fund so a PCS doesn't drain your emergency savings."]);
  flags("#ef-flags",f);return {ess,months,target,cur,gap,add,mt,cov};
}

/* ===== TSP ===== */
function gradePath(start,yos,promo){if(promo==="typical"&&(start==="O-1"||start==="O-2")){if(yos<2&&start==="O-1")return "O-1";if(yos<4)return "O-2";return "O-3"}return start}
function tspModel(pctC,years,ret,delay,bal0){
  const g=plan.p.grade,y0=n(plan.p.yos),promo=plan.t.promo,r=Math.pow(1+ret/100,1/12)-1;
  let bal=bal0,own=0,gov=0,yearOwn=0;const pts=[[0,bal]];
  for(let m=1;m<=years*12;m++){const yos=y0+(m-1)/12;if((m-1)%12===0)yearOwn=0;
    const base=basePay(gradePath(g,yos,promo),Math.floor(yos));
    let mine=m>delay*12?base*pctC/100:0;mine=Math.min(mine,Math.max(0,RATES.tspElectiveLimit-yearOwn));yearOwn+=mine;
    const eff=base?100*mine/base:0,auto=(y0>0||m>2)&&yos<26?base*0.01:0,match=yos>=2&&yos<26?base*(Math.min(eff,3)+0.5*Math.min(Math.max(eff-3,0),2))/100:0;
    bal=bal*(1+r)+mine+auto+match;own+=mine;gov+=auto+match;if(m%12===0)pts.push([m/12,bal])}
  return {bal,own,gov,growth:bal-own-gov-bal0,pts};
}
function calcTsp(){
  const g=plan.p.grade;$("#t-promo-wrap").hidden=!(g==="O-1"||g==="O-2");$("#t-who").textContent=`${g}, ${yosLabel(plan.p.yos)} (from your income)`;
  const pc=Math.min(100,Math.max(0,n(plan.p.tsp))),Y=Math.max(1,Math.min(40,Math.round(n(plan.t.years)||20))),ret=Math.min(12,Math.max(0,n(plan.t.ret))),dl=Math.min(n(plan.t.delay),Y),b0=n(plan.t.bal);
  const a=tspModel(pc,Y,ret,0,b0),b=tspModel(pc,Y,ret,dl,b0);
  $("#t-k").textContent=`Projected balance in ${Y} years`;$("#t-v").textContent=fmt(a.bal);
  $("#t-s").textContent=`In today's dollars at ${ret}% after inflation. Waiting ${dl} years to start: ${fmt(b.bal)}.`;
  $("#t-ledger").innerHTML=ledgerRows([{l:"Your contributions",s:`${pc}% of basic pay`,v:a.own,d:0},{l:"DoD automatic 1% + match",v:a.gov,d:0},{l:"Investment growth",v:a.growth,d:0},...(b0?[{l:"Starting balance",v:b0,d:0}]:[]),{l:"Projected balance",v:a.bal,d:0,total:true},{l:`Cost of waiting ${dl} years`,v:-(a.bal-b.bal),d:0}]);
  lineChart("#t-chart",[{name:"Start now",color:"#5fd6e4",pts:a.pts},{name:`Wait ${dl} yrs`,color:"#7487a3",pts:b.pts}],"TSP balance by year");
  return {pc,Y,ret,a,b,dl};
}
/* ===== Roth IRA ===== */
function rothModel(mo,years,ret,delay,bal0){
  const r=Math.pow(1+ret/100,1/12)-1;let bal=bal0,own=0;const pts=[[0,bal]];
  for(let m=1;m<=years*12;m++){const c=m>delay*12?mo:0;bal=bal*(1+r)+c;own+=c;if(m%12===0)pts.push([m/12,bal])}
  return {bal,own,growth:bal-own-bal0,pts};
}
function rothMagi(pay,hh){return pay.annualTaxable+hh.rows.reduce((t,r)=>t+(r.taxableAnnual||(r.takeOnly||0)*12),0)}
function calcRoth(pay,hh){
  const R=plan.r,cap=RATES.iraLimit/12,per=Math.min(cap,Math.max(0,n(R.amt))),people=R.spouse?2:1,mo=per*people;
  const Y=Math.max(1,Math.min(45,Math.round(n(R.years)||20))),ret=Math.min(12,Math.max(0,n(R.ret))),dl=Math.min(n(R.delay),Y),b0=n(R.bal);
  const a=rothModel(mo,Y,ret,0,b0),b=rothModel(mo,Y,ret,dl,b0);
  const filing=plan.p.filing,magi=rothMagi(pay,hh),[lo,hi]=RATES.rothPhase[filing],comp=pay.base*12+pay.oTax*12,spouseComp=hh.rows.filter(r=>/^spouse/.test(r.cat)).reduce((t,r)=>t+(r.taxableAnnual||(r.takeOnly||0)*12),0);
  $("#ira-who").textContent=people>1?"for you and your spouse":"for you";
  $("#ira-k").textContent=`Projected balance in ${Y} years`;$("#ira-v").textContent=fmt(a.bal);
  $("#ira-s").textContent=mo?`${fmt(a.own+b0)} of it is money you put in, which you can take out any time. Waiting ${dl} years to start: ${fmt(b.bal)}.`:"Enter a monthly amount to see a projection.";
  $("#ira-ledger").innerHTML=ledgerRows([{l:"Your contributions",s:`${fmt(mo)} a month${people>1?" for two accounts":""}${n(R.amt)>cap?`, capped at ${fmt(cap)} each`:""}`,v:a.own,d:0},{l:"Investment growth",s:"tax-free once qualified",v:a.growth,d:0},...(b0?[{l:"Starting balance",v:b0,d:0}]:[]),{l:"Projected balance",v:a.bal,d:0,total:true},{l:`Cost of waiting ${dl} years`,v:-(a.bal-b.bal),d:0}]);
  lineChart("#ira-chart",[{name:"Start now",color:"#5fd6e4",pts:a.pts},{name:`Wait ${dl} yrs`,color:"#7487a3",pts:b.pts}],"Roth IRA balance by year");
  const f=[],yr=per*12;let elig="full";
  if(magi>=hi){elig="none";f.push(["bad",`Your estimated modified AGI (about ${fmt(magi,0)}) is above the ${fmt(hi,0)} limit for ${FILING_LABEL[filing]}, so a direct Roth IRA contribution isn't allowed. Ask a tax professional about your options.`])}
  else if(magi>lo){elig="part";f.push(["warn",`Your estimated modified AGI (about ${fmt(magi,0)}) is in the ${fmt(lo,0)}–${fmt(hi,0)} phase-out, so your limit is reduced. The worksheet in IRS Pub. 590-A gives the exact amount.`])}
  else f.push(["good",`Your estimated modified AGI is about ${fmt(magi,0)}, under the ${fmt(lo,0)} limit, so you can contribute the full ${fmt(RATES.iraLimit,0)}${people>1?" each":""}. Tax-free BAH and BAS don't count.`]);
  if(yr>0&&comp<yr*(people>1&&!spouseComp?2:1)&&elig!=="none")f.push(["warn",`Contributions can't be more than your taxable pay for the year (about ${fmt(comp,0)}). Tax-free combat pay counts toward it.`]);
  if(people>1&&filing!=="mfj")f.push(["warn","A spouse without their own pay can only contribute from yours if you file jointly."]);
  const sv=RATES.saver[filing],rate=magi<=sv[0]?50:magi<=sv[1]?20:magi<=sv[2]?10:0;
  if(rate&&yr>0)f.push(["info",`You may also qualify for the Saver's Credit: ${rate}% of up to $2,000 a person in retirement contributions (TSP included) comes back as a tax credit. Students and dependents don't qualify.`]);
  if(plan.q.retire==="none"||pay.tspPct<5)f.push(["info","Get the full TSP match first: 5% of basic pay in myPay. Then add a Roth IRA."]);
  flags("#ira-flags",f);
  return {mo,per,people,Y,ret,dl,a,b,magi,elig,rate};
}
function retFlags(pay){
  const q=plan.q.retire,f=[];
  if(q==="none")f.push(["info","<b>To start:</b> sign in to myPay, choose Thrift Savings Plan, and set at least 5% of basic pay, Roth or traditional. It takes effect within a pay period or two."]);
  if(q==="contrib"&&pay.tspPct<5)f.push(["warn",`You're contributing ${pay.tspPct}%. Raise it to 5% so you capture the full DoD match once it starts at 2 years of service.`]);
  if(q==="contrib"&&pay.tspPct>=5)f.push(["good",`At ${pay.tspPct}% you'll capture the full match. Enter your current balance below for a sharper projection.`]);
  if(q==="review"&&pay.tspPct<10)f.push(["info",`You're at ${pay.tspPct}%. Many planners suggest working toward 10–15% of income over time.`]);
  flags("#ret-flags",f);
}

/* ===== chart ===== */
function niceMax(v){if(v<=0)return 1;const p=Math.pow(10,Math.floor(Math.log10(v)));const x=v/p;return (x<=1?1:x<=2?2:x<=2.5?2.5:x<=5?5:10)*p}
function short(v){const a=Math.abs(v);return (v<0?"−$":"$")+(a>=1e6?(a/1e6).toFixed(1)+"M":a>=1e3?Math.round(a/1e3)+"k":Math.round(a))}
function lineChart(sel,series,label,mark){
  const W=520,H=210,l=50,r=14,t=24,b=24;const xs=series.flatMap(s=>s.pts.map(p=>p[0])),ys=series.flatMap(s=>s.pts.map(p=>p[1]));
  const x0=Math.min(...xs),x1=Math.max(...xs),y1=niceMax(Math.max(...ys,1)),y0=Math.min(0,...ys)<0?-niceMax(-Math.min(...ys)):0;
  const X=x=>l+(W-l-r)*(x-x0)/((x1-x0)||1),Y=y=>t+(H-t-b)*(1-(y-y0)/((y1-y0)||1));let g="";
  for(let i=0;i<=4;i++){const v=y0+(y1-y0)*i/4;g+=`<line class="grid" x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${l-6}" y="${Y(v)+4}" text-anchor="end">${short(v)}</text>`}
  const st=Math.max(1,Math.ceil((x1-x0)/8));for(let x=x0;x<=x1;x+=st)g+=`<text x="${X(x)}" y="${H-6}" text-anchor="middle">${x}y</text>`;
  if(mark)g+=`<line x1="${X(mark)}" x2="${X(mark)}" y1="${t}" y2="${H-b}" stroke="#7487a3" stroke-dasharray="3 3"/>`;
  const lines=series.map(s=>{const d=s.pts.map((p,i)=>(i?"L":"M")+X(p[0]).toFixed(1)+" "+Y(p[1]).toFixed(1)).join(" ");const e=s.pts[s.pts.length-1];
    return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.4"/><circle cx="${X(e[0])}" cy="${Y(e[1])}" r="3.5" fill="${s.color}"/>`}).join("");
  const leg=series.map((s,i)=>`<rect x="${l+i*130}" y="6" width="12" height="3" fill="${s.color}"/><text x="${l+i*130+18}" y="11">${s.name}</text>`).join("");
  $(sel).innerHTML=`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${g}${lines}${leg}</svg>`;
}

/* ===== checklists (in memory) ===== */
function renderLists(){
  $$(".checklist[data-list]").forEach(box=>{const key=box.dataset.list,L=LISTS[key];
    box.innerHTML=`<summary><h3>${L.title}</h3><span class="ckn">${L.items.length} steps · tap to expand</span></summary><ol class="ck-list">${L.items.map(([t,d])=>`<li><div><b></b><span></span></div></li>`).join("")}</ol>`;
    [...box.querySelectorAll("li")].forEach((li,i)=>{li.querySelector("b").textContent=L.items[i][0];li.querySelector("span").textContent=L.items[i][1]})});
}

/* =====================================================================
   SUMMARY — one model, rendered as HTML, text and PDF
   ===================================================================== */
function anyTouched(){return Object.keys(touched).length>0||plan.cards.length>0||Object.entries(plan.q).some(([k,v])=>v&&k!=="planMove")}
function buildSummary(){
  const pay=LAST.pay,hh=LAST.hh,bud=LAST.bud,q=plan.q,today=new Date().toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"});
  const name=(plan.meta.name||"").trim();
  const rv=new Date();rv.setMonth(rv.getMonth()+6);const review=rv.toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"});
  const S={title:"Financial Plan Summary",meta:`${name?`Prepared for ${name} · `:""}${today} · Review by ${review} · 2026 rates reviewed ${RATES.reviewed}`,review,sections:[],sources:new Set(["pay"])};
  const g=plan.p.grade,r=RANK[g],sit=q.housing,budgetOn=touched.budget&&bud.entered,planVis=!$('[data-page="housing"] [data-mod="plan"]').hidden;
  const debts=["student","auto","card","other"].filter(t=>q["d_"+t]);const E=LAST.ef&&LAST.ef.ess?LAST.ef:null;
  const efStatus=E?(E.gap<=0?`${E.cov.toFixed(1)} months covered`:E.cur?`${fmt(E.cur)} of ${fmt(E.target)}`:fmt(E.target)):(q.efund==="none"?"not started":"not set");
  /* --- 1. At a glance --- */
  const glance=[{l:"Your take-home pay",v:hh.primTake,s:`${r.abbr}, ${g} · ${mhaName(plan.p.mha)}`},
    {l:"Household take-home",v:hh.hhTake,s:plan.inc.length?`${plan.inc.length} other source${plan.inc.length>1?"s":""}`:"just your pay"},
    {l:"Left each month",v:budgetOn?bud.left:"not budgeted",s:budgetOn?`${fmt(bud.spend+bud.sav)} planned`:"fill in the budget"},
    {l:"Saving incl. TSP",v:budgetOn?pct(bud.savingsRate):`${pay.tspPct}% TSP`,s:budgetOn?`${fmt(bud.sav+pay.tsp)} a month`:"of basic pay"},
    {l:"Housing share",v:LAST.cur&&LAST.cur.total?pct(LAST.cur.share):budgetOn&&bud.hsg?pct(bud.hsg/bud.income):"—",s:"of household take-home"},
    {l:"Emergency fund",v:efStatus,s:E?(E.gap>0&&!E.cur?`target for ${E.months} months; not started`:`${E.months}-month target`):""}];
  S.sections.push({type:"glance",title:"At a glance",tiles:glance,note:touched.pay?"":"Rank and pay weren't entered; estimates use O-1, under 2 years, Colorado Springs. Enter yours on the Income page."});
  /* --- 2. Money map --- */
  const mm=[{h:"Coming in"},{l:"Military pay, 1st of the month",v:Math.round(hh.primTake/2)},{l:"Military pay, 15th",v:Math.round(hh.primTake)-Math.round(hh.primTake/2)},
    ...hh.rows.map(x=>({l:x.label,s:x.pattern==="steady"?"":x.pattern==="var"?"varies":"temporary",v:x.take})),{l:"Household take-home",v:hh.hhTake,total:true}];
  if(budgetOn){mm.push({h:"Going out (your plan)"});BFIELDS.forEach(([gname],i)=>{if(bud.tot[i])mm.push({l:gname,v:bud.tot[i]})});mm.push({l:"Left each month",v:bud.left,total:true})}
  const auto=[{l:`TSP ${pay.tspPct}% ${plan.p.tsptype==="roth"?"Roth":"traditional"} (from basic pay, set in myPay)`,v:pay.tsp}];
  if(bv("efund"))auto.push({l:"Transfer to emergency savings, day after payday",v:bv("efund")});if(bv("save"))auto.push({l:"Transfer to other saving or investing",v:bv("save")});
  if(bv("rent"))auto.push({l:sit==="own"?"Mortgage payment":sit==="gov"?"Housing allotment":"Rent",v:bv("rent")});
  S.sections.push({type:"rows",title:"Monthly money map",page:true,rows:mm,after:{title:"Set these to run automatically",rows:auto}});
  /* --- who pays what (page 2) --- */
  const BILL_KEYS=["rent","util","homeins","carpay","autoins","phone","subs","otherins","child","cards","student","loans"],cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
  let bills=budgetOn?BILL_KEYS.filter(k=>keyOn(k)&&bv(k)).map(k=>({l:k==="rent"?$('[data-bk="rent"] label').textContent:cap(BLAB[k]),v:bv(k)})):[];
  if(!bills.length)bills=["Rent or mortgage","Utilities","Car payment","Car insurance","Phone","Credit cards"].map(l=>({l,v:""}));
  bills.push({l:"",v:""},{l:"",v:""});
  S.sections.push({type:"bills",title:"Who pays what",note:"Fill in the blanks together. Write only the last 4 digits of an account; never full account numbers, passwords or Social Security numbers.",bills});
  /* --- 3. Next steps (checkboxes) --- */
  const steps=[];const add=(t,done=false)=>{if(!steps.some(s=>s.t===t))steps.push({t,done})};
  if(pay.tspPct<5)add("Raise your TSP contribution to at least 5% in myPay.");
  if(hh.spouseRows.length&&plan.p.filing!=="mfj")add("Update your tax filing status now that spouse income is in the plan.");
  if(!budgetOn)add("Build a monthly budget around household take-home pay.");
  if(budgetOn&&bud.left<0)add(`Close the ${fmt(-bud.left)} monthly gap, starting with the largest category.`);
  if(E&&E.gap>0)add(`Build the emergency fund by ${fmt(E.gap)} to reach ${E.months} months${E.add?` (${fmt(E.add)} a month, about ${E.mt} months)`:""}.`);
  else if(!E)add("Start an emergency fund: $1,000 first, then three months of essentials.");
  if(hh.temp)add("Plan for the end of temporary income before taking on new monthly costs.");
  if(q.d_card)add("Pay down the credit card balance, highest rate first.");
  if(debts.length)add("Request the SCRA 6% interest cap on any debt from before active duty.");
  if(sit==="own"&&!bv("repairs"))add("Set up a monthly home repair set-aside.");
  if(sit&&sit!=="family"&&sit!=="own"&&!bv("homeins"))add("Get a renters insurance quote.");
  if(planVis&&touched.hplan&&LAST.rent&&LAST.rent.low>0)add(`Keep rent at the new location at or under ${fmt(Math.floor(LAST.rent.low/10)*10)} a month.`);
  if(touched.move||q.stage==="orders"||q.stage==="assigned")add("Set aside cash for moving costs that come before reimbursement.");
  if(LAST.cards&&plan.cards.length)add("Enroll the card credits you'd use, then tick them off on the card checklist each month.");
  if(touched.roth&&LAST.roth&&LAST.roth.mo&&LAST.roth.elig!=="none")add(`Open a Roth IRA at a low-cost brokerage and set a ${fmt(LAST.roth.per)} monthly transfer${LAST.roth.people>1?" for each of you":""}.`);
  if(q.d_auto)add("Before your next car: compare the APR with a credit union and turn down add-ons you don't need.");
  LISTS.setup.items.forEach(([t],i)=>{if(i===2&&pay.tspPct>=5)return;if(steps.length<12)add(t+".")});
  S.sections.push({type:"steps",title:"Do these next",steps:steps.slice(0,6)});
  /* --- key dates + free help (page 1) --- */
  const married=plan.p.filing==="mfj"||hh.spouseRows.length>0,kids=n(plan.p.kids),moving=planMoveEffective()||q.housing==="move"||q.stage==="orders"||q.stage==="assigned";
  const CL=LAST.cards&&plan.cards.length?cardChecklist():null;
  const dates=[["1st and 15th","Payday. Check your LES in myPay; automatic transfers run the day after."]];
  if(CL){dates.push(["Every month","Use this month's card credits before they reset (card checklist page)."]);if(CL.rows.some(r=>r.per==="q"))dates.push(["Jan, Apr, Jul, Oct","Quarterly card credits start over."])}
  if(touched.roth&&LAST.roth&&LAST.roth.mo)dates.push(["Tax day, April 2027","Last day for 2026 Roth IRA contributions (later if you serve in a combat zone)."]);
  if(moving){dates.push(["Before you sign a lease","Ask for a military clause. The SCRA lets you end a lease when you get PCS orders."],["When you arrive","File your travel voucher right away; most moving money is paid after it's processed."]);S.sources.add("housing")}
  if(kids||plan.p.deps==="1")dates.push(["Within 90 days of a birth","Add the baby to DEERS and TRICARE, then update SGLI beneficiaries."]);
  dates.push(["Once a year","Check your free credit reports at annualcreditreport.com, and your SGLI and TSP beneficiaries."],[S.review,"Review this plan, or sooner after a PCS, promotion, marriage or new child."]);
  S.sections.push({type:"dates",title:"Key dates",dates});
  S.sections.push({type:"rows",title:"Free help",cols:true,rows:[{l:"Personal Financial Counselor",s:"Free, at your installation's family readiness center",v:"Phone: __________"},{l:"Military OneSource financial counseling",s:"Free and confidential; nothing to buy",v:"800-342-9647"},{l:"Emergency loans and grants",s:"AER (Army) · NMCRS (Navy, Marine Corps) · AFAS (Air and Space Forces) · CGMA (Coast Guard)",v:"Interest-free"},{l:"Legal assistance",s:"Wills, powers of attorney, SCRA letters",v:"Free, base legal office"}]});S.sources.add("print");
  /* --- 4. Questions for finance / counselor --- */
  const ask=[];
  if(!touched.pay||plan.p.mha==="CO046")ask.push("Finance: is my current duty location my permanent duty station for BAH, and are my training orders PCS or TDY?");
  if(pay.noBah)ask.push("Finance: am I receiving partial BAH in government quarters, and when would full BAH start?");
  if(q.stage==="assigned"||q.stage==="orders")ask.push("Finance: does my move count as a first-duty-station move (no DLA without dependents) or station to station?");
  if(debts.length)ask.push("Each lender: please apply the SCRA 6% cap to this pre-service account; here are my orders.");
  if(n(plan.p.state)||!touched.pay)ask.push("Legal office or tax center: does my state of legal residence tax active-duty pay?");
  if(sit==="own"&&planMoveEffective())ask.push("Personal Financial Counselor: sell or rent out the house when we PCS?");
  if(LAST.cards&&plan.cards.length)ask.push("Card issuers: is the annual fee on each account waived under the MLA or SCRA? Please confirm in writing.");
  ask.push("Personal Financial Counselor (free, M&FRC): walk through this plan with me.");
  /* --- page 3: if you're away --- */
  const away=[["Will signed and stored","kept at ________"],["Special power of attorney for whoever handles the bills","expires ________"],["SGLI beneficiaries checked in milConnect","date ________"],["TSP beneficiaries checked (separate from SGLI)","date ________"]];
  if(married||kids)away.push(["DEERS and Family SGLI current for your family","date ________"]);
  if(kids&&(!married||hh.rows.some(x=>x.cat==="spouseMil")))away.push(["Family care plan on file with your unit","date ________"]);
  away.push(["Someone you trust knows where every account is (bank, TSP, cards), with no passwords written down",""],["Every bill on autopay or allotment, or assigned to someone (see Who pays what)",""],["Before a deployment: ask finance about the Savings Deposit Program and combat zone tax rules",""]);
  S.sections.push({type:"checks",title:"If you're away or something happens",page:true,checks:away});
  S.sections.push({type:"bullets",title:"Questions to bring",bullets:ask});
  S.sections.push({type:"notes",title:"Decisions and notes"});
  if(CL&&(CL.rows.length||CL.yearly.length)){S.sections.push({type:"grid",title:"Card credits checklist",page:true,note:"Tick each box once you've used that credit. Credits don't roll over. * = enroll first.",rows:CL.rows,yearly:CL.yearly});S.sources.add("briefing")}
  /* --- details --- */
  const prof=[["Rank",`${r.name} (${r.abbr}), ${g}`],["Years of service",yosLabel(plan.p.yos)],["Duty station",mhaName(plan.p.mha)],["Dependents",plan.p.deps==="1"?"Yes":"No"],["Tax filing status",{single:"Single",mfj:"Married filing jointly",hoh:"Head of household"}[plan.p.filing]]];
  if(sit)prof.push(["Housing situation",SIT_LABEL[sit]+(planMoveEffective()&&sit!=="move"?"; planning a move":"")]);if(q.stage)prof.push(["Next assignment",STAGE_LABEL[q.stage]]);if(plan.p.stateCode)prof.push(["State of legal residence",`${plan.p.stateCode}${n(plan.p.state)?`, about ${plan.p.state}% state tax estimated`:", no state tax on active-duty pay"}`]);else if(n(plan.p.state))prof.push(["State tax rate entered",plan.p.state+"%"]);if(n(plan.p.kids))prof.push(["Children under 17",plan.p.kids]);
  S.sections.push({type:"rows",title:"Profile",rows:prof.map(([a,b])=>({l:a,v:b})),detail:true});
  S.sections.push({type:"rows",title:"Your military pay (monthly)",detail:true,rows:[
    {l:"Basic pay (taxable)",v:pay.base},...(pay.oTax?[{l:"Special or incentive pay (taxable)",v:pay.oTax}]:[]),{l:"BAH (tax-free)",s:pay.noBah?"not paid in government quarters":"",v:pay.bah},{l:"BAS (tax-free)",v:pay.bas},...(pay.oFree?[{l:"Other tax-free allowances",v:pay.oFree}]:[]),
    {l:"Gross compensation",v:pay.gross,total:true},{l:"Federal income tax (est.)",s:`${Math.round(pay.marginal*100)}% bracket, ${FILING_LABEL[plan.p.filing]}${pay.ctc?`, after child tax credit`:""}`,v:-pay.fed},{l:"Social Security + Medicare",s:"on basic pay only",v:-pay.fica},...(pay.state?[{l:"State income tax",v:-pay.state}]:[]),{l:"Total taxes",s:`${fmtPct(pay.gross?pay.taxes/pay.gross:0)} of gross; ${fmt(pay.taxfree)} is tax-free`,v:-pay.taxes,total:true},{l:"SGLI",v:-pay.sgli},{l:`TSP (${pay.tspPct}% ${plan.p.tsptype==="roth"?"Roth":"traditional"})`,v:-pay.tsp},
    {l:hh.useLes?"Take-home (from your LES)":"Estimated take-home",v:hh.primTake,total:true}]});
  if(plan.inc.length){const patt={steady:"steady",var:"varies",temp:"temporary"};S.sections.push({type:"rows",title:"Household income (monthly)",detail:true,rows:[{l:"Your military pay",s:`gross ${fmt(pay.gross)}`,v:hh.primTake},
      ...hh.rows.map(x=>({l:x.label,s:`${x.basis==="est"?"estimated from rank":x.basis==="gross"?`${fmt(x.gross)} before taxes`:"entered as take-home"}, ${patt[x.pattern]}`,v:x.take})),{l:"Household gross",v:hh.hhGross,total:true},{l:"Taxes and deductions",s:`${fmtPct(hh.hhGross?hh.hhTaxes/hh.hhGross:0)} of gross`,v:-hh.hhTaxes},{l:"Household take-home",s:`about ${fmt(hh.hhTake*12,0)} a year`,v:hh.hhTake,total:true}],bullets:$$("#hh-flags .flag").map(e=>e.textContent)});if(hh.rows.some(x=>x.cat==="side"))S.sources.add("side")}
  if(budgetOn){const rows=[{l:"Household take-home",v:bud.income}];BFIELDS.forEach(([gname],i)=>{const ks=activeKeys(i).filter(k=>bv(k));if(bud.tot[i])rows.push({l:gname,s:ks.map(k=>`${BLAB[k]} ${fmt(bv(k))}`).join(", "),v:bud.tot[i]})});
    rows.push({l:"Left each month",v:bud.left,total:true},{l:"Housing share of take-home",v:pct(bud.hsg/(bud.income||1))},{l:"Total saving incl. TSP",v:`${fmt(bud.sav+pay.tsp)} (${pct(bud.savingsRate)} of gross)`},{l:"Debt payments",v:`${fmt(bud.debt)} (${pct(bud.debt/(bud.income||1))} of take-home)`});
    S.sections.push({type:"rows",title:"Monthly budget",detail:true,rows,bullets:$$("#b-flags .flag").map(e=>e.textContent)})}
  if(debts.length||q.d_none){const rows=[{l:"Debts reported",v:q.d_none?"None":debts.map(t=>DEBT_TXT[t][0]).join(", ")}];if(LAST.payoff&&!LAST.payoff.never&&touched.debt)rows.push({l:`Payoff plan: ${fmt(LAST.payoff.B)} at ${LAST.payoff.apr}%`,s:`${fmt(LAST.payoff.P)} a month`,v:`${LAST.payoff.m} months, ${fmt(LAST.payoff.int)} interest`});S.sections.push({type:"rows",title:"Debt",detail:true,rows});if(debts.length)S.sources.add("debt")}
  if(LAST.cur&&LAST.cur.total){const C=LAST.cur;S.sections.push({type:"rows",title:"Current housing",detail:true,rows:[{l:"Situation",v:SIT_LABEL[C.sit]},...C.parts.filter(p=>p[1]).map(([l,v])=>({l,v})),{l:"Total monthly housing cost",v:C.total,total:true},{l:"Share of household take-home",v:pct(C.share)}],bullets:$$("#cur-flags .flag").map(e=>e.textContent)});S.sources.add("housing")}
  if(LAST.sell&&touched.hsell){const s=LAST.sell;S.sections.push({type:"rows",title:"If you move: your current home",detail:true,rows:[...(s.net!=null?[{l:"Estimated cash after a sale",v:s.net}]:[]),...(s.cf!=null?[{l:"Monthly cash flow if rented out",v:s.cf}]:[])],bullets:$$("#sell-flags .flag").map(e=>e.textContent)});S.sources.add("hsell")}
  if(planVis&&touched.hplan){const R=LAST.rent,Cm=LAST.cmp,rows=[{l:"Location",v:mhaName(R.code)},{l:"Your BAH there",v:R.bah}];if(R.low>0)rows.push({l:"Comfortable rent range",s:`set by the ${R.which.toLowerCase()}`,v:`${fmt(Math.floor(R.low*0.85/10)*10)} – ${fmt(Math.floor(R.low/10)*10)}`});
    Cm.cols.forEach(c=>{if(c.name!=="On base"||Cm.cols.length>1)rows.push({l:`${c.name}: full monthly cost`,s:c.name==="Buying"?`principal + interest ${fmt(c.pay)}; taxes, insurance, HOA, upkeep, utilities ${fmt(c.total-c.pay)}`:"",v:c.total})});Cm.cols.forEach(c=>{if(c.up!=null)rows.push({l:`${c.name}: cash up front`,v:c.up})});
    const bl=[];if(q.stage===""||q.stage==="none")bl.push("Provisional: no assignment yet; location used as a placeholder.");if(LAST.fit)bl.push(LAST.fit.line);if(LAST.rb)bl.push(`Over ${LAST.rb.Y} years: ${$("#rb-v").textContent.toLowerCase()} (net cost of owning ${fmt(LAST.rb.at.buy)} vs. renting ${fmt(LAST.rb.at.rent)}).`);$$("#h-flags .flag").forEach(e=>{if(!/Example values/.test(e.textContent))bl.push(e.textContent)});
    S.sections.push({type:"rows",title:"Next home",detail:true,rows,bullets:bl});S.sources.add("housing");S.sources.add("hplan")}
  if(touched.move&&LAST.move.mi){const M=LAST.move;S.sections.push({type:"rows",title:"Moving (PCS) estimate",detail:true,rows:[{l:"Dislocation Allowance",s:M.why,v:M.dla},{l:"Mileage",v:M.malt},{l:"Per diem",v:M.pd},{l:"Estimated reimbursement",v:M.total,total:true}],bullets:["Most moving money is paid after you file your voucher; plan cash for deposits, travel and temporary lodging first."]});S.sources.add("move")}
  if(E&&(touched.efund||q.efund))S.sections.push({type:"rows",title:"Emergency fund",detail:true,rows:[{l:"Essential monthly expenses",v:E.ess},{l:`Target (${E.months} months)`,v:E.target},{l:"Saved so far",v:E.cur},{l:"Still to save",v:E.gap},...(E.add?[{l:"Monthly amount",v:E.add},{l:"Time to target",v:E.gap?`${E.mt} months`:"done"}]:[])]});
  if(touched.tsp||touched.pay||q.retire){const T=LAST.tsp;S.sections.push({type:"rows",title:"Retirement savings (TSP)",detail:true,rows:[{l:"Contribution",v:`${T.pc}% of basic pay (${plan.p.tsptype==="roth"?"Roth":"traditional"})`},{l:`Projected balance in ${T.Y} years`,s:`${T.ret}% return after inflation, today's dollars`,v:T.a.bal},{l:`Cost of waiting ${T.dl} years`,v:-(T.a.bal-T.b.bal)}]});S.sources.add("wealth")}
  if(touched.roth&&LAST.roth&&LAST.roth.mo){const R=LAST.roth;S.sections.push({type:"rows",title:"Roth IRA",detail:true,rows:[{l:"Contribution",v:`${fmt(R.mo)} a month${R.people>1?` (${fmt(R.per)} each, two accounts)`:""}`},{l:`Projected balance in ${R.Y} years`,s:`${R.ret}% return after inflation, today's dollars`,v:R.a.bal},{l:"Of that, money you put in",s:"can be withdrawn any time, tax- and penalty-free",v:R.a.own+n(plan.r.bal)},{l:`Cost of waiting ${R.dl} years`,v:-(R.a.bal-R.b.bal)},{l:"Income check (estimated modified AGI)",s:fmt(R.magi,0),v:{full:"Full contribution allowed",part:"Reduced (phase-out)",none:"Over the limit"}[R.elig]},...(R.rate?[{l:"Saver's Credit, if eligible",v:`${R.rate}% of up to $2,000 each`}]:[])]});S.sources.add("wealth")}
  if(touched.outlook&&LAST.outlook){const O=LAST.outlook,pick=[0,Math.min(5,O.H),Math.min(10,O.H),O.H].filter((v,i,a)=>a.indexOf(v)===i);
    S.sections.push({type:"rows",title:"Pay outlook",detail:true,rows:[...pick.map(i=>{const r=O.rows[i];return {l:`${r.year}: ${r.g}, ${yosLabel(Math.floor(r.yos))}`,s:`basic ${fmt(r.base)} + BAH ${fmt(r.bah)} + BAS ${fmt(r.bas)}`,v:r.take}}),...O.ms.map(m=>({l:m.l,v:m.v}))],bullets:[`${n(O.raise)?O.raise+"% annual raises assumed":"In today's dollars"}; promotion timing is a planning estimate.`]})}
  const ins=[];ins.push(pay.sgliAmt?`SGLI life insurance: ${fmt(pay.sgliAmt*1000)} for ${fmt(pay.sgli)}/month. Keep beneficiaries current in milConnect.`:"SGLI declined: no military life insurance in place.");
  if(sit==="own")ins.push(plan.h.escrow==="yes"?"Homeowners insurance is paid through your mortgage escrow; review coverage and the flood zone each year.":bv("homeins")?`Homeowners insurance: ${fmt(bv("homeins"))}/month. Review coverage and the flood zone each year.`:"Homeowners insurance not entered; your lender requires it.");
  else if(bv("homeins"))ins.push(`Renters insurance budgeted at ${fmt(bv("homeins"))}/month.`);else if(sit&&sit!=="family")ins.push("No renters insurance entered. A landlord's policy doesn't cover your belongings or liability.");
  if(LAST.cmp&&LAST.cmp.B&&planVis)ins.push(has(plan.h.hins)?`Homeowners insurance quote for a purchase: ${fmt(n(plan.h.hins))}/year; check the flood zone.`:"Get a homeowners insurance quote and check the flood zone before making an offer.");
  if(bv("carpay")||bv("autoins"))ins.push(bv("autoins")?`Auto insurance budgeted at ${fmt(bv("autoins"))}/month; update your garaging address when you move.`:"Add auto insurance to your budget.");
  S.sections.push({type:"bullets",title:"Insurance",detail:true,bullets:ins});
  if(LAST.cards&&plan.cards.length){const C=LAST.cards;S.sections.push({type:"rows",title:"Card benefits left on the table",detail:true,rows:[{l:"Cards",v:C.names.join(", ")},...C.key.map(k=>({l:k.label,s:`${k.n} card${k.n>1?"s":""}`,v:k.year})),{l:"Food and shopping money, average per month",s:"Uber Eats, Resy, dining, lululemon",v:C.food/12},{l:"Food, shopping and travel, average per month",v:C.month,total:true},{l:"All credits per year",v:C.year},{l:"Annual fees"+(C.waived?" (MLA waiver assumed)":""),v:-C.fees},...(C.certs.length?[{l:"Free nights and companion tickets",s:[...new Set(C.certs.map(c=>c.card))].join(", "),v:[C.ck.night?`${C.ck.night} free night${C.ck.night>1?"s":""}`:"",C.ck.companion?`${C.ck.companion} companion ticket${C.ck.companion>1?"s":""}`:""].filter(Boolean).join(" + ")+" a year"}]:[])],bullets:["Credits reset on their schedule and don't roll over; they only save money on things you'd buy anyway.","Rewards never justify carrying a balance. Waivers end with active duty."]});S.sources.add("briefing")}
  S.assumptions=["Estimates using 2026 pay, allowance and tax rates. Your LES, orders and finance office are authoritative.",
    "Federal tax is estimated as 2026 annual liability over 12 months; withholding differs. Tax on other household income is estimated on the combined household with your filing status; state tax on it is not.",
    "BAH and BAS are tax-free and shown separately from taxable pay. Income entered as take-home is not taxed again.",
    ...((LAST.cur&&LAST.cur.total)||planVis?["Housing costs use the amounts and quotes you entered; insurance prices vary. Growth rates are assumptions, not forecasts."]:[]),
    ...(touched.move?["Moving estimates use 2026 DLA, $0.235/mile and FY2027 standard per diem; temporary lodging, household goods and PPM are not included."]:[]),
    "Generated in your browser and never stored or transmitted. Not an official U.S. Space Force, Department of the Air Force or DoD publication, and not financial, tax or legal advice."];
  const ORD={"At a glance":0,"Do these next":1,"Key dates":2,"Free help":3,"Monthly money map":4,"Who pays what":5};
  S.sections=[...S.sections.filter(x=>x.title in ORD).sort((a,b)=>ORD[a.title]-ORD[b.title]),...S.sections.filter(x=>!(x.title in ORD))];
  S.sourceList=SOURCES.filter(s=>S.sources.has(s[6])&&s[5]).map(s=>[s[0],s[2],s[5].replace(/^https?:\/\/(www\.)?/,"")]);
  return S;
}
const OWNER_LABEL={me:"Me",spouse:"Spouse",other:"Other"},PER_N={m:12,q:4,s:2};
function cardChecklist(){
  const seen={},rows=[],yearly=[];
  plan.cards.forEach(h=>{const d=cardDef(h),base=d.benFrom||d.id,who=OWNER_LABEL[h.owner]||"Me",card=shortName(h);
    d.ben.forEach(b=>{if(b.cert){const same=yearly.find(r=>r.card===card&&r.credit===b.name);if(same){if(!same.whos.includes(who))same.whos.push(who)}else yearly.push({card,whos:[who],credit:b.name,per:"a",amt:b.cert==="night"?"1 free night":"1 companion ticket"});return}
      if(!b.quant)return;if(b.grp&&PERSON_ONCE.has(b.grp)){const k=b.grp+":"+h.owner;if(seen[k])return;seen[k]=true}
      const credit=b.name+(b.dec?` (${money(perAmt(b)+b.dec)} in Dec)`:"")+(b.enroll?" *":""),list=PER_N[b.per]?rows:yearly,same=list.find(r=>r.card===card&&r.credit===credit);
      if(same){if(!same.whos.includes(who))same.whos.push(who);return}
      list.push({card,whos:[who],credit,per:b.per,amt:PER_N[b.per]?money(perAmt(b)):b.per==="y4"?`${fmt(b.amt)} every 4 years`:`${fmt(b.amt)} a year`})})});
  [...rows,...yearly].forEach(r=>{r.n=r.whos.length;r.who=r.n>1?(r.whos.join()==="Me,Spouse"?"Both":r.whos.join(", ")):r.whos[0]});
  const o={m:0,q:1,s:2};rows.sort((a,b)=>o[a.per]-o[b.per]);
  return {rows,yearly};
}
const MONTHS="JFMAMJJASOND".split(""),PER_WORD={m:"a month",q:"a quarter",s:"each half-year"};
const val=v=>typeof v==="number"?fmt(v,0):v;
const CKB={on:"☑",off:"☐"};
function renderSummary(){
  const doc=$("#doc");
  if(!anyTouched()){doc.innerHTML=`<h2>Financial Plan Summary</h2><p class="meta">Nothing entered yet</p><h3>Start your plan</h3><p class="empty">Your summary fills in as you use the tools. Start with <a href="#pay">your income</a>, then your <a href="#budget">budget</a> and <a href="#housing">housing</a>.</p>`;return}
  const S=buildSummary();let h=`<h2>${S.title}</h2><p class="meta">${esc(S.meta)}</p>`;
  const rowsHtml=rows=>`<table>${rows.map(r=>r.h?`<tr class="h"><td colspan="2">${esc(r.h)}</td></tr>`:`<tr${r.total?' class="total"':""}><td>${esc(r.l)}${r.s?`<small>${esc(r.s)}</small>`:""}</td><td class="${typeof r.v==="number"?"n":"t"}">${esc(val(r.v))}</td></tr>`).join("")}</table>`;
  let detailOpen=false;
  S.sections.forEach(sec=>{
    if(sec.detail&&!detailOpen){detailOpen=true;h+=`<div class="doc-divider">The details behind the numbers</div>`}
    const open=`<section${sec.page?' class="pg"':""}><h3>${sec.title}</h3>${sec.note?`<p class="fine">${esc(sec.note)}</p>`:""}`;
    if(sec.type==="dates"){h+=`${open}<table class="dates">${sec.dates.map(([w,t])=>`<tr><td class="when">${esc(w)}</td><td class="t">${esc(t)}</td></tr>`).join("")}</table></section>`;return}
    if(sec.type==="bills"){h+=`${open}<div class="wide"><table class="bills"><thead><tr><th>Bill</th><th class="n">Amount</th><th>Due day</th><th>Paid by</th><th>How: auto, allotment or by hand</th><th>Last 4</th></tr></thead><tbody>${sec.bills.map(b=>`<tr><td>${esc(b.l)}</td><td class="n">${b.v===""?"":esc(fmt(b.v))}</td><td></td><td></td><td></td><td></td></tr>`).join("")}</tbody></table></div></section>`;return}
    if(sec.type==="checks"){h+=`${open}<table class="todo">${sec.checks.map(([t,f])=>`<tr><td class="ck">${CKB.off}</td><td>${esc(t)}</td><td class="by">${esc(f)}</td></tr>`).join("")}</table></section>`;return}
    if(sec.type==="grid"){h+=`${open}${sec.rows.length?`<div class="wide"><table class="cgrid"><thead><tr><th>Card</th><th>Credit</th><th>Who</th><th class="n">Each</th>${MONTHS.map(m=>`<th class="m">${m}</th>`).join("")}</tr></thead><tbody>${sec.rows.map((r,i,a)=>`${!i||a[i-1].per!==r.per?`<tr class="h"><td colspan="16">${({m:"Monthly",q:"Quarterly",s:"Every 6 months"})[r.per]}</td></tr>`:""}<tr><td>${esc(r.card)}</td><td>${esc(r.credit)}</td><td>${esc(r.who)}</td><td class="n">${esc(r.amt)}</td>${r.per==="m"?MONTHS.map(()=>`<td class="m">${'<i class="bx"></i>'.repeat(r.n)}</td>`).join(""):Array.from({length:PER_N[r.per]},()=>`<td class="m span" colspan="${12/PER_N[r.per]}">${'<i class="bx"></i>'.repeat(r.n)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`:""}${sec.yearly.length?`<p class="sub">Once a year (by calendar year or card anniversary; check your statement)</p><table class="yl">${sec.yearly.map(r=>`<tr><td class="ck">${'<i class="bx"></i>'.repeat(r.n)}</td><td>${esc(r.card)}: ${esc(r.credit)} <small>· ${esc(r.who)}</small></td><td class="n">${esc(r.amt)}</td></tr>`).join("")}</table>`:""}</section>`;return}
    if(sec.cols){h+=`${open}<div class="help">${sec.rows.map(r=>`<div><b>${esc(r.l)}</b><span class="hv">${esc(val(r.v))}</span><small>${esc(r.s||"")}</small></div>`).join("")}</div></section>`;return}
    if(sec.type==="glance"){h+=`<section><h3>${sec.title}</h3>${sec.note?`<p class="fine">${esc(sec.note)}</p>`:""}<div class="glance">${sec.tiles.map(t=>`<div class="tile"><span class="tk">${esc(t.l)}</span><span class="tv">${esc(val(t.v))}</span><span class="ts">${esc(t.s)}</span></div>`).join("")}</div></section>`;return}
    if(sec.type==="steps"){h+=`<section><h3>${sec.title}</h3><p class="fine">In priority order. Write who's doing each one and by when.</p><table class="todo">${sec.steps.map((s,i)=>`<tr><td class="ck">${i+1}.</td><td>${esc(s.t)}</td><td class="by">who ______ by ______</td></tr>`).join("")}</table></section>`;return}
    if(sec.type==="notes"){h+=`<section><h3>${sec.title}</h3><div class="notes"><div></div><div></div><div></div></div></section>`;return}
    if(sec.type==="bullets"){if(!sec.bullets.length)return;h+=`<section><h3>${sec.title}</h3><ul>${sec.bullets.map(b=>`<li>${esc(b)}</li>`).join("")}</ul></section>`;return}
    if(!sec.rows.length&&!(sec.bullets||[]).length)return;
    h+=`${open}${sec.rows.length?rowsHtml(sec.rows):""}${sec.after?`<p class="sub">${esc(sec.after.title)}</p>${rowsHtml(sec.after.rows)}`:""}${sec.bullets&&sec.bullets.length?`<ul>${sec.bullets.map(b=>`<li>${esc(b)}</li>`).join("")}</ul>`:""}</section>`});
  h+=`<section><h3>Assumptions and caveats</h3><ul class="fine">${S.assumptions.map(a=>`<li>${esc(a)}</li>`).join("")}</ul></section>`;
  h+=`<section><h3>Sources</h3><ul class="fine">${S.sourceList.map(([a,b,u])=>`<li>${esc(a)} (${esc(b)}): ${esc(u)}</li>`).join("")}</ul></section>`;
  doc.innerHTML=h;
}
function summaryText(){
  const S=buildSummary();let t=`${S.title}\n${S.meta}\n`;
  const rowsTxt=rows=>rows.map(r=>r.h?`  ${r.h}\n`:`  ${r.l}: ${val(r.v)}${r.s?` (${r.s})`:""}\n`).join("");
  S.sections.forEach(s=>{t+=`\n${s.title.toUpperCase()}\n`;if(s.note)t+=s.note+"\n";
    if(s.type==="glance")t+=s.tiles.map(x=>`  ${x.l}: ${val(x.v)}${x.s?` (${x.s})`:""}\n`).join("");
    else if(s.type==="steps")t+=s.steps.map((x,i)=>`  ${i+1}. ${x.t}  who ______ by ______\n`).join("");
    else if(s.type==="dates")t+=s.dates.map(([w,x])=>`  ${w}: ${x}\n`).join("");
    else if(s.type==="bills")t+=s.bills.filter(b=>b.l).map(b=>`  ${b.l}${b.v===""?"":` ${fmt(b.v)}`}: due ____, paid by ______, how ______\n`).join("");
    else if(s.type==="checks")t+=s.checks.map(([x,f])=>`  [ ] ${x}${f?`  ${f}`:""}\n`).join("");
    else if(s.type==="grid"){["m","q","s"].forEach(p=>{const r=s.rows.filter(x=>x.per===p);if(r.length)t+=`  ${({m:"Monthly",q:"Quarterly (Jan, Apr, Jul, Oct)",s:"Twice a year (Jan, Jul)"})[p]}\n`+r.map(x=>`    ${"[ ]".repeat(x.n)} ${x.card}: ${x.credit}, ${x.amt} ${PER_WORD[p]} (${x.who})\n`).join("")});if(s.yearly.length)t+="  Once a year\n"+s.yearly.map(x=>`    ${"[ ]".repeat(x.n)} ${x.card}: ${x.credit}, ${x.amt} (${x.who})\n`).join("")}
    else if(s.type==="notes")t+="  ______________________________\n  ______________________________\n";
    else{if(s.rows)t+=rowsTxt(s.rows);if(s.after)t+=`  ${s.after.title}\n`+rowsTxt(s.after.rows);(s.bullets||[]).forEach(b=>t+=`  - ${b}\n`)}});
  t+=`\nASSUMPTIONS\n`+S.assumptions.map(a=>`  - ${a}`).join("\n")+`\n\nSOURCES\n`+S.sourceList.map(([a,b,u])=>`  - ${a} (${b}): ${u}`).join("\n")+"\n";
  return t;
}
function summaryHtmlFile(){
  renderSummary();
  const css=`body{font:15px/1.5 -apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#111;max-width:760px;margin:32px auto;padding:0 20px}h2{font-size:24px;margin:0}h3{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#1d4f91;border-bottom:1.5px solid #c9d5e6;padding-bottom:4px;margin:22px 0 6px;break-after:avoid}.meta,.fine{color:#4b5563;font-size:12.5px}table{width:100%;border-collapse:collapse}td{padding:5px 0;border-bottom:1px solid #e3e8f0;vertical-align:top}td:last-child{text-align:right;white-space:nowrap;padding-left:12px;font-variant-numeric:tabular-nums}tr{break-inside:avoid}td.t{white-space:normal;overflow-wrap:anywhere}tr.total td{font-weight:700;border-top:1.5px solid #111;border-bottom:0}tr.h td,tr.h td:last-child{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#4b5563;border-bottom:0;padding-top:12px;text-align:left}small{display:block;color:#6b7280;font-size:12px}ul{padding-left:1.2em}.glance{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.tile{border:1px solid #c9d5e6;border-radius:6px;padding:8px 10px;display:flex;flex-direction:column}.tk{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#4b5563}.tv{font-size:20px;font-weight:700}.ts{font-size:11.5px;color:#4b5563}table.todo td{border-bottom:1px solid #e3e8f0}table.todo td.ck{width:22px;font-size:18px;padding-right:6px}table.todo td.by{text-align:right;color:#6b7280;white-space:nowrap;font-size:12.5px;width:1%}table.todo td:nth-child(2){white-space:normal;text-align:left}.notes div{height:26px;border-bottom:1px solid #9ca3af}.sub{font-weight:600;margin:10px 0 2px;font-size:13px}.doc-divider{margin:26px 0 4px;padding-top:14px;border-top:2px dashed #c9d5e6;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#4b5563}.tip{background:#eef4fb;padding:10px 14px;border-radius:6px;font-size:13px}section.pg{margin-top:26px;padding-top:4px;border-top:2px dashed #c9d5e6}table.dates td.when{width:150px;font-weight:600;white-space:normal;text-align:left;padding-right:12px}table.dates td.t{text-align:left}.wide{overflow-x:auto}table.bills th,table.cgrid th{font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:#4b5563;text-align:left;font-weight:600;padding:4px 6px 4px 0;border-bottom:1.5px solid #9ca3af}table.bills td{height:26px;border-bottom:1px solid #9ca3af;text-align:left;padding-right:6px}table.bills td.n,table.bills th.n{text-align:right}table.cgrid{font-size:12.5px}table.cgrid td{text-align:left;padding:4px 6px 4px 0;white-space:normal}table.cgrid td.n,table.cgrid th.n{text-align:right;white-space:nowrap}table.cgrid .m{text-align:center;width:18px;padding:4px 0;font-size:15px;color:#4b5563}table.cgrid td.span{border-left:1px solid #e3e8f0;border-right:1px solid #e3e8f0}.bx{display:inline-block;width:10px;height:10px;border:1px solid #111;border-radius:2px;margin:0 1px;vertical-align:middle}table.cgrid tr.h td{text-align:left}table.cgrid td.m{white-space:nowrap;padding:4px 2px}table.cgrid td.m .bx{width:8px;height:8px;margin:0 .5px}table.yl td{padding:3px 0;text-align:left;vertical-align:middle}table.yl td.ck{width:1%;white-space:nowrap;padding-right:8px}table.yl td.n{text-align:right;white-space:nowrap}table.yl small{display:inline}table.bills th{padding-right:10px}.help{display:grid;grid-template-columns:1fr 1fr;gap:10px 20px}.help div{display:flex;flex-direction:column;border-bottom:1px solid #e3e8f0;padding-bottom:6px}.help .hv{font-variant-numeric:tabular-nums}@media print{.tip{display:none}body{margin:0}.doc-divider,section.pg{break-before:page;border-top:0;margin-top:0}}a{color:#111}`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Financial Plan Summary</title><style>${css}</style></head><body><p class="tip">To save as PDF, use your browser's Print command and choose "Save as PDF".</p>${$("#doc").innerHTML}</body></html>`;
}
function pdfSafe(s){return String(s).replace(/−/g,"-").replace(/→/g,"->").replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/≥/g,">=").replace(/…/g,"...").replace(/–/g,"-").replace(/·/g,"-")}
function loadJsPdf(){
  if(window.jspdf)return Promise.resolve(window.jspdf.jsPDF);
  return new Promise((res,rej)=>{const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";s.integrity="sha512-qZvrmS2ekKPF2mSznTQsxqPgnpkI4DNTlrdUmTzrDgektczlKNRRhy5X5AAOnx5S09ydFYWWNSfcEqDTTHgtNA==";s.crossOrigin="anonymous";s.referrerPolicy="no-referrer";s.onload=()=>window.jspdf?res(window.jspdf.jsPDF):rej(new Error("load"));s.onerror=()=>rej(new Error("load"));document.head.appendChild(s)});
}
async function buildPdf(){
  const jsPDF=await loadJsPdf();const S=buildSummary();const d=new jsPDF({unit:"pt",format:"letter"});
  const W=d.internal.pageSize.getWidth(),H=d.internal.pageSize.getHeight(),M=54,CW=W-2*M;let y=M;
  const need=h=>{if(y+h>H-M){d.addPage();y=M}};
  d.setFont("helvetica","bold");d.setFontSize(19);d.text(pdfSafe(S.title),M,y);y+=18;
  d.setFont("helvetica","normal");d.setFontSize(9.5);d.setTextColor(80);d.text(pdfSafe(S.meta),M,y);y+=10;d.setTextColor(0);
  const head=t=>{need(80);y+=20;d.setFont("helvetica","bold");d.setFontSize(9.5);d.setTextColor(29,79,145);d.text(pdfSafe(t.toUpperCase()),M,y);y+=5;d.setDrawColor(150);d.setLineWidth(.8);d.line(M,y,W-M,y);y+=14;d.setTextColor(0)};
  const para=(t,size=9.5,indent=0,bullet=false,color=0)=>{d.setFont("helvetica","normal");d.setFontSize(size);d.setTextColor(color);const lines=d.splitTextToSize(pdfSafe(t),CW-indent-(bullet?10:0));
    lines.forEach((ln,i)=>{need(size+4);if(bullet&&i===0)d.text("•",M+indent,y);d.text(ln,M+indent+(bullet?10:0),y);y+=size+3.5});d.setTextColor(0)};
  const row=r=>{if(r.h){need(24);y+=6;d.setFont("helvetica","bold");d.setFontSize(8);d.setTextColor(90);d.text(pdfSafe(r.h.toUpperCase()),M,y);d.setTextColor(0);y+=13;return}
    const v=pdfSafe(val(r.v));d.setFontSize(10);d.setFont("helvetica",r.total?"bold":"normal");const vw=d.getTextWidth(v);
    const ll=d.splitTextToSize(pdfSafe(r.l),CW-vw-16);const sl=r.s?(d.setFontSize(8),d.splitTextToSize(pdfSafe(r.s),CW-vw-16)):[];
    const h=ll.length*13+sl.length*10+6;need(h);
    if(r.total){d.setDrawColor(0);d.setLineWidth(.9);d.line(M,y-10,W-M,y-10)}
    d.setFontSize(10);d.setFont("helvetica",r.total?"bold":"normal");ll.forEach((t,i)=>d.text(t,M,y+i*13));d.text(v,W-M,y,{align:"right"});
    let yy=y+ll.length*13;if(sl.length){d.setFontSize(8);d.setTextColor(100);d.setFont("helvetica","normal");sl.forEach((t,i)=>d.text(t,M,yy-3+i*10));d.setTextColor(0);yy+=sl.length*10}
    y=yy+3;if(!r.total){d.setDrawColor(225);d.setLineWidth(.5);d.line(M,y-9,W-M,y-9)}};
  let detailOpen=false;
  S.sections.forEach(s=>{
    if(s.detail&&!detailOpen){detailOpen=true;d.addPage();y=M;d.setFont("helvetica","bold");d.setFontSize(9);d.setTextColor(90);d.text("THE DETAILS BEHIND THE NUMBERS",M,y);d.setTextColor(0);y+=4}
    if(s.page&&!s.detail){d.addPage();y=M-20}
    const box=(x,yy,w,h)=>{d.setDrawColor(90);d.setLineWidth(.6);d.rect(x,yy,w,h)};
    if(s.type==="dates"){head(s.title);s.dates.forEach(([w,t])=>{d.setFontSize(9.5);const lines=d.splitTextToSize(pdfSafe(t),CW-130);need(lines.length*12.5+6);d.setFont("helvetica","bold");d.text(d.splitTextToSize(pdfSafe(w),118),M,y);d.setFont("helvetica","normal");lines.forEach((ln,i)=>d.text(ln,M+130,y+i*12.5));y+=Math.max(lines.length,d.splitTextToSize(pdfSafe(w),118).length)*12.5+5;d.setDrawColor(225);d.setLineWidth(.5);d.line(M,y-9,W-M,y-9)});return}
    if(s.type==="bills"){head(s.title);if(s.note)para(s.note,8.5,0,false,90);const cols=[["Bill",0],["Amount",150],["Due day",215],["Paid by",270],["How: auto, allotment, by hand",340],["Last 4",CW-45]];need(30);d.setFont("helvetica","bold");d.setFontSize(8);d.setTextColor(90);cols.forEach(([t,x])=>d.text(t,M+x,y));d.setTextColor(0);y+=6;d.setDrawColor(150);d.line(M,y,W-M,y);y+=14;
      s.bills.forEach(b=>{need(22);d.setFont("helvetica","normal");d.setFontSize(10);if(b.l)d.text(d.splitTextToSize(pdfSafe(b.l),140)[0],M,y);if(b.v!=="")d.text(pdfSafe(fmt(b.v)),M+200,y,{align:"right"});y+=8;d.setDrawColor(200);d.setLineWidth(.5);d.line(M,y,W-M,y);y+=14});return}
    if(s.type==="checks"){head(s.title);s.checks.forEach(([t,f])=>{d.setFontSize(10);d.setFont("helvetica","normal");const fw=f?d.getTextWidth(f)+12:0;const lines=d.splitTextToSize(pdfSafe(t),CW-20-fw);need(lines.length*13+8);box(M,y-8.5,9,9);lines.forEach((ln,i)=>d.text(ln,M+17,y+i*13));if(f){d.setFontSize(9);d.setTextColor(110);d.text(pdfSafe(f),W-M,y,{align:"right"});d.setTextColor(0)}y+=lines.length*13+7});return}
    if(s.cols){head(s.title);const cw=CW/2;for(let i=0;i<s.rows.length;i+=2){need(44);let hm=0;[0,1].forEach(j=>{const r=s.rows[i+j];if(!r)return;const x=M+j*cw;d.setFont("helvetica","bold");d.setFontSize(9.5);d.text(pdfSafe(r.l),x,y);d.setFont("helvetica","normal");d.text(pdfSafe(val(r.v)),x,y+12);d.setFontSize(8);d.setTextColor(100);const sl=d.splitTextToSize(pdfSafe(r.s||""),cw-16);sl.forEach((t,k)=>d.text(t,x,y+22+k*9.5));d.setTextColor(0);hm=Math.max(hm,22+sl.length*9.5)});y+=hm+6}return}
    if(s.type==="grid"){head(s.title);if(s.note)para(s.note,8.5,0,false,90);
      if(s.rows.length){const mx=M+CW-12*17,c=[M,M+86,M+232,mx-8];const hdr=()=>{d.setFont("helvetica","bold");d.setFontSize(7.5);d.setTextColor(90);d.text("CARD",c[0],y);d.text("CREDIT",c[1],y);d.text("WHO",c[2],y);d.text("EACH",c[3],y,{align:"right"});MONTHS.forEach((m,i)=>d.text(m,mx+i*17+8.5,y,{align:"center"}));d.setTextColor(0);y+=10};need(40);hdr();
        s.rows.forEach(r=>{d.setFont("helvetica","normal");d.setFontSize(8.5);const cl=d.splitTextToSize(pdfSafe(r.credit),c[2]-c[1]-8);const h=Math.max(16,cl.length*10+6);if(y+h>H-M){d.addPage();y=M;hdr()}
          d.text(d.splitTextToSize(pdfSafe(r.card),88)[0],c[0],y+3);cl.forEach((ln,i)=>d.text(ln,c[1],y+3+i*10));d.text(pdfSafe(r.who),c[2],y+3);d.text(pdfSafe(r.amt),c[3],y+3,{align:"right"});
          const span=12/PER_N[r.per],bw=r.n>1?6.5:11;for(let k=0;k<PER_N[r.per];k++){const cx=mx+k*span*17+span*17/2;for(let j=0;j<r.n;j++)box(cx-(r.n*bw+(r.n-1)*1.5)/2+j*(bw+1.5),y-5,bw,bw>7?11:9)}
          y+=h;d.setDrawColor(230);d.setLineWidth(.4);d.line(M,y-8,W-M,y-8)})}
      if(s.yearly.length){need(30);y+=6;d.setFont("helvetica","bold");d.setFontSize(9.5);d.text("Once a year (by calendar year or card anniversary; check your statement)",M,y);y+=14;
        s.yearly.forEach(r=>{d.setFont("helvetica","normal");d.setFontSize(9.5);const t=`${r.card}: ${r.credit} (${r.who})`;const lines=d.splitTextToSize(pdfSafe(t),CW-130);need(lines.length*12+6);for(let j=0;j<r.n;j++)box(M+j*11,y-8,9,9);lines.forEach((ln,i)=>d.text(ln,M+17+(r.n-1)*11,y+i*12));d.setTextColor(90);d.text(pdfSafe(r.amt),W-M,y,{align:"right"});d.setTextColor(0);y+=lines.length*12+5})}
      return}
    if(s.type==="glance"){head(s.title);if(s.note)para(s.note,8.5,0,false,90);const cw=CW/3;need(3*60);for(let i=0;i<s.tiles.length;i++){const t=s.tiles[i],cx=M+(i%3)*cw,cy=y+Math.floor(i/3)*58;d.setDrawColor(200);d.setLineWidth(.6);d.roundedRect(cx+2,cy,cw-6,50,4,4);d.setFontSize(7.5);d.setTextColor(90);d.text(pdfSafe(t.l.toUpperCase()),cx+10,cy+13);d.setFontSize(15);d.setFont("helvetica","bold");d.setTextColor(0);d.text(pdfSafe(val(t.v)),cx+10,cy+31);d.setFont("helvetica","normal");d.setFontSize(7.5);d.setTextColor(90);d.text(d.splitTextToSize(pdfSafe(t.s),cw-20)[0]||"",cx+10,cy+43);d.setTextColor(0)}y+=2*58+6;return}
    if(s.type==="steps"){head(s.title);para("In priority order. Write who's doing each one and by when.",8.5,0,false,90);s.steps.forEach((st,si)=>{d.setFontSize(10);d.setFont("helvetica","normal");const lines=d.splitTextToSize(pdfSafe(st.t),CW-150);need(lines.length*13+6);d.text(`${si+1}.`,M,y);lines.forEach((ln,i)=>d.text(ln,M+16,y+i*13));d.setFontSize(8.5);d.setTextColor(110);d.text("who ______ by ______",W-M,y,{align:"right"});d.setTextColor(0);y+=lines.length*13+5;d.setDrawColor(225);d.setLineWidth(.5);d.line(M,y-9,W-M,y-9)});return}
    if(s.type==="notes"){head(s.title);for(let i=0;i<3;i++){need(22);d.setDrawColor(160);d.setLineWidth(.5);d.line(M,y+8,W-M,y+8);y+=22}return}
    if(s.type==="bullets"){if(!s.bullets.length)return;head(s.title);s.bullets.forEach(b=>para(b,9.5,0,true));return}
    if(!s.rows.length&&!(s.bullets||[]).length)return;head(s.title);if(s.note)para(s.note,8.5,0,false,90);s.rows.forEach(row);
    if(s.after){need(30);y+=8;d.setFont("helvetica","bold");d.setFontSize(9.5);d.text(pdfSafe(s.after.title),M,y);y+=12;s.after.rows.forEach(row)}
    (s.bullets||[]).forEach(b=>para(b,9.5,0,true))});
  head("Assumptions and caveats");S.assumptions.forEach(a=>para(a,8.5,0,true,60));
  head("Sources");S.sourceList.forEach(([a,b,u])=>para(`${a} (${b}): ${u}`,8,0,true,60));
  const N=d.getNumberOfPages();for(let i=1;i<=N;i++){d.setPage(i);d.setFontSize(8);d.setTextColor(120);d.text("Launch Ready Finance - generated in your browser; not stored or transmitted",M,H-28);d.text(`Page ${i} of ${N}`,W-M,H-28,{align:"right"})}
  return d;
}

/* ===== save / print / copy / clear ===== */
let DL=null;
function updateSaveButtons(){const ok=anyTouched();$("#btnPdf").disabled=$("#btnHtml").disabled=$("#btnPrint").disabled=$("#btnCopy").disabled=!ok}
function setEnv(downloads){DL=downloads;$("#btnPdf").hidden=$("#btnHtml").hidden=!DL;$("#btnPrint").hidden=!!DL}
function msg(t){$("#saveMsg").textContent=t}
function today(){const d=new Date(),p=x=>String(x).padStart(2,"0");return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`} // the user's local date, not UTC
let SAVING=false; // one save at a time, held 1 s after finishing, so a double-click or double-tap saves one file
async function savePdf(){
  if(SAVING)return;SAVING=true;
  msg("Building your PDF in this browser…");
  try{const d=await buildPdf();await DL.save({filename:`financial-plan-summary-${today()}.pdf`,data:d.output("arraybuffer")});msg("Saved. Your plan still exists only in this tab.")}
  catch(e){if(e&&e.code==="declined")msg("Download canceled.");else if(e&&e.message==="load")msg("The PDF library couldn't load. Use “Download printable page” and print it to PDF instead.");else msg("The download didn't complete. Try “Download printable page” or “Copy as text”.")}
  finally{setTimeout(()=>{SAVING=false},1000)}
}
async function saveHtml(){
  if(SAVING)return;SAVING=true;
  try{await DL.save({filename:`financial-plan-summary-${today()}.html`,data:summaryHtmlFile()});msg("Saved. Open the file and print it, or choose Save as PDF.")}
  catch(e){msg(e&&e.code==="declined"?"Download canceled.":"The download didn't complete. Try “Copy as text”.")}
  finally{setTimeout(()=>{SAVING=false},1000)}
}
function copyText(){
  const t=summaryText();
  const fallback=()=>{let ta=$("#copyBox");if(!ta){ta=document.createElement("textarea");ta.id="copyBox";ta.rows=8;ta.style.cssText="width:100%;margin-top:8px;background:var(--bg-2);color:var(--ink);border:1px solid var(--line-2);border-radius:8px;padding:10px;font:12px var(--f-mono)";ta.setAttribute("aria-label","Summary text");$("#saveActions").after(ta)}ta.value=t;ta.focus();ta.select();msg("Select-all and copy the text below.")};
  try{navigator.clipboard.writeText(t).then(()=>msg("Copied. Paste it into a note or document you keep."),fallback)}catch(e){fallback()}
}
function clearPlan(){
  plan=clone(DEF);touched={};checks={};LAST={};const ta=$("#copyBox");if(ta)ta.remove();
  cardSeq=0;fillYos();applyState();syncInputs();renderIncome();renderLists();renderAdaptive();renderCards();renderPromoFields();recalc();renderSummary();msg("Your plan has been erased from this tab.");
}

/* =====================================================================
   NAV, TOOLTIPS, SKY, ORBIT
   ===================================================================== */
const PAGES=$$("[data-page]").map(s=>s.dataset.page);
function route(){
  let id=(location.hash||"#home").slice(1);if(!PAGES.includes(id))id="home";
  $$("[data-page]").forEach(s=>s.hidden=s.dataset.page!==id);
  $$(".nav a").forEach(a=>a.getAttribute("href")==="#"+id?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
  $("#nav").classList.remove("open");$("#menuBtn").setAttribute("aria-expanded","false");hideTip();
  if(id==="summary")renderSummary();
  window.scrollTo(0,0);
  const h=$(`[data-page="${id}"] h1`);if(h&&location.hash){h.setAttribute("tabindex","-1");h.style.outline="none";h.focus({preventScroll:true})}
  orbit.setActive(id==="home");
}
let tipFor=null;
function showTip(btn){const k=btn.dataset.term,T=TERMS[k];if(!T)return;const tip=$("#tip");tip.innerHTML=`<b>${k} · ${esc(T[0])}</b>${esc(T[1])}`;tip.hidden=false;
  const r=btn.getBoundingClientRect(),mr=$("#main").getBoundingClientRect();const w=Math.min(300,window.innerWidth-32);tip.style.maxWidth=w+"px";
  let left=r.left-mr.left;left=Math.min(left,window.innerWidth-mr.left-w-16);left=Math.max(16-mr.left,left);tip.style.left=left+"px";tip.style.top=(r.bottom-mr.top+8)+"px";tipFor=btn;btn.setAttribute("aria-describedby","tip")}
function hideTip(){$("#tip").hidden=true;if(tipFor)tipFor.removeAttribute("aria-describedby");tipFor=null}
function initTips(){
  $$(".term").forEach(b=>{b.type="button";b.addEventListener("mouseenter",()=>showTip(b));b.addEventListener("mouseleave",hideTip);b.addEventListener("focus",()=>showTip(b));b.addEventListener("blur",hideTip);
    b.addEventListener("click",e=>{e.preventDefault();tipFor===b?hideTip():showTip(b)})});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")hideTip()});
}
function drawSky(){
  const c=$("#sky"),dpr=Math.min(2,window.devicePixelRatio||1),w=window.innerWidth,h=window.innerHeight;c.width=w*dpr;c.height=h*dpr;
  const x=c.getContext("2d");x.scale(dpr,dpr);let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
  const N=Math.round(w*h/5200);for(let i=0;i<N;i++){const px=rnd()*w,py=rnd()*h,r=rnd()<.92?rnd()*.8+.2:rnd()*.6+1,a=rnd()*.55+.15;
    x.fillStyle=rnd()<.15?`rgba(170,215,255,${a})`:`rgba(230,238,250,${a})`;x.beginPath();x.arc(px,py,r,0,7);x.fill()}
  const cons=[[[.08,.18],[.13,.12],[.19,.15],[.24,.09],[.27,.16]],[[.78,.72],[.83,.66],[.88,.7],[.86,.79],[.93,.83]]];
  x.strokeStyle="rgba(140,190,255,.13)";x.lineWidth=.8;cons.forEach(cn=>{x.beginPath();cn.forEach(([u,v],i)=>i?x.lineTo(u*w,v*h):x.moveTo(u*w,v*h));x.stroke();
    cn.forEach(([u,v])=>{x.fillStyle="rgba(200,225,255,.55)";x.beginPath();x.arc(u*w,v*h,1.3,0,7);x.fill()})});
}
const orbit=(()=>{
  const cx=300,cy=330,R=250,inc=74*Math.PI/180,phi=-16*Math.PI/180,PERIOD=64000;
  const reduce=window.matchMedia("(prefers-reduced-motion: reduce)");
  let raf=0,active=true,paused=false,visible=true,t0=null,theta0=2.35,last=theta0;
  const P=th=>{const x=R*Math.cos(th),y=R*Math.sin(th)*Math.cos(inc),z=Math.sin(th);return [cx+x*Math.cos(phi)-y*Math.sin(phi),cy+x*Math.sin(phi)+y*Math.cos(phi),z]};
  function paths(){let f="",b="";for(let i=0;i<=180;i++){const th=i/180*2*Math.PI,[X,Y,z]=P(th);
      if(z>=0)f+=(f&&P(th-2*Math.PI/180)[2]>=0?"L":"M")+X.toFixed(1)+" "+Y.toFixed(1)+" ";else b+=(b&&P(th-2*Math.PI/180)[2]<0?"L":"M")+X.toFixed(1)+" "+Y.toFixed(1)+" "}
    $("#orbitFront").setAttribute("d",f);$("#orbitBack").setAttribute("d",b)}
  function place(th){const [X,Y,z]=P(th),[X2,Y2]=P(th+0.01);const ang=Math.atan2(Y2-Y,X2-X)*180/Math.PI;const sc=0.98+0.26*z;
    const sat=$("#sat");sat.setAttribute("transform",`translate(${X.toFixed(2)} ${Y.toFixed(2)}) rotate(${ang.toFixed(2)}) scale(${sc.toFixed(3)})`);
    const layer=z>=0?$("#layerFront"):$("#layerBack");if(sat.parentNode!==layer)layer.appendChild(sat);sat.style.opacity=z>=0?1:.7}
  function frame(ts){if(t0==null)t0=ts-((last-theta0)/(2*Math.PI))*PERIOD;last=theta0+((ts-t0)/PERIOD)*2*Math.PI;place(last);raf=requestAnimationFrame(frame)}
  function run(){cancelAnimationFrame(raf);raf=0;const go=active&&!paused&&visible&&!reduce.matches&&!document.hidden;if(go){t0=null;raf=requestAnimationFrame(frame)}}
  function init(){paths();place(theta0);
    reduce.addEventListener&&reduce.addEventListener("change",run);
    if("IntersectionObserver" in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;run()}).observe($("#scene"));
    document.addEventListener("visibilitychange",run);run()}
  return {init,setActive(a){active=a;run()},state:()=>({active,paused,visible,reduce:reduce.matches,running:!!raf,theta:last})};
})();

/* ===== examples ===== */
const EX_HH=[["single","Just me"],["married","Married, no kids"],["m1","Married, 1 child"],["m2","Married, 2 children"],["m3","Married, 3 children"],["s1","Single parent, 1 child"],["s2","Single parent, 2 children"]];
const BAH_E5_MEDIAN=2061; // median with-dependents E-5 BAH across all 2026 areas, used as a local cost-of-living yardstick
function exampleDefault(){const married=plan.p.filing==="mfj"||(LAST.hh&&LAST.hh.spouseRows.length);return married?(plan.p.deps==="1"?"m1":"married"):(plan.p.deps==="1"?"s1":"single")}
function exampleBudget(){
  const t=$("#b-exhh").value||"single";const married=t==="married"||t[0]==="m";const kids=(t==="single"||t==="married")?0:n(t[1]);const adults=married?2:1;
  const g=plan.p.grade,mha=plan.p.mha,deps=married||kids>0,quarters=plan.p.live==="quarters",officer=/^O/.test(g);
  const col=Math.min(1.6,Math.max(0.75,(bahFor(mha,"E-5",true)||BAH_E5_MEDIAN)/BAH_E5_MEDIAN)),liv=1+(col-1)*0.5; // housing moves fully with local BAH; other costs about half as much
  const bah=bahFor(mha,g,deps),take=LAST.hh?LAST.hh.hhTake:0,spouseWorks=!!(LAST.hh&&LAST.hh.spouseRows.length);
  const r=(v,s=5)=>String(Math.max(0,Math.round(v/s)*s));
  const size=kids>=2?1:kids===1?.95:married?.9:.8; // share of BAH a typical rental takes: roommate or studio for one person, more bedrooms with kids
  const care=kids?((!married||spouseWorks)?(900+Math.min(kids-1,2)*650):150*kids)*liv:0; // full-time CDC care only when no parent is home; otherwise activities and supplies
  const b={
    rent:quarters?"0":r(bah*size,25),util:quarters?"60":r(((adults===1?150:200)+kids*25)*liv),homeins:r(quarters?15:15+5*adults+(kids?5:0)),
    carpay:r(adults===1?350:475,25),autoins:r((adults===1?150:170)*liv),fuel:r(130*adults+(kids?30:0),10),
    groc:r((360*adults+250*kids)*liv),dine:r(Math.min((adults===1?220:300)-(kids?60:0),take?take*0.08:1e9),10),phone:r(60*adults),subs:r(adults===1?40:55),
    otherins:kids?"35":married?"10":"0",child:r(care,25),other:r(150+(married?75:0)+kids*75,25),
    efund:r(Math.max(100,take*0.10),25),save:r(take*0.05,25),cards:"0",student:officer?"200":"0",loans:"0"};
  // if the household can't cover this at local prices, trim the way real families do: pause investing, eat out less, cheaper car, smaller cushion
  let trimmed=false;const sum=()=>Object.keys(b).reduce((s,k)=>s+(keyOn(k)?n(b[k]):0),0);
  if(take){for(const step of [()=>b.save="0",()=>b.dine=r(n(b.dine)/2,10),()=>b.other=r(n(b.other)*0.7,25),()=>b.carpay=r(Math.min(n(b.carpay),250),25),()=>b.efund=r(Math.max(100,n(b.efund)/2),25),()=>b.subs="20",()=>{if(!quarters)b.rent=r(bah*0.88,25)},()=>b.efund="100",()=>b.other=r(n(b.other)*0.7,25)]){if(sum()<=take)break;step();trimmed=true}}
  Object.assign(plan.b,b);touched.budget=true;
  const who=EX_HH.find(x=>x[0]===t)[1].toLowerCase();
  LAST.bEx=`Example for ${who} as ${g} at ${mhaName(mha)||"your station"}. ${quarters?"Housing is $0 because you're in government quarters":`Rent of ${fmt(n(b.rent))} is ${n(b.rent)<bah*0.9?"below":"near"} the ${deps?"with":"without"}-dependents BAH there (${fmt(bah)})`}; groceries follow USDA food-plan costs for ${adults} adult${adults>1?"s":""}${kids?` and ${kids} child${kids>1?"ren":""}`:""}; ${kids?(care>400*kids?"childcare assumes full-time care at military child development center rates":"childcare assumes a parent at home")+"; ":""}other lines are scaled to local costs, which run ${col>1.08?"above":col<0.92?"below":"near"} the national median. ${trimmed?" Even with investing paused and dining and the car trimmed, this household is stretched at this station; many families in that spot choose on-base housing (rent equals BAH and utilities are included), a longer commute or a second income.":""} Replace any line with your real numbers.`;
  syncInputs();recalc();
}
/* Example housing numbers sized to the member's BAH at the destination. BAH is set from local rent and utilities for a
   typical home at that pay grade and dependency status, so it is the best yardstick for a realistic rental. */
const EX_KEYS=["rent","price","rate","down","loan","ptax","hins","hoa","flood","maint","futUtil","futRins"];
function exampleHousingValues(){
  const code=housingMha(),g=plan.p.grade,deps=plan.p.deps==="1",kids=n(plan.p.kids),bah=bahFor(code,g,deps)||BAH_E5_MEDIAN;
  const col=Math.min(1.6,Math.max(0.75,(bahFor(code,"E-5",true)||BAH_E5_MEDIAN)/BAH_E5_MEDIAN)),liv=1+(col-1)*0.5;
  const r=(v,s)=>String(Math.max(0,Math.round(v/s)*s));
  const util=Math.round(((deps?200:150)+25*Math.min(kids,4))*liv/10)*10; // more people, more utilities; about half as sensitive to local costs as rent
  const rent=Math.max(500,Math.round((bah-util)*0.95/25)*25);             // a rental a little under BAH after utilities
  const price=Math.max(100000,Math.round(rent*12*21/5000)*5000);         // homes at about 21 times a year's rent
  return {v:{rent:String(rent),price:String(price),rate:"6.25",down:"0",loan:"va1",ptax:r(price*0.0061,50),hins:r(price*0.0045,50),hoa:"0",flood:"0",maint:"1",futUtil:String(util),futRins:deps?"22":"18"},
    where:mhaName(code),who:`${g}${deps?" with dependents":" without dependents"}`,bah};
}
function exampleHousing(){const E=exampleHousingValues();Object.assign(plan.h,E.v);touched.hplan=true;LAST.exampleNote=E;LAST.exampleVals=Object.assign({},E.v);syncInputs();recalc()}
/* If the example is still untouched, keep it in step with a new rank, dependents or destination. */
function refreshExampleHousing(){const V=LAST.exampleVals;if(!V||!LAST.exampleNote)return;if(EX_KEYS.some(k=>plan.h[k]!==V[k])){LAST.exampleVals=null;return}exampleHousing()}

/* ===== init ===== */
function init(){
  rankOptions($("#p-grade"));STATES.forEach(([c,nm])=>$("#p-stateCode").appendChild(new Option(nm,c)));applyState();fillYos();fillMha($("#p-mha"),false);fillMha($("#h-mha"),true);buildBudgetFields();
  syncInputs();renderIncome();renderLists();initTips();renderAdaptive();
  document.addEventListener("input",onField);document.addEventListener("change",onField);
  $("#glossary").innerHTML=GLOSSARY.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("");
  $("#reviewed").textContent=RATES.reviewed;
  $("#srcTable tbody").innerHTML=SOURCES.map(([f,v,e,s,note,u])=>`<tr><td><b>${esc(f)}</b>${note?`<br><span class="hint">${esc(note)}</span>`:""}</td><td>${esc(v)}</td><td>${esc(e)}</td><td><span class="status ${s}">${{good:"Verified",warn:"Secondary",bad:"Check"}[s]}</span></td><td>${u?`<a href="${u}" target="_blank" rel="noopener">Source</a>`:"—"}</td></tr>`).join("");
  $("#skipLink").addEventListener("click",e=>{e.preventDefault();const h=$(`[data-page]:not([hidden]) h1`);if(h){h.setAttribute("tabindex","-1");h.focus()}});
  $("#menuBtn").addEventListener("click",()=>{const o=$("#nav").classList.toggle("open");$("#menuBtn").setAttribute("aria-expanded",o)});
  $$("[data-jump]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();const t=document.getElementById(a.dataset.jump);if(t){t.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});t.setAttribute("tabindex","-1");t.focus({preventScroll:true})}}));
  initFinder();
  $("#inc-add").addEventListener("click",()=>{plan.inc.push(newSource());touched.income=true;renderIncome();recalc();const i=plan.inc.length-1;$(`[data-inc="${i}.cat"]`).focus()});
  $("#inc-list").addEventListener("click",e=>{const b=e.target.closest("[data-rm]");if(!b)return;plan.inc.splice(+b.dataset.rm,1);renderIncome();recalc();$("#inc-add").focus()});
  $$("[data-set-housing]").forEach(b=>b.addEventListener("click",()=>{plan.q.housing=b.dataset.setHousing;syncInputs();renderAdaptive();recalc();$(`input[name="q-house"][value="${plan.q.housing}"]`).focus()}));
  $("#c-useBah").addEventListener("click",()=>{plan.b.rent=String(Math.round(LAST.pay.bah));touched.hcur=true;syncInputs();recalc()});
  $("#h-useRent").addEventListener("click",()=>{plan.b.rent=plan.h.rent;if(has(plan.h.futUtil))plan.b.util=plan.h.futUtil;if(has(plan.h.futRins))plan.b.homeins=plan.h.futRins;touched.budget=true;syncInputs();recalc();flags("#h-flags",[["good","Added to your budget's housing lines."],...$$("#h-flags .flag").map(e=>[e.classList[1],e.firstChild.innerHTML])])});
  $("#b-example").addEventListener("click",exampleBudget);
  $("#b-clear").addEventListener("click",()=>{plan.b=clone(DEF.b);LAST.bEx=null;syncInputs();recalc()});
  EX_HH.forEach(([v,l])=>$("#b-exhh").appendChild(new Option(l,v)));$("#b-exhh").addEventListener("change",()=>{LAST.exTouched=true});
  $("#h-example").addEventListener("click",exampleHousing);
  $("#h-clear").addEventListener("click",()=>{const keep={mha:plan.h.mha,escrow:plan.h.escrow,value:plan.h.value,balance:plan.h.balance,rentOut:plan.h.rentOut,mgmt:plan.h.mgmt,lease:plan.h.lease};plan.h=Object.assign(clone(DEF.h),keep);LAST.exampleNote=false;syncInputs();recalc()});
  $("#btnPdf").addEventListener("click",savePdf);$("#btnHtml").addEventListener("click",saveHtml);
  $("#btnPrint").addEventListener("click",()=>{renderSummary();window.print()});
  $("#btnCopy").addEventListener("click",copyText);
  $("#btnClear").addEventListener("click",()=>{$("#clearConfirm").hidden=false;$("#clearYes").focus()});
  $("#clearNo").addEventListener("click",()=>{$("#clearConfirm").hidden=true});
  $("#clearYes").addEventListener("click",()=>{$("#clearConfirm").hidden=true;clearPlan()});
  window.addEventListener("beforeprint",renderSummary);
  window.addEventListener("hashchange",route);
  let rs;window.addEventListener("resize",()=>{clearTimeout(rs);rs=setTimeout(drawSky,150)});
  initBriefing();initOutlook();drawSky();orbit.init();recalc();route();
  if(window.claude&&typeof window.claude.use==="function"){setEnv(null);$("#btnPrint").hidden=true;
    window.claude.use("downloads").then(d=>{setEnv(d);if(!d){$("#btnPrint").hidden=true;msg("Downloads aren't available in this view. Use “Copy as text”, or open the toolkit as a standalone page to print.")}}).catch(()=>{setEnv(null);$("#btnPrint").hidden=true})}
  else{ // standalone page (own host): save files natively, keep Print too
    setEnv({save:({filename,data})=>new Promise(res=>{const blob=new Blob([data],{type:/\.pdf$/.test(filename)?"application/pdf":"text/html"});const u=URL.createObjectURL(blob);const a=document.createElement("a");a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);res(true)})});
    $("#btnPrint").hidden=false}
}


/* ===== Find a tool: every calculator and guide, with the state it needs ===== */
const FINDER=[
  {q:"Rent out my house: what it costs and the monthly cash flow",w:"Housing › If you move: sell or rent it out?",page:"housing",set:{housing:"own",planMove:true},at:'[data-sec="hsell"]',k:"rent out landlord tenant mortgage keep house cash flow"},
  {q:"Sell my house: what I'd walk away with",w:"Housing › If you move: sell or rent it out?",page:"housing",set:{housing:"own",planMove:true},at:'[data-sec="hsell"]',k:"sell equity proceeds closing"},
  {q:"How much rent I can afford at the next base",w:"Housing › How much rent fits",page:"housing",set:{housingIfBlank:"move"},at:'[data-sec="hplan"]',k:"rent afford bah limit new base"},
  {q:"Compare base housing, renting and buying",w:"Housing › Compare your options",page:"housing",set:{housingIfBlank:"move"},at:'#rbDetails',open:true,k:"rent vs buy compare own mortgage base housing privatized"},
  {q:"Before you buy: VA loan, funding fee, closing costs",w:"Housing › Before you decide to buy",page:"housing",set:{housingIfBlank:"move"},at:'#buy-guide',k:"va loan funding fee buy house mortgage down payment"},
  {q:"My current housing costs (mortgage, rent, base housing)",w:"Housing › Your current costs",page:"housing",set:{housingIfBlank:"rent"},at:'[data-sec="hcur"]',k:"current rent mortgage utilities escrow"},
  {q:"Renters or homeowners insurance",w:"Housing › Your current costs › Insurance",page:"housing",set:{housingIfBlank:"rent"},at:'#insDetails',k:"renters insurance homeowners policy belongings"},
  {q:"BAH for my rank and duty station",w:"Income › Your military pay",page:"pay",at:'#p-mha',k:"bah housing allowance location station dependents"},
  {q:"My take-home pay and taxes",w:"Income › Your military pay",page:"pay",at:'#pay-take',k:"take home net pay taxes federal fica paycheck les"},
  {q:"State income tax on military pay",w:"Income › Other pay, taxes and deductions",page:"pay",at:'#p-stateCode',open:true,k:"state tax residence legal"},
  {q:"Child tax credit, filing status, TSP percentage, SGLI",w:"Income › Other pay, taxes and deductions",page:"pay",at:'#p-filing',open:true,k:"child tax credit filing married tsp percent sgli deductions"},
  {q:"Add a spouse's pay, a side job or rental income",w:"Income › Other household income",page:"pay",at:'#inc-add',k:"spouse income household second job side gig rental"},
  {q:"Monthly budget, with a realistic example",w:"Budget › Monthly budget",page:"budget",at:'#b-example',k:"budget example expenses groceries childcare left over"},
  {q:"Pay off a debt: months and interest",w:"Budget › Debt",page:"budget",set:{d_other:true},at:'[data-sec="debt"]',k:"debt payoff credit card loan interest scra"},
  {q:"Moving reimbursement: DLA, mileage, per diem",w:"Prepare to Move",page:"move",at:'[data-sec="move"]',k:"move pcs dla malt per diem reimbursement travel"},
  {q:"Emergency fund target and timeline",w:"Savings › Emergency fund",page:"wealth",set:{efundIfBlank:"none"},at:'[data-sec="efund"]',k:"emergency fund savings cushion months"},
  {q:"TSP projection: what my retirement account could grow to",w:"Savings › TSP projection",page:"wealth",set:{retireIfBlank:"contrib"},at:'[data-sec="tsp"]',k:"tsp retirement match roth traditional growth brs"},
  {q:"Roth IRA: limits, income test and projection",w:"Savings › Roth IRA",page:"wealth",at:'[data-sec="roth"]',k:"roth ira individual retirement account spousal saver's credit brokerage"},
  {q:"My pay in 5, 10 or 20 years, with promotions",w:"Outlook › Pay outlook",page:"outlook",at:'[data-sec="outlook"]',k:"future pay promotion raise years outlook projection"},
  {q:"Print or download my plan",w:"My Summary",page:"summary",at:'#btnPrint',k:"print pdf download summary save share commander spouse"},
  {q:"If my pay is late or wrong",w:"Get started › If your pay is late or wrong",page:"setup",at:'[data-page="setup"] h2',k:"late pay wrong pay finance office les first paycheck"},
  {q:"Military terms and acronyms",w:"Help › Glossary",page:"help",at:'#gl',k:"glossary terms acronyms bah bas dla les scra"},
  {q:"Where the numbers come from",w:"Help › Sources & data dates",page:"help",at:'#src',k:"sources data dates verified"}
];
function finderGo(item){
  const s=item.set||{};const q=plan.q;
  if(s.housing)q.housing=s.housing;if(s.housingIfBlank&&!q.housing)q.housing=s.housingIfBlank;
  if(s.planMove)q.planMove=true;if(s.d_other&&!["d_student","d_auto","d_card","d_other"].some(k=>q[k])){q.d_other=true;q.d_none=false}
  if(s.efundIfBlank&&!q.efund)q.efund=s.efundIfBlank;if(s.retireIfBlank&&!q.retire)q.retire=s.retireIfBlank;
  syncInputs();renderAdaptive();recalc();
  location.hash=item.page;
  setTimeout(()=>{const t=item.at&&$(item.at);if(!t)return;const d=t.closest("details");if(d&&item.open)d.open=true;
    t.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"});
    const box=t.closest(".panel, .ask, .field, .section")||t;box.classList.add("found");setTimeout(()=>box.classList.remove("found"),2400)},60);
}
function renderFinder(filter){
  const f=(filter||"").trim().toLowerCase();const list=$("#finder-list");
  const hits=FINDER.filter(x=>!f||(x.q+" "+x.w+" "+x.k).toLowerCase().includes(f));
  list.innerHTML=hits.length?hits.map((x,i)=>`<li><button type="button" data-find="${FINDER.indexOf(x)}"><b>${esc(x.q)}</b><span>${esc(x.w)}</span></button></li>`).join(""):`<li class="hint">Nothing matches that. Try a word like rent, TSP, move or budget.</li>`;
}
function initFinder(){
  renderFinder("");
  $("#finder-q").addEventListener("input",e=>renderFinder(e.target.value));
  $("#finder-list").addEventListener("click",e=>{const b=e.target.closest("[data-find]");if(!b)return;finderGo(FINDER[+b.dataset.find])});
}
