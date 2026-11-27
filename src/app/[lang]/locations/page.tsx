import type { Metadata } from "next";
import Link from "next/link";
import { toolCards } from "@/lib/tools";
import { LOCALES, buildLangAlternates, getDictionary, localeHref, localizedCanonical, t } from "@/lib/i18n";
import {
  LOCATIONS,
  PRIORITY_CITIES,
  SITE_URL,
  cityHref,
  countryHref,
  totalCities,
} from "@/data/locations";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  const dict = getDictionary(lang);
  return {
    title: t(dict, "loc.hub.title"),
    description: t(dict, "loc.hub.desc"),
    alternates: {
      canonical: localizedCanonical("/locations/", lang),
      languages: buildLangAlternates("/locations/"),
    },
  };
}

export default async function LocationsHub({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const dict = getDictionary(lang);
  const total = totalCities();
  const cards = toolCards(dict);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: t(dict, "loc.hub.h1"),
    url: localizedCanonical("/locations/", lang),
    mainEntity: {
      "@type": "ItemList",
      name: t(dict, "loc.hub.countries"),
      itemListElement: LOCATIONS.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.country,
        url: `${SITE_URL}${countryHref(c.slug, lang)}`,
      })),
    },
  };

  return (
    <main className="container">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href={localeHref("/", lang)}>{t(dict, "common.home")}</Link> &nbsp;/&nbsp;{" "}
        {t(dict, "nav.locations")}
      </nav>
      <header className="tool-head">
        <h1>{t(dict, "loc.hub.h1")}</h1>
        <p className="lede">{t(dict, "loc.hub.lede", [total, LOCATIONS.length])}</p>
        <p className="meta-line">
          {t(dict, "common.lastUpdated")}: 25 November 2026 · {LOCATIONS.length} countries ·{" "}
          {total} cities
        </p>
      </header>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="content-section" aria-label="Popular cities">
        <h2>{t(dict, "loc.hub.popular")}</h2>
        <p>{t(dict, "home.featured.intro")}</p>
        <div className="related">
          {PRIORITY_CITIES.map((p) => {
            const country = LOCATIONS.find((c) => c.slug === p.country);
            return (
              <Link key={`${p.country}/${p.city}`} href={localeHref(cityHref(p.country, p.city, lang), lang)}>
                {p.city}, {country ? country.country : p.country}
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container" style={{ padding: 0 }}>
          <h2>{t(dict, "loc.hub.countries")}</h2>
          <p className="section-intro">{t(dict, "loc.hub.desc")}</p>
          <div className="grid" style={{ marginTop: "1.5rem" }}>
            {LOCATIONS.map((c) => (
              <article className="card tool-card" key={c.slug}>
                <span className="tag">
                  {c.cities.length} {c.cities.length === 1 ? "city" : "cities"}
                </span>
                <h3>
                  <Link href={localeHref(countryHref(c.slug, lang), lang)}>{c.country}</Link>
                </h3>
                <p>
                  {c.cities.slice(0, 5).join(", ")}
                  {c.cities.length > 5 ? ` and ${c.cities.length - 5} more` : ""}
                </p>
                <Link href={localeHref(countryHref(c.slug, lang), lang)}>
                  {t(dict, "loc.country.calcFor", [c.country])} →
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="content-section" aria-label="All calculators">
        <h2>{t(dict, "loc.hub.allTools")}</h2>
        <p>{t(dict, "loc.hub.allToolsText")}</p>
        <div className="related">
          {cards.map((c) => (
            <Link key={c.slug} href={localeHref(c.href, lang)}>
              {c.name}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
