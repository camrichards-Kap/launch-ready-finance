// Behavior tests for index.html. Expected figures come from docs/audit-log.md and the
// 2026 tables (DFAS pay table, IRS Rev. Proc. 2025-32 brackets/standard deduction).
const { test, expect } = require("@playwright/test");
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");

const FILE = path.join(__dirname, "..", "index.html");
const URL_ = pathToFileURL(FILE).href;
const PAGES = ["home", "setup", "pay", "budget", "housing", "move", "wealth", "outlook", "summary", "briefing", "help"];

/* Open the page with privacy instrumentation: every storage write, cookie, IndexedDB/Cache
   open and off-machine request is recorded; console errors and page errors are collected. */
async function open(page, hash = "") {
  const errors = [], offsite = [];
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", e => errors.push(String(e)));
  page.on("request", r => { if (!/^(file|data|blob):/.test(r.url())) offsite.push(r.url()); });
  await page.addInitScript(() => {
    const log = window.__storage = [];
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) { log.push(`Storage.setItem(${k})`); return set.call(this, k, v); };
    const ck = Object.getOwnPropertyDescriptor(Document.prototype, "cookie");
    Object.defineProperty(Document.prototype, "cookie", {
      configurable: true, get() { return ck.get.call(this); },
      set(v) { log.push(`cookie=${v}`); ck.set.call(this, v); },
    });
    const idb = indexedDB.open.bind(indexedDB);
    indexedDB.open = (...a) => { log.push(`indexedDB.open(${a[0]})`); return idb(...a); };
    if (window.caches) { const co = caches.open.bind(caches); caches.open = (...a) => { log.push(`caches.open(${a[0]})`); return co(...a); }; }
  });
  await page.goto(URL_ + (hash ? "#" + hash : ""));
  await expect(page.locator("#pay-take")).not.toHaveText("—");
  return { errors, offsite };
}

const go = (page, id) => page.evaluate(h => { location.hash = h; }, id);

/* Set pay fields through the real controls, in the order given (grade before yos). */
async function setPay(page, fields) {
  await go(page, "pay");
  await page.locator("details.more", { has: page.locator("#p-filing") }).evaluate(d => { d.open = true; });
  for (const [k, v] of fields) {
    if (k === "deps") { await page.click(`label:has(> input[name="p-deps"][value="${v}"])`); continue; }
    const el = page.locator(`#p-${k}`);
    if (await el.evaluate(e => e.tagName === "SELECT")) await el.selectOption(String(v));
    else await el.fill(String(v));
  }
}
const pay = page => page.evaluate("LAST.pay");
/* Amount cell of the pay-ledger row whose label starts with `label`. */
const cell = (page, label) => page.locator("#pay-ledger tr")
  .filter({ has: page.locator("td:first-child", { hasText: new RegExp("^" + label) }) }).locator("td").last();

test.describe("build", () => {
  test("init() is the last statement of the script", () => {
    const html = fs.readFileSync(FILE, "utf8");
    const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    expect(scripts.length).toBe(1);
    expect(scripts[0][1].trim().endsWith("init();")).toBe(true);
  });
  test("[hidden] rule is present and the zoom overlay does not block clicks", async ({ page }) => {
    const html = fs.readFileSync(FILE, "utf8");
    expect(html).toContain("[hidden]{display:none!important}");
    await open(page);
    const hit = await page.evaluate(() => document.elementFromPoint(innerWidth / 2, innerHeight / 2).closest("#zoom"));
    expect(hit).toBeNull();
    await expect(page.locator("#zoom")).toBeHidden();
  });
});

test("smoke: every page routes with a visible heading and no console errors", async ({ page }) => {
  const { errors } = await open(page);
  for (const id of PAGES) {
    await go(page, id);
    await expect(page.locator(`[data-page="${id}"]`)).toBeVisible();
    await expect(page.locator(`[data-page="${id}"] h1`)).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test.describe("pay engine", () => {
  test("O-1 under 2 years: basic pay 4,150.20", async ({ page }) => {
    await open(page);
    await setPay(page, [["grade", "O-1"], ["yos", "0"]]);
    expect((await pay(page)).base).toBe(4150.2);
    await expect(cell(page, "Basic pay")).toHaveText("$4,150.20");
  });

  test("O-1 single: federal tax 316.36/month", async ({ page }) => {
    await open(page);
    await setPay(page, [["grade", "O-1"], ["yos", "0"], ["filing", "single"], ["kids", "0"], ["tsptype", "roth"], ["tsp", "5"]]);
    expect((await pay(page)).fed).toBeCloseTo(316.36, 2);
    await expect(cell(page, "Federal income tax")).toHaveText("−$316.36");
  });

  test("traditional TSP lowers taxable pay and federal tax; Roth does not", async ({ page }) => {
    await open(page);
    await setPay(page, [["grade", "O-1"], ["yos", "0"], ["filing", "single"], ["tsp", "5"], ["tsptype", "roth"]]);
    const roth = await pay(page);
    await setPay(page, [["tsptype", "trad"]]);
    const trad = await pay(page);
    expect(roth.annualTaxable).toBeCloseTo(4150.2 * 12, 2);
    expect(trad.annualTaxable).toBeCloseTo(4150.2 * 12 - trad.tsp * 12, 2);
    expect(trad.tsp).toBeCloseTo(4150.2 * 0.05, 2);
    expect(trad.fed).toBeLessThan(roth.fed);
    expect(trad.fed).toBeCloseTo(291.46, 2); // (47,312.28 - 16,100) taxable: 1,240 + 12% of the rest, / 12
    expect(trad.take).toBeGreaterThan(roth.take);
  });

  test("child tax credit zeroes federal tax for E-3, head of household, 3 children", async ({ page }) => {
    await open(page);
    await setPay(page, [["grade", "E-3"], ["yos", "0"], ["deps", "1"], ["filing", "hoh"], ["kids", "3"]]);
    const p = await pay(page);
    expect(p.base).toBe(2836.8);
    expect(p.fedGross).toBeGreaterThan(0);
    expect(p.fed).toBe(0);
    await expect(cell(page, "Federal income tax")).toHaveText(/^−?\$0\.00$/);
    await expect(page.locator("#pay-flags")).toContainText("child tax credit");
  });
});

test.describe("state picker", () => {
  test("Texas: 0%", async ({ page }) => {
    await open(page);
    await setPay(page, [["stateCode", "TX"]]);
    await expect(page.locator("#p-state")).toHaveValue("0");
    await expect(page.locator("#p-statehint")).toContainText("No state income tax");
    expect((await pay(page)).state).toBe(0);
  });
  test("Georgia: about 4.4%", async ({ page }) => {
    await open(page);
    await setPay(page, [["grade", "O-1"], ["yos", "0"], ["stateCode", "GA"]]);
    await expect(page.locator("#p-state")).toHaveValue("4.4");
    await expect(page.locator("#p-statehint")).toContainText("About 4.4%");
    expect((await pay(page)).state).toBeCloseTo(4150.2 * 0.044, 2);
  });
  test("California resident stationed in Colorado: 0%", async ({ page }) => {
    await open(page);
    await setPay(page, [["mha", "CO046"], ["stateCode", "CA"]]);
    await expect(page.locator("#p-state")).toHaveValue("0");
    await expect(page.locator("#p-statehint")).toContainText("Your duty station is in CO");
    expect((await pay(page)).state).toBe(0);
  });
});

test("household table and summary", async ({ page }) => {
  const { errors } = await open(page);
  await setPay(page, [["grade", "O-1"], ["yos", "0"], ["filing", "single"]]);
  await expect(page.locator("#hh-sum")).toBeHidden();
  await page.click("#inc-add");
  await page.selectOption('[data-inc="0.cat"]', "spouseCiv");
  await page.fill('[data-inc="0.amt"]', "3000");
  await page.selectOption('[data-inc="0.basis"]', "gross");

  const t = page.locator("#hh-table");
  await expect(t.locator("tbody tr")).toHaveCount(3); // you, spouse, total
  await expect(t.locator("tr.total")).toContainText("Household total");
  await expect(page.locator("#hh-sum")).toBeVisible();
  await expect(page.locator("#hh-flags")).toContainText("filing status is single"); // spouse income but not MFJ
  const hh = await page.evaluate("LAST.hh");
  expect(hh.rows).toHaveLength(1);
  expect(hh.rows[0].gross).toBe(3000);
  expect(hh.rows[0].fed).toBeGreaterThan(0); // spouse wages add federal tax on the combined return
  expect(hh.hhTake).toBeCloseTo(hh.primTake + hh.rows[0].take, 6);
  const fmt = v => "$" + Math.round(v).toLocaleString("en-US");
  await expect(page.locator("#hh-sum .v")).toHaveText(fmt(hh.hhTake));

  await go(page, "summary");
  const doc = page.locator("#doc");
  await expect(doc).not.toBeEmpty();
  await expect(doc).toContainText(fmt(hh.hhTake));
  // Nothing in the printable summary is clickable.
  expect(await doc.locator("a, button, input, select, textarea, summary, [onclick], [tabindex], [contenteditable]").count()).toBe(0);
  expect(errors).toEqual([]);
});

test("checklists are read-only collapsed lists", async ({ page }) => {
  await open(page);
  const lists = page.locator("details.checklist");
  expect(await lists.count()).toBe(5);
  for (const d of await lists.all()) {
    expect(await d.evaluate(e => e.open)).toBe(false);
    expect(await d.locator("input, button, select, textarea, a").count()).toBe(0);
    expect(await d.locator("li").count()).toBeGreaterThan(0);
  }
});

test("every Find a tool entry lands on a visible element", async ({ page }) => {
  const { errors } = await open(page);
  const n = await page.evaluate("FINDER.length");
  expect(n).toBeGreaterThan(15);
  const missed = [];
  for (let i = 0; i < n; i++) {
    await go(page, "help");
    await page.fill("#finder-q", "");
    const item = await page.evaluate(i => FINDER[i], i);
    await page.click(`#finder-list [data-find="${i}"]`);
    await expect(page.locator(`[data-page="${item.page}"]`), item.q).toBeVisible();
    await page.waitForTimeout(120); // finderGo opens details and scrolls after 60 ms
    if (!(await page.locator(item.at).first().isVisible())) missed.push(item.at);
  }
  expect(missed).toEqual([]);
  expect(errors).toEqual([]);
});

test("privacy: no storage, cookies or network after a full run-through", async ({ page }) => {
  const { errors, offsite } = await open(page);
  await setPay(page, [["grade", "E-4"], ["yos", "2"], ["deps", "1"], ["filing", "mfj"], ["kids", "1"], ["stateCode", "GA"], ["les", "4200"]]);
  await page.click("#inc-add"); // still on the pay page
  await page.fill('[data-inc="0.amt"]', "2500");
  await go(page, "budget"); await page.click("#b-example");
  await go(page, "housing");
  await page.click('label:has(> input[name="q-house"][value="move"])');
  await page.click("#h-example");
  for (const id of PAGES) await go(page, id);
  await go(page, "summary");
  await page.fill("#sum-name", "Test Member");
  await expect(page.locator("#doc")).toContainText("Test Member");
  const s = await page.evaluate(() => ({
    log: window.__storage, ls: localStorage.length, ss: sessionStorage.length, cookie: document.cookie,
  }));
  expect(s).toEqual({ log: [], ls: 0, ss: 0, cookie: "" });
  expect(offsite).toEqual([]);
  expect(errors).toEqual([]);
});

/* Card-credit figures re-checked 9 Dec 2026 (see the "Credit card benefits" SOURCES row). */
test("card guide: credit figures from the 9 Dec 2026 review", async ({ page }) => {
  await open(page, "briefing");
  const c = await page.evaluate(() => Object.fromEntries(CARDS.map(c => [c.id, {
    fee: c.fee, notes: c.notes || "", st: c.st || "o", src: c.src,
    ben: Object.fromEntries(c.ben.map(b => [b.id, b])) }])));
  expect(await page.evaluate("BEN_VERIFIED")).toBe("9 Dec 2026");
  // Corrections
  expect(c.surpass.fee).toBe(150);
  expect(c.surpass.notes).not.toMatch(/\$0 the first year/);
  expect(c.schwab.ben.apprec.note).toMatch(/\$100 .*\$250,000.*\$200 at \$1 million.*\$1,000 at \$10 million/);
  expect(c.schwab.ben.cash.note).toMatch(/0\.8 cents/);
  expect(c.bcp.ben.disney).toMatchObject({ name: "Disney Streaming Credit", amt: 120, per: "m" });
  expect(c.vx.notes).toMatch(/Priority Pass guests cost \$35/);
  expect(c.plat.notes).toMatch(/Airbnb Experiences credit of up to \$250/);
  // Additions
  expect(c.gold.ben.thc.name).toMatch(/up to \$100 per stay/);
  expect(c.aspire.ben.prop.name).toMatch(/Waldorf Astoria \/ Conrad.*\$100/);
  expect(c.brilliant.ben.prop.name).toMatch(/Ritz-Carlton \/ St\. Regis.*\$100/);
  expect(c.deltares.ben.lounge.note).toMatch(/Unlimited Sky Club visits after \$75,000/);
  expect(c.csp.notes).toMatch(/Apple TV .*31 Dec 2026/);
  expect(c.vx.ben.pc.name).toMatch(/Premier Collection.*\$100/);
  expect(c.united).toMatchObject({ fee: 150, st: "o" });
  expect(c.united.src).toContain("creditcards.chase.com");
  expect(c.united.ben.jsx).toMatchObject({ amt: 100, per: "a" });
  expect(c.united.ben.ge).toMatchObject({ amt: 120, per: "y4" });
  // Unchanged amounts that the review confirmed
  for (const [card, id, amt] of [["plat", "hotel", 600], ["plat", "uber", 200], ["plat", "ent", 300], ["plat", "resy", 400],
    ["gold", "dining", 120], ["gold", "dunkin", 84], ["aspire", "resort", 400], ["csr", "edit", 500], ["csp", "hotel", 100], ["vx", "travel", 300]])
    expect(c[card].ben[id].amt, `${card}.${id}`).toBe(amt);
  // The guide renders the new items and the review date
  await expect(page.locator("#bver")).toHaveText("9 Dec 2026");
  const guide = await page.locator(".bcat-d").allTextContents();
  expect(guide.join(" ")).toContain("Disney Streaming Credit");
  expect(guide.join(" ")).toContain("JSX credit");
});

test("Core three and Max-credit household presets; free nights and companion tickets", async ({ page }) => {
  const { errors } = await open(page, "briefing");
  await expect(page.locator("#cardFree")).toHaveCount(0);
  const cards = () => page.evaluate("plan.cards.map(h=>h.card+':'+h.owner)");
  await page.click("#cardCore");
  expect(await cards()).toEqual(["plat:me", "gold:me", "cfu:me"]);
  let c = await page.evaluate("LAST.cards");
  expect(c.food).toBe(1324);           // Plat Uber 200 + Resy 400 + lulu 300, Gold 424
  expect(c.fees).toBe(0);              // Amex waiver; Freedom Unlimited has no fee
  await expect(page.locator("#bc-flags")).toContainText("Core three:");
  // The monthly average is explained, and each card's payout is shown per period
  await expect(page.locator("#bc-foodsub")).toContainText("$1,324 a year ÷ 12");
  const uber = page.locator("#bc-table tbody tr", { hasText: "Uber / Uber Eats" });
  await expect(uber).toContainText("Platinum $15/mo ($35 in Dec)");
  await expect(uber).toContainText("Gold $10/mo");
  await expect(page.locator("#bc-certs")).toContainText("None on these cards");
  await page.click("#cardMax");
  const o = await cards();
  expect(o.length).toBe(13);
  expect(o.filter(x => x.endsWith(":spouse")).length).toBe(7);
  c = await page.evaluate("LAST.cards");
  expect(c.fees).toBe(0);
  expect(c.ck).toEqual({ night: 2, companion: 1 });   // Aspire, Brilliant; Delta Reserve
  await expect(page.locator("#bc-certs")).toContainText("2 free nights · 1 companion ticket a year");
  await expect(page.locator("#bc-flags")).toContainText("13 cards between them");
  // Adding a card with an unconfirmed military waiver counts its fee
  // Cards are chosen from a pick list grouped by issuer; choosing one adds it
  expect(await page.locator("#cardPick option").count()).toBe(await page.evaluate("CARDS.length") + 1);
  expect(await page.locator("#cardPick optgroup").evaluateAll(g => g.map(x => x.label))).toEqual(["American Express", "Chase", "Bank of America", "Capital One", "Citi"]);
  await page.selectOption("#cardPick", "ascent");
  await expect(page.locator("#cardPick")).toHaveValue("");
  await expect(page.locator("#cardAdd")).toBeHidden();
  c = await page.evaluate("LAST.cards");
  expect(c.fees).toBe(95);
  expect(c.ck.companion).toBe(2);
  // The guide lists certificates in their own section
  const certs = await page.locator('.bcat-d[data-cat="certs"]').textContent();
  for (const s of ["Hilton Honors American Express Aspire", "Delta SkyMiles Platinum", "Marriott Bonvoy Boundless", "IHG One Rewards Premier", "World of Hyatt", "Travel Together Ticket", "The Ritz-Carlton Credit Card"]) expect(certs).toContain(s);
  // Ritz-Carlton: $300 airline credit counts, the 85,000-point night is a certificate, the fee is assumed waived
  await page.evaluate(() => { plan.cards = []; renderCards(); recalcCards(); });
  await page.selectOption("#cardPick", "ritz");
  c = await page.evaluate("LAST.cards");
  expect(c).toMatchObject({ year: 330, fees: 0, feesStd: 450, ck: { night: 1, companion: 0 } });
  expect(errors).toEqual([]);
});

test("referral links are disclosed, marked sponsored and open the issuer's site", async ({ page }) => {
  const { errors } = await open(page, "briefing");
  await expect(page.locator("#bref .ref-disc")).toContainText("my referral links");
  await expect(page.locator("#bref .ref-disc")).toContainText("may earn points");
  const links = await page.locator("#bref .reflist a").evaluateAll(a => a.map(x => ({ host: new URL(x.href).hostname, rel: x.rel, target: x.target })));
  expect(links.map(l => l.host)).toEqual(["americanexpress.com", "americanexpress.com", "americanexpress.com", "www.referyourchasecard.com", "www.referyourchasecard.com"]);
  for (const l of links) { expect(l.rel).toContain("sponsored"); expect(l.rel).toContain("noopener"); expect(l.target).toBe("_blank"); }
  await expect(page.locator("#bref .reflist a")).toHaveText(["Amex GoldUp to 100,000 points", "Blue Cash PreferredUp to $300 back", "Any other AmexOffers vary by card", "Chase Sapphire75,000 or 100,000 points", "Chase Freedom$200 bonus"]);
  await expect(page.locator("#bref .hint")).toContainText("9 Dec 2026");
  expect(await page.evaluate(() => SOURCES.some(r => /Referral welcome offers/.test(r[0])))).toBe(true);
  // The disclosure comes before the first link
  expect(await page.evaluate(() => !!(document.querySelector("#bref .ref-disc").compareDocumentPosition(document.querySelector("#bref .reflist a")) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  expect(errors).toEqual([]);
});

test("step flow: one path, Move only when moving, skip links at top and bottom", async ({ page }) => {
  const { errors } = await open(page, "housing");
  const nav = id => page.evaluate(id => {
    const s = document.querySelector(`[data-page="${id}"]`);
    return { eb: s.querySelector(".head .eyebrow").textContent, skip: s.querySelector(".skipnav a").getAttribute("href"),
      next: [...s.querySelectorAll(".next")].pop().querySelector(".btn.primary").getAttribute("href"),
      toSummary: !![...s.querySelectorAll(".next")].pop().querySelector('.btn.ghost[href="#summary"]') };
  }, id);
  expect(await nav("housing")).toEqual({ eb: "Your plan · Step 3 of 5", skip: "#wealth", next: "#wealth", toSummary: true });
  expect(await nav("outlook")).toEqual({ eb: "Your plan · Step 5 of 5", skip: "#summary", next: "#summary", toSummary: false });
  await page.click('label:has(> input[name="q-house"][value="move"])');
  expect(await nav("housing")).toMatchObject({ eb: "Your plan · Step 3 of 6", next: "#move" });
  expect(await nav("move")).toMatchObject({ eb: "Your plan · Step 4 of 6", next: "#wealth" });
  // Following the primary button from Income ends on the summary
  await go(page, "pay");
  const seen = [];
  for (let i = 0; i < 8; i++) {
    const id = await page.evaluate(() => location.hash.slice(1));
    seen.push(id);
    if (id === "summary") break;
    await page.locator(`[data-page="${id}"] .next .btn.primary`).last().click();
  }
  expect(seen).toEqual(["pay", "budget", "housing", "move", "wealth", "outlook", "summary"]);
  expect(errors).toEqual([]);
});

test("housing: which option fits, cost bars and lowest cost over the stay", async ({ page }) => {
  const { errors } = await open(page, "housing");
  await page.click('label:has(> input[name="q-house"][value="move"])');
  await expect(page.locator("#fit-v")).toHaveText("—");
  await page.click("#h-example");
  const pick = (q, v) => page.click(`label:has(> input[name="fq-${q}"][value="${v}"])`);
  await pick("years", "3");
  // Example for an O-1 without dependents at Colorado Springs, BAH $1,959: utilities $160, rent (1,959 - 160) x 0.95 = $1,700.
  // Renting over 3 years: 1,700 x 12 x (1 + 1.03 + 1.0609) + 178 x 36 = 69,462; on base (1,959 + 18) x 36 = 71,172.
  // $1,710 apart, under $50 a month, so it's a close call.
  expect(await page.inputValue("#h-rent")).toBe("1700");
  await expect(page.locator("#fit-v")).toHaveText("Renting");
  await expect(page.locator("#fit-s")).toContainText("Close call: renting and living on base are within $1,710 over 3 years");
  await expect(page.locator("#fit-bars .fb-row")).toHaveCount(3);
  await pick("cash", "lt5"); await pick("stay", "maybe"); await pick("base", "no");
  await expect(page.locator("#fit-bars .fb-row.off")).toHaveCount(1);
  await expect(page.locator("#fit-s")).toContainText("less than buying");
  const notes = await page.locator("#fit-notes").innerText();
  expect(notes).toContain("Buying needs about $12,900 at closing"); // 3% of a $430,000 example home
  expect(notes).toContain("SCRA lets you end a lease for PCS orders");
  expect(notes).toContain("left out because you said it isn't offered");
  await pick("years", "2");
  await expect(page.locator("#fit-notes")).toContainText("Selling after 2 years");
  expect(await page.locator("#h-years").inputValue()).toBe("2"); // quiz and the rent-vs-buy field share one value
  await go(page, "summary");
  await expect(page.locator("#doc")).toContainText("Costs least over 2 years: renting.");
  expect(errors).toEqual([]);
});

test("Roth IRA: projection, yearly cap, income test and spousal rule", async ({ page }) => {
  const { errors } = await open(page, "wealth");
  // $300 a month for 20 years at 5% after inflation, compounded monthly: 300 x ((1.05^(1/12))^240 - 1) / r = $121,741.
  await page.fill("#ira-amt", "300");
  await expect(page.locator("#ira-v")).toHaveText("$121,741");
  await expect(page.locator("#ira-flags")).toContainText("under the $153,000 limit");
  await page.fill("#ira-amt", "900"); // over the 2026 limit of $7,500 a year = $625 a month
  await expect(page.locator("#ira-ledger")).toContainText("capped at $625");
  await page.fill("#ira-amt", "300");
  await page.check("#ira-spouse"); // default filing status is single
  await expect(page.locator("#ira-flags")).toContainText("only contribute from yours if you file jointly");
  await expect(page.locator("#ira-v")).toHaveText("$243,483");
  // A high household income lands above the 2026 joint phase-out ($242,000–$252,000).
  await page.evaluate(() => { plan.p.filing = "mfj"; plan.inc = [Object.assign(newSource(), { cat: "spouseCiv", amt: "25000", basis: "gross" })]; recalc(); });
  await expect(page.locator("#ira-flags")).toContainText("above the $252,000 limit");
  await go(page, "summary");
  await expect(page.locator("#doc")).toContainText("Over the limit");
  expect(errors).toEqual([]);
});

test("printable summary: page order, key dates, bills, away list and card checklist", async ({ page }) => {
  const { errors } = await open(page);
  await setPay(page, [["les", "4000"]]);
  await go(page, "wealth"); await page.fill("#ira-amt", "250");
  await page.evaluate(() => maxHousehold());
  await go(page, "summary");
  const S = await page.evaluate(() => { const s = buildSummary(); return { titles: s.sections.map(x => x.title), pages: s.sections.filter(x => x.page).map(x => x.title), steps: s.sections.find(x => x.type === "steps").steps.length, dates: s.sections.find(x => x.type === "dates").dates.map(d => d[0]) }; });
  expect(S.titles.slice(0, 9)).toEqual(["At a glance", "Do these next", "Key dates", "Free help", "Monthly money map", "Who pays what", "If you're away or something happens", "Questions to bring", "Decisions and notes"]);
  expect(S.pages).toEqual(["Monthly money map", "If you're away or something happens", "Card credits checklist"]);
  expect(S.steps).toBeLessThanOrEqual(6);
  expect(S.dates).toEqual(expect.arrayContaining(["1st and 15th", "Every month", "Jan, Apr, Jul, Oct", "Tax day, April 2027"]));
  const doc = page.locator("#doc");
  await expect(doc).toContainText("800-342-9647");
  await expect(doc).toContainText("Write only the last 4 digits");
  // Member and spouse both hold a Platinum: one row, two boxes in each of the 12 months.
  const uber = doc.locator("table.cgrid tr", { hasText: "Uber Cash ($35 in Dec)" }).first();
  await expect(uber.locator("td").nth(2)).toHaveText("Both");
  await expect(uber.locator("td.m")).toHaveCount(12);
  await expect(uber.locator("td.m").first().locator("i.bx")).toHaveCount(2);
  await expect(doc.locator("table.cgrid tr.h")).toHaveText(["Monthly", "Quarterly", "Every 6 months"]);
  // Quarterly credits get four boxes, each spanning three months.
  const resy = doc.locator("table.cgrid tr", { hasText: "Resy dining credit" }).first();
  await expect(resy.locator("td.span")).toHaveCount(4);
  const txt = await page.evaluate("summaryText()");
  expect(txt).toContain("[ ][ ] Platinum: Uber Cash ($35 in Dec), $15 a month (Both)");
  expect(txt).toContain("Once a year");
  expect(txt).toContain("Hilton Free Night Reward");
  expect(txt).toContain("1 companion ticket");
  expect(txt).not.toMatch(/NaN|undefined/);
  expect(await doc.locator("a, button, input, select, textarea, summary, [onclick], [tabindex], [contenteditable]").count()).toBe(0);
  expect(errors).toEqual([]);
});

test("housing example follows rank, dependents and destination", async ({ page }) => {
  const { errors } = await open(page);
  await setPay(page, [["grade", "E-3"]]);
  await go(page, "housing");
  await page.click('label:has(> input[name="q-house"][value="move"])');
  await page.click("#h-example");
  // E-3 without dependents at Colorado Springs: BAH $1,689, utilities $160, rent (1,689 - 160) x 0.95 = $1,450; home 1,450 x 12 x 21 = $365,000.
  expect(await page.inputValue("#h-rent")).toBe("1450");
  expect(await page.inputValue("#h-price")).toBe("365000");
  await expect(page.locator("#h-flags")).toContainText("Example sized for an E-3 without dependents");
  // Untouched example follows a new destination: Anniston, AL is far cheaper.
  await page.selectOption("#h-mha", "AL001");
  await expect.poll(() => page.inputValue("#h-rent")).not.toBe("1450");
  expect(Number(await page.inputValue("#h-rent"))).toBeLessThan(1100);
  // Once the user types their own rent, a later change leaves it alone.
  await page.fill("#h-rent", "999");
  await page.selectOption("#h-mha", "CA019");
  await page.waitForTimeout(100);
  expect(await page.inputValue("#h-rent")).toBe("999");
  expect(errors).toEqual([]);
});

test.describe("ship-check hardening", () => {
  const CDN = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";

  test("jsPDF is pinned by integrity hash: a tampered CDN file never runs", async ({ page }) => {
    await page.route(CDN, r => r.fulfill({ body: "window.__pwned=true;", contentType: "application/javascript", headers: { "access-control-allow-origin": "*" } }));
    await open(page);
    await setPay(page, [["les", "4000"]]);
    await go(page, "summary");
    await page.click("#btnPdf");
    await expect(page.locator("#saveMsg")).toContainText("couldn't load");
    const s = await page.evaluate(() => ({ pwned: window.__pwned || false, tags: [...document.scripts].filter(x => x.src.includes("jspdf")).map(x => [x.integrity, x.crossOrigin]) }));
    expect(s.pwned).toBe(false);
    expect(s.tags).toEqual([["sha512-qZvrmS2ekKPF2mSznTQsxqPgnpkI4DNTlrdUmTzrDgektczlKNRRhy5X5AAOnx5S09ydFYWWNSfcEqDTTHgtNA==", "anonymous"]]);
  });

  test("double-clicking a download saves one file; a later click saves again", async ({ browser }) => {
    const ctx = await browser.newContext({ acceptDownloads: true });
    const page = await ctx.newPage();
    await open(page);
    await setPay(page, [["les", "4000"]]);
    await go(page, "summary");
    const dls = []; page.on("download", d => dls.push(d.suggestedFilename()));
    await page.dblclick("#btnHtml");
    await page.click("#btnHtml");
    await page.waitForTimeout(600);
    expect(dls).toHaveLength(1);
    await page.waitForTimeout(800); // lock releases 1 s after the save
    await page.click("#btnHtml");
    await expect.poll(() => dls.length).toBe(2);
    await ctx.close();
  });

  test("download filenames use the user's local date, not UTC", async ({ browser }) => {
    const ctx = await browser.newContext({ timezoneId: "America/Denver" });
    const page = await ctx.newPage();
    await page.clock.setFixedTime(new Date("2026-12-02T19:30:00-07:00")); // 02:30 on 3 Dec in UTC
    await page.goto(URL_);
    expect(await page.evaluate("today()")).toBe("2026-12-02");
    await ctx.close();
  });

  test("a nonsense TSP return rate never shows NaN or breaks the chart", async ({ page }) => {
    const { errors } = await open(page);
    await go(page, "wealth");
    await page.evaluate(() => { const e = document.getElementById("t-ret"); e.value = "-5000"; e.dispatchEvent(new Event("input", { bubbles: true })); });
    for (const id of ["wealth", "summary"]) { await go(page, id); await expect(page.locator(`[data-page="${id}"]`)).not.toContainText("NaN"); }
    expect(errors).toEqual([]);
  });
});

for (const width of [390, 1366]) {
  test(`no horizontal overflow at ${width}px on any page`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const { errors } = await open(page);
    await setPay(page, [["grade", "O-1"]]);
    await page.click("#inc-add"); // render the household rows and table too
    for (const id of PAGES) {
      await go(page, id);
      await expect(page.locator(`[data-page="${id}"]`)).toBeVisible();
      const over = await page.evaluate(() => {
        const W = document.documentElement.clientWidth;
        const wide = [...document.querySelectorAll("[data-page]:not([hidden]) *")]
          .filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > W + 1 && getComputedStyle(e).position !== "fixed" && !e.closest(".tbl, [style*='overflow']"); })
          .slice(0, 3).map(e => e.tagName + (e.id ? "#" + e.id : "") + "." + e.className);
        return { scroll: document.documentElement.scrollWidth, W, wide };
      });
      expect(over.scroll, `${id}: ${over.wide.join(", ")}`).toBeLessThanOrEqual(over.W);
    }
    expect(errors).toEqual([]);
  });
}

test("card explorer: tap a card to open its benefits, add it, search and close", async ({ page }) => {
  await open(page, "briefing");
  const n = await page.evaluate(() => CARDS.length);
  await expect(page.locator("#bx .bx-card")).toHaveCount(n);
  await expect(page.locator("#bxTop .bx-card")).toHaveCount(8);
  await expect(page.locator("#bxTop .bx-card").first()).toContainText("Platinum");
  // Hilton Aspire: credits, the free night, the bank's page and the fee note
  await page.locator('#bx [data-bx="aspire"]').click();
  const d = page.locator("#bxd");
  await expect(d).toBeVisible();
  await expect(d.locator("h3")).toHaveText("Hilton Honors American Express Aspire");
  await expect(d).toContainText("Hilton Free Night Reward");
  await expect(d).toContainText("$550 annual fee");
  await expect(d).toContainText("9 Dec 2026");
  const link = d.locator(".bxd-foot a");
  await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  expect(new URL(await link.getAttribute("href")).hostname).toBe("www.americanexpress.com");
  // every benefit of the card is in the open card
  const names = await page.evaluate(() => CARDS.find(c => c.id === "aspire").ben.map(b => b.name));
  for (const nm of names) await expect(d).toContainText(nm);
  await d.locator("[data-bxadd]").click();
  expect(await page.evaluate(() => plan.cards.map(c => c.card))).toEqual(["aspire"]);
  await expect(d.locator(".bxd-msg")).toHaveText("Added to your cards.");
  await page.keyboard.press("Escape");
  await expect(d).toBeHidden();
  await expect(page.locator('#bx [data-bx="aspire"]')).toHaveClass("bx-card on");
  // reopening a card already in the list offers the calculator, not a duplicate
  await page.locator('#bx [data-bx="aspire"]').click();
  await expect(d.locator("[data-bxadd]")).toHaveText("Go to calculator");
  await expect(d.locator(".bxd-msg")).toHaveText("In your cards.");
  await d.locator("[data-bxadd]").click();
  await expect(d).toBeHidden();
  expect(await page.evaluate(() => plan.cards.length)).toBe(1);
  // the close button works from its centre
  await page.locator('#bx [data-bx="plat"]').click();
  await d.locator(".bxd-x").click();
  await expect(d).toBeHidden();
  // searching a benefit finds cards that only mention it in a note or group
  await page.fill("#bxq", "lounge");
  await expect(page.locator('#bx [data-bx="deltares"]')).toBeVisible();
  await expect(page.locator("#bx .bx-h:visible")).toHaveCount(0);
  await expect(page.locator("#bxCount")).toContainText("cards mention");
  // search by benefit, then by nothing that exists
  await page.fill("#bxq", "companion");
  const shown = await page.locator("#bx .bx-card:visible").count();
  expect(shown).toBeGreaterThan(2);
  expect(shown).toBeLessThan(n);
  await page.fill("#bxq", "zzzz");
  await expect(page.locator("#bxNone")).toBeVisible();
  await page.fill("#bxq", "");
  await expect(page.locator("#bx .bx-card:visible")).toHaveCount(n);
  // United Club: the credits Chase lists add up, and the lounge membership is there
  expect(await page.evaluate(() => ["unitedclub", "unitedquest"].map(id => CARDS.find(c => c.id === id).ben.filter(b => b.quant).reduce((s, b) => s + b.amt, 0)))).toEqual([890, 860]);
  await page.locator('#bx [data-bx="unitedclub"]').click();
  await expect(d).toContainText("United Club membership for you and a guest");
  await expect(d).toContainText("$695 annual fee");
  await page.keyboard.press("Escape");
  await expect(d).toBeHidden();
  expect(await page.evaluate(() => SOURCES.some(r => /United Club, United Quest and Southwest Priority/.test(r[0])))).toBe(true);
  // every card opens without an error and names its bank's page
  const bad = await page.evaluate(() => CARDS.filter(c => { openCardInfo(c.id); const ok = document.querySelector("#bxd h3").textContent === c.name && document.querySelector("#bxd .bxd-foot a").href === new URL(c.src).href; document.querySelector("#bxd").close(); return !ok; }).map(c => c.id));
  expect(bad).toEqual([]);
});
