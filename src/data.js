/* =====================================================================
   DATA — update these blocks each year. Nothing else needs to change.
   ===================================================================== */
const RATES = {
  reviewed: "1 Nov 2026",
  basOfficer: 328.48, basEnlisted: 476.95,                 // eff. 1 Jan 2026
  sgliPer1000: 0.05, tsgli: 1.00,                          // eff. 1 Jul 2025
  ssRate: 0.062, ssWageBase: 184500, medicare: 0.0145, addlMedicare: 0.009,
  addlMedicareThreshold: {single:200000, mfj:250000, hoh:200000},
  stdDeduction: {single:16100, mfj:32200, hoh:24150},      // tax year 2026
  brackets: {
    single:[[12400,.10],[50400,.12],[105700,.22],[201775,.24],[256225,.32],[640600,.35],[Infinity,.37]],
    mfj:[[24800,.10],[100800,.12],[211400,.22],[403550,.24],[512450,.32],[768700,.35],[Infinity,.37]],
    hoh:[[17700,.10],[67450,.12],[105700,.22],[201750,.24],[256200,.32],[640600,.35],[Infinity,.37]]
  },
  ctc: 2200, ctcRefundable: 1700,                        // child tax credit per qualifying child under 17, tax year 2026
  tspElectiveLimit: 24500,
  iraLimit: 7500, iraCatchup: 1100,                      // tax year 2026, IR-2025-111 / Notice 2025-67; one limit across all of a person's IRAs
  rothPhase: {single:[153000,168000], hoh:[153000,168000], mfj:[242000,252000]}, // 2026 Roth IRA MAGI phase-out
  saver: {single:[24250,26250,40250], hoh:[36375,39375,60375], mfj:[48500,52500,80500]}, // 2026 Saver's Credit AGI tiers: 50% / 20% / 10%
  dla: { // CY2026 primary DLA [without, with dependents], MAP 72-25(I)
    "O-10":[5187.33,6385.58],"O-9":[5187.33,6385.58],"O-8":[5187.33,6385.58],"O-7":[5187.33,6385.58],
    "O-6":[4758.96,5749.63],"O-5":[4583.51,5542.06],"O-4":[4247.61,4885.43],"O-3":[3404.11,4041.88],
    "O-2":[2700.31,3451.28],"O-1":[2273.82,3085.23],"O-3E":[3675.83,4343.80],"O-2E":[3124.87,3919.27],
    "O-1E":[2687.09,3621.10],"E-9":[3147.54,4149.51],"E-8":[2888.97,3824.94],"E-7":[2468.19,3551.31],
    "E-6":[2389.42,3548.02],"E-5":[2389.42,3548.02],"E-4":[2389.42,3548.02],"E-3":[2355.48,3548.02],
    "E-2":[2025.26,3548.02],"E-1":[1870.58,3548.02],
    "W-5":[4315.51,4715.58],"W-4":[3832.45,4323.11],"W-3":[3221.08,3960.78],"W-2":[2860.70,3643.75],"W-1":[2394.55,3151.31]
  },
  maltPerMile: 0.235,                 // travel on/after 1 Jul 2026
  perDiem: {lodging:113, mie:68},     // standard CONUS, FY2027 (from 1 Oct 2026)
  milesPerTravelDay: 350,
  vaFee: {va1:[2.15,1.5,1.25], va2:[3.3,1.5,1.25], vax:[0,0,0]},
  pmiRate: 0.5
};
/* 2026 monthly basic pay. Keys are "over N years" columns; 0 = under 2 years. */
const PAY = @@data/pay.json@@;
/* 2026 BAH by Military Housing Area: w = with dependents, wo = without, in BAH_GRADES order. */
/* State tax on a resident's active-duty basic pay. treatment: none | exempt | out (exempt when stationed outside the state) | taxed | partial.
   rate = marginal rate near $60k taxable (Tax Foundation, 1 Jan 2026); effective estimate applied below. Reviewed 4 Nov 2026. */
const STATES=[
 ["AL","Alabama","taxed","Basic pay taxed (combat-zone pay exempt).",5],["AK","Alaska","none","No state income tax.",0],["AZ","Arizona","exempt","All active-duty pay exempt for residents.",2.5],
 ["AR","Arkansas","exempt","All active-duty pay exempt for residents.",3.9],["CA","California","out","Exempt only while stationed outside California.",8],["CO","Colorado","taxed","Taxed unless outside the U.S. 305+ days a year.",4.4],
 ["CT","Connecticut","out","Exempt if stationed outside CT with no CT home and under 30 days in CT.",5.5],["DE","Delaware","taxed","Fully taxable.",6.6],["DC","District of Columbia","taxed","Fully taxable.",8.5],
 ["FL","Florida","none","No state income tax.",0],["GA","Georgia","taxed","Fully taxable.",5.19],["HI","Hawaii","taxed","Active-duty pay taxed (exclusion is Guard/Reserve only).",7.6],
 ["ID","Idaho","out","Exempt if stationed outside Idaho 120+ consecutive days.",5.3],["IL","Illinois","exempt","Military pay not taxed.",4.95],["IN","Indiana","exempt","All active-duty pay exempt.",2.95],
 ["IA","Iowa","exempt","Active-duty pay exempt.",3.8],["KS","Kansas","taxed","Taxed (bonuses may be subtracted).",5.58],["KY","Kentucky","exempt","All military pay exempt.",3.5],
 ["LA","Louisiana","partial","Up to $50,000 exempt if stationed out of state 120+ consecutive days; otherwise taxed.",3],["ME","Maine","out","Exempt when earned while stationed outside Maine.",6.75],["MD","Maryland","taxed","Taxed; small deduction only if total income under $30,000 and stationed outside the U.S.",4.75],
 ["MA","Massachusetts","taxed","Taxed (combat-zone pay exempt).",5],["MI","Michigan","exempt","Active-duty pay exempt.",4.25],["MN","Minnesota","exempt","Active-duty pay not taxed.",6.8],
 ["MS","Mississippi","taxed","Taxed (combat-zone pay exempt).",4],["MO","Missouri","exempt","Military pay deductible from state income.",4.7],["MT","Montana","exempt","Basic, special and incentive pay excluded.",5.65],
 ["NE","Nebraska","taxed","Taxed (exclusion is National Guard only).",4.55],["NV","Nevada","none","No state income tax.",0],["NH","New Hampshire","none","No tax on wages.",0],
 ["NJ","New Jersey","taxed","Taxed (combat-zone pay exempt).",5.53],["NM","New Mexico","exempt","Active-duty pay exempt.",4.7],["NY","New York","out","Exempt only if no NY home, a home elsewhere all year and under 30 days in NY.",5.4],
 ["NC","North Carolina","taxed","Taxed (combat-zone pay exempt).",3.99],["ND","North Dakota","exempt","Active-duty pay not taxed.",1.95],["OH","Ohio","out","Deductible when stationed outside Ohio.",2.75],
 ["OK","Oklahoma","exempt","Active-duty pay not taxed.",4.5],["OR","Oregon","out","Exempt when stationed outside Oregon; up to $6,000 subtraction if stationed in Oregon.",8.75],["PA","Pennsylvania","out","Exempt when stationed outside Pennsylvania.",3.07],
 ["RI","Rhode Island","taxed","Fully taxable.",3.75],["SC","South Carolina","taxed","Active-duty pay taxed (combat-zone pay exempt).",6],["SD","South Dakota","none","No state income tax.",0],
 ["TN","Tennessee","none","No state income tax.",0],["TX","Texas","none","No state income tax.",0],["UT","Utah","taxed","Fully taxable.",4.5],
 ["VA","Virginia","partial","Up to $15,000 of basic pay deductible for O-3 and below; phases out above $15,000 of pay and ends at $30,000.",5.75],["VT","Vermont","out","Exempt when on full-time active duty stationed outside Vermont.",6.6],["WA","Washington","none","No tax on wages.",0],
 ["WV","West Virginia","taxed","Taxed for residents (sources differ; check your situation).",4.82],["WI","Wisconsin","taxed","Taxed (deduction is Guard/Reserve only).",5.3],["WY","Wyoming","none","No state income tax.",0]
];

const BAH_GRADES = ["E-1","E-2","E-3","E-4","E-5","E-6","E-7","E-8","E-9","O-1E","O-2E","O-3E","O-1","O-2","O-3","O-4","O-5","O-6","O-7","W-1","W-2","W-3","W-4","W-5"];
const BAH = @@data/bah.json@@;
const RANKS = [
  ["O-1","Second Lieutenant","2nd Lt","off"],["O-2","First Lieutenant","1st Lt","off"],["O-3","Captain","Capt","off"],
  ["O-4","Major","Maj","off"],["O-5","Lieutenant Colonel","Lt Col","off"],["O-6","Colonel","Col","off"],
  ["O-7","Brigadier General","Brig Gen","off"],["O-8","Major General","Maj Gen","off"],["O-9","Lieutenant General","Lt Gen","off"],["O-10","General","Gen","off"],
  ["O-1E","Second Lieutenant","2nd Lt","offe"],["O-2E","First Lieutenant","1st Lt","offe"],["O-3E","Captain","Capt","offe"],
  ["E-1","Specialist 1","Spc1","enl"],["E-2","Specialist 2","Spc2","enl"],["E-3","Specialist 3","Spc3","enl"],["E-4","Specialist 4","Spc4","enl"],
  ["E-5","Sergeant","Sgt","enl"],["E-6","Technical Sergeant","TSgt","enl"],["E-7","Master Sergeant","MSgt","enl"],
  ["E-8","Senior Master Sergeant","SMSgt","enl"],["E-9","Chief Master Sergeant","CMSgt","enl"],
  ["W-1","Warrant Officer 1","WO1","wo"],["W-2","Chief Warrant Officer 2","CW2","wo"],["W-3","Chief Warrant Officer 3","CW3","wo"],["W-4","Chief Warrant Officer 4","CW4","wo"],["W-5","Chief Warrant Officer 5","CW5","wo"]
];
const RANK = Object.fromEntries(RANKS.map(r=>[r[0],{code:r[0],name:r[1],abbr:r[2],group:r[3]}]));
const SF_SITES = [
  ["CO046","Peterson / Schriever SFB, Colorado Springs"],["CO045","Buckley SFB, Denver / Aurora"],
  ["CA026","Vandenberg SFB"],["CA037","Los Angeles AFB, El Segundo"],["FL059","Patrick SFB / Cape Canaveral SFS"],
  ["NM206","Kirtland AFB, Albuquerque"],["AL003","Huntsville / Redstone Arsenal"],["DC053","Washington, D.C. area (Pentagon)"]
];
const TERMS = {
  BAH:["Basic Allowance for Housing","Tax-free housing allowance set by your duty station's ZIP code, your grade and whether you have dependents. You receive it whatever you actually pay."],
  BAS:["Basic Allowance for Subsistence","Tax-free food allowance. 2026: $328.48/month for officers, $476.95 for enlisted."],
  TSP:["Thrift Savings Plan","The federal retirement savings account, similar to a 401(k), with very low fees. Contributions come straight out of basic pay."],
  BRS:["Blended Retirement System","Retirement plan for everyone who joined on or after 1 Jan 2018: a pension at 20 years plus DoD contributions to your TSP."],
  PCS:["Permanent Change of Station","An official move to a new permanent duty station, with travel and moving allowances."],
  GTCC:["Government Travel Charge Card","A card for official travel expenses only. You owe the full balance by the statement due date."],
  DLA:["Dislocation Allowance","A flat payment toward the general costs of a PCS move, set by grade and dependency status."],
  SGLI:["Servicemembers' Group Life Insurance","Low-cost military life insurance, up to $500,000. You're covered automatically unless you reduce or decline it."],
  LES:["Leave and Earnings Statement","Your monthly pay statement in myPay: entitlements, deductions, allotments and leave."],
  MLA:["Military Lending Act","Caps most consumer credit for active-duty members at a 36% Military Annual Percentage Rate."]
};
const GLOSSARY = [
  ["Allotment","A recurring payment sent directly from your pay to an account or person you choose."],
  ["BAH","Basic Allowance for Housing; tax-free, set by duty ZIP, grade and dependency status."],
  ["BAS","Basic Allowance for Subsistence; tax-free food allowance."],
  ["BRS","Blended Retirement System; pension plus TSP automatic and matching contributions."],
  ["CONUS","The 48 contiguous states and D.C."],
  ["DLA","Dislocation Allowance; a flat PCS payment."],
  ["Escrow","An account your mortgage servicer uses to pay property tax and homeowners insurance from your monthly payment."],
  ["GTCC","Government Travel Charge Card."],
  ["LES","Leave and Earnings Statement; your monthly pay statement."],
  ["MALT","Mileage allowance for driving on a PCS."],
  ["MHA","Military Housing Area; the area used to set BAH."],
  ["MLA","Military Lending Act; 36% cap on most consumer credit."],
  ["PCS","Permanent Change of Station."],
  ["PMI","Private mortgage insurance, usually required on conventional loans with under 20% down."],
  ["PPM","Personally procured move; you move your own belongings for a payment."],
  ["SCRA","Servicemembers Civil Relief Act; lease termination, 6% interest cap, tax residency protections."],
  ["SGLI","Servicemembers' Group Life Insurance."],
  ["TDY","Temporary duty away from your permanent duty station."],
  ["TLE","Temporary Lodging Expense while you find housing after a move."],
  ["TSP","Thrift Savings Plan."],
  ["VA funding fee","A one-time fee on most VA home loans, usually financed into the loan."]
];
const S_OK="good",S_SEC="warn",S_CHK="bad";
const SOURCES = [
  ["Basic pay table, all grades","O-1 under 2 yrs $4,150.20","1 Jan 2026",S_SEC,"Matches the official 2026 table as reposted by DoD recruiting (16 cells across enlisted and officer grades spot-checked). DFAS page not reachable during review.","https://www.dfas.mil/MilitaryMembers/payentitlements/Pay-Tables/","pay"],
  ["BAS","Officer $328.48; enlisted $476.95","1 Jan 2026",S_SEC,"","https://myairforcebenefits.us.af.mil","pay"],
  ["BAH, 338 housing areas","Table in page","1 Jan 2026",S_SEC,"28 of 28 spot checks matched copies of DoD rate files.","https://www.travel.dod.mil/Allowances/Basic-Allowance-for-Housing/BAH-Rate-Lookup/","pay"],
  ["State tax on active-duty pay","By state of legal residence","Tax year 2025 rules, 2026 rates",S_OK,"MyAirForceBenefits and Military.com for treatment; Tax Foundation for 2026 rates. Effective rate is an estimate; your return decides.","https://myairforcebenefits.us.af.mil/Which-states-tax-my-Active-Duty-or-Reserve-military-pay","pay"],
  ["Federal tax brackets, standard deduction, child tax credit","Single $16,100; MFJ $32,200; HOH $24,150; CTC $2,200 per child","Tax year 2026",S_OK,"Rev. Proc. 2025-32. All three filing statuses re-checked 4 Nov 2026.","https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill","pay"],
  ["Social Security wage base; Medicare","$184,500; 1.45% + 0.9% above threshold","2026",S_SEC,"","https://www.ssa.gov/","pay"],
  ["BAH and BAS not taxable","Excluded from income","Current",S_OK,"","https://www.militaryonesource.mil/financial-legal/taxes/military-housing-allowance/","pay"],
  ["State tax on active-duty pay","Varies by state","Tax year 2025 list",S_OK,"","https://myairforcebenefits.us.af.mil/Which-states-tax-my-Active-Duty-or-Reserve-military-pay","pay"],
  ["SGLI premium","$0.05 per $1,000 + $1 TSGLI","1 Jul 2025",S_OK,"","https://www.va.gov/life-insurance/options-eligibility/sgli/","pay"],
  ["Paydays; emergency partial pay","1st and 15th","DoD FMR 7A",S_OK,"","https://comptroller.defense.gov/Portals/45/documents/fmr/archive/07aarch/07a_01_May24.pdf","setup"],
  ["BRS rules","3% auto-enroll; 1% after 60 days; match after 2 yrs","Since 1 Jan 2018",S_OK,"","https://www.tsp.gov/what-is-contribution/","wealth"],
  ["TSP and IRA limits","$24,500; $7,500","2026",S_OK,"","https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500","wealth"],
  ["Roth IRA income limits (MAGI phase-out)","$153,000–$168,000 single or head of household; $242,000–$252,000 joint","Tax year 2026",S_OK,"IR-2025-111.","https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500","wealth"],
  ["IRA catch-up at 50+; Saver's Credit income tiers","$1,100; joint $48,500 / $52,500 / $80,500","Tax year 2026",S_OK,"Notice 2025-67. Credit rates 50%, 20%, 10% of up to $2,000 per person.","https://www.irs.gov/pub/irs-drop/n-25-67.pdf","wealth"],
  ["IRA rules: taxable pay needed, combat pay counts, spousal IRA, deadline","Rules","Pub. 590-A (2025)",S_OK,"Rules carry over to 2026; the publication's dollar figures are 2025's. The deadline is the tax return due date without extensions.","https://www.irs.gov/publications/p590a","wealth"],
  ["Combat zone extends IRA contribution deadline","180 days after leaving the zone, plus days left","Pub. 3 (2025)",S_OK,"","https://www.irs.gov/publications/p3","wealth"],
  ["Roth IRA withdrawals: contributions first; 59½ and 5-year rule","Rules","Pub. 590-B (2025)",S_OK,"","https://www.irs.gov/publications/p590b","wealth"],
  ["Roth TSP vs Roth IRA","No income limit in the TSP; no lifetime RMDs in either","TSP bulletin (undated, about late 2025)",S_SEC,"From a TSP ThriftLine email bulletin and Military OneSource; tsp.gov pages blocked automated reading.","https://militaryonesource.mil/military-basics/new-to-the-military/thrift-savings-plan-options-making-your-retirement-dollars-work-for-you","wealth"],
  ["Investment scams aimed at service members","Check sellers on BrokerCheck","Current",S_OK,"FINRA affinity-fraud guidance.","https://www.finra.org/investors/military/money/affinity-fraud","wealth"],
  ["Free financial counseling; Military OneSource","800-342-9647","Current",S_OK,"Free and confidential; nothing to buy.","https://www.militaryonesource.mil/confidential-help/financial-counseling/","print"],
  ["Military relief societies (AER, NMCRS, AFAS, CGMA)","Interest-free loans and grants","Current",S_OK,"","https://www.militaryonesource.mil/resources/external/military-relief-organizations-and-emergency-financial-help/","print"],
  ["Newborn TRICARE enrollment","Within 90 days of birth","Current",S_OK,"","https://tricare.mil/GettingTRICAREforChild","print"],
  ["Family SGLI","Spouse up to $100,000; children $10,000 free","Current",S_OK,"","https://www.va.gov/life-insurance/options-eligibility/fsgli/","print"],
  ["Continuation pay window","7–12 years of service","Dec 2023 law",S_OK,"","https://www.law.cornell.edu/uscode/text/37/356","wealth"],
  ["Dislocation Allowance, all grades","O-1 $2,273.82 / $3,085.23","1 Jan 2026",S_OK,"MAP 72-25(I). Officer rows confirmed twice; enlisted rows from one reading of the memo.","https://www.travel.dod.mil/travel-transportation-rates/dislocation-allowance/","move"],
  ["DLA eligibility on a first move or with quarters","Rules","JTR 0505",S_SEC,"","https://www.militaryonesource.mil/moving-housing/moving/planning-your-move/military-dislocation-allowance","move"],
  ["PCS mileage","$0.235/mile","Travel on/after 1 Jul 2026",S_OK,"MAP-CAP 46-26(I).","https://www.travel.dod.mil/","move"],
  ["Standard CONUS per diem","$113 + $68","FY2027",S_OK,"","https://www.federalregister.gov/documents/2026/09/10/2026-18439/maximum-per-diem-reimbursement-rates-for-the-continental-united-states-conus","move"],
  ["PCS travel days","1 per 350 miles","Current",S_SEC,"From finance office guides.","https://www.travel.dod.mil/Policy-Regulations/Joint-Travel-Regulations/","move"],
  ["Temporary Lodging Expense","21 days CONUS; $290/day","Nov 2024",S_SEC,"Daily cap last confirmed Mar 2025.","https://www.aetc.af.mil/News/Article-Display/Article/3984705/department-of-defense-authorizes-additional-7-days-to-conus-temporary-lodging-e/","move"],
  ["GTCC required for PCS; split disbursement","Mandatory","Apr 2025 update",S_SEC,"","https://www.travel.dod.mil/About/News/Article/Article/3432968/reducing-travel-card-delinquencies-cardholders/","move"],
  ["Advance basic pay","1–3 months; repay 12–24","DoDI 1340.18",S_OK,"","https://www.esd.whs.mil/Portals/54/Documents/DD/issuances/dodi/134018p.pdf","move"],
  ["SCRA lease termination; 6% cap","Rules","50 U.S.C. 3937, 3955",S_OK,"","https://www.justice.gov/servicemembers/financial-and-housing-rights-0","housing"],
  ["VA funding fee","2.15 / 1.5 / 1.25%; later 3.3%","To 9 Jun 2034",S_OK,"Later-use 5%+ tiers secondary.","https://www.law.cornell.edu/uscode/text/38/3729","hplan"],
  ["Lender treatment of tax-free income","VA tax tables; Fannie Mae 25% gross-up","2026",S_OK,"","https://www.law.cornell.edu/cfr/text/38/36.4340","hplan"],
  ["Military Lending Act","36% MAPR","Current",S_OK,"","https://www.consumerfinance.gov/consumer-tools/educator-tools/servicemembers/military-lending-act-mla/","setup"],
  ["Allotments for personal property banned","Since 2015","1 Jan 2015",S_OK,"","https://www.af.mil/","setup"],
  ["Student loans: PSLF, SCRA cap, SAVE ended","Rules","Oct 2026",S_OK,"","https://studentaid.gov/articles/save","debt"],
  ["Uniform allowance, officers","Up to $400 + $200","37 U.S.C. 415–416",S_SEC,"","https://uscode.house.gov/","help"],
  ["Financial literacy touchpoints","Incl. first duty station","10 U.S.C. 992",S_OK,"","https://uscode.house.gov/","help"],
  ["Warrant officer grades W-1–W-5 (Army, Navy, Marine Corps, Coast Guard)","Pay, BAH and DLA rows included","1 Jan 2026",S_SEC,"The Space Force has no warrant officers; titles shown are generic.","https://www.dfas.mil/MilitaryMembers/payentitlements/Pay-Tables/","ranks"],
  ["Space Force enlisted rank titles","Specialist 1 – Chief Master Sergeant","2021",S_OK,"","https://www.spaceforce.mil/News/Article-Display/Article/2487814/space-force-releases-service-specific-rank-names/","ranks"],
  ["Social Security and Medicare apply to basic pay only","Special pays and allowances excluded","Current",S_SEC,"Per SSA guidance on military service; special and incentive pays are subject to income tax but not FICA.","https://www.ssa.gov/","pay"],
  ["Home sale gain exclusion; military suspension of 5-year test","$250k / $500k; up to 10 years","IRS Pub. 523",S_SEC,"From IRS rules (IRC §121(d)(9)); IRS page not opened during review.","https://www.irs.gov/publications/p523","hsell"],
  ["Self-employment tax","15.3% on 92.35% of net earnings","2026",S_SEC,"","https://www.irs.gov/businesses/small-businesses-self-employed/self-employment-tax-social-security-and-medicare-taxes","side"],
  ["Credit card benefits (hidden briefing)","Per-card amounts","Reviewed 9 Dec 2026",S_SEC,"Issuer pages for Chase (including United Explorer, World of Hyatt, Marriott Boundless, IHG Premier and British Airways), Bank of America (Atmos Rewards), Delta, Capital One and Citi; Platinum and Gold amounts confirmed on their Amex product pages; Amex card pages load only with JavaScript and schwab.com blocked automated reading, so Amex and Schwab figures rest on Amex benefit-terms pages and The Points Guy / Upgraded Points. Items marked Secondary or Verify in the card guide were not confirmed on an issuer page.","https://www.americanexpress.com/us/help-support/service-members-civil-relief/","briefing"],
  ["Free night and companion certificates (hidden briefing)","Hyatt, Marriott, IHG, Hilton, Delta, Atmos, British Airways","Reviewed 8 Dec 2026",S_SEC,"Chase, Delta and Bank of America pages for Hyatt, Boundless, IHG, Delta, Atmos and British Airways terms. Hilton Aspire and Surpass night terms (including the Aspire $30,000 / $60,000 extra nights) and the Atmos Summit award mechanics are from The Points Guy, One Mile at a Time and AwardWallet.","https://www.delta.com/us/en/skymiles/airline-credit-cards/american-express-personal-cards","briefing"],
  ["Amex Platinum Lodging Credit and 2-night rule","$600 a year; 2 nights at FHR from 1 Jan 2027","Reviewed 8 Dec 2026",S_OK,"","https://www.americanexpress.com/en-us/travel/benefits/how-to-use-hotel-credit","briefing"],
  ["United Club, United Quest and Southwest Priority cards (hidden briefing)","Fees $695, $350 and $229; credits of $890 and $860 a year on the United cards","Read 9 Dec 2026",S_OK,"Fees, credits, lounge membership, bags, boarding and award discounts are from each card's Chase page. Chase's own totals are \"over $875\" and \"over $850\". The military fee waiver is Chase policy reported by secondary sources, as for the other Chase cards.","https://creditcards.chase.com/travel-credit-cards/united","briefing"],
  ["Ritz-Carlton Credit Card (hidden briefing)","$300 airline credit; 85,000-point night; $120 Global Entry","Reviewed 9 Dec 2026",S_SEC,"Credits, free night, lounges, status and Club upgrades are from Chase's benefits page. The $450 fee, no-fee authorized users and the product-change route are from Upgraded Points, The Points Guy and Military Money Manual.","https://marriott.chase.com/ritz-carlton/benefits","briefing"],
  ["Referral welcome offers (hidden briefing)","Gold up to 100,000 points; Blue Cash Preferred up to $300; Sapphire Preferred 75,000; Sapphire Reserve 100,000; Freedom Unlimited $200","Read 9 Dec 2026",S_OK,"Read from the Amex and Chase referral pages the buttons open. Amex amounts are \"as high as\" and vary by applicant. The Sapphire Reserve spending requirement wasn't shown on the referral page.","https://www.referyourchasecard.com/19y/KDQBAJUMAO","briefing"],
  ["MLA bona fide fee exclusion (fee waivers are issuer policy)","32 CFR 232.4(d)","Current",S_OK,"","https://www.ecfr.gov/current/title-32/subtitle-A/chapter-I/subchapter-M/part-232/section-232.4","briefing"],
  ["SCRA counts fees as interest","50 U.S.C. 3937","Current",S_OK,"","https://www.law.cornell.edu/uscode/text/50/3937","briefing"],
  ["Timing of first pay after entering service","Several weeks (informal)","—",S_CHK,"No official DFAS timeline found; shown as a planning tip.","","setup"],
  ["Training orders: PCS or TDY","Unknown","—",S_CHK,"Decides BAH during training and DLA on the first move. Confirm with your training unit or finance.","","move"]
];
const LISTS = {
  setup:{title:"First steps", items:[
    ["Confirm you're paid correctly","Check your first LES in myPay: rank, pay date, BAH location and dependency status. Report errors in writing right away."],
    ["Keep a cash buffer until pay is steady","Six to eight weeks of expenses. Your first pay can be delayed, and moving costs come before reimbursement."],
    ["Set your TSP to at least 5%","In myPay. The 3% default won't capture the full DoD match that starts at 2 years of service."],
    ["Name your SGLI beneficiaries","milConnect → SGLI Online Enrollment System. Confirm your coverage amount."],
    ["Confirm your state of legal residence","It's on your LES and decides whether a state taxes your basic pay."],
    ["Open a separate savings account","Set an automatic transfer for the day after each payday. Aim for $1,000–$2,000 first."],
    ["Review your insurance","Renters or homeowners, auto (update your address) and SGLI."],
    ["Put bills on autopay","Pay credit cards in full automatically. Pull your free credit reports at annualcreditreport.com."],
    ["Handle pre-service debt","Request the SCRA 6% interest cap with your orders. Check whether PSLF fits your student loans."],
    ["Book a free counseling session","Personal Financial Counselor at the Military & Family Readiness Center, or Military OneSource."]
  ]},
  lease:{title:"Before you sign a lease", items:[
    ["Military clause","Lets you end the lease for PCS orders or deployment, with no early-termination fee."],
    ["Total move-in cost in writing","Deposit, first month, application, admin and pet fees."],
    ["Utilities and insurance","Which utilities you pay, average bills, and required renters insurance coverage."],
    ["Verify the landlord","Never pay a deposit before seeing the lease and the unit, in person or by live video."],
    ["Dated move-in photos","Every room, sent to the landlord, so you get your deposit back."],
    ["Free legal review","Your base legal office will look over a lease at no cost."]
  ]},
  move:{title:"Moving checklist", items:[
    ["Look up BAH for the new ZIP code","Then rebuild your budget for the new location."],
    ["Set a maximum rent before house hunting","Use Plan Your Housing with the new location."],
    ["Schedule your move","Government move, PPM or both, through Plan My Move."],
    ["Set aside upfront cash","Deposits, travel and temporary lodging come before reimbursement."],
    ["Give your landlord written notice with orders","SCRA lease termination rules apply."],
    ["Confirm your travel card is active","Know your limit and how split disbursement works."],
    ["Update insurance and vehicle registration","New garaging address for auto insurance; check the new state's rules."],
    ["File your travel voucher within days of arriving","Keep every lodging receipt and weight ticket."],
    ["Check your LES 30 days after arrival","New BAH rate, DLA, and any advance pay repayment."]
  ]},
  benefits:{title:"Quick-start checklist", items:[
    ["Check which fee waivers you qualify for","Look for a $0 annual fee on each statement; if not, ask the issuer about SCRA or MLA treatment and get it in writing."],
    ["Review the benefits on each card","Primary and authorized-user cards, who holds each, and what it's for."],
    ["Activate benefits that need enrollment","Most credits require enrollment on the card's benefits page; some need an app link or an airline selection."],
    ["Set reminders for monthly, quarterly and annual credits","1st of the month; Jan, Apr, Jul and Oct 1; and your card anniversary."],
    ["Check points balances and upcoming trips","Pick one trip you'd take anyway and plan to pay part of it with points."],
    ["Compare redemptions before booking","Cash price vs. points, transfer ratio and fees. Confirm availability before transferring."]
  ]},
  arrive:{title:"Arrival tasks", items:[
    ["File your travel voucher","Within days of arriving, with lodging receipts and weight tickets."],
    ["Check your LES","New BAH location and rate, DLA, and any advance pay repayment."],
    ["Update your address everywhere","Bank, insurers, DEERS, and the new state's vehicle registration rules."],
    ["Attend newcomer financial training","Required at your first duty station."],
    ["Rebuild your budget","With your new BAH and local costs."]
  ]}
};

