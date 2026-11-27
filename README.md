# Money Tools — Interest-Free Freelance & Small-Business Calculators

A complete, professional static website: 10 client-side calculators, each on its
own SEO-friendly URL, plus About, Privacy, Terms and Contact pages. Built with
Next.js (App Router, static export) so it runs on free GitHub Pages with no server.

**Strict rule kept throughout: no interest / sood / riba tools.** No mortgage
interest, loan interest, compound interest, savings interest or credit-card
interest anywhere. Finance here is pricing, profit-sharing and honest arithmetic.

## The 10 tools

| Route | Tool |
|---|---|
| `/salary-to-hourly/` | Salary ↔ hourly / daily / weekly / monthly, PTO, overtime, two-job compare |
| `/freelance-hourly-rate/` | Target income → required hourly rate after expenses, non-billable time, platform fees |
| `/self-employment-tax-calculator/` | US federal SE tax 2026: 15.3% on 92.35% of profit, wage base $184,500, quarterly 1040-ES |
| `/paycheck-calculator/` | US take-home pay estimator (federal + state, labelled estimate) |
| `/invoice-generator/` | Client-side invoice builder, downloadable PDF (jsPDF), US + UK variants |
| `/break-even-calculator/` | Break-even units & revenue, with profit chart |
| `/profit-margin-calculator/` | Margin / markup / pricing, Etsy / Amazon / eBay fee modes |
| `/zakat-calculator/` | 2.5% Zakat, gold (85g) or silver (595g) nisab, hawl, Fitrana, PDF record |
| `/percentage-calculator/` | % of a number, % increase / decrease, discounts |
| `/gpa-calculator/` | Semester + cumulative GPA (4.0 / 5.0, weighted), goal-GPA solver |

Every tool page has: the tool above the fold, live results, method/formula,
a worked example with real numbers, FAQ with FAQ-schema JSON-LD, limitations /
disclaimer, sources, a "Last updated" date, title + meta description + H1
matching the query, breadcrumbs, and links to 2–3 related tools.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export goes to out/
```

## Push to GitHub & enable Pages (build phase, on github.io)

1. Create a **new public repository** on GitHub (e.g. `money-tools`) and push this folder:
   ```bash
   git init
   git add .
   git commit -m "Money Tools: 10 interest-free calculators"
   git branch -M main
   git remote add origin https://github.com/hassan9001cs/money-tools.git
   git push -u origin main
   ```
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions.**
   The workflow in `.github/workflows/deploy.yml` builds with Node 20 and
   deploys `out/` on every push to `main`.
3. The site will be live at `https://hassan9001cs.github.io/money-tools/`
   **only if** you deployed as a project site — see the `basePath` note below.
   If you use a **user site** repo named `hassan9001cs.github.io`, it is live at
   `https://hassan9001cs.github.io/` with no basePath needed.

**Project-site note:** if the site lives at `<user>.github.io/<repo-name>/`,
uncomment `basePath` / `assetPrefix` in `next.config.js` and set your repo name,
otherwise CSS and links will break. For a user site or a custom domain, leave
them empty (the default).

**Build phase — do NOT let Google index the github.io version:**
`public/robots.txt` currently disallows all crawling, and `src/app/layout.tsx`
adds a `noindex, nofollow` meta tag. That is deliberate while you build.
Do **not** apply for AdSense on a github.io address — Google lists free
subdomains as invalid (except host partners such as Blogger).

## Attach the custom domain (when the site is built)

1. Buy the domain (~$10/year) from any registrar.
2. In the GitHub repo: **Settings → Pages → Custom domain** — enter the domain
   and save. GitHub will show the DNS records to add at your registrar
   (typically 4 A records + a CNAME for `www`, or an ALIAS/ANAME for the apex).
   Wait for DNS to propagate and for GitHub to issue the HTTPS certificate.
3. Then, in this repo, do the launch checklist **before** applying for AdSense:
   - [ ] Replace `https://example.com` in `src/app/layout.tsx` (`metadataBase`),
     `public/sitemap.xml` and `public/robots.txt` with your real domain.
   - [ ] Replace the placeholder email on the Contact page (`src/app/contact/page.tsx`).
   - [ ] `public/robots.txt`: change to `User-agent: *` / `Allow: /` with your sitemap URL.
   - [ ] Remove `<meta name="robots" content="noindex, nofollow" />` from `src/app/layout.tsx`.
   - [ ] Submit the sitemap in Google Search Console and check that pages are indexed.
   - [ ] Add your real AdSense publisher ID to `public/ads.txt` (see the TODO there).
   - [ ] Apply for AdSense only after the site has its 15+ substantial pages live
         (this site ships with 15: home + 10 tools + 4 legal pages).
4. GitHub Pages automatically redirects the old `github.io` address to the custom
   domain, so links and bookmarks keep working.

## Move to Cloudflare Pages later (same domain, same URLs)

1. In Cloudflare: create a Pages project, connect the same GitHub repo,
   build command `npm run build`, output directory `out`, Node 20.
2. In Cloudflare DNS, point the domain at the new Pages site.
3. Keep the domain and every URL path identical — then there is **no AdSense
   re-application** and no SEO loss: it is only a hosting change, not a site move.
4. Keep GitHub Pages as a fallback until Cloudflare is verified live, then
   remove the GitHub Pages custom domain.

## Next.js on GitHub Pages — limits (read this first)

- **Static export only.** `next.config.js` uses `output: 'export'`. There is no
  server, so: no API routes, no server actions, no ISR / revalidation, no
  middleware that needs a server, and no `next/image` optimisation
  (`images.unoptimized` is set).
- All calculations are client-side JavaScript; PDFs are generated in the browser
  with jsPDF. Nothing is uploaded anywhere.
- Free GitHub Pages limits (approx.): 1 GB site size, 100 GB bandwidth/month,
  10 builds/hour via Actions. This site is far inside those limits.
- GitHub Pages terms are aimed at personal/project sites, not at running an
  online business — that is one reason the long-term home is Cloudflare Pages,
  which allows commercial sites on its free tier.

## Verification (done 25 Nov 2026)

- `npm run build` passes; `out/` contains the home page, all 10 tool pages,
  About / Privacy / Terms / Contact, `robots.txt`, `ads.txt`, `sitemap.xml`
  and `.nojekyll`.
- SE-tax worked examples verified against the formula: $100,000 profit →
  $14,129.55 SE tax; $60,000 profit → $8,477.73.
- Paycheck tax uses **simplified** 2026 federal brackets and **approximate**
  flat state rates, clearly labelled as an estimate on the page — do not treat
  it as an exact payslip. Marketplace fee rates (Etsy/Amazon/eBay) are also
  approximate and labelled as such. Gold/silver prices in the Zakat calculator
  are user-entered defaults, not live prices.
- No page is empty; all internal links in the header, footer, tool grid and
  related-tools sections point at routes that exist in `out/`.
