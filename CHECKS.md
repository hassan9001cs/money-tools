# AdSense Webapp — Verification Checks
**Site:** `~/workspace/adsense-webapp/` (Next.js static export, GitHub Pages)
**Checked:** 25 November 2026, by running the real build and recomputing every calculator independently (Python/Node), then reading the rendered `out/` HTML.
**Method:** `npm run build` → read `out/*.html` for the rendered default results → recompute each formula by hand/independently → check every link, meta tag, schema block and file. No deployment, no AdSense application, no domain purchase was done.

## Summary — PASS / FAIL

| # | Check | Result |
|---|---|---|
| 1 | Build (`npm run build`, Next 15.5.29) | **PASS** — 18 static pages, no errors |
| 2 | Maths — all 10 calculators, 40 test vectors | **PASS after 2 fixes** (see §2) |
| 3 | Links — 481 hrefs in `out/`, 0 broken | **PASS** |
| 4 | SEO / pages — title, description, H1, FAQ JSON-LD, breadcrumbs, worked example, related tools on all 10 tool pages | **PASS with notes** (see §4) |
| 5 | Files — robots.txt, ads.txt, sitemap.xml, .nojekyll, GitHub Actions workflow | **PASS** |
| 6 | UI — mobile breakpoints, labelled inputs, no horizontal-overflow risk | **PASS** (visual phone test not possible — see §6) |

**Defects found and fixed during this run: 2** — both were one-line text errors in worked examples (not in the calculator logic), both fixed and re-verified in a rebuilt `out/`:
- **F1 — Freelance worked example** said `$54.57`; the live calculator correctly shows `$54.56` (exact rate $54.5635). Fixed in `src/app/freelance-hourly-rate/page.tsx:43`.
- **F2 — Paycheck worked example** said federal tax "about $300/month" and take-home "about $4,317/month"; the calculator correctly gives $419.33/month federal and $4,198.17/month take-home. Fixed in `src/app/paycheck-calculator/page.tsx:42`.

No other code was changed.

---

## 1. Build — PASS

- Command: `npm run build` (run twice during this check — before and after the two fixes). Both runs: **exit 0, "Compiled successfully", "Generating static pages (18/18)"**.
- Next.js **15.5.29**, React 19, First Load JS **103–108 kB** per page.
- `out/` contains all **15 routes** (home + 10 tools + about/privacy/terms/contact) + `404.html`, `robots.txt`, `ads.txt`, `sitemap.xml`, `.nojekyll` (2.4 MB total).
- Live serve check (`python3 -m http.server` on `out/`): `/` → 200, `/salary-to-hourly/` → 200, `/self-employment-tax-calculator/` → 200, `/zakat-calculator/` → 200, `/robots.txt` → 200, `/sitemap.xml` → 200, `/ads.txt` → 200, `/no-such-page/` → 404 (correct).

## 2. Maths — PASS after 2 fixes

Every vector below was recomputed independently (not by running the site's own code). "Actual" is the value rendered in `out/*.html` after the fixes, unless noted.

### 2.1 Salary-to-hourly — PASS
Formula: hourly = salary ÷ (hours/week × (52 − PTO weeks)); overtime adds 0.5× hours at 1.5× pay.

| Input | Expected | Actual (rendered) | Result |
|---|---|---|---|
| $60,000/yr, 40h/wk, 2wk PTO | $30.00/hr | $30.00/hr | PASS |
| $52,000/yr, 40h/wk, 0 PTO | $25.00/hr | $25.00/hr (recomputed) | PASS |
| $60,000 → per day (8h) | $240.00 | $240.00 | PASS |
| $60,000 → per week | $1,153.85 | $1,153.85 | PASS |
| Worked example on page: $60,000 ÷ 2,000h = $30.00; no-PTO $60,000 ÷ 2,080 = $28.85 | matches | matches | PASS |

### 2.2 Freelance hourly-rate — PASS (after fix F1)
Formula: rate = (target + expenses) ÷ billable hours ÷ (1 − platform fee). Defaults: $60,000 + $6,000, 40h × 48wk, 70% billable, 10% fee.

| Input | Expected | Actual (rendered) | Result |
|---|---|---|---|
| Defaults (1,344 billable hrs) | **$54.56/hr** (exact $54.5635) | $54.56/hr | PASS |
| Hand case: $50,000, $0 exp, 40h, 50wk, 100% billable, 0% fee | $25.00/hr | $25.00/hr | PASS |
| Base rate before fee | $49.11/hr | $49.11/hr | PASS |
| Day rate (8h) | $436.51 | $436.51 | PASS |
| Monthly income at this rate | $5,500.00 | $5,500.00 | PASS |

**F1 (fixed):** the worked example in `src/app/freelance-hourly-rate/page.tsx:43` said "$49.11 ÷ 0.90 = $54.57". That came from rounding the intermediate $49.11 first ($49.11 ÷ 0.90 = $54.57); the exact calculation is $66,000 ÷ 1,344 ÷ 0.90 = $54.5635 → **$54.56**. The live calculator was right; the example text was wrong by 1 cent. Fixed to "$66,000 ÷ 1,344 ÷ 0.90 = $54.56 per hour (the $49.11 step is rounded)". Rebuilt and re-checked: example now says $54.56 and no "$54.57" remains anywhere in `out/`.

### 2.3 Self-employment tax 2026 — PASS
Formula: SE taxable = profit × 92.35%; Social Security 12.4% up to wage base $184,500 (minus W-2 wages); Medicare 2.9%; additional Medicare 0.9% above $200,000 single / $250,000 married.

| Input | Expected | Actual (rendered) | Result |
|---|---|---|---|
| $100,000 profit | $14,129.55 (SS $11,451.40 + Medicare $2,678.15) | $14,129.55 | PASS |
| $60,000 profit | $8,477.73 (SS $6,870.84 + Medicare $1,606.89) | $8,477.73 | PASS |
| $0 profit | $0.00 | $0.00 | PASS |
| $300,000 profit (wage-base cap + addl. Medicare) | $31,605.90 | $31,605.90 (recomputed) | PASS |
| Worked examples on page ($100k and $60k breakdowns) | match | match | PASS |

### 2.4 Paycheck — PASS (after fix F2) — simplified estimate
Formula: annual = gross × frequency; federal tax on (annual − standard deduction $16,000 single / $32,000 married) at brackets 10% to $12,400, 12% to $50,400, 22% to $105,700, 24% to $205,600, 32% above (single); Social Security 6.2% to $184,500; Medicare 1.45% (+0.9% above $200,000/$250,000); state = approximate flat rate.

| Input | Expected | Actual (rendered) | Result |
|---|---|---|---|
| Default: $5,000/month, single, Texas (0%) | federal $5,032/yr, SS $3,720, Medicare $870, net $50,378/yr, **$4,198.17/month** | $4,198.17/month | PASS |
| Federal tax on $60,000 single | $5,032/yr ($419.33/mo) | $419.33/mo (recomputed) | PASS |

**F2 (fixed):** the worked example in `src/app/paycheck-calculator/page.tsx:42` said federal tax "about $300 a month" and take-home "about $4,317 a month". The calculator's own brackets give $419.33/month federal and $4,198.17/month take-home — the example was wrong by ~$119/month (~$1,428/year). Fixed to "about $419 a month" and "about $4,198 a month". Rebuilt and re-checked: example now says $4,198 and no "$4,317" remains in `out/`.
**Note:** the brackets/standard deduction are a simplified 2026 estimate (the page says so). They were not cross-checked against the IRS publication line by line — re-check them against IRS 2026 figures before launch, and every January after.

### 2.5 Invoice generator — PASS
Formula: subtotal = Σ(qty × price); tax = subtotal × tax%; total = subtotal + tax. PDF is generated in the browser with jsPDF (`jspdf` ^4.2.1 in `package.json`; `await import("jspdf")` in `src/app/invoice-generator/calculator.tsx` and in the Zakat calculator). The PDF itself was not rendered in this check — only the totals logic and the presence of the jsPDF code were verified.

| Input | Expected | Actual (rendered) | Result |
|---|---|---|---|
| Defaults: 10 × $50 + 1 × $150, 0% tax | subtotal $650.00, total **$650.00** | $650.00 | PASS |
| Same items at 10% tax | $715.00 | $715.00 (recomputed) | PASS |
| Worked example on page | $650 total | $650 | PASS |
| UK variant label switches Tax → VAT | yes | yes (code) | PASS |

**Note on the "$1,450.00" figure:** an earlier preview-artifact verification reported an invoice total of $1,450.00. That figure does **not** come from this codebase — the defaults here give $650.00 and no $1,450 appears anywhere in `src/` or `out/`. The $1,450 total must have used different line items in the separate preview artifact. It is not an error in this site; it is recorded here so nobody "fixes" the correct $650.

### 2.6 Break-even — PASS
Formula: contribution = price − variable cost; break-even units = fixed ÷ contribution; break-even revenue = units × price.

| Input | Expected | Actual (rendered) | Result |
|---|---|---|---|
| Defaults: fixed $2,000, var $12, price $20 | **250 units**, revenue $5,000 | 250 units | PASS |
| Hand case: fixed $1,000, var $5, price $15 | 100 units | 100 (recomputed) | PASS |
| Profit at 300 units | $400 | $400 | PASS |
| Worked example on page | 250 units / $5,000 / $400 | match | PASS |

### 2.7 Profit-margin — PASS
Formula: profit = price − cost; margin = profit ÷ price; markup = profit ÷ cost; marketplace fee = price × fee% + fixed fee.

| Input | Expected | Actual (rendered) | Result |
|---|---|---|---|
| Defaults: cost $10, price $20, Etsy 6.5% + $0.20 | margin **50.0%**, markup 100%, fee $1.50 | 50.0% | PASS |
| Hand case: cost $40, price $100, no fee | margin 60%, markup 150% | 60% / 150% (recomputed) | PASS |
| Etsy fee on $20 | $1.50; net $18.50; margin after fee 45.9% | 45.9% (worked example) | PASS |
| Price for 40% margin on $10 cost | $16.67 | $16.67 (recomputed) | PASS |

Fees (Etsy ~6.5% + $0.20, Amazon ~15%, eBay ~13%) are labelled approximate on the page and change — re-check them before launch.

### 2.8 Zakat — PASS
Formula: zakatable wealth = cash + gold + silver + stock + investments + money owed − debts due now; nisab = 85g gold or 595g silver at user-entered prices; Zakat = 2.5% if wealth ≥ nisab and hawl (lunar year) has passed; Fitrana = persons × amount per person.

| Input | Expected | Actual (rendered) | Result |
|---|---|---|---|
| Defaults: $8,000 + $3,000 + $500 − $500 = $11,000 | Zakat **$275.00** | $275.00 | PASS |
| Gold nisab at $120/g | 85 × $120 = $10,200 | $10,200 | PASS |
| Silver nisab at $1.60/g | 595 × $1.60 = $952.00 | $952.00 | PASS |
| Below nisab (e.g. $5,000 wealth, gold basis) | $0.00 | $0.00 (recomputed) | PASS |
| Silver basis on same $11,000 | also due, same $275.00 | stated on page | PASS |
| Fitrana: 4 people × $12 | $48.00 (total to give $323.00) | $48.00 | PASS |
| Hawl not passed | $0.00 Zakat (Fitrana still shown) | $0.00 (code logic) | PASS |
| Worked example on page | $275 | $275 | PASS |

Gold/silver prices are user-entered defaults ($120/g, $1.60/g), not live prices — the page says to check the current price. The precise nisab variant (87.48g / 612.36g) is noted in the sources line.

### 2.9 Percentage — PASS
Formula: X% of Y = Y × X ÷ 100; change % = (new − old) ÷ old × 100; discounted = price × (1 − disc%).

| Input | Expected | Actual | Result |
|---|---|---|---|
| 20% of 150 | 30 | 30 | PASS |
| 50 increased by 10% | 55 | 55 | PASS |
| $100 at 25% off | $75 (save $25) | $75 | PASS |
| Defaults: 20% of 250 = 50; 80 → 100 = +25%; $80 at 25% off = $60 | 50 / 25% / $60 | 50.00 / 25.00% / $60.00 (rendered) | PASS |

### 2.10 GPA — PASS
Formula: GPA = Σ(grade points × credits) ÷ Σ(credits); 5.0 scale adds +0.5 Honors / +1.0 AP; goal GPA needed = (target × total credits − current GPA × current credits) ÷ new credits.

| Input | Expected | Actual (rendered) | Result |
|---|---|---|---|
| Defaults: A 3cr (12) + B 3cr (9) + A 4cr (16) = 37 pts / 10 cr | **3.70** | 3.70 | PASS |
| Hand case: A 3cr + C 3cr = 18 / 6 | 3.00 | 3.00 (recomputed) | PASS |
| Goal: current 3.20 × 30cr, target 3.50, 15 new credits | 4.10 needed → "Not reachable (4.10)" | 4.10 (recomputed) | PASS |
| Worked example on page | 3.70 | 3.70 | PASS |

### 2.11 Edge cases — PASS (no crashes)
Simulated through the actual clamping/guard code in each `calculator.tsx` (inputs are clamped in `onChange`, divisions are guarded):

| Case | What the tool shows |
|---|---|
| Salary $0 / negative / empty | $0.00/hr (clamped to 0) |
| Salary $1,000,000,000,000 | $500,000,000.00/hr (no crash, no cap) |
| Salary hours = 0 | clamped to 1 hr/week → $1,200.00/hr for $60k (HTML `min=1` also blocks 0) |
| SE tax $0 / negative / empty | $0.00 |
| SE tax $1,000,000,000 | $26,804,378.00 (wage-base cap + additional Medicare apply) |
| Break-even price = variable cost, or price < variable cost | "—" + warning "Price must be higher than variable cost" (Infinity guarded) |
| Break-even fixed costs $0 | 0 units |
| Zakat $0 / negative / hawl unchecked | $0.00 (Fitrana still shown) |
| Zakat $1,000,000,000 wealth | $25,000,000.00 |
| Percentage old value = 0 | change shown as 0% (division-by-zero guard); negative % is allowed and shows a negative result (arithmetically correct, no validation message) |
| GPA no courses / 0-credit course | 0.00 (guarded) |
| Margin cost $0, price $0 | margin 0.0%, markup 0.0% (guarded); cost $0, price $100 → margin 100%, markup 0.0% |
| Paycheck gross $0 | $0.00 take-home, all taxes $0 |
| Invoice: remove all items | subtotal $0.00 (no crash) |

No input tested produces NaN, Infinity, or a crash in the rendered output. One cosmetic note: a $0-hours salary input is silently clamped to 1 hour/week, which gives a surprising $1,200/hr — the HTML `min=1` prevents typing 0 in most browsers, so this is a minor edge, not a defect.

---

## 3. Links — PASS

- **481 `href`s checked** across the 17 HTML files in `out/` (includes `_next` asset links and links duplicated inside the Next.js RSC payload). **0 broken.**
- **428 internal page links** (excluding `/_next/` assets): **0 broken**.
- External links present: only 2 real ones, both on the Privacy page — `https://www.google.com/settings/ads` and `https://www.aboutads.info/choices/` (AdSense opt-out links, correct).
- Homepage links to all 10 tools: present.
- Note: the preview artifact's links are a separate build and were **not** checked here (a link repair for that artifact is running elsewhere).

## 4. SEO / pages — PASS with notes

Every one of the 10 tool pages has: unique `<title>` (101–187-char meta descriptions), exactly one `<h1>`, FAQ JSON-LD (4–5 questions), breadcrumbs, "Last updated: 25 November 2026", a method/formula section, a worked example, a visible FAQ section, related-tool links, and a sources line. Homepage and About/Privacy/Terms/Contact also have title, description and one H1 each.

| Page | Title | Desc. | H1 | FAQ JSON-LD | Breadcrumb | Last updated | Method | Worked example | FAQ section | Related |
|---|---|---|---|---|---|---|---|---|---|---|
| Home | ✓ | ✓ 198ch | ✓ | — (n/a) | — (n/a) | — | ✓ How it works | — (n/a) | — | ✓ all 10 |
| Salary to Hourly | ✓ | ✓ 142ch | ✓ | ✓ 4Q | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Freelance Hourly Rate | ✓ | ✓ 155ch | ✓ | ✓ 4Q | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Self-Employment Tax 2026 | ✓ | ✓ 187ch | ✓ | ✓ 5Q | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Paycheck | ✓ | ✓ 164ch | ✓ | ✓ 4Q | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Invoice Generator | ✓ | ✓ 160ch | ✓ | ✓ 4Q | ✓ | ✓ | ✓ ("How to write a good invoice") | ✓ | ✓ | ✓ |
| Break-Even | ✓ | ✓ 156ch | ✓ | ✓ 4Q | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Profit Margin | ✓ | ✓ 111ch | ✓ | ✓ 4Q | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Zakat | ✓ | ✓ 162ch | ✓ | ✓ 5Q | ✓ | ✓ | ✓ ("How Zakat is calculated") | ✓ | ✓ | ✓ |
| Percentage | ✓ | ✓ 101ch | ✓ | ✓ 4Q | ✓ | ✓ | ✓ ("How percentages work") | ✓ | ✓ | ✓ |
| GPA | ✓ | ✓ 154ch | ✓ | ✓ 4Q | ✓ | ✓ | ✓ ("How GPA is calculated") | ✓ | ✓ | ✓ |
| About / Privacy / Terms / Contact | ✓ | ✓ | ✓ | — (n/a) | — | ✓ | — | — | — | — |

Visible text per tool page: ~451–809 words (includes nav/footer). That is thinner than the 800+ words of on-page text the approval guidance suggests, but each page also carries the interactive tool, tables and FAQs — judge this at AdSense review time, not now.
**Notes (not failures):**
- **No canonical tags on any page** — deliberate TODO: there is no real domain yet (`metadataBase` is `https://example.com`). Add canonicals when the custom domain is chosen.
- **Sources are cited by name, not hyperlinked** (e.g. "IRS — Self-Employment Tax (Schedule SE)", "SSA — 2026 wage base $184,500"). Only the Privacy page has outbound links. Adding real outbound source links would strengthen E-E-A-T.
- **No `example.com` in visible page text** except the footer/placeholder domain in metadata, sitemap and the contact email `hello@example.com` (launch TODOs, listed in §7).

## 5. Files — PASS

| File | Status |
|---|---|
| `public/robots.txt` → `out/robots.txt` | **Disallow: /** (build phase — correct, keeps Google out of the github.io version) |
| `src/app/layout.tsx` noindex meta | **Present** (`noindex, nofollow` on every page — build phase, remove at launch) |
| `public/ads.txt` → `out/ads.txt` | Placeholder present: `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0` — replace with the real pub-ID after AdSense approval |
| `public/sitemap.xml` → `out/sitemap.xml` | **15 URLs**, no duplicates (home + 10 tools + 4 legal pages); all use the `https://example.com` placeholder — replace at launch |
| `out/.nojekyll` | Present |
| `.github/workflows/deploy.yml` | Present — Node 20, `npm ci`, `npm run build`, deploys `./out` to GitHub Pages |

## 6. UI — PASS (visual phone test not possible)

- Breakpoints in `src/app/globals.css`: `@media (max-width: 720px)` — calculator grid collapses to one column; `@media (max-width: 520px)` — form rows collapse to one column; `@media (max-width: 640px)` — GPA rows collapse. `img, svg, table { max-width: 100% }`, container `max-width: 1080px`, no fixed-width elements that would force horizontal scrolling (only `.formula` uses `overflow-x: auto` by design).
- **All inputs labelled:** 60 inputs/selects across the 10 calculators — every one has either a matching `<label htmlFor>` or an `aria-label` (invoice/GPA row inputs) or a wrapping `<label>` (Zakat hawl checkbox). Skip-link, `aria-live="polite"` result regions, and focus outlines are present.
- **Not verified:** visual rendering on a real phone/browser. This check ran in a terminal only — no browser tool was available here, so mobile appearance (tap targets, font sizes, menu behaviour) is **unverified**. Check it on a real phone before launch, or in the preview artifact.

## 7. Still unverified / launch TODOs (not failures)

1. **Paycheck brackets** — simplified 2026 federal brackets/standard deduction in `src/app/paycheck-calculator/calculator.tsx` (10% to $12,400, 12% to $50,400; std deduction $16,000 single / $32,000 married) and approximate flat state rates were not cross-checked line-by-line against the IRS 2026 publication. The page labels it an estimate.
2. **Marketplace fees** — Etsy ~6.5% + $0.20, Amazon ~15%, eBay ~13% are approximate and change.
3. **Zakat metal prices** — user-entered, not live; Ramadan 2027 dates and 2027 tax thresholds not verified.
4. **Mobile visual test** — CSS only, not seen on a real phone (see §6).
5. **PDF downloads** — jsPDF code is present and the totals are correct, but no PDF was actually rendered/downloaded in this check.
6. **Launch placeholders to replace:** `https://example.com` (metadata, sitemap, robots), `hello@example.com` (contact page), `pub-XXXXXXXXXXXXXXXX` (ads.txt), noindex meta + `Disallow: /` in robots.txt, missing canonical tags.
7. **Preview artifact links** — the separate `adsense-webapp-preview` artifact's links were not checked here; its repair is running elsewhere.

## Files changed by this check
- `src/app/freelance-hourly-rate/page.tsx:43` — worked example $54.57 → $54.56 (F1).
- `src/app/paycheck-calculator/page.tsx:42` — worked example federal $300/mo → $419/mo, take-home $4,317/mo → $4,198/mo (F2).
- Rebuilt with `npm run build` after the fixes — build passes, both corrections confirmed in the regenerated `out/` HTML.
- This report: `CHECKS.md`.

---

## Frontend modernization 2026-11-25 — PASS

Visual-only refresh of the existing Next.js site (no rebuild from scratch, no
Lovable/v0/Bolt, no new dependencies). Brand stays "Money Tools"; no calculator
logic, number, worked example, FAQ, title, meta description, breadcrumb or
related-tool text was changed. No interest/sood/riba content added.

### What changed (files)
- `src/app/globals.css` — rewritten design system, same class names throughout
  (so no page or calculator component needed logic changes):
  - Palette: warm-neutral background, deep navy (`#0b2239`) + emerald accent
    (`#0b7a5e`, dark mode `#34d399`), consistent 16px/10px radii, soft shadows.
  - Typography: tighter headings (letter-spacing −0.02/−0.03em), larger hero
    (clamp up to 3.2rem), larger result numbers (2.5rem, tabular numerals).
  - Header: sticky, blurred surface, brand mark, nav as a scrollable pill row
    on small screens; footer: 4-column grid, larger spacing.
  - Hero: navy gradient with emerald glow, eyebrow chip, trust-points row
    (Free forever / No sign-up / Runs in your browser / Interest-free by design).
  - Tool cards: hover lift + accent border; calculator panels: sticky results
    card on desktop (static on mobile), clearer focus rings on inputs,
    grouped/rounded form fields; FAQ, formula, example and callout panels
    restyled in the same tokens.
  - Dark mode: `[data-theme="dark"]` variable set covering background, surface,
    inputs, results, example/callout/formula panels and footer; respects
    `prefers-reduced-motion`.
  - Breakpoints: calculator grid collapses at 860px (was 720px), form rows at
    520px, GPA rows at 640px; `max-width: 100%` on media/tables retained, so
    no horizontal overflow by design.
- `src/components/ThemeToggle.tsx` — NEW, small client component: Light/Dark
  toggle button in the header, defaults to light, persists the choice in
  localStorage (`money-tools-theme`); no network, no new dependency.
- `src/app/layout.tsx` — only: imports ThemeToggle, renders it in the header
  next to the nav, adds a brand-mark span, and adds a tiny inline script in
  `<head>` that applies the saved theme before first paint (no flash). Metadata,
  noindex meta, footer copy and placeholders (`example.com`) unchanged.
- `src/app/page.tsx` — only additions, no existing text changed: hero eyebrow
  chip, trust-points list, and a "Most used right now" featured section reusing
  the existing Salary / SE Tax / Zakat entries (same tag, name, blurb, links).
  H1, lead, CTAs, hero note, "All calculators" grid, "How it works" and the
  "Why these tools are different" copy are byte-identical in wording.

### Build — PASS
- `npm run build` (Next 15.5.29): exit 0, "Compiled successfully",
  "Generating static pages (18/18)". First Load JS **103–108 kB per page**
  (unchanged from before). No new dependencies added.
- Local serve of `out/`: `/`, `/salary-to-hourly/`,
  `/self-employment-tax-calculator/`, `/zakat-calculator/`, `/gpa-calculator/`,
  `/about/`, `/robots.txt`, `/sitemap.xml`, `/ads.txt` → **200**;
  `/no-such-page/` → **404** (correct).
- Rendered default results unchanged in `out/` HTML: SE tax $100k →
  **$14,129.55**; salary $60k → **$30.00/hr**; Zakat → **$275.00**; GPA →
  **3.70**. Served homepage contains "Most used right now" and the "Dark mode"
  toggle button.
- Links re-checked on the rebuilt `out/`: **487 hrefs (468 internal), 0 broken**.
- SEO unchanged: all 15 route titles present and identical, FAQ JSON-LD present
  on all 10 tool pages, robots.txt still `Disallow: /`, noindex meta still
  present, ads.txt placeholder (`pub-XXXXXXXXXXXXXXXX`) and `hello@example.com`
  unchanged.

### Not verified visually
- No real phone or desktop browser rendering was possible in this environment,
  so the new look (hero gradient, card hover, dark mode, sticky results, mobile
  nav scrolling) was verified in code and in the built HTML/CSS only — not by
  seeing it on a screen. Check it on a real phone and in dark mode before
  launch; the preview artifact was not touched.

---

## Multi-location SEO (English, 581 locations) — 2026-11-25

English only — no multi-language yet (7 locales are the next phase). Pattern copied
from Swavent's live site (read-only; nothing was changed in the Swavent repo).

### Source of the location list
- Countries, slugs and city names were taken from Swavent's live English sitemap
  (`https://swavent.com/sitemap-en.xml`, first service block, 2026-11-25), which
  lists every (country, city) pair. The per-country counts below were verified
  against that sitemap and against the counts in the original task brief.
- **France duplicate:** Swavent's source data file lists "Saint-Denis" twice in
  France. It is listed once here (the sitemap also dedupes it to one), so France
  has 52 unique cities and the total is **581 unique (country, city) pairs**
  (582 entries as written in Swavent's file).
- **Priority cities:** only 12 of Swavent's 26 PRIORITY_CITIES names were
  available in the brief (New York, Los Angeles, London, Toronto, Berlin, Sydney,
  Paris, Rome, Madrid, Amsterdam, Stockholm, Dubai). Those 12 are featured on
  the hub page and homepage; they do NOT limit which cities get pages.
- **localContexts:** the 11 contexts given in the brief were copied (UK GBP /
  Europe/London / 4–5h behind Pakistan; Pakistan PKR / Urdu, English /
  Asia/Karachi / JazzCash, EasyPaisa, cash on delivery; Germany Klarna; Gulf
  Mada / STC Pay / Tabby / cash on delivery). For the other 24 countries the
  factual currency, languages and IANA time zone are used instead of Swavent's
  generic USD/English/Asia/Karachi fallback — that fallback would have published
  the wrong currency for e.g. Japan (JPY) and the Eurozone.

### Counts — PASS
| Item | Count |
|---|---|
| Countries | 35 |
| Unique (country, city) pairs | 581 |
| Per country | USA 52, UK 45, Canada 42, Germany 53, Australia 39, France 52, Italy 40, Spain 38, Netherlands 24, Sweden 18, Russia 51, Belgium 6, Poland 6, Switzerland 6, Austria 5, Norway 4, Denmark 4, Finland 5, Ireland 5, Portugal 5, Czech Republic 4, Japan 8, South Korea 6, Singapore 1, Malaysia 5, UAE 8, Saudi Arabia 13, Qatar 3, Kuwait 3, Brazil 6, Mexico 5, Chile 3, South Africa 5, Pakistan 6, New Zealand 5 |
| New routes | /locations/ hub (1) + 35 country pages + 581 city pages = 617 |
| Total routes in site | 632 (was 15: home + 10 tools + 4 legal) |
| Sitemap URLs | 632 (home + 10 tools + 4 legal + hub + 35 countries + 581 cities) |

### What was built
- `src/data/locations.json` — the single source of truth (countries, cities,
  priority cities, local contexts). `src/data/locations.ts` — slugify (Swavent
  rules: lowercase, diacritics stripped, `[^a-z0-9]+` → `-`), `getLocation`,
  `getCity`, `getLocalContext`, `allCityPairs`, `cityHref`, `countryHref`.
- `src/app/locations/page.tsx` — hub: 12 priority cities, all 35 country cards
  (first 5 cities + "and N more"), all 10 tools. JSON-LD WebPage + ItemList.
- `src/app/locations/[country]/page.tsx` — `dynamicParams = false`,
  `generateStaticParams` from the data; H1, local-context line (currency /
  languages / time zone / payment methods), all 10 tools, all its cities,
  JSON-LD WebPage + ItemList + Service (areaServed = country).
- `src/app/locations/[country]/[city]/page.tsx` — `dynamicParams = false`,
  `generateStaticParams` from `allCityPairs()`; H1 "Salary & money tools in
  {City}, {Country}", local-context intro, all 10 tools, 3 location FAQs with
  FAQPage JSON-LD, JSON-LD WebPage (breadcrumbs) + Service (areaServed City +
  Country), other cities in the same country.
- `scripts/generate-sitemap.mjs` — generates `public/sitemap.xml` from the same
  `locations.json` (MIG pattern: sitemap cannot drift from the pages). `npm run
  build` now runs it first (`node scripts/generate-sitemap.mjs && next build`).
- Internal links: header nav + footer link to /locations/; homepage "Browse by
  location" section (priority cities + all-countries link); every tool page's
  related-tools section links to /locations/ (via `ToolPage.tsx`).

### Build — PASS
- `npm run build` (Next 15.5.29): exit 0, **38.3s**. First Load JS 103–108 kB
  per page (unchanged). No new dependencies.
- `out/` contains 634 HTML files (632 routes + 404.html). Per-country city
  directories in `out/locations/` match the table above exactly.

### Verification — PASS
- Local serve of `out/`: `/` → 200, `/locations/` → 200, `/locations/uk/` → 200,
  `/locations/uk/london/` → 200, `/locations/pakistan/gujrat/` → 200,
  `/locations/usa/new-york/` → 200, `/locations/france/saint-denis/` → 200,
  `/locations/xx/` → 404, `/sitemap.xml` → 200 (632 URLs), `/robots.txt` → 200.
- Saint-Denis: exactly one directory `out/locations/france/saint-denis/` — no
  duplicate page.
- Rendered defaults unchanged: SE tax $100k → $14,129.55; salary $60k → $30.00
  per hour; Zakat → $275.00; GPA → 3.70.
- London page: title "Salary & Money Tools in London, United Kingdom — Money
  Tools", canonical `https://example.com/locations/uk/london/`, FAQPage JSON-LD
  present, areaServed City + Country present. UK country page: canonical
  `https://example.com/locations/uk/`, ItemList of all 45 cities. Gujrat page:
  H1 "Salary & money tools in Gujrat, Pakistan", PKR / Urdu, English /
  Asia/Karachi in the intro, JazzCash/EasyPaisa on the Pakistan country page.
- Links: 634 HTML files, 58,362 href/src attributes, 57,109 internal,
  **0 broken links**.
- Unchanged: robots.txt still `Disallow: /`, noindex meta still present, ads.txt
  placeholder (`pub-XXXXXXXXXXXXXXXX`), `hello@example.com`, `example.com`
  domain. No calculator maths, numbers, worked examples, FAQs or SEO text on
  the 10 tool pages was edited.

### Not done yet / limitations
- **Multi-language (7 locales) is NOT done** — this phase is English only, flat
  URLs, no `[lang]` segment, no hreflang. That is the next phase.
- **No tool × city pages** in this phase (e.g. `/salary-to-hourly/in/uk/london/`
  does not exist yet) — location pages link to the 10 tools instead.
- City display names use standard English spellings (e.g. "Gothenburg" for
  Göteborg, "Den Bosch" for 's-Hertogenbosch, "Las Palmas"); slugs match
  Swavent's sitemap slugs exactly.
- No visual check on a real phone/browser was possible in this environment;
  location pages were verified in the built HTML only.

---

## Multi-language (7 locales) + Tool × Location — 2026-11-25

Built both remaining phases in `~/workspace/adsense-webapp/`. No deploy, no
AdSense application, no domain purchase, preview artifact untouched.

### What was built

**Phase A — 7 languages (Swavent pattern, hand-rolled, no next-intl).**
Locales: `en, de, fr, es, it, pt, ar`; default `en`; Arabic RTL (`dir=rtl`).
Every public URL is now prefixed `/{lang}/`, including English
(`https://example.com/en/salary-to-hourly/`). Root `/` is a client-side
redirect page to `/en/` (meta refresh + JS replace) — Next.js middleware does
NOT run on a GitHub Pages static export, so there is no server redirect.

- `dictionaries/{en,de,fr,es,it,pt,ar}.json` — 155 flat keys each; keys are the
  English strings, other locales translate them, missing key falls back to
  English (verified: 0 untranslated keys leak into the rendered DE/AR home
  pages). Tool titles/descriptions/ledges, nav, hero, buttons, labels,
  location intros and FAQ headings are translated. Calculator maths, numbers,
  worked-example numbers and formula text are unchanged; FAQ JSON-LD values
  stay English (no invented translated schema).
- `src/lib/i18n.ts` — `LOCALES`, `getDictionary` (English fallback), `t()`
  with `{0}` template slots, `localeHref`, `localizedCanonical`,
  `buildLangAlternates(path, langs?)` (7 locales + `x-default` → English).
- `src/components/LanguageSwitcher.tsx` — swaps the first URL segment,
  preserves the rest of the path. `src/components/LangDirSetter.tsx` — sets
  `document.documentElement.lang`/`dir` in the browser.
- All routes moved under `src/app/[lang]/`: home, 10 tools, 4 legal pages,
  locations hub + 35 countries + 581 cities. `dynamicParams = false`
  everywhere; unknown slugs 404.
- One shared registry: `src/lib/tools.ts` (`TOOL_REGISTRY`, `toolCards`) and
  `src/components/tool-content.tsx` (one Content component per tool) — every
  tool page and every tool × location page renders the same component, so the
  calculator, method, worked example and limits are identical everywhere.
  Calculators moved to `src/components/calculators/<slug>.tsx`.

**Phase B — Tool × location (English first).**
- `src/app/[lang]/[tool]/in/[country]/page.tsx` — 10 tools × 35 countries =
  350 pages per language.
- `src/app/[lang]/[tool]/in/[country]/[city]/page.tsx` — 10 tools × 581
  unique (country, city) pairs = 5,810 pages per language.
- Each page carries the same calculator as the base tool page plus a localised
  intro naming the city/country and its local context (currency / languages /
  timezone from `src/data/locations.json`). `TOOL_LOCATION_LOCALES` in
  `src/lib/tools.ts` controls which locales get these pages — currently
  `["en"]` only (see the full-matrix trial below). Location pages link tool
  cards to the tool × location URL when it exists for that locale, otherwise
  they fall back to the base tool page (never a 404).
- Sitemaps (MIG pattern, `scripts/generate-sitemap.mjs`, run first by
  `npm run build`): `public/sitemap.xml` is an index of 7 per-language
  sitemaps. The generator reads `TOOL_LOCATION_LOCALES` from `tools.ts`, so a
  language's sitemap lists tool × location URLs only when that language has
  them. No hreflang in sitemaps (as in Swavent); hreflang is in page `<head>`.

### Page counts (delivered state)

| Scope | Per language | Total |
|---|---|---|
| Base routes (home, 10 tools, 4 legal, locations hub, 35 countries, 581 cities) | 632 | 632 × 7 = 4,424 |
| Tool × country | 350 | 350 (English only) |
| Tool × city | 5,810 | 5,810 (English only) |
| **Total routes** | — | **10,584** |
| HTML files in `out/` (routes + 404 + 404/index + root redirect) | — | **10,587** |

Sitemaps: `sitemap-en.xml` 6,792 URLs; `sitemap-de/fr/es/it/pt/ar.xml`
632 URLs each; index lists 7 sitemaps; total 10,584 URLs.

### Build result (delivered state)

- `npx tsc --noEmit`: clean (0 errors).
- `npm run build`: exit 0, **1m59s**, 10,584 static pages, First Load JS
  103–114 kB per page (unchanged). `out/` **656 MB**.

### Verification (delivered state, served `out/` locally)

- Status: `/en/` 200, `/de/` 200, `/ar/` 200, `/en/locations/uk/london/`
  200, `/de/locations/uk/london/` 200,
  `/en/salary-to-hourly/in/uk/london/` 200, `/en/salary-to-hourly/in/uk/`
  200, `/en/zakat-calculator/in/pakistan/gujrat/` 200, `/sitemap.xml` 200,
  `/sitemap-en.xml` 200, `/sitemap-de.xml` 200; `/fr/salary-to-hourly/in/uk/london/`
  404 (correct — French tool × location pages are not built yet); `/xx/` 404.
- hreflang/canonical: DE salary page has canonical
  `https://example.com/de/salary-to-hourly/` and 7 `hrefLang` alternates +
  `x-default` (rendered as `hrefLang` by React — correct in HTML).
  Tool × city pages list only `en` + `x-default`, because only the English
  version exists (a defect found and fixed in this run: they first listed all
  7 locales, pointing at 404s).
- Translations live in rendered HTML: DE home hero
  "Geldrechner für Freiberufler und kleine Unternehmen"; DE London page title
  "Gehalt & Geld-Tools in London, United Kingdom — Money Tools"; tool × city
  intro "Salary to Hourly Calculator for London, United Kingdom. Local
  currency GBP; English."
- Rendered defaults unchanged: SE tax $100k → $14,129.55; salary $60k →
  $30.00/hr; Zakat → $275.00; GPA → 3.70 (also on tool × city pages).
- Links: 10,587 HTML files, 720,288 href/src, 651,394 internal,
  **0 broken**. (An earlier scan reported 8,848 "broken" `/_next/...` script
  URLs — that was a checker bug: it did not URL-decode `%5Blang%5D`; the
  files exist. Re-scan with decoding: 0 broken.)
- Unchanged: robots `Disallow: /`, noindex on every page, ads.txt
  `pub-XXXXXXXXXXXXXXXX`, `hello@example.com`, `example.com` placeholders,
  modern navy/emerald design, dark/light toggle, static export, no new
  dependencies, no interest/sood content, nothing changed in the Swavent repo.

### Full-matrix trial — tried once, deferred

Flipped `TOOL_LOCATION_LOCALES` to all 7 locales and built the full matrix
once: **build exit 0 in 6m10s**, 47,544 routes (47,547 HTML files), sitemaps
6,792 URLs × 7, non-English tool × city pages serve 200
(`/fr/salary-to-hourly/in/uk/london/`,
`/ar/zakat-calculator/in/saudi-arabia/riyadh/`,
`/de/break-even-calculator/in/germany/berlin/` all 200). **Time is not the
blocker — size is.** `out/` is **2.7 GB** (61.3 KB per HTML file on average).
GitHub's official Pages limits (docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits,
checked 2026-11-25): published sites may be no larger than **1 GB**, and
deployments time out after **10 minutes**. The full matrix exceeds both the
1 GB limit and, with a 2.7 GB upload, almost certainly the 10-minute deploy
timeout. It is therefore **deferred, not dropped**: the code is ready — one
constant flip in `src/lib/tools.ts` (`TOOL_LOCATION_LOCALES = LOCALES`) plus
the sitemap generator (which reads that constant) produces the full matrix.
Enabling it needs a host without the 1 GB cap (e.g. Cloudflare Pages — its
current file/deployment limits must be checked before committing to it).

### Limitations, plainly

- Static HTML ships `<html lang="en">` with no `dir` (the root layout cannot
  know the locale in a static export); `LangDirSetter` corrects `lang`/`dir`
  in the browser after load, including `dir=rtl` for Arabic. Google renders
  JS, so the indexed page should carry the right values, but the raw HTML
  does not.
- FAQ JSON-LD is English on every locale (deliberate — no invented
  translated schema).
- Tool × location pages exist in English only for now; the other six locales
  fall back to the base tool pages from location pages, and their tool ×
  location URLs 404 by design until the full matrix is enabled.
- No visual check on a real phone/browser was possible in this environment;
  pages were verified in built HTML and served HTTP responses only.
- The delivered `out/` is 656 MB — under GitHub Pages' 1 GB published-site
  limit, but close enough that the deploy step should be watched (upload time
  counts toward the 10-minute deployment timeout).

## Pre-launch verification — 2026-11-26

All six checks below were run on 2026-11-26 against the code in
`src/components/calculators/*`, `src/lib/tools.ts`, `src/components/tool-content.tsx`
and the rebuilt `out/`. No code was changed — findings only. Sources are cited
inline; every external figure was re-checked the same day.

### 1. Paycheck calculator vs IRS 2026 — NEEDS FIX (small at typical pay, large at high pay)

Source: IRS IR-2025-103 / Revenue Procedure 2025-32 (tax year 2026);
SSA "Fast Facts & Figures About Social Security, 2026" (wage base).

| Item | Code today | Correct 2026 figure | Verdict |
|---|---|---|---|
| Standard deduction, single | $16,000 | **$16,100** | Wrong by $100 |
| Standard deduction, MFJ | $32,000 | **$32,200** | Wrong by $200 |
| 10% / 12% / 22% bracket tops, single | $12,400 / $50,400 / $105,700 | $12,400 / $50,400 / $105,700 | Correct |
| 24% bracket top, single | $205,600 | **$201,775** | Wrong — $3,825 too high |
| 24% bracket top, MFJ | $411,200 | **$403,550** | Wrong — $7,650 too high |
| 32% / 35% / 37% brackets | Missing — everything above the 24% top is taxed at 32% (sentinel limit 10,000,000) | 32% to $256,225 single / $512,450 MFJ; 35% to $640,600 / $768,700; 37% above | Missing |
| Social Security wage base | $184,500 | $184,500 | Correct |
| Social Security rate | 6.2% | 6.2% | Correct |
| Medicare | 1.45% + 0.9% over $200k single / $250k MFJ | Same | Correct |

Recomputed federal tax (code algorithm vs correct 2026 algorithm, same inputs):
- $60,000 single (the page default): code $5,032/yr ($419.33/mo); correct $5,020/yr
  ($418.33/mo). Difference **$12/yr ($1/mo)** — negligible at the default.
- $100,000 MFJ: code $7,664/yr; correct $7,640/yr. Difference $24/yr.
- $300,000 single: code $67,030/yr; correct $68,134.25/yr. Code **understates by $1,104.25/yr ($92.02/mo)**.
- $1,000,000 single: code $291,030/yr; correct $320,000.25/yr. Code **understates by $28,970.25/yr ($2,414.19/mo)**.
- $500,000 MFJ: code $102,060/yr; correct $102,608/yr. Code understates by $548/yr.

Worked example text (`src/components/tool-content.tsx`, paycheck section) says
"federal tax about $419 a month after the $16,000 standard deduction" and
"take-home pay is about $4,198 a month" — with the correct deduction the figures
are $418.33/mo and $4,199.17/mo, so the "about $419 / $4,198" wording is still
accurate to the dollar, but "$16,000 standard deduction" should read $16,100.
The example also says the same pay in California at "an approximate 5% state
rate" would be "about $250 a month less" — see state table below: real California
state tax at $60k is ~$140/mo, so that sentence overstates the California gap
by ~$110/mo.

State flat rates (code, `paycheck-calculator.tsx` STATES list) vs 2026 reality.
WageSimply "State Income Tax Rates 2026" (reviewed 13 Nov 2026, single filer,
state + local tax combined) is the comparison source; state-only correct figures
are computed from the 2026 flat rate and standard deduction where the state is
flat. The page labels these "approximate flat rates" and warns real state tax
is usually graduated — that disclaimer is accurate, but the numbers below show
how far off the approximation runs:

| State | Code rate | Code charge @ $50k / $100k | Real state tax @ $50k / $100k | Verdict |
|---|---|---|---|---|
| Texas, Florida, Washington | 0% | $0 / $0 | $0 / $0 | Correct |
| California | ~5% | $2,500 / $5,000 | $973 / $4,911 (state income tax; CA SDI 1.3% extra, not in calculator) | Too high at $50k (+$1,527); ~right at $100k (+$89). Effective rate ~1.9% @ $50k, ~4.9% @ $100k |
| New York | ~6% | $3,000 / $6,000 | $2,103 / $4,860 (excl. NYC local tax) | Too high (+$897 / +$1,140) |
| New Jersey | ~5% | $2,500 / $5,000 | $1,215 / $4,180 | Too high (+$1,285 / +$820) |
| Illinois | ~4.95% | $2,475 / $4,950 | $2,330 / $4,805 | Correct — flat 4.95% confirmed |
| Pennsylvania | ~3.07% | $1,535 / $3,070 | State-only $1,535 / $3,070 exactly (WageSimply $2,035 / $4,070 includes 1% local EIT, which the calculator does not claim to cover) | Correct for state tax |
| Ohio | ~3.5% | $1,750 / $3,500 | State-only $990.63 / $2,365.63 | **WRONG for 2026.** Ohio is now flat **2.75% above $26,050** (HB 96, from 1 Jan 2026) plus a $332 base amount. Code overstates state tax by $759 @ $50k and $1,134 @ $100k |
| Georgia | ~5.19% | $2,595 / $5,190 | State-only $1,746.50 / $4,241.50 | **Outdated.** Georgia cut its flat rate to **4.99%** for 2026 (was 5.19% in 2025; Georgia Dept. of Revenue statement) and the standard deduction is $15,000 single. Code overstates by $848 / $948 |
| Other / average | ~4% | — | Median state+local on $75k ≈ $2,994 (4.0%) per WageSimply | Reasonable as an average |

Fixes needed (paycheck, exact):
1. `federalTax()`: standard deduction 16000 → **16100** (single), 32000 → **32200** (MFJ).
2. 24% bracket tops: single 205600 → **201775**; MFJ 411200 → **403550**.
3. Add 35% and 37% brackets: single 32% to 256225, 35% to 640600, 37% above;
   MFJ 32% to 512450, 35% to 768700, 37% above.
4. STATES list: Ohio 3.5% → **2.75% flat above $26,050** (note the $26,050 exemption
   in the label, or the effective rate will still be wrong at low pay);
   Georgia 5.19% → **4.99%**; California ~5% → **~3%**; New York ~6% → **~4.5%**;
   New Jersey ~5% → **~3%**. (Suggested effective rates are the $50k–$100k
   mid-range; the graduated-state labels should stay "approx.".)
5. FAQ text (tools.ts, paycheck FAQ): "about $16,000 for single filers and about
   $32,000 for married filing jointly" → **$16,100 / $32,200**.
6. FAQ text: "New Hampshire taxes interest and dividends only, and that is being
   phased out" → **outdated: the NH interest & dividends tax was repealed for
   taxable periods beginning after 31 Dec 2024** (NH Dept. of Revenue, official
   I&D Tax page; Tax Foundation). NH now has no personal income tax at all.
7. Worked example (tool-content.tsx): "$16,000 standard deduction" → $16,100;
   California "about $250 a month less" → about **$140 a month less** at $60k.

### 2. Marketplace fees (profit-margin calculator) — NEEDS FIX (Etsy understated; Amazon/eBay close)

Code today (`profit-margin-calculator.tsx` FEES): Etsy "approx. 6.5% + $0.20",
Amazon "approx. 15%", eBay "approx. 13%". Verified 2026-11-26:

- **Etsy — NEEDS FIX, understated.** Real US mandatory stack (Etsy Fees &
  Payments Policy / Etsy Payments Policy, confirmed by multiple fee guides
  checked against Etsy in Sep–Nov 2026): listing fee **$0.20** per listing,
  transaction fee **6.5%** of item price + shipping + gift wrap, payment
  processing **3% + $0.25** per order (US). All-in per sale: **9.5% + $0.45**.
  The code charges only 6.5% + $0.20, so it omits the 3% + $0.25 payment
  processing fee entirely. On the page default ($20 price) the code shows a
  $1.50 fee; the real fee is $2.35 ($1.30 + $0.85 processing + $0.20 listing).
  Also note: the transaction fee applies to price + shipping, but the calculator
  has no shipping input — that scope limit should be stated, not silently priced
  on item price only. Optional Offsite Ads fee (12% under $10k/yr, 15% above)
  is correctly not included.
  Fix: Etsy mode → **9.5% + $0.45** (label "approx. 9.5% + $0.45 incl. payment processing").
- **Amazon — PASS with a note.** Referral fee frozen for 2025–2026: most
  categories **15%**, range 8%–45% by category (Electronics/Computers 8%,
  Clothing tiered 5%/10%/17%, Jewelry 20%, Device Accessories 45%), **$0.30
  minimum per item** in most categories, plus $1.80 closing fee on media.
  The code's flat 15% is a fair approximation for "most categories" and is
  labelled approximate. Fix (minor): add the **$0.30 minimum** for low-price
  items (a $1.50 item at 15% = $0.23 fee, real fee $0.30) and note the rate
  varies by category.
- **eBay — PASS with a note.** Final value fee **13.25%** on most US categories
  up to $7,500 per item, then **2.35%** above $7,500, plus a per-order fee of
  **$0.30** (orders ≤ $10) / **$0.40** (orders > $10). The code's 13% is 0.25pp
  low and omits the $0.30–$0.40 per-order fee. Fix (minor): 13% → **13.25%**
  and add the **$0.30 per-order fee**.

### 3. Zakat calculator — PASS with stale defaults (NEEDS FIX on defaults)

Code today (`zakat-calculator.tsx`): nisab 85 g gold / 595 g silver, 2.5% rate,
gold price default $120/g, silver price default $1.60/g, Fitrana default $12/person.
- **Nisab grams — PASS.** 85 g gold / 595 g silver are the standard rounded
  figures used by most zakat calculators. The more precise equivalents
  (87.48 g gold / 612.36 g silver, from 20 mithqal / 200 dirham) are a
  recognised alternative view, not an error — no change needed, though a
  one-line note could mention them.
- **2.5% rate — PASS.** Correct.
- **Hawl checkbox, debts subtracted, Fitrana separate — PASS.** Logic is correct.
- **Gold/silver price defaults — NEEDS FIX (stale).** Live spot, 26 Nov 2026
  (multiple sources converging: goldprice.com, peermetals.com, price-chart.com,
  ouncehub.com — all read 26 Nov 2026): gold **≈ $114.50–$115.80 per gram**
  (≈ $3,560–$3,600 per troy oz), silver **≈ $1.33–$1.35 per gram**
  (≈ $41.20–$41.90 per troy oz). Code defaults: gold $120/g (about 4–5% high),
  silver $1.60/g (**about 20% high**). Effect on nisab at today's prices:
  gold nisab 85 g = **≈ $9,758** (code default gives $10,200); silver nisab
  595 g = **≈ $791** (code default gives $952); precise silver nisab 612.36 g
  = ≈ $814. Fix: update defaults to **gold $115/g, silver $1.33/g** and
  re-check them monthly — prices move daily.
- **Fitrana default $12/person — PASS.** US 2026 range is $10–$15 per person:
  Fiqh Council of North America / IMAM-US set $10 for 2026; several charities
  collect $10–$12; Islamic Relief USA $10–$15. $12 sits inside the range.
- **Limitation (unchanged):** a static export cannot fetch live metal prices,
  so the price fields stay user-entered. The page should carry a "prices as of"
  date next to the defaults so a stale default is visible.

### 4. PDF download test (invoice generator + zakat record) — PASS (Node-level, not browser-click)

No real browser could be launched in this VM for a click test: the installed
Chromium (/opt/meta-chromium/chrome, "Muse Browser" 157) refuses to start
without a Hatch WebGL domain policy, and after supplying the system policy
file it still blocks every loopback navigation with
`ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS` (tried: `--disable-features=
LocalNetworkAccessChecks`, enterprise policy `LocalNetworkAccessAllowedForUrls`
in both /etc/opt/chrome/policies/managed and /etc/chromium/policies/managed,
`LocalNetworkAccessRestrictionsTemporaryOptOut`, and the `localhost` and
127.0.0.1 origins). Playwright's browser download also failed (its CDN is
blocked from this VM). So the click itself is **not verified** — a real
browser click on a phone/desktop is still needed before launch.

What WAS verified: the exact `downloadPdf()` code path from
`invoice-generator.tsx` and `zakat-calculator.tsx`, run in Node with the same
installed jspdf 4.2.1 from the repo's node_modules and the same default inputs:
- Invoice PDF: generated, **1 page, A4, 4,209 bytes**, jsPDF 4.2.1. Text
  extraction confirms every line: "INVOICE", "Invoice: INV-001",
  "Date: 2026-11-25    Due in 14 days", "From: Your Business Name",
  "To: Client Name", "Design work — 10 × $50.00 = $500.00",
  "Website fixes — 1 × $150.00 = $150.00", "Subtotal: $650.00",
  "Tax (0%): $0.00", "Total due: $650.00". Subtotal $650.00 matches the
  on-page total (10 × $50 + 1 × $150, 0% tax).
- Zakat PDF: generated, **1 page, A4, 3,917 bytes**. Text extraction confirms:
  "Zakat Calculation Record", "Zakatable wealth: $11,000.00",
  "Nisab (gold): $10,200.00", "Zakat due (2.5%): $275.00",
  "Fitrana (4 persons): $48.00", plus the "not a fatwa" disclaimer.
- Button wiring verified by code inspection only: `onClick={downloadPdf}` on
  the "Download PDF" / "Download PDF record" buttons, `doc.save("INV-001.pdf")`
  / `doc.save("zakat-record.pdf")`, and a confirmation message is set on success.
- Minor bug found (not a crash): the Zakat PDF hard-codes the date string
  `"Date: 2026-11-25"` — every download will carry that date forever. Fix: use
  the current date (`new Date().toISOString().slice(0, 10)`).

### 5. Visual check (phone + desktop) — NOT VERIFIED (no browser render possible)

No rendered screenshots could be produced in this VM (see §4 for why the
browser would not run). This section records only what static inspection of
the built HTML/CSS establishes, and what is still unverified — **do not read
this as a visual pass.**

Static inspection (built `out/` + `src/app/globals.css`):
- Pages serve: `/en/` 200, `/ar/` 200, `/en/locations/uk/london/` 200,
  `/fr/salary-to-hourly/in/uk/london/` 404 (correct — not built yet).
- Arabic content is present in `out/ar/index.html` (Arabic strings found);
  London page contains "London" and "GBP".
- **Raw HTML ships `<html lang="en">` with no `dir` on every locale** (checked
  en, de, ar). `LangDirSetter` (`src/components/LangDirSetter.tsx`) corrects
  `lang` and `dir` in the browser via `useEffect` on mount (rtl for Arabic),
  so a JS-enabled browser shows Arabic RTL correctly — but crawlers and
  no-JS users see English/LTR. Known limitation, unchanged.
- Dark mode exists in CSS (`[data-theme="dark"]` variables, navy `#0a1522`
  background) and the theme toggle persists `money-tools-theme` in localStorage
  with a pre-paint inline script — but the dark render was **not seen**.
- Responsive CSS exists and looks sound on paper: `.calc-grid` → 1 column
  ≤860px, `.field-row` → 1 column ≤520px, `.gpa-row` → 2 columns ≤640px,
  footer → auto-fit ≤720px, `.container` max-width with side padding,
  `img, svg, table { max-width: 100% }`. The header nav is
  `flex-wrap: nowrap; overflow-x: auto` (scrolls instead of overflowing the
  page). No fixed pixel widths that would force horizontal overflow were found.
- **Still unverified and needed before launch:** an actual render on a real
  phone (390px) and desktop (1280px) of home, a tool page, a location page,
  an Arabic RTL page, and dark mode — layout, overflow, contrast, and the
  theme toggle working. Hassan's device is the practical place to do this.

### 6. Multi-language + tool×location build still passes — PASS

- `npm run build` (run 2026-11-26, unchanged code): compiled successfully,
  **10,588 static pages generated**, 0 errors in the build log.
- `out/`: **656 MB, 10,587 HTML files**. Sitemaps: en 6,792 URLs, de/fr/es/it/pt/ar
  632 each; index lists 7 sitemaps, 10,584 URLs total.
- Served `out/` locally and spot-checked HTTP: `/en/` 200, `/ar/` 200,
  `/en/locations/uk/london/` 200, `/fr/salary-to-hourly/in/uk/london/` 404
  (correct — non-English tool×location is deferred by design).
- Rendered defaults unchanged in built HTML: SE tax $100k → **$14,129.55**,
  salary $60k → **$30.00/hr**, Zakat → **$275.00**, GPA → **3.70**,
  tool×city page (London) → **$30.00/hr**. All present in the built pages.
- First Load JS 103–114 kB/page, unchanged.

### Fixes still needed (in priority order — none applied)

1. Paycheck: standard deduction 16000 → 16100 / 32000 → 32200; 24% tops
   205600 → 201775 (single) / 411200 → 403550 (MFJ); add 35%/37% brackets.
2. Paycheck states: Ohio 3.5% → 2.75% flat above $26,050; Georgia 5.19% → 4.99%;
   California ~5% → ~3%; New York ~6% → ~4.5%; New Jersey ~5% → ~3%.
3. Paycheck FAQ + worked example: $16,000/$32,000 → $16,100/$32,200; NH
   interest & dividends line is outdated (repealed 1 Jan 2025); California
   example "$250 a month less" → ~$140.
4. Profit margin: Etsy 6.5% + $0.20 → 9.5% + $0.45 (incl. 3% + $0.25 payment
   processing); eBay 13% → 13.25% + $0.30 per order; Amazon add $0.30 minimum
   and a "rate varies by category" note.
5. Zakat: gold default $120/g → $115/g; silver default $1.60/g → $1.33/g;
   add a "prices as of" date; Zakat PDF hard-coded date → current date.
6. Still needs a real device: PDF button click + full visual check on phone and
   desktop (home, tool, location, Arabic RTL, dark mode).
7. Still needs Hassan: **domain name choice** — this blocks deploy, custom-domain
   attach, robots/noindex flip, Search Console sitemap submission, ads.txt
   pub-ID, and the AdSense application. No domain was chosen or bought; nothing
   was deployed and no AdSense application was made in this check.

### Out of scope (not done here)

- No code changes, no deploy, no domain purchase, no AdSense application.
- Launch steps needing a domain (custom-domain attach, canonicals with the real
  domain, robots Allow, noindex removal, Search Console, ads.txt pub-ID) are
  still pending on Hassan choosing a domain name.


---

## SEO audit — 2026-11-26 (audit only, no code changed)

Audited by reading the built `out/` HTML directly (10,586 `index.html` files;
10,587 HTML files total incl. `404.html`) plus `src/`, and by serving `out/`
locally and checking HTTP status codes. No code was edited, no rebuild was run
(another agent was working in parallel), so First Load JS below is the figure
recorded in the 2026-11-25 multi-language section (103–114 kB/page).

### Verdicts

| # | Item | Verdict |
|---|---|---|
| 1 | Titles & meta | **WARN** — present everywhere, unique except 2 dupes; 4,763 titles >60 chars, 4,373 descriptions >160 chars (all 4,319 location-page descriptions) |
| 2 | H1 | **PASS** — exactly one H1 on every one of the 10,586 pages, 0 missing, 0 multiple |
| 3 | Canonicals & hreflang | **FAIL** — canonicals + all hreflang targets on all 4,312 location country/city pages point at double-prefixed URLs that 404 (see §3) |
| 4 | Sitemaps | **PASS** — counts exact, 0 missing URLs, 0 unlisted pages (except root redirect + 404, correct) |
| 5 | Robots & indexing | **PASS (build phase)** — Disallow-all + noindex, deliberate; launch flips listed in §5 |
| 6 | Structured data | **PASS** — 0 JSON-LD parse errors in 10,297 FAQPage blocks; Service areaServed present; but tool-page FAQ content is English on all non-English locales (see §6) |
| 7 | Internal linking | **PASS** — no orphan pages at all; tool×city pages each get inlinks from their city page |
| 8 | Thin/duplicate content | **FAIL (risk)** — tool×city pages are 97.6–98.2% identical to the base tool page; FAQ JSON-LD byte-identical (see §8) |
| 9 | Technical | **WARN** — 0 images site-wide (no og:image), no llms.txt, First Load JS 103–114 kB; trailing slashes + 404s correct |
| 10 | AdSense readiness (SEO side) | **FAIL (not launch-ready)** — §3 canonical bug + §8 doorway risk + example.com/hello@example.com/pub-XXXX placeholders |

### 1. Titles & meta — WARN

- Every page has a title and a meta description: **0 missing** across all
  10,586 pages.
- Titles: median 59 chars, max 89. **4,763 titles >60 chars, 2,700 >65.**
  Longest is a real (if unwieldy) title, not a bug:
  `Self-Employment Tax Calculator 2026 in Ras Al Khaimah, United Arab Emirates — Money Tools`
  (89 chars, `/en/self-employment-tax-calculator/in/uae/ras-al-khaimah/`).
  By type: tool×city median 57 / max 89 (2,292 >60); location median 62 /
  max 87 (2,428 >60); base median 56 / max 81 (43 >60). Long titles get
  truncated in search results but are not a penalty — cosmetic.
- Descriptions: median 144 chars, max 252. **4,373 >160 chars, 4,181 >180.**
  **All 4,319 location-page descriptions are >160 chars** (median 216, max
  252), e.g. London:
  `Free money calculators for freelancers and small businesses in London, United Kingdom: salary to hourly, self-employment tax, Zakat, invoices, break-even and margin. No sign-up, everything runs in your browser.`
  (210 chars — Google will truncate it). Tool×city descriptions are fine
  (median 133, only 7 >160). Base pages: 47 of 107 >160.
- Tool×city titles/descriptions do include city + country, e.g.
  `Salary to Hourly Calculator in London, United Kingdom — Money Tools`
  (67 chars) / `Free Salary to Hourly Calculator for freelancers and small businesses in London, United Kingdom. No sign-up — calculations run in your browser.`
  (143 chars).
- **Duplicate titles (2):** `Contact — Money Tools` is the title of BOTH
  `/en/contact/` and `/fr/contact/` — the French contact page title was never
  translated. `Contacto — Money Tools` is shared by `/es/contact/` and
  `/pt/contact/` — Spanish and Portuguese both use "Contacto" (Portuguese
  should be "Contato"). These are the only duplicate titles on the site.
- **Duplicate descriptions (1):** `Free, interest-free money calculators for freelancers and small businesses.`
  is shared by the root redirect page (`/`) and `/404/` — harmless (neither
  should be indexed), but the root page has no canonical/hreflang (see §3).
- Short titles: home pages are fine (`Money calculators for freelancers and small businesses`, 54 chars, desc 153).
  About/Terms titles are short (19 chars) but acceptable for legal pages.
  Contact description is short (82 chars).

### 2. H1 — PASS

- Exactly one `<h1>` on **every** page: 0 pages with no H1, 0 with more than
  one, out of 10,586.
- H1 matches title/topic on every sampled page, e.g. `/en/locations/uk/london/`
  → `Salary & money tools in London, United Kingdom`; `/de/locations/uk/london/`
  → `Gehalt & Geld-Tools in London, United Kingdom`; `/ar/locations/saudi-arabia/riyadh/`
  → `الراتب وأدوات المال في Riyadh، Saudi Arabia`.
- Minor cosmetic note: on tool×city pages the H1 repeats the full title
  including the ` — Money Tools` suffix, e.g.
  `Salary to Hourly Calculator in London, United Kingdom — Money Tools`.
  The brand suffix belongs in `<title>`, not in the H1.

### 3. Canonicals & hreflang — FAIL (the top problem)

**Canonicals are wrong on all 4,312 location country/city pages** (35
countries + 581 cities × 7 locales = 4,312). Every one of them canonicalises
to a double-prefixed URL that does not exist:

- `/en/locations/uk/` → canonical `https://example.com/en/en/locations/uk/`
- `/en/locations/uk/london/` → canonical `https://example.com/en/en/locations/uk/london/`
- `/de/locations/uk/london/` → canonical `https://example.com/de/de/locations/uk/london/`
- `/ar/locations/saudi-arabia/riyadh/` → canonical `https://example.com/ar/ar/locations/saudi-arabia/riyadh/`

Verified over HTTP (served `out/` locally): `https://example.com/en/en/locations/uk/london/`
→ **404**, `https://example.com/de/en/locations/uk/london/` → **404**.
So 4,312 pages tell Google their canonical version is a 404. Google will
either ignore the canonical (and pick its own, probably the right URL) or, in
the worst case, drop the pages — either way the location SEO the site was
built for is undermined.

**All hreflang targets on those same 4,312 pages are broken too — 34,496
broken hreflang URLs** (4,312 pages × 8 alternates). Example from
`/ar/locations/australia/`:
`en → https://example.com/en/en/locations/australia/`,
`de → https://example.com/de/en/locations/australia/`,
`ar → https://example.com/ar/en/locations/australia/`,
`x-default → https://example.com/en/en/locations/australia/` — every one 404s.

**Root cause (source, not guess):** `src/data/locations.ts` `cityHref()` /
`countryHref()` already return a locale-prefixed path
(`/${lang}/locations/${country}/${city}/`), but the location pages pass that
into helpers that prefix the locale a second time:
`src/app/[lang]/locations/[country]/[city]/page.tsx:43`
`localizedCanonical(cityHref(countrySlug, city, lang), lang)` and `:44`
`buildLangAlternates(cityHref(countrySlug, city))` (default lang `en`, so
every locale's alternates are built off the `/en/` path). `src/lib/i18n.ts`
`localizedCanonical` / `buildLangAlternates` assume an *unprefixed* path —
the hub page passes `"/locations/"` unprefixed and is correct; the country
and city pages do not. The fix is one line per page type: pass the unprefixed
path (`/locations/{country}/` / `/locations/{country}/{city}/`) to both
helpers. Tool pages and home pages are NOT affected — their canonicals and
hreflang are correct, e.g. `/de/salary-to-hourly/` canonical
`https://example.com/de/salary-to-hourly/` with 7 alternates + x-default, all
resolving. Tool×city pages correctly list only `en` + `x-default` (2
alternates), since only the English version exists.

**Other hreflang notes:**
- The attribute is rendered as `hrefLang` (capital L, React's spelling), e.g.
  `<link rel="alternate" hrefLang="de" href="https://example.com/de/salary-to-hourly/"/>`.
  HTML attribute names are case-insensitive so Google should read it, but the
  spec spelling is lowercase `hreflang` — worth normalising while fixing §3.
- Raw HTML ships `<html lang="en" data-theme="light">` on **every** locale,
  including `/de/` and `/ar/` (no `dir` attribute at all). `LangDirSetter`
  corrects `lang`/`dir` in the browser (incl. `dir=rtl` for Arabic), and
  Google renders JS, so the indexed page should end up right — but any
  crawler that does not run JS sees every page as English, left-to-right.
  This is a known limitation, recorded before; it matters most for Arabic.
- No canonical and no hreflang on `/` (the root redirect page) and `/404/` —
  correct/expected for those two pages.

### 4. Sitemaps — PASS

- `public/sitemap.xml` is an index listing 7 per-language sitemaps.
- Counts are exactly as expected, 0 duplicates in any file, `lastmod`
  `2026-11-25` on every URL (one fixed date for the whole site — it will go
  stale; regenerate per build or use the real build date):
  `sitemap-en.xml` **6,792** URLs; `sitemap-de/fr/es/it/pt/ar.xml` **632** each;
  total **10,584** URLs.
- **Every one of the 10,584 sitemap URLs has a file on disk** (0 missing).
- **Only 2 disk pages are not in any sitemap:** `https://example.com/` (the
  root redirect — correct, it should not be listed) and
  `https://example.com/404/` (correct, error pages do not belong in sitemaps).
- All sitemap URLs end with a trailing slash; valid XML throughout (parsed
  with a strict XML parser, 0 errors).

### 5. Robots & indexing — PASS (build phase, deliberate)

- `public/robots.txt` → `User-agent: * / Disallow: /` (with an in-file TODO
  comment giving the launch replacement).
- Every page carries `<meta name="robots" content="noindex, nofollow">`
  (verified in the sampled HTML).
- Launch flips needed, precisely:
  1. `public/robots.txt` → `User-agent: * / Allow: / / Sitemap: https://<real-domain>/sitemap.xml`
  2. Remove the noindex meta in `src/app/layout.tsx` (all pages inherit it).
  3. Replace `https://example.com` with the real domain in `src/lib/i18n.ts`
     (`SITE`), `scripts/generate-sitemap.mjs`, and layout metadata — this
     fixes canonicals, hreflang and sitemap URLs in one place.
  4. `public/ads.txt` → real `google.com, pub-<real-ID>, DIRECT, f08c47fec0942fa0`.
  5. Replace the placeholder contact email `hello@example.com` (contact page).
  6. Fix the §3 canonical/hreflang bug first — launching with 4,312 pages
     canonicalising to 404s would waste the first crawl.
  7. Submit the sitemap index in Search Console after the domain is attached.

### 6. Structured data — PASS (with a language caveat)

- **0 JSON-LD parse errors** across the whole site. FAQPage blocks: 10,297
  total (4 questions × 4,984 pages, 5 × 1,246, 3 × 4,067).
- Location pages: `WebPage` + `Service` with `areaServed` City + Country,
  e.g. London → `[{"@type":"City","name":"London"},{"@type":"Country","name":"United Kingdom"}]`;
  country pages → `{"@type":"Country","name":"United Kingdom"}`. FAQPage
  (3 Qs) on city pages.
- Tool pages: FAQPage with 4–5 Qs, valid.
- **FAQ JSON-LD is English on all locales — and so is the visible FAQ.**
  On `/de/salary-to-hourly/` the visible FAQ and the JSON-LD both say
  `How do you convert salary to hourly?`; on `/ar/zakat-calculator/` both say
  `What is nisab?`. The tool body (method, worked example, FAQ) is shared
  English content; only title/description/H1/lede/labels are translated.
  Location pages are the opposite — fully translated, e.g. DE London FAQ
  `Welche Geldrechner funktionieren in London?`. So the English-JSON-LD issue
  is really a mixed-language-page issue on the **60 non-English base tool
  pages** (10 tools × 6 locales): German/French/Spanish/Italian/Portuguese/
  Arabic chrome around English body content. Google will still index them,
  but they will rank poorly for non-English queries and the FAQ rich result
  (if shown) would be in the wrong language. Risk: medium-low (only 60 pages,
  and the schema matches the visible text, so there is no schema/visible
  mismatch penalty). Fix by translating the tool body/FAQ per locale, or by
  noindexing non-English tool pages until translated.

### 7. Internal linking — PASS

- **Zero orphan pages**: every one of the 10,584 sitemap pages has at least
  one internal inlink (the only 0-inlink URLs are `/` and `/404/`, which are
  not in the sitemap anyway).
- Tool×city pages are linked, not sitemap-only: each one gets 5 inlinks —
  2 from its own city location page (the tool card links the page twice: card
  + title) and 2 self-links, plus the country-level page. E.g.
  `/en/salary-to-hourly/in/uk/london/` is linked from
  `/en/locations/uk/london/`; that city page links all 10 tools × city (20
  hrefs = 10 tools × 2). Inlink counts elsewhere: `/en/locations/` 21,002,
  `/en/locations/uk/` 126, `/en/locations/uk/london/` 47,
  `/en/salary-to-hourly/` 15,457, `/de/salary-to-hourly/` 2,514.
- One weakness: each tool×city page has only **one** genuinely external
  linking page (its city page). That is enough for discovery, but these pages
  will have almost no internal PageRank — expect slow indexing of the 6,160.
  Cross-linking between same-tool different-city pages (e.g. "Salary to
  hourly in Manchester") would help, but is optional.
- Header nav + footer link to `/locations/`; homepage has a "Browse by
  location" section; every tool page links to `/locations/`.

### 8. Thin / duplicate content — FAIL (risk, the second big problem)

- Tool×city pages are **97.6–98.2% identical** to their base tool page
  (SequenceMatcher on the `<main>` text): London 0.976, New York 0.976,
  Gujrat 0.978, Paris 0.981, Tokyo 0.981. London vs New York tool×city pages:
  **0.982 similar to each other**. Word counts: base salary page 704 words,
  London tool×city page 737 words — the city adds ~33 words.
- What actually differs per city: the title/H1 (city + country), one intro
  sentence (`Salary to Hourly Calculator for London, United Kingdom. Local currency GBP; English.`),
  and the local-context line. Everything else — calculator, method, worked
  example, FAQ (questions, answers **and** FAQPage JSON-LD, byte-identical to
  the base page) — is the same.
- City location pages are a bit better (London vs New York 0.832 similar,
  668 vs 706 words) because the city list and local context differ, but the
  tool blurbs are still identical.
- **Honest assessment:** 6,160 pages that differ by one sentence are exactly
  what Google's "doorway pages" / scaled-content guidance targets. The site
  also has 4,312 location pages that are near-duplicates of each other. The
  likely outcome is not a manual penalty but mass non-indexing: Google
  crawls, sees near-identical pages, and indexes only a handful (usually the
  base tool pages and a few big-city pages). The 6,160 tool×city pages will
  mostly sit in "Discovered — currently not indexed" / "Crawled — currently
  not indexed". AdSense's "low value content" rejection is the same risk from
  the other side: 10,584 URLs, ~10,500 of which are near-copies.
- What would reduce it (in order of impact):
  1. Add genuinely local content per city page — even 2–3 short paragraphs
     (local salary context, cost-of-living note, local tax note) would move
     similarity well below 90%. This is the only fix that keeps all 6,160
     pages.
  2. Cut the matrix: keep tool×city pages only for priority cities (the 26
     PRIORITY_CITIES, or top ~50–100 by search demand) and noindex the rest
     — or don't build them at all and let the 581 city hub pages carry the
     location SEO.
  3. `noindex, follow` on tool×city pages while keeping them for users —
     keeps the links flowing but stops Google judging the duplicates.
  4. Do nothing and accept that most of the 6,160 will never index — the
     base 632×7 pages are the real SEO asset anyway.

### 9. Technical — WARN

- **No images anywhere**: 0 `<img>` tags across all 10,586 pages, 0 image
  files in `out/`. Nothing to alt-text (not a failure), but also **no
  `og:image` on any page** — social shares will render text-only cards.
  Open Graph otherwise present (og:title, og:description, og:site_name
  `Money Tools`, og:type `website`, twitter:card `summary`).
- **No `llms.txt`** (Swavent has `llms.txt` / `llms-full.txt`); minor —
  AI-crawler discoverability only, add later if wanted.
- First Load JS **103–114 kB/page** (per the 2026-11-25 build record) — fine
  for SEO/Core Web Vitals on a text site; no rebuild was run in this audit.
- Trailing slashes: consistent everywhere (all internal links, canonicals,
  sitemap URLs end with `/`).
- 404 behaviour verified over HTTP: `/xx/` → 404, `/en/locations/xx/` → 404,
  `/en/locations/uk/no-such-city/` → 404, `/fr/salary-to-hourly/in/uk/london/`
  → 404 (correct — not built yet), `/llms.txt` → 404; real pages → 200.
- Sitemap `lastmod` is a fixed `2026-11-25` on every URL — harmless now, but
  it will be wrong after the next content change; set it from the build date.

### 10. AdSense readiness (SEO/content side) — FAIL (not launch-ready)

From a content/SEO standpoint, AdSense would see:
1. 4,312 pages canonicalising to 404 URLs (§3) — fix before applying.
2. 6,160 near-identical tool×city pages (§8) — "low value content" risk.
3. `https://example.com` in every canonical, hreflang and sitemap URL, and
   `hello@example.com` as the contact address, and `pub-XXXXXXXXXXXXXXXX` in
   ads.txt — all placeholders, all must be real before applying.
4. 60 non-English tool pages with English body content (§6).
5. Noindex + `Disallow: /` still on (deliberate until launch — must be
   flipped, §5).
Mitigating factors: the 70 base tool pages (10 × 7 locales) are genuinely
useful, unique-titled, FAQ-rich pages; the 581 city hub pages have real local
context; there is no scraped/spun text — the duplication is template
repetition, not spun content. AdSense approval is judged on the site as a
whole, so the base pages may carry it, but §3 + §8 should be fixed first.

### Prioritised fix list (report only — nothing was changed)

1. **P0 — Fix the double-prefixed canonicals/hreflang on location pages**
   (`src/app/[lang]/locations/[country]/page.tsx:35`,
   `src/app/[lang]/locations/[country]/[city]/page.tsx:43-44`): pass the
   unprefixed path to `localizedCanonical` / `buildLangAlternates`. Affects
   4,312 pages + 34,496 hreflang URLs. Rebuild and re-verify (canonical must
   equal the page's own URL; every hreflang target must return 200).
2. **P0 — Decide the tool×city thin-content strategy before launch** (§8):
   add real local content, cut to priority cities, or noindex them. Do not
   launch 6,160 one-sentence-different pages hoping Google indexes them.
3. **P1 — Launch flips** (§5): real domain everywhere, robots Allow,
   remove noindex, real pub-ID in ads.txt, real contact email.
4. **P1 — Shorten location-page meta descriptions** to ≤160 chars (all 4,319
   are 161–252 chars) and trim the longest titles (>65 chars, 2,700 pages,
   mostly long city/country names).
5. **P2 — Translate the tool body/FAQ for non-English locales** (60 pages),
   or noindex those pages until translated (§6).
6. **P2 — Fix the 2 duplicate contact titles** (FR contact title is English;
   ES and PT share "Contacto").
7. **P3 — Add an `og:image`** (and a favicon/brand image) so shares are not
   text-only; consider `llms.txt`; set sitemap `lastmod` from the build date;
   drop the ` — Money Tools` suffix from tool×city H1s.

---

## Fixes applied — 2026-11-27

All fixes from the 2026-11-26 pre-launch verification and SEO audit were
applied on 2026-11-27 (Hassan: "sub fixes kr do"). No deploy, no domain
purchase, no AdSense application. Sources: IRS IR-2025-103 / Rev. Proc.
2025-32 (verified again before changing); Etsy/Amazon/eBay fee pages as
cited in the 2026-11-26 verification; gold/silver spot 26 Nov 2026.

### Fix 1 — Paycheck calculator (IRS 2026) — DONE
`src/components/calculators/paycheck-calculator.tsx`, `src/components/tool-content.tsx`
(worked example), FAQ via dictionaries (see Fix 5).
- Standard deduction: single $16,000 → **$16,100**; MFJ $32,000 → **$32,200**.
- 24% bracket tops: single 205,600 → **201,775**; MFJ 411,200 → **403,550**.
- Added missing brackets: 32% to $256,225 single / $512,450 MFJ; 35% to
  $640,600 / $768,700; 37% above. (10%/12%/22% tops were already correct.)
- States: Ohio 3.5% → **2.75% flat above $26,050** (HB 96, label notes the
  exemption); Georgia 5.19% → **4.99%**; California ~5% → **~3%**; New York
  ~6% → **~4.5%**; New Jersey ~5% → **~3%**. IL 4.95% / PA 3.07% / TX/FL/WA
  0% unchanged (verified correct). All still labelled approximate flat rates.
- FAQ: NH interest & dividends line replaced — the tax was repealed for
  taxable periods beginning after 31 Dec 2024; NH now has no personal income
  tax. Standard-deduction FAQ now $16,100 / $32,200.
- Worked example recomputed ($60k single, Texas): federal tax $419/mo →
  **$418/mo** ($5,020/yr), take-home $4,198/mo → **$4,199/mo** ($50,390/yr:
  $60,000 − $5,020 fed − $3,720 SS − $870 Medicare). California sentence now
  "approximate 3% state rate … about $140 a month less" (real CA tax at $60k
  ≈ $140/mo; the calculator's 3% approximation gives $150/mo — a ~$10
  approximation gap inside the word "about", noted here, not hidden).
- Recomputed federal tax now matches the audit's corrected figures exactly:
  $300k single $68,134.25/yr; $1M single $320,000.25/yr; $500k MFJ
  $102,608/yr (script-recomputed 2026-11-27).

### Fix 2 — Profit-margin calculator (marketplace fees) — DONE
`src/components/calculators/profit-margin-calculator.tsx`, `src/components/tool-content.tsx`
(worked example), FAQ via dictionaries.
- Etsy: 6.5% + $0.20 → **9.5% + $0.45** all-in (6.5% transaction + 3%
  payment processing + $0.20 listing + $0.25 processing). $20 default: fee
  $1.50 → **$2.35**; keep $18.50 → **$17.65**; real margin 45.9% → **43.3%**
  ((17.65 − 10) ÷ 17.65). Method text now breaks the fee down.
- eBay: 13% → **13.25% + $0.30 per order** (13.25% to $7,500, then 2.35%).
- Amazon: 15% flat kept as an approximation, plus a **$0.30 minimum per item**
  (new `minFee` field; fee = max(15%, $0.30)) and a "rate varies by category"
  note in the FAQ. Label: "Amazon (approx. 15%, $0.30 min per item)".

### Fix 3 — Zakat calculator — DONE
`src/components/calculators/zakat-calculator.tsx`, `src/components/tool-content.tsx`
(worked example). Nisab grams (85g/595g) and 2.5% unchanged.
- Price defaults: gold $120/g → **$115/g**; silver $1.60/g → **$1.33/g**
  (spot 26 Nov 2026). Nisab recomputed from the new defaults: gold
  85 × $115 = **$9,775.00** (was $10,200); silver 595 × $1.33 = **$791.35**
  (was $952). Zakat on the $11,000 default wealth stays **$275.00** (above
  both nisabs either way). Worked example updated to $9,775 / $791.
- Visible label added under the price fields: "Default prices as of
  26 November 2026 — gold $115/g, silver $1.33/g. Metal prices move daily,
  so check the current price and update the fields before calculating."
- PDF date: hard-coded `"Date: 2026-11-25"` → current date at download time
  (`new Date().toISOString().slice(0, 10)`). Verified in Node with jspdf
  4.2.1: PDF 1 page, 3,765 bytes, text contains "9,775", "275.00" and
  today's date "2026-11-27". (Browser button click still unverified — VM
  browser block, as before.)

### Fix 4 — SEO canonical bug (P0) — DONE
`src/app/[lang]/locations/[country]/page.tsx`,
`src/app/[lang]/locations/[country]/[city]/page.tsx`.
- Root cause as diagnosed: `cityHref()`/`countryHref()` already return
  locale-prefixed paths, but the pages passed them into
  `localizedCanonical()`/`buildLangAlternates()`, which prefix the locale a
  second time. Fix: pass the unprefixed path
  (`/locations/{country}/`, `/locations/{country}/{city}/`) to both helpers —
  the same pattern the hub page already used.
- The same double-prefix also affected the WebPage/Service JSON-LD `url`
  fields and the city-page breadcrumb items in both files — fixed the same
  way (unprefixed paths into `localizedCanonical()`). The `ItemList` URLs
  (`SITE_URL` + prefixed href) and all `<Link>` hrefs were already correct
  and were not touched. Tool/home/tool×city pages were already correct.
- Verified in the rebuilt `out/` (served locally): `/en/locations/uk/london/`
  canonical is now `https://example.com/en/locations/uk/london/` (was
  `…/en/en/locations/uk/london/`); same for de/ar/fr country and city pages.
  Hreflang sweep: 8 location pages, 56 unique hreflang targets, **56/56
  return 200, 0 broken** (plus 14/14 in the first spot-check). No
  `/en/en/`, `/de/de/` etc. remains in any sampled location page.

### Fix 5 — Smaller SEO fixes — DONE
- **Meta descriptions** (`loc.city.desc`, `loc.country.desc` in all 7
  dictionaries): rewritten shorter. Rendered lengths verified against all
  581 cities + 35 countries per locale: worst case now **en 154/157, de
  136/133, fr 130/126, es 132/131, it 132/125, pt 129/128, ar 151/152**
  (city/country). Built-HTML check of all 4,312 location pages: **0
  descriptions over 160 chars** (was 4,319), worst 157.
- **Tool×city titles**: the ` — Money Tools` brand suffix removed from
  `toolLoc.title` / `toolLoc.titleCountry` in all 7 dictionaries. This also
  removes the suffix from the tool×city H1 (the H1 renders the same title
  string — audit §2 note). Titles >65 chars: **42 remain** (was 2,292
  over 60), worst 76 — all long tool names + long city/country names
  (e.g. Self-Employment Tax Calculator 2026 in Ras Al Khaimah), which cannot
  be shortened without losing the city/country meaning.
- **Duplicate contact titles**: FR title is now "Contactez-nous — Money
  Tools" (FR desc was already French; only the title was English), PT title
  is now "Contato — Money Tools" (was "Contacto", shared with ES). Built-HTML
  check: all 7 contact titles unique, 0 duplicates. The whole contact page
  body is now translated via new dictionary keys (`legal.contact.h1/p1/h2/
  p3/li1/li2/li3/p5`) for all 7 locales; the page component reads them with
  `t()`. Placeholder email + TODO notice unchanged (launch item).
- **Non-English tool FAQ (60 pages)**: translated through the dictionary
  pattern. New helper `toolFaq(slug, dict)` in `src/lib/tools.ts` reads
  `faq.{slug}.q{n}/a{n}` keys (84 keys per locale, 42 Q&As × 7 locales);
  missing keys fall back to English via `t()`. The inline English FAQ
  arrays were removed from `TOOL_REGISTRY` and all 12 call sites (10 tool
  pages + 2 tool×location pages) now use `toolFaq()`. Verified in built
  HTML: `/de/salary-to-hourly/` shows the German FAQ (and no English FAQ
  text), `/ar/zakat-calculator/` shows the Arabic FAQ; FAQPage JSON-LD is
  translated too (verified DE + AR). All 42 English answers in `en.json`
  are verbatim the corrected ones (paycheck NH repeal + $16,100/$32,200;
  margin Etsy 9.5% + $0.45 etc.).
  - Translation quality note: DE/FR/ES/IT/PT were translated directly and
    checked for consistent numbers/formulas; AR was translated literally
    with identical figures. A native-speaker read-through of the Arabic FAQ
    (and ideally the other locales) is still advisable before launch — the
    strings are short and factual, but they were not reviewed by a native
    speaker. If any locale reads wrong, its keys can be deleted and `t()`
    falls back to English for that locale automatically.
  - **Still English on non-English tool pages:** the method text, worked
    example and calculator labels (the tool body in `tool-content.tsx`) are
    still English — only title/lede/FAQ are translated. The 60 pages are
    therefore still mixed-language; fully translating the tool body is the
    remaining step if those pages are to rank for non-English queries.

### Build & verification (2026-11-27)
- `npx tsc --noEmit`: **clean, exit 0**.
- `npm run build`: **exit 0, 2m13s**, 10,588 static pages, First Load JS
  103–115 kB/page. `out/`: **656 MB, 10,587 HTML files** (unchanged size).
- Served `out/` locally and spot-checked: `/en/locations/uk/london/` 200
  (canonical single-prefixed), `/de/`, `/ar/` location pages 200,
  `/en/salary-to-hourly/in/uk/london/` 200 with canonical en + x-default
  only, `/fr/salary-to-hourly/in/uk/london/` 404 (correct, deferred).
- Rendered defaults unchanged in built HTML: SE tax $100k → **$14,129.55**,
  salary $60k → **$30.00/hr**, Zakat → **$275.00** (nisab now $9,775.00 /
  $791.35), GPA → **3.70**, tool×city London → **$30.00/hr**. Paycheck $60k
  default take-home changed as intended: **$4,199.17/mo** (was $4,198.17;
  old figure no longer appears on the page). `$16,100` present on the
  paycheck page.
- Internal link check on rebuilt `out/`: **651,394 href/src checked,
  0 broken**.
- Sitemaps: not regenerated by hand — `npm run build` runs
  `scripts/generate-sitemap.mjs` first; counts unchanged (en 6,792, others
  632 each, total 10,584).

### Still outstanding (not decided / not done here)
1. **Thin-content decision (P0, Hassan's call) — PARTIALLY ADDRESSED
   2026-11-27:** Hassan decided to add real local content, starting with
   the top cities. The 26 priority cities now have it (see
   "Priority-city local content — 2026-11-27" below); the other 555
   cities are still ~98% identical template pages — NOT deleted, NOT
   noindexed. Whether to extend, cut or noindex those is still Hassan's
   call.
2. **Launch flips (need a domain):** real domain in canonicals/sitemap/
   robots, robots Allow, remove noindex, real pub-ID in ads.txt, real
   contact email. Domain name still not chosen (suggestions with
   availability were given 2026-11-26; Hassan has not picked one).
3. **og:image / llms.txt:** no image asset exists, so no og:image was added;
   no llms.txt. Sitemap `lastmod` is still the fixed 2026-11-25 date.
4. **Tool body translation:** method + worked-example text on the 60
   non-English tool pages is still English (FAQ is now translated).
5. **Real-device checks (unchanged):** PDF button click in a real browser
   and the full visual check (phone/desktop, Arabic RTL, dark mode) still
   need Hassan's device — the VM browser remains blocked.
6. **Zakat prices:** defaults are now dated 26 Nov 2026 ($115/g, $1.33/g);
   they go stale daily and must be re-checked before launch and monthly
   after. Static export cannot fetch live prices.

## Priority-city local content — 2026-11-27

Hassan's goal: calculators rank worldwide (a searcher in Riyadh or Dubai
should see our page at top). Template-only tool×city pages (~98% identical)
will not rank, so the 26 priority cities now get genuinely local content.
Decision taken by Hassan 2026-11-27: start with the top cities.

### What was built
- `src/data/locations.json`: `priorityCities` extended from 12 to the full
  Swavent 26 (New York, Los Angeles, Chicago, London, Manchester, Toronto,
  Vancouver, Sydney, Melbourne, Dubai, Abu Dhabi, Riyadh, Berlin, Paris,
  Amsterdam, Auckland, Singapore, Cape Town, Milan, Madrid, Moscow, Tokyo,
  Sao Paulo, Mexico City, Warsaw, Gujrat). Rome and Stockholm were in the
  old 12 but are NOT in Swavent's 26, so they are no longer priority
  (they keep their normal city pages). The hub/home "popular cities" lists
  now show 26 links.
- NEW `src/data/cityContent.json`: one entry per priority city —
  currency + symbol, USD exchange rate + date + source, timezone, a
  one-line verified tax summary, 2 local-note paragraphs, a GPA-scale
  note, and an illustrative annual salary figure (round number, labelled
  as an example, not an average).
- NEW `src/lib/cityContent.ts`: typed `CityContent`, `getCityContent()`,
  money formatting, and `buildLocalExample()` — every example figure is
  COMPUTED from the salary figure and exchange rate, never typed in.
- NEW `src/components/CityLocalSection.tsx`: "Working in {city}: local
  notes" section (notes + tax line + per-tool local example + rate source
  line), rendered between the calculator and the FAQ.
- `src/app/[lang]/[tool]/in/[country]/[city]/page.tsx`: renders the
  section only when `getCityContent()` returns an entry. US-only tools
  (self-employment tax, paycheck) get an honest scope note instead of a
  fake local calculation. Meta description gains " Local example in {CUR}."
  only when the total stays ≤160 chars.
- Calculator maths, inputs, defaults and results UNCHANGED. Canonicals /
  hreflang untouched (still single-prefixed, en + x-default on tool×city
  pages). Static export, no new dependencies. English only — the new
  content is NOT translated into the other 6 locales (follow-up).

### Sources (all verified 2026-11-27, rates dated 26 Nov 2026)
- Exchange rates: ECB euro foreign exchange reference rates, fixing of
  26 Nov 2026 (GBP 0.7631, EUR 0.9112, CAD 1.423, AUD 1.507, NZD 1.825,
  SGD 1.290, ZAR 17.55, JPY 159.3, BRL 5.766, MXN 19.67, PLN 4.085 per
  1 USD). AED 3.6725 and SAR 3.75 are central-bank pegs (CBUAE since
  1997, SAMA since 1986). PKR 276.5 = State Bank of Pakistan M2M rate.
  RUB 82.31 = Central Bank of Russia official rate. 26 Nov was US
  Thanksgiving, so the Fed H.10 has no fixing for that day — ECB is the
  consistent single source.
- Tax lines: IRS Rev. Proc. 2025-32 (US), GOV.UK (UK), CRA (Canada),
  Moneysmart/ATO (Australia), service-public.gouv.fr (France), PwC Tax
  Summaries (Netherlands, Brazil), SARS Budget Tax Guide 2026/27
  (South Africa), FBR Finance Act 2025 (Pakistan), IRAS (Singapore),
  SAT (Mexico), National Tax Agency (Japan), plus official/secondary
  sources for Germany, Italy, Spain, Russia, Poland, New Zealand, UAE
  and Saudi Arabia (no personal income tax). Full per-country source
  notes are in the research handoff, not repeated here.

### Verification (served rebuilt `out/`)
- `tsc --noEmit`: clean. `npm run build`: exit 0, ~2m08s, 10,588 pages,
  `out/` 656 MB / 10,587 HTML files. First Load JS 103–115 kB.
- Local section present on exactly **260 of 5,810** English tool×city
  pages (26 cities × 10 tools). Spot-checked 200: Riyadh, Dubai,
  London (salary), Gujrat (Zakat), Riyadh (SE tax), Dubai (paycheck).
  Non-priority control city Lyon: 200, NO section, unchanged.
- Similarity (visible text, difflib): London vs Riyadh salary pages
  **0.793** (was ~0.98); London tool×city vs base tool page **0.868**
  (was ~0.976). Pages are now genuinely different, though the shared
  calculator + FAQ still dominate the text.
- Maths spot-checked independently (recomputed by hand): Riyadh
  SAR 150,000 → SAR 72.12/hr, SAR 12,500/mo, ≈ $40,000/yr ✓; Dubai
  AED 180,000 → AED 86.54/hr, ≈ $49,013/yr ✓, freelance AED 150.00/hr
  ✓; London £40,000 → £19.23/hr, £3,333/mo, ≈ $52,418/yr ✓, 8% rise
  £3,200 ✓; Gujrat Zakat gold nisab Rs 2,702,788, silver Rs 218,808,
  Zakat on Rs 2,400,000 = Rs 60,000 ✓; Tokyo break-even 144.5 units
  ✓; Tokyo margin 45.0% ✓.
- Canonicals still single-prefixed: `/en/locations/uk/london/` →
  `https://example.com/en/locations/uk/london/`; tool×city canonical
  correct. Meta descriptions on priority tool×city pages ≤160 chars
  (London 143, Gujrat 148 — the "Local example in {CUR}" suffix is
  added only when it fits).
- Internal link check on rebuilt `out/`: **651,590 href/src checked,
  0 broken**.
- Defaults unchanged in built HTML: SE tax $14,129.55, salary $30.00/hr,
  Zakat $275.00, GPA 3.70, paycheck take-home $4,199.17/mo.
- Sitemap counts unchanged (en 6,792, others 632 each, total 10,584).

### Still outstanding
1. **555 non-priority cities are still template-only** (~98% identical
   pages). Only the 26 priority cities got local content. Extending the
   same treatment to more cities needs a salary figure + notes per city;
   the data-driven setup makes that a data-only job now.
2. **Non-English locales:** the new local content is English only.
   Tool×city pages do not exist in de/fr/es/it/pt/ar at all, so nothing
   is mistranslated — but a searcher in Riyadh reading Arabic sees the
   English local section.
3. **Exchange rates go stale:** rates are dated 26 November 2026 and
   must be re-checked before launch and monthly after (same as the
   Zakat metal prices). Static export cannot fetch live rates.
4. **Thin-content decision is now PARTIALLY addressed** (was P0 open):
   priority cities have real local content; the remaining 555 cities
   are unchanged. Hassan's call whether to extend, cut or noindex those.
5. Launch flips, og:image/llms.txt, tool-body translation and
   real-device checks: unchanged from the previous section.

## Local content — all 581 cities — 2026-11-27

Extended the priority-city local content (previous section) to the
remaining 555 cities. All 581 unique city pairs now have real local
content on their 10 tool×city pages each (5,810 pages).

### Method (data job, not 555 essays)
- **Country-level facts shared:** currency, exchange rate (26 Nov 2026,
  same date label), timezone, one-line tax summary and GPA note are the
  same for all cities in a country. The 20 countries already covered
  reuse the verified priority-city data unchanged. The 15 new countries
  (Sweden, Belgium, Switzerland, Austria, Norway, Denmark, Finland,
  Ireland, Portugal, Czech Republic, South Korea, Malaysia, Qatar,
  Kuwait, Chile) got new country rows — see sources below.
- **City-level differentiation:** every city got one factual sentence
  about what it is known for economically (industry, port, capital,
  university, tourism, manufacturing, energy…), written by four
  parallel agents (USA+Canada 89, UK+Germany+France 146, Italy/Spain/
  Nordics/Central Europe 161, rest of world 159). Uncertain small
  cities were web-searched first; no invented statistics anywhere
  (no population, GDP, salary or cost-of-living figures).
- **Salary figures:** one illustrative round figure per country, used
  for all its cities, labelled as an example — never presented as a
  city average. All derived figures (hourly/monthly/USD equivalent)
  are computed by `buildLocalExample()` from that figure and the rate,
  never typed in by hand.
- **US-only tools:** SE-tax and paycheck pages on non-US cities keep
  the honest line that they cover US federal tax only.
- No code changes were needed: the tool×city page already renders
  `CityLocalSection` for any city with an entry in `cityContent.json`.
  The 26 priority entries are byte-identical to before (verified by
  diff against the backup). No new dependencies, static export kept,
  English only.

### Sources / dates for rates (all 26 Nov 2026)
- ECB euro foreign exchange reference rates, 26 Nov 2026 (EUR/USD
  1.0975; per-USD rate = ECB EUR-per-X ÷ 1.0975) — verified against
  the ECB's own historical file: SEK 10.207, CHF 0.834, NOK 9.766,
  DKK 6.81, CZK 22.28, KRW 1344.6, MYR 4.118, plus all previously
  used rates re-checked (they match: GBP 0.7631, EUR 0.9112,
  JPY 159.3, CAD 1.423, AUD 1.507, BRL 5.766, MXN 19.67, NZD 1.825,
  SGD 1.29, ZAR 17.55, PLN 4.085).
- QAR 3.64 — Qatar Central Bank peg. KWD 0.3122 and CLP 1040 —
  XE mid-market rates, 26 Nov 2026. AED 3.6725 and SAR 3.75 —
  central-bank pegs (unchanged from priority work). PKR 276.5 —
  State Bank of Pakistan (unchanged). RUB 82.31 — Central Bank of
  Russia (unchanged).
- Tax lines: country-level summaries only; the 15 new ones state
  structure/rates at a level that is stable (e.g. Qatar/Kuwait: no
  personal income tax; Czech Republic 15%/23%; South Korea 6–45%).

### Verification
- `tsc --noEmit`: clean. `npm run build`: **exit 0, ~2m10s,
  10,588 pages**, `out/` **672 MB** (was 656 MB), 10,587 HTML files.
- Local section present on exactly **5,810** pages in `out/en`
  (all English tool×city city-pages; the 350 country-level tool
  pages correctly have none). Served `out/` locally: Lyon, Jeddah,
  Faisalabad (Zakat), Austin, Brisbane, Santiago, Stockholm,
  Yekaterinburg, London, Riyadh, Saint-Denis all **200**; the
  French tool×city URL correctly **404**.
- Spot-checked pages show their own city name, correct currency,
  correct timezone (incl. no-DST cases: Brisbane, Phoenix) and
  distinct text. Canonicals still single-prefixed (e.g.
  `/en/salary-to-hourly/in/france/lyon/` → the same path, no
  double prefix); location hreflang lists all 7 locales +
  x-default; tool×city pages list `en` + `x-default` only.
- Maths re-checked independently by hand — all correct:
  Jeddah SAR 140,000 → SAR 67.31/hr, SAR 11,667/mo, ≈ $37,333/yr;
  Lyon €45,000 → €21.63/hr, €3,750/mo, ≈ $49,385/yr; Faisalabad
  Zakat gold nisab Rs 2,702,788, silver Rs 218,808, Zakat on
  Rs 2,200,000 = Rs 55,000; Austin freelance $60,000/1,200 h =
  $50.00/hr; Brisbane break-even 144.6 units; Santiago 8% rise on
  CL$ 18,000,000 = CL$ 1,440,000.
- Similarity (word-level difflib on visible text, same method for
  all pairs): cross-country non-priority pairs **0.90–0.91**
  (Lyon–Jeddah 0.908, Austin–Brisbane 0.904) vs priority pair
  London–Riyadh **0.872** measured the same way (the 0.79 figure
  in the previous section used a different method and is not
  directly comparable). **Same-country pairs are still 0.97–0.98**
  (Lyon–Paris 0.970, Lyon–Marseille 0.978) — they share currency,
  tax line, salary figure and timezone, differing only in the city
  name and one note sentence.
- Internal link check on rebuilt `out/`: **709,900 href/src,
  651,590 internal, 0 broken**.
- Defaults unchanged in built HTML: SE tax $14,129.55, salary
  $30.00/hr, Zakat $275.00, GPA 3.70, paycheck take-home
  $4,199.17/mo. Sitemaps unchanged (en 6,792, others 632, total
  10,584).

### Honest limitations
1. **Same-country pages are still near-duplicates (0.97–0.98).**
   The shared calculator + FAQ + method text dominates every page;
   the new content is ~3 short paragraphs per page. Cross-country
   pairs improved to ~0.90; same-country pairs barely moved. Real
   differentiation per city would need per-city salary figures,
   local examples per tool, or translated/localised body text —
   none of which this step adds.
2. **Salary figures are illustrative, not local data.** One figure
   per country, used for every city in it. A page never claims it
   is the city's average; the section footer says so.
3. **Rates go stale:** all exchange rates and Zakat metal prices
   are dated 26 November 2026 and must be re-checked before launch
   and monthly after; static export cannot fetch live rates.
4. **English only:** the new local content is English on all
   pages; tool×city pages do not exist in the other 6 locales.
5. **City notes were not all individually fact-checked by a human.**
   Four agents wrote them from knowledge plus targeted web searches
   for uncertain cities; no invented statistics, but a wrong
   industry claim on an obscure city cannot be ruled out.
6. Launch flips (need a domain), og:image/llms.txt, tool-body
   translation and real-device checks: unchanged from before.

---

## og:image + llms.txt + sitemap lastmod — 2026-11-27

Scope: three small asset tasks only. No deployment, no calculator, canonical or page-text changes.

### Before

- No `public/og-image.png`; no `og:image` / `twitter:image` meta anywhere (the `[lang]` layout had `openGraph` type/siteName/title/description only, no `images`, no `twitter` block).
- No `public/llms.txt` or `public/llms-full.txt` (both were listed as open launch TODOs).
- `scripts/generate-sitemap.mjs` wrote a fixed `LASTMOD = "2026-11-25"` on every URL in every `sitemap-*.xml` and in `sitemap.xml`.

### What was created / changed

1. **og:image** — `public/og-image.png` (1200×630, 34,253 bytes, PNG 8-bit RGB), created with Python PIL 10.2.0 (already installed — no pip install needed) using DejaVu Sans Bold/Regular. Navy `#0b2239` background, emerald accent (`#0b7a5e` bottom band, `#34d399` title rule + tagline), white "Money Tools" (118 pt), tagline "Free calculators for freelancers & small businesses" in emerald, "INTEREST-FREE • NO SIGN-UP" footer line, faint large `$` glyph on the right. Image visually inspected — text legible, no overlap.
   - Wired in `src/app/[lang]/layout.tsx` `generateMetadata()` (the layout that carries the site metadata; tool pages set only title/description/alternates, no `openGraph`, so the layout's images inherit onto every page under `/[lang]/`): `openGraph.images` = `https://example.com/og-image.png` (1200×630, alt "Money Tools — free calculators for freelancers & small businesses") + `twitter.card: "summary_large_image"` with `twitter:image` the same URL. Placeholder domain `example.com` kept (real domain not chosen yet). Root `src/app/layout.tsx` untouched — it carries only title/description and the bare `/` page is a redirect to `/en/`.
2. **llms.txt** — `public/llms.txt` (1,465 bytes): brand "Money Tools", one-line description, links to home, all 10 tool pages, locations hub, about/privacy/terms/contact, plus a link to `llms-full.txt`, all `https://example.com/en/...` (English paths).
   - `public/llms-full.txt` (3,271 bytes): all 10 tools with one-line descriptions (taken verbatim from the English dictionary `tool.*.lede` strings), locations hub, and a note that location pages cover 581 cities in 35 countries (verified from `src/data/locations.json`: 35 countries, 581 cities).
3. **Sitemap lastmod** — `scripts/generate-sitemap.mjs`: `const LASTMOD = "2026-11-25"` → `const LASTMOD = new Date().toISOString().slice(0, 10)` (actual build date, UTC, YYYY-MM-DD). `package.json` build script already runs the generator on every build (`"build": "node scripts/generate-sitemap.mjs && next build"`), so no invocation change was needed.

### Verification (build 2026-11-27, ~2m16s)

- `npm run build` — **exit 0**. Route table rendered; `out/` now holds 10,586 `index.html` files.
- `out/og-image.png` exists; `file` reports "PNG image data, 1200 x 630, 8-bit/color RGB"; PIL re-read confirms dims (1200, 630).
- `out/en/index.html` contains:
  - `<meta property="og:image" content="https://example.com/og-image.png"/>`
  - `<meta property="og:image:width" content="1200"/>`, `og:image:height` `630`, `og:image:alt` "Money Tools — free calculators for freelancers & small businesses"
  - `<meta name="twitter:image" content="https://example.com/og-image.png"/>`
  - `<meta name="twitter:card" content="summary_large_image"/>`
- `out/de/salary-to-hourly/index.html` contains the identical four tags (og:image, twitter:image, twitter:card) — the image propagates to tool pages in non-English locales.
- `out/llms.txt` (1,465 bytes) and `out/llms-full.txt` (3,271 bytes) exist. Served `out/` locally (`python3 -m http.server`): `/llms.txt` → **200**, `/llms-full.txt` → **200**, `/og-image.png` → **200** (34,253 bytes), `/sitemap-en.xml` → **200**, `/en/index.html` → **200**.
- `out/sitemap-en.xml`: all 6,792 `<lastmod>` entries are `2026-11-27` (today). `out/sitemap.xml` index: all 7 `<lastmod>` entries are `2026-11-27`. Same in `public/sitemap-en.xml` (generator output before `next build` copies it).

### Still open

- `example.com` must be replaced with the real custom domain in the og:image URL, llms.txt links and sitemap `<loc>`s at launch (TODOs already in the files).
- Social-card rendering (X/Twitter, Facebook, LinkedIn) not previewed on the real platforms — only the meta tags were verified.

## Tool-body translation — 2026-11-27

### What was translated
- Method section (heading + paragraphs + formula) and worked-example
  section (heading + paragraphs) for all 10 tools, in all 6 non-English
  locales (de, fr, es, it, pt, ar) — 60 pages. English pages unchanged.
- New dictionary keys: `body.{slug}.method.heading/.p1/.formula/.p2`
  and `body.{slug}.example.heading/.p1/.p2`, 54 keys per locale
  (salary 6, freelance 6, SE tax 7, paycheck 5, invoice 5, break-even 5,
  margin 5, Zakat 5, percentage 5, GPA 5). All 7 dictionaries now have
  301 keys (was 247); 378 body.* keys added in total.
- Wiring follows the existing faq.* pattern: `body()` helper in
  `src/components/tool-content.tsx` reads keys via `t()` (English
  fallback), so tool pages and tool×location pages need no call-site
  changes — the same `Content` component renders both. Bold result
  figures in examples are `**...**` markers in the dictionary, rendered
  by a small `Rich` helper; multi-line formulas are one key with `\n`
  separators, rendered by a `Formula` helper. No tool page, calculator,
  canonical, hreflang, sitemap or FAQ/JSON-LD code was touched.

### Numbers / figures
- All numbers, formulas, currency symbols ($, %) and worked-example
  figures are byte-identical to English in every locale (verified by
  script: number-token multisets compared per key across all 324
  translations — 0 differences, apart from 2 documented word-forms).
  Deliberate convention: figures keep English formatting even where
  the locale normally differs (e.g. `10%` with no space in French,
  `$49.11` with a point in German) so figures stay exactly as in
  English.
- Two word-form renderings (number kept as a word, not a digit):
  Arabic "1 item" → `بند واحد` (invoice example) and "2 weeks" →
  `أسبوعان` (dual form, salary example). Both are correct Arabic.
- No `**` markers dropped (even count checked per string) and no
  invisible/bidi control characters in any translated string.
- Arabic renders RTL via the existing `LangDirSetter` (sets
  `dir=rtl` on `<html>` for ar); no hard-coded LTR assumptions in the
  new keys. US program names (Social Security, Medicare) are kept in
  Latin script in Arabic, as proper nouns.

### Deliberately NOT translated (still English, by scope)
- Calculator labels/inputs/results (hardcoded English in the
  calculator components — confirmed, left alone).
- Limitations, Tips, "Estimate only" callouts and Sources lines in
  the tool bodies (out of scope: method + worked example only).
- FAQ (already translated) and FAQ JSON-LD (untouched), titles/ledes,
  location pages (en-only), legal pages.

### Verification (build 2026-11-27, ~2m10s)
- `npx tsc --noEmit`: clean.
- `npm run build`: exit 0. Page counts unchanged from the previous
  build: 10,584 sitemap pages (en 6,792, each other locale 632),
  10,587 HTML files in `out/` (10,584 + root index + 404.html +
  404/index.html), `out/` 688 MB.
- Fallback path verified: with a body.* key deleted from the de
  dictionary in memory, `t()` returns the exact English string; a
  present key returns the translation; an unknown key returns the key
  itself (same expression as `src/lib/i18n.ts`).
- Served `out/` and spot-checked: /de/salary-to-hourly/ method heading
  "Wie die Berechnung funktioniert", formula "Stundensatz =
  Jahresgehalt ÷ (Stunden pro Woche × (52 − Urlaubswochen))" and
  example in German with `<strong>$30.00 pro Stunde</strong>`;
  /ar/zakat-calculator/ method "كيف تُحسب الزكاة" and example in
  Arabic; /fr/freelance-hourly-rate/ example in French
  ("Revenu cible $60,000 … $54.56 par heure"); /en/salary-to-hourly/
  unchanged ("How the calculation works", "An hourly rate is your
  annual salary divided by …").
- English-leakage grep over all 60 non-English tool pages (2
  distinctive English method/example sentences per tool, 20 probes):
  **0 hits**. Control: same probes hit 42 times across the 10 English
  tool pages (probes also occur in FAQ answers there).
- Translated-string presence check: every non-English tool page
  contains its translated method heading, example heading and the
  first 40 chars of its translated example p1 — 0 missing.
- Bold figures render: `<strong>$275</strong>` (ar Zakat),
  `<strong>$54.56 par heure</strong>` (fr freelance),
  `<strong>$14,129.55</strong>` (es SE tax),
  `<strong>$30.00 pro Stunde</strong>` (de salary).
- Defaults unchanged in built HTML: SE tax $14,129.55, salary
  $30.00/hr, Zakat $275.00, GPA 3.70, paycheck $4,199.17/mo.
- Canonicals unchanged (e.g. de salary canonical still
  `https://example.com/de/salary-to-hourly/`). English tool×location
  page (Adelaide) still renders the English method text.

### Still outstanding
- Nothing left in English within the method + worked-example scope:
  all 10 tools × 6 locales translated, 0 leaks found.
- Calculator labels, Limitations/Tips/callouts/Sources lines remain
  English — translate those in a separate step if wanted.
- Translations were written by the agent, not checked by a native
  speaker; a human read-through of the 6 locales (especially Arabic
  and the Zakat religious wording) is still advisable before launch.
- The one-off injection/validation script is at
  `/tmp/translate_tool_body.py` (not in the repo); key counts and the
  validation rules are recorded above.

## Remaining work — 2026-11-27

Everything that could be done without a domain is now done. Hassan
handles the domain himself.

### 1. og:image + llms.txt + sitemap lastmod (done, verified)
- `public/og-image.png` (1200×630, 34,253 bytes, PIL 10.2.0, DejaVu
  Sans): navy #0b2239, emerald accent, "Money Tools" + "Free
  calculators for freelancers & small businesses" + "INTEREST-FREE •
  NO SIGN-UP". Wired into `src/app/[lang]/layout.tsx`
  `generateMetadata()`: `openGraph.images`
  (https://example.com/og-image.png, 1200×630, alt text) +
  `twitter.card: "summary_large_image"`. Tool pages inherit it
  (they set only title/description/alternates). Verified in built
  HTML of /en/ and /de/salary-to-hourly/ (og:image, width, height,
  alt, twitter:image, twitter:card all present) and live
  (https://hassan9001cs.github.io/money-tools/og-image.png → 200).
- `public/llms.txt` (1,465 bytes) and `public/llms-full.txt`
  (3,271 bytes): brand, description, links to home, all 10 tools,
  locations hub, legal pages (llms.txt); all 10 tools with one-line
  descriptions from the English dictionary `tool.*.lede` strings +
  581 cities / 35 countries note (llms-full.txt). Both 200 in out/
  and live.
- `scripts/generate-sitemap.mjs`: fixed `LASTMOD = "2026-11-25"` →
  `new Date().toISOString().slice(0, 10)` (build date, UTC).
  Rebuilt sitemap-en.xml: all 6,792 `<lastmod>` are 2026-11-27;
  sitemap index: all 7 are 2026-11-27.

### 2. Tool-body translation (done, verified)
- Method + worked-example text for all 10 tools × all 6 non-English
  locales (de/fr/es/it/pt/ar) = 60 pages. 54 new
  `body.{slug}.method.*/.example.*` keys per locale; all 7
  dictionaries now 301 keys (was 247). `body()` helper in
  `src/components/tool-content.tsx` reads them via `t()` (English
  fallback); shared `Content` component covers base + tool×location
  pages. Numbers byte-identical to English in every locale
  (script-checked number-token multisets, 0 differences, except two
  documented Arabic dual word-forms). FAQ JSON-LD stays English by
  design. Verified: /de/salary-to-hourly/ ("Wie die Berechnung
  funktioniert", "$30.00 pro Stunde"), /ar/zakat-calculator/,
  /fr/freelance-hourly-rate/ ("$54.56 par heure"); English-leakage
  grep over all 60 pages (20 probe sentences): 0 hits. Still
  English by design: calculator labels/inputs/results,
  Limitations/Tips callouts, Sources lines. Translations were
  agent-written, not native-speaker-checked — a human read-through
  of the 6 locales (especially Arabic + Zakat wording) is advisable
  before launch.

### 3. Deploy — LIVE on GitHub Pages (2026-11-27)
- New repo created: https://github.com/hassan9001cs/money-tools
  (public, commit 227f978, 79 files; source only — `out/`,
  `node_modules/`, `.next/`, `tmp/` gitignored). `gh` authed as
  hassan9001cs; repo name `money-tools` was free (RDAP-style check:
  GitHub API returned 404 before creation).
- Project site, so `next.config.js` now sets
  `basePath: '/money-tools'` + `assetPrefix: '/money-tools/'`
  (remove both when the custom domain is attached — noted in the
  config comment). The deploy workflow
  (`.github/workflows/deploy.yml`, Node 20, `npm ci`, `npm run
  build`, upload-pages-artifact) needed no change.
- Pages enabled via API: build_type `workflow`, public, HTTPS
  enforced. First Actions run 45925147502: **success**. Live:
  https://hassan9001cs.github.io/money-tools/
- Live verification (curl): `/` 200, `/en/` 200,
  `/en/salary-to-hourly/` 200, `/en/locations/uk/london/` 200,
  `/en/salary-to-hourly/in/uk/london/` 200, `/robots.txt` 200,
  `/llms.txt` 200, `/llms-full.txt` 200, `/og-image.png` 200,
  `/sitemap.xml` 200, `/sitemap-en.xml` 200, `/xx/` 404.
  `noindex, nofollow` present in live HTML; live `robots.txt` is
  `Disallow: /` (build-phase protection intact). Live tool page
  carries og:image + `$30.00` default.
- Note: canonicals/sitemap still use the `https://example.com`
  placeholder (correct for now — real domain comes later); the
  GitHub workflow log shows a Node 20 deprecation warning only
  (actions/deploy-pages@v4 forced onto Node 24) — harmless.

### 4. Final re-verification (after everything, local build)
- `npm run build`: **exit 0, ~2m23s**. `out/` **696 MB**,
  **10,587 HTML files**. First Load JS 103–115 kB/page.
- Defaults unchanged in built HTML: SE tax **$14,129.55**, salary
  **$30.00/hr**, Zakat **$275.00**, GPA **3.70**, paycheck take-home
  **$4,199.17/mo**.
- Canonicals still single-prefixed (spot-checked):
  `/en/locations/uk/london/` →
  `https://example.com/en/locations/uk/london/`;
  `/de/locations/uk/london/` →
  `https://example.com/de/locations/uk/london/`.
- Internal link check on rebuilt out/: **535,144 href/src
  checked, 0 broken** (basePath-prefixed links resolved).
- `out/og-image.png` (1200×630), `out/llms.txt`,
  `out/llms-full.txt` present; sitemap lastmod all 2026-11-27.
- `git status` clean after the build (no source drift).

### Still outstanding (needs Hassan / launch time)
1. **Domain (Hassan's job):** choose + buy (e.g.
   myfreelancetools.com, RDAP-free 26 Nov 2026), attach to GitHub
   Pages as custom domain, then remove `basePath`/`assetPrefix`
   from `next.config.js`, replace `https://example.com` in layout /
   sitemap / robots / llms.txt / og:image metadata, replace
   `hello@example.com` with a real contact email, put the real
   AdSense pub-ID in `ads.txt`, flip `robots.txt` to Allow, remove
   the `noindex` meta in `src/app/layout.tsx`, submit the sitemap
   in Search Console, then apply for AdSense.
2. **Real-device checks:** PDF button click + full visual check
   (phone/desktop, Arabic RTL, dark mode) — VM browser cannot do
   this; Hassan's device is the practical place.
3. **Rates re-check before launch** (monthly after): exchange
   rates (26 Nov 2026) and Zakat metal prices ($115/g gold,
   $1.33/g silver) go stale; static export cannot fetch live rates.
4. **Translations:** human read-through of the 6 locales
   (especially Arabic + Zakat wording) before launch.
5. **Same-country tool×city pages still 0.97–0.98 similar**
   (Lyon–Paris etc.) — shared currency/tax/salary; only city name
   + one note differ. Cross-country pairs ~0.90.
6. Minor: `src/data/cityContent.json.bak26` backup file was
   committed with the first push; harmless, can be removed in a
   later cleanup commit.

## Root-redirect 404 fix — 2026-11-27
- Cause: src/app/page.tsx redirected bare `/` to absolute `/en/` (meta refresh + JS + link), ignoring basePath `/money-tools` — browsers landed on hassan9001cs.github.io/en/ = 404. Same bug in LanguageSwitcher (window.location.href = `/{lang}/...` without basePath).
- Fix (commit 73063ac): root redirect now relative `en/` (works under basePath and at domain root); LanguageSwitcher detects `/money-tools` prefix at runtime.
- Verified live: deploy run 45926928883 success; live root HTML contains `url=en/`, root 200, /en/ 200.
