# Status (9 Dec 2026)

- Live: https://camrichards-kap.github.io/launch-ready-finance/ serves whatever is on main
  (`git log -1 origin/main`). GitHub Pages deploys automatically on every push to main.
- Build: `python build.py` assembles index.html from src/ and data/; `--check` fails if they differ.
  Edit src/ and data/, never index.html directly.
- Tests: `npm test` = build check + 29 Playwright tests (pay/tax figures, state rules, household,
  checklists, Find a tool, privacy, jsPDF integrity, double-click, local dates, card credits,
  Core three/Max-credit household presets and free-night/companion certificates, step flow, housing fit tool, Roth IRA, printable summary layout, no overflow at
  390/1366). All pass. The jsPDF path isn't covered offline (no local jsPDF); it was checked by hand with a local copy.
- Card credits re-checked 8 Dec 2026. Platinum and Gold confirmed on their Amex product pages. Hilton
  Aspire/Surpass night terms (incl. the Aspire $30k/$60k extra nights), Atmos Summit award mechanics and
  the Chase military fee waiver rest on secondary sources. Added: Delta Platinum, Marriott Boundless,
  IHG Premier, British Airways, Atmos Ascent and Summit, and (9 Dec) The Ritz-Carlton Credit Card.
- Card picker (9 Dec 2026): a native select grouped by issuer replaces the type-in box.
- Card calculator redesigned 3 Dec 2026 (3 design-review rounds). Still below target: spacing and
  typography scored 3/5; footnotes ~13px; per-card breakdown wraps 3–5 lines on phones; hover/focus
  states not reviewed.
- Step flow (3 Dec 2026): Income → Budget → Housing → Move (only if moving: stage assigned/orders,
  "planning a move", or housing = need to find housing) → Savings → Outlook → Summary. Each step has a
  skip link under the intro and Skip to my summary at the bottom; renderFlow() in src/logic.js builds them.
- Housing "Which option fits you?" (3 Dec 2026): 4-question quiz, stacked monthly cost bars vs BAH,
  and the option that costs least over the stay (stayCost/calcFit in src/logic.js), plus trade-offs.
  One design-review round: typography, contrast and states scored 3/5, then all 8 findings were fixed;
  not re-reviewed.
- Roth IRA (3 Dec 2026): Savings page section after the TSP. Projection (capped at $7,500 a person), optional spousal
  account, MAGI income check against the 2026 phase-outs (taxable pay + other household income; BAH/BAS excluded),
  Saver's Credit hint, Roth TSP vs Roth IRA table. Figures in RATES (iraLimit, rothPhase, saver) with SOURCES rows.
  Deadline row says "April 2027" because no IRS page yet states the 2026-year date.
- Printable summary reworked (3 Dec 2026) from 4 research briefs (officers, enlisted, spouses/families, Roth facts).
  Page 1: tiles, 6 next steps (who/by), key dates, free help. Page 2: money map + "Who pays what" bill sheet (last 4
  digits only). Page 3: "If you're away" checklist, questions, notes. Page 4: card credits checklist (12-month grid;
  member+spouse copies merged with two boxes). Then the details appendix. Works in screen, print, HTML file and jsPDF.
  Two design-review rounds (round 2: no criterion below 3; all its fixes applied, not re-reviewed). Still open: the
  site-wide `.kind.guide` tag stretches full width; the summary toolbar has two primary buttons.
- Housing "Try an example" (6 Dec 2026) is sized to the member: BAH for their grade, dependents and destination
  sets rent ((BAH - utilities) x 0.95, to $25), utilities scale with household size and local costs, home price is
  21 x a year's rent, tax/insurance scale with price. An untouched example follows changes to rank or location.
- Missing: the original docs/audit-log.md (never pushed; CLAUDE.md was rewritten short); no share/OG tags,
  canonical tag or favicon.
- Next step: confirm the Amex figures on americanexpress.com (approve the site in the
  Claude app on the computer).

## Open questions
1. Do the original CLAUDE.md and docs/audit-log.md still exist somewhere? If not, start a fresh audit log.
2. Should the Free money message say "if your issuer waives fees" more clearly? Active-duty waivers are issuer policy, not law.
