// Generates the sitemap index + one per-language sitemap from the same data
// that renders the pages (Swavent's "MIG pattern"): src/data/locations.json
// + the fixed tool/legal routes. Run by `npm run build` before `next build`,
// so out/sitemap*.xml always matches the site. No new dependency — plain Node.
//
// Per language: 632 base routes (home, 10 tools, 4 legal, locations hub,
// 35 countries, 581 cities). Tool x location routes
// (/{tool}/in/{country}/ and /{tool}/in/{country}/{city}/) are included
// automatically once the route folders exist under src/app/[lang]/.
// No hreflang in sitemaps (as in Swavent): hreflang lives in page <head>.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(readFileSync(join(root, "src/data/locations.json"), "utf8"));

// TODO (before launch): replace https://example.com with the real custom domain.
const BASE = "https://example.com";
// lastmod is the actual build date (YYYY-MM-DD), not a fixed date.
const LASTMOD = new Date().toISOString().slice(0, 10);
const LOCALES = ["en", "de", "fr", "es", "it", "pt", "ar"];
const TOOLS = [
  "salary-to-hourly",
  "freelance-hourly-rate",
  "self-employment-tax-calculator",
  "paycheck-calculator",
  "invoice-generator",
  "break-even-calculator",
  "profit-margin-calculator",
  "zakat-calculator",
  "percentage-calculator",
  "gpa-calculator",
];

const slugify = (name) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// Unprefixed base routes (the /{lang} prefix is added per sitemap).
const base = [];
const add = (path, changefreq, priority) =>
  base.push({ path, changefreq, priority });
add("/", "weekly", "1.0");
for (const tool of TOOLS) add(`/${tool}/`, "monthly", "0.9");
add("/locations/", "weekly", "0.8");
for (const c of data.countries) {
  add(`/locations/${c.slug}/`, "weekly", "0.8");
  const seen = new Set();
  for (const city of c.cities) {
    const slug = slugify(city);
    if (seen.has(slug)) continue; // dedupe within a country (Saint-Denis, France)
    seen.add(slug);
    add(`/locations/${c.slug}/${slug}/`, "monthly", "0.6");
  }
}
for (const page of ["about", "privacy", "terms", "contact"]) {
  add(`/${page}/`, "yearly", "0.5");
}

// Tool x location routes, only if the route folders exist.
const toolLocation = [];
// Only for the locales listed in TOOL_LOCATION_LOCALES in src/lib/tools.ts
// (English only for now — the full 7-language matrix is deferred).
const toolLocationLocales = (() => {
  const src = readFileSync(join(root, "src/lib/tools.ts"), "utf8");
  const m = src.match(/TOOL_LOCATION_LOCALES[^=]*=\s*\[([^\]]*)\]/);
  if (!m) return [];
  return [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
})();
if (
  existsSync(join(root, "src/app/[lang]/[tool]/in")) &&
  toolLocationLocales.length > 0
) {
  for (const tool of TOOLS) {
    for (const c of data.countries) {
      toolLocation.push({
        path: `/${tool}/in/${c.slug}/`,
        changefreq: "monthly",
        priority: "0.5",
      });
      const seen = new Set();
      for (const city of c.cities) {
        const slug = slugify(city);
        if (seen.has(slug)) continue;
        seen.add(slug);
        toolLocation.push({
          path: `/${tool}/in/${c.slug}/${slug}/`,
          changefreq: "monthly",
          priority: "0.5",
        });
      }
    }
  }
}

const urlXml = (u, lang) =>
  `  <url><loc>${BASE}/${lang}${u.path}</loc><lastmod>${LASTMOD}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`;

for (const lang of LOCALES) {
  const routes = toolLocationLocales.includes(lang)
    ? [...base, ...toolLocation]
    : base;
  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    "<!-- TODO (before launch): replace https://example.com with your real custom domain in every <loc> below. -->\n" +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    routes.map((u) => urlXml(u, lang)).join("\n") +
    "\n</urlset>\n";
  writeFileSync(join(root, `public/sitemap-${lang}.xml`), xml);
  console.log(`sitemap-${lang}.xml generated: ${routes.length} URLs`);
}

const index =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  LOCALES.map(
    (lang) =>
      `  <sitemap><loc>${BASE}/sitemap-${lang}.xml</loc><lastmod>${LASTMOD}</lastmod></sitemap>`,
  ).join("\n") +
  "\n</sitemapindex>\n";
writeFileSync(join(root, "public/sitemap.xml"), index);
const totalUrls =
  base.length * LOCALES.length + toolLocation.length * toolLocationLocales.length;
console.log(
  `sitemap.xml (index) generated: ${LOCALES.length} sitemaps, ${totalUrls} URLs total ` +
    `(base ${base.length} per language; tool x location ${toolLocation.length} for ${toolLocationLocales.join(", ") || "none"})`,
);
