# Status (3 Dec 2026)

- Live: https://camrichards-kap.github.io/launch-ready-finance/ serves commit 515896a
  (index.html sha256 6f2300a2…). GitHub Pages deploys automatically on every push to main.
- Build: `python build.py` assembles index.html from src/ and data/; `--check` fails if they differ.
  Edit src/ and data/, never index.html directly.
- Tests: `npm test` = build check + 22 Playwright tests (pay/tax figures, state rules, household,
  checklists, Find a tool, privacy, jsPDF integrity, double-click, local dates, card credits,
  Free money/Example household, no overflow at 390/1366). All pass.
- Card credits re-checked 3 Dec 2026. Amex and Schwab figures rest on secondary sources
  (Amex pages need JavaScript; schwab.com blocks automated reading).
- Card calculator redesigned 3 Dec 2026 (3 design-review rounds). Still below target: spacing and
  typography scored 3/5; footnotes ~13px; per-card breakdown wraps 3–5 lines on phones; hover/focus
  states not reviewed.
- Known bug: Find a tool → "Compare base housing, renting and buying" targets #rb-v inside a
  closed <details>; the test lists it as KNOWN.
- Missing: the original docs/audit-log.md (never pushed; CLAUDE.md was rewritten short); no share/OG tags,
  canonical tag or favicon.
- Next step: confirm the Amex figures on americanexpress.com (approve the site in the
  Claude app on the computer), then fix the #rb-v shortcut.

## Open questions
1. Do the original CLAUDE.md and docs/audit-log.md still exist somewhere? If not, start a fresh audit log.
2. Should the Free money message say "if your issuer waives fees" more clearly? Active-duty waivers are issuer policy, not law.
