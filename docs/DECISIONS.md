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
- 2026-12-03: Roth IRA income check estimates MAGI as taxable basic/special pay (after traditional TSP) plus other
  household income, and says "estimate; your return decides". Why: BAH/BAS are excluded from income; exact MAGI needs
  the return. Rejected: asking for AGI directly (most members don't know it).
- 2026-12-03: Printout leads with a one-page plan, then a household sheet, an "if you're away" list and the card
  checklist, with numbers in an appendix. Why: all three audience briefs asked for page 1 to stand alone and for the
  ledgers to move back. Next steps capped at 6. Rejected: separate printouts per audience (one plan, sections appear
  only when they apply).
- 2026-12-03: Card checklist lists monthly/quarterly/half-year credits in a 12-month grid and yearly ones as a list;
  the same card and credit held by member and spouse is one row with two boxes. Why: the 13-card example was ~80 rows.
- 2026-12-03: The printout never asks for account numbers, SSNs or passwords; the bill sheet asks for the last 4 only.
  Why: a printout can be lost; the site stores nothing.
- 2026-12-06: Housing example numbers come from the member's own BAH at the destination, not fixed values. Why: BAH
  is set from local rent and utilities for a typical home at that grade, so it's the most realistic yardstick that
  needs no outside data or network. Home price uses one price-to-rent ratio (21, the old example's). Rejected:
  live listings (network request; breaks the privacy rule); a per-area price table (no maintained free source).
- Rule: never rerun .github/workflows/fetch-site.yml with an old URL; it overwrites
  index.html and would undo these changes.
- 2026-12-08: Free money / Example household replaced by two named presets: Core three
  (Platinum, Gold, no-fee Freedom Unlimited) and Max-credit household (the same 13-card
  couple). Why: "Free money" showed $43/month for Uber with no visible math. Supersedes the
  2026-12-03 Free money entry.
- 2026-12-08: Monthly figures are labeled "average per month" and every table row lists each
  card's real payout (e.g. "$15/mo ($35 in Dec)"); tiles show "$X a year ÷ 12". The second tile
  is food + shopping + travel, so it always contains the first.
- 2026-12-08: Free nights and companion tickets are counted as certificates (cert: night |
  companion), never dollars, in their own calculator block, guide card, summary row and
  checklist line. Why: their value depends on where and when they're booked. Southwest's
  Companion Pass is left out (earned by flying; rules change in 2027).
- 2026-12-08: Bank of America (Atmos) cards use mil:"unk": the fee counts until the issuer's
  waiver policy is confirmed.
- 2026-12-09: Cards are added from a native pick list grouped by issuer, not a type-in box.
  Why: on phones the type-ahead hid most of the options. Touch or mouse adds on choice; the
  keyboard waits for Enter or the Add button, so arrowing through the list adds nothing.
- 2026-12-09: Added The Ritz-Carlton Credit Card (Chase). Credits and the 85,000-point night
  are from Chase's benefits page; the $450 fee and the product-change route are secondary.
- 2026-12-09: Referral links (Amex Gold, Blue Cash Preferred and all Amex cards; Chase Sapphire and Freedom) sit in their own block
  after the calculator, under a disclosure that the site's builder may earn points, with
  rel="sponsored". No welcome-offer numbers are printed: they change and weren't verified.
  Why: the site's honesty rule; an undisclosed referral would undercut the Sources statuses.
- 2026-12-09: Referral block rewritten in a casual first-person voice ("Want one of these cards?"); the one-line disclosure stays above the links.
- 2026-12-09: Referral buttons now show the welcome offers read from the referral pages that day, with an as-of date and a SOURCES row. Supersedes "no welcome-offer numbers" above. Re-read the pages when the date gets old.
- 2026-12-09: "Five kinds of value" became "What these cards give you": six collapsed rows (number, title, one-line teaser) that open to the same text and card lists. Why: the open cards were a long scroll before the calculator. The "several premium cards" note is row 06. Classes are vrow/vrows (.kind was already the Rule/Guidance tag).
- 2026-12-09: Added "Look up a card" (#bx) on the cards page: drawn card tiles that grow into a dialog with every benefit from CARDS, a source line and the bank link, plus Add to my cards. Why: the Credit Cards brief (slide 15, LO1 SOB2) has students look up one card and write three benefits in about 2 minutes. Benefits are NOT fetched live (browsers block it and it would break the no-network rule); they are the reviewed CARDS data with the date and a link to the bank page. Tiles are drawn in a card's general colour, never bank artwork. Scope: only cards with strong value when fees are waived (free nights, companion tickets, credits), not every card on the market; rejected "as many cards as possible".
- 2026-12-09: Added United Club ($695), United Quest ($350) and Southwest Rapid Rewards Priority ($229), read from their Chase pages. Rule for airline cards: add only Amex and Chase ones, where the military fee waiver is established. Left out: Citi AAdvantage Executive (Citi waiver is only third-party reported and the Citi page would not load), Barclays and Bank of America premium airline cards (no confirmed waiver), and all business cards (not covered by the MLA).
