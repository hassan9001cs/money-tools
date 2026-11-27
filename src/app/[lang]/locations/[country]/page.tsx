import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { toolCards, toolLocationHref } from "@/lib/tools";
import { LOCALES, buildLangAlternates, getDictionary, localeHref, localizedCanonical, t } from "@/lib/i18n";
import {
  LOCATIONS,
  SITE_URL,
  cityHref,
  countryHref,
  getLocalContext,
  getLocation,
} from "@/data/locations";

export const dynamicParams = false;

export async function generateStaticParams() {
  return LOCALES.flatMap((lang) => LOCATIONS.map((c) => ({ lang, country: c.slug })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; country: string }>;
}): Promise<Metadata> {
  const { lang, country: slug } = await params;
  const loc = getLocation(slug);
  if (!loc) return {};
  const ctx = getLocalContext(slug);
  const dict = getDictionary(lang);
  return {
    title: t(dict, "loc.country.title", [loc.country]),
    description: t(dict, "loc.country.desc", [loc.country, ctx.currency, ctx.languages]),
    alternates: {
      canonical: localizedCanonical(`/locations/${slug}/`, lang),
      languages: buildLangAlternates(`/locations/${slug}/`),
    },
  };
}

export default async function CountryPage({
  params,
}: {
  params: Promise<{ lang: string; country: string }>;
}) {
  const { lang, country: slug } = await params;
  const loc = getLocation(slug);
  if (!loc) notFound();
  const ctx = getLocalContext(slug);
  const dict = getDictionary(lang);
  const cards = toolCards(dict);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: t(dict, "loc.country.h1", [loc.country]),
    url: localizedCanonical(`/locations/${slug}/`, lang),
    mainEntity: {
      "@type": "ItemList",
      name: t(dict, "loc.country.cities", [loc.country]),
      itemListElement: loc.cities.map((city, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: city,
        url: `${SITE_URL}${cityHref(slug, city, lang)}`,
      })),
    },
  };
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: t(dict, "loc.country.h1", [loc.country]),
    areaServed: { "@type": "Country", name: loc.country },
    url: localizedCanonical(`/locations/${slug}/`, lang),
  };

  return (
    <main className="container">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href={localeHref("/", lang)}>{t(dict, "common.home")}</Link> &nbsp;/&nbsp;{" "}
        <Link href={localeHref("/locations/", lang)}>{t(dict, "nav.locations")}</Link> &nbsp;/&nbsp;{" "}
        {loc.country}
      </nav>
      <header className="tool-head">
        <h1>{t(dict, "loc.country.h1", [loc.country])}</h1>
        <p className="lede">{t(dict, "loc.country.lede", [loc.country])}</p>
        <p className="meta-line">
          {t(dict, "common.lastUpdated")}: 25 November 2026 · {loc.cities.length}{" "}
          {loc.cities.length === 1 ? "city" : "cities"} · Currency {ctx.currency} ·{" "}
          {ctx.languages} · Time zone {ctx.timezone} ({ctx.timeDifference})
          {ctx.paymentMethods ? ` · Local payments: ${ctx.paymentMethods.join(", ")}` : ""}
        </p>
      </header>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />

      <section className="content-section" aria-label="Calculators">
        <h2>{t(dict, "loc.country.calculators", [loc.country])}</h2>
        <p>{t(dict, "loc.country.calculatorsText", [loc.country])}</p>
        <div className="grid" style={{ marginTop: "1.25rem" }}>
          {cards.map((c) => (
            <article className="card tool-card" key={c.slug}>
              <span className="tag">{c.tag}</span>
              <h3>
                <Link href={localeHref(toolLocationHref(c.slug, slug, null, lang), lang)}>{c.name}</Link>
              </h3>
              <p>{c.blurb}</p>
              <Link href={localeHref(toolLocationHref(c.slug, slug, null, lang), lang)}>{t(dict, "common.use")}</Link>
            </article>
          ))}
        </div>
      </section>

      <section className="content-section" aria-label={`Cities in ${loc.country}`}>
        <h2>
          {t(dict, "loc.country.cities", [loc.country])} ({loc.cities.length})
        </h2>
        <div className="related">
          {loc.cities.map((city) => (
            <Link key={city} href={localeHref(cityHref(slug, city, lang), lang)}>
              {city}
            </Link>
          ))}
        </div>
      </section>

      <section className="content-section" aria-label="Other countries">
        <h2>{t(dict, "loc.country.other")}</h2>
        <div className="related">
          {LOCATIONS.filter((c) => c.slug !== slug)
            .slice(0, 12)
            .map((c) => (
              <Link key={c.slug} href={localeHref(countryHref(c.slug, lang), lang)}>
                {c.country}
              </Link>
            ))}
          <Link href={localeHref("/locations/", lang)}>
            {t(dict, "loc.country.allCountries")}
          </Link>
        </div>
      </section>
    </main>
  );
}
