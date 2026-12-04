# Status (3 Dec 2026)

- Live: https://camrichards-kap.github.io/launch-ready-finance/ serves whatever is on main
  (`git log -1 origin/main`). GitHub Pages deploys automatically on every push to main.
- Build: `python build.py` assembles index.html from src/ and data/; `--check` fails if they differ.
  Edit src/ and data/, never index.html directly.
- Tests: `npm test` = build check + 24 Playwright tests (pay/tax figures, state rules, household,
  checklists, Find a tool, privacy, jsPDF integrity, double-click, local dates, card credits,
  Free money/Example household, step flow, housing fit tool, no overflow at 390/1366). All pass.
- Card credits re-checked 3 Dec 2026. Amex and Schwab figures rest on secondary sources
  (Amex pages need JavaScript; schwab.com blocks automated reading).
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
- Missing: the original docs/audit-log.md (never pushed; CLAUDE.md was rewritten short); no share/OG tags,
  canonical tag or favicon.
- Next step: confirm the Amex figures on americanexpress.com (approve the site in the
  Claude app on the computer).

## Open questions
1. Do the original CLAUDE.md and docs/audit-log.md still exist somewhere? If not, start a fresh audit log.
2. Should the Free money message say "if your issuer waives fees" more clearly? Active-duty waivers are issuer policy, not law.
