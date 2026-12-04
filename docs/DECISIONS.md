# Decisions

- 2026-12-02: Split index.html into src/ + data/ with a byte-exact build.py. Why: small
  diffs and testable data while keeping one shippable file. Rejected: a bundler (adds
  dependencies and a server).
- 2026-12-02: Force LF line endings (.gitattributes, core.autocrlf false). Why: CRLF broke
  the byte-exact build check on Windows.
- 2026-12-02: Pin jsPDF with an SRI hash, crossorigin and no-referrer. Why: it is the only
  network request; a tampered CDN file must not run. Rejected: bundling jsPDF inline
  (+~350 KB on every load).
- 2026-12-02: Download filenames use the local date, and saves are locked for 1 s. Why: UTC
  dates were a day off in the evening in the U.S.; double-clicks saved two files.
- 2026-12-03: Card credits that apply per stay or only once (property credits, The Hotel
  Collection, Apple TV year) are listed as notes, not dollar amounts. Why: counting them
  as yearly credits overstates the totals.
- 2026-12-03: United Explorer is sourced from the Chase page, not NerdWallet. Why: the issuer
  page loaded and matched.
- 2026-12-03: Free money = one single member (Platinum, Schwab Platinum, Gold, Sapphire
  Reserve). Example household = member + spouse, 13 cards, all fee-waived on active duty.
  Venture X removed because Capital One doesn't waive fees under the MLA.
- 2026-12-03: Card calculator redesign. Food and shopping money is the one focal readout
  (accent edge, larger accent number); totals sit above the card list; the table drops the
  Cards column and uses short card names so it fits at 390px; the phone card list shows 4 with
  Show all / Show fewer. Why: on phones the dollar columns were 230px off screen. Rejected:
  a sideways-scrolling table (hides the numbers); new colors or fonts (kept the site's tokens).
- 2026-12-03: Calculator styles are scoped under #bcalc / .bc-*. Why: a generic .hero class
  collided with the homepage hero and blew the readouts up to ~700px tall.
- 2026-12-03: One step path instead of Housing → Summary. Move is shown only when the member is
  moving. Every step offers "skip to next" at the top and "Skip to my summary" at the bottom. Why:
  Move, Savings and Outlook were being skipped silently. Rejected: core path plus optional extras menu.
- 2026-12-03: The housing tool says which option "costs least" over the stay and lists trade-offs; it
  never says "you should". Why: the site's honesty rule and no personal financial advice. Stay cost =
  on base: monthly total x months; renting: rent with rent growth + insurance + utilities; buying:
  the existing rent-vs-buy net cost (closing, selling, equity, lost return on cash) + utilities.
  Rejected: a "fits you best" pick; graphics with no verdict.
- Rule: never rerun .github/workflows/fetch-site.yml with an old URL; it overwrites
  index.html and would undo these changes.
