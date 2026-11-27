import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaqJsonLd } from "@/components/ToolPage";
import { toolCards, toolLocationHref } from "@/lib/tools";
import { LOCALES, buildLangAlternates, getDictionary, localeHref, localizedCanonical, t } from "@/lib/i18n";
import {
  SITE_URL,
  allCityPairs,
  cityHref,
  countryHref,
  getCity,
  getLocalContext,
  slugify,
} from "@/data/locations";

export const dynamicParams = false;

export async function generateStaticParams() {
  return LOCALES.flatMap((lang) =>
    allCityPairs().map(({ country, city }) => ({
      lang,
      country: country.slug,
      city: slugify(city),
    })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; country: string; city: string }>;
}): Promise<Metadata> {
  const { lang, country: countrySlug, city: citySlug } = await params;
  const found = getCity(countrySlug, citySlug);
  if (!found) return {};
  const { country, city } = found;
  const dict = getDictionary(lang);
  return {
    title: t(dict, "loc.city.title", [city, country.country]),
    description: t(dict, "loc.city.desc", [city, country.country]),
    alternates: {
      canonical: localizedCanonical(`/locations/${countrySlug}/${slugify(city)}/`, lang),
      languages: buildLangAlternates(`/locations/${countrySlug}/${slugify(city)}/`),
    },
  };
}

export default async function CityPage({
  params,
}: {
  params: Promise<{ lang: string; country: string; city: string }>;
}) {
  const { lang, country: countrySlug, city: citySlug } = await params;
  const found = getCity(countrySlug, citySlug);
  if (!found) notFound();
  const { country, city } = found;
  const ctx = getLocalContext(countrySlug);
  const dict = getDictionary(lang);
  const cards = toolCards(dict);
  const otherCities = country.cities.filter((c) => c !== city);

  const faq = [
    {
      q: t(dict, "loc.city.faq1.q", [city, country.country]),
      a: t(dict, "loc.city.faq1.a", [city, country.country]),
    },
    {
      q: t(dict, "loc.city.faq2.q", [city]),
      a: t(dict, "loc.city.faq2.a", [city, ctx.currency, ctx.languages]),
    },
    {
      q: t(dict, "loc.city.faq3.q", [city]),
      a: t(dict, "loc.city.faq3.a", [city]),
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: t(dict, "loc.city.h1", [city, country.country]),
    url: localizedCanonical(`/locations/${countrySlug}/${slugify(city)}/`, lang),
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t(dict, "common.home"), item: localizedCanonical("/", lang) },
        { "@type": "ListItem", position: 2, name: t(dict, "nav.locations"), item: localizedCanonical("/locations/", lang) },
        {
          "@type": "ListItem",
          position: 3,
          name: country.country,
          item: localizedCanonical(`/locations/${countrySlug}/`, lang),
        },
        {
          "@type": "ListItem",
          position: 4,
          name: city,
          item: localizedCanonical(`/locations/${countrySlug}/${slugify(city)}/`, lang),
        },
      ],
    },
  };
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: t(dict, "loc.city.h1", [city, country.country]),
    areaServed: [
      { "@type": "City", name: city },
      { "@type": "Country", name: country.country },
    ],
    url: localizedCanonical(`/locations/${countrySlug}/${slugify(city)}/`, lang),
  };

  return (
    <main className="container">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href={localeHref("/", lang)}>{t(dict, "common.home")}</Link> &nbsp;/&nbsp;{" "}
        <Link href={localeHref("/locations/", lang)}>{t(dict, "nav.locations")}</Link> &nbsp;/&nbsp;{" "}
        <Link href={localeHref(countryHref(countrySlug, lang), lang)}>{country.country}</Link>{" "}
        &nbsp;/&nbsp; {city}
      </nav>
      <header className="tool-head">
        <h1>{t(dict, "loc.city.h1", [city, country.country])}</h1>
        <p className="lede">
          {t(dict, "loc.city.lede", [city, country.country, ctx.currency, ctx.languages, ctx.timezone, ctx.timeDifference])}
        </p>
        <p className="meta-line">
          {t(dict, "common.lastUpdated")}: 25 November 2026 · {t(dict, "common.freeLine")}
        </p>
      </header>
      <FaqJsonLd items={faq} pageName={t(dict, "loc.city.h1", [city, country.country])} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />

      <section className="content-section" aria-label="Calculators">
        <h2>{t(dict, "loc.city.calculators", [city])}</h2>
        <p>{t(dict, "loc.city.calculatorsText")}</p>
        <div className="grid" style={{ marginTop: "1.25rem" }}>
          {cards.map((c) => (
            <article className="card tool-card" key={c.slug}>
              <span className="tag">{c.tag}</span>
              <h3>
                <Link href={localeHref(toolLocationHref(c.slug, countrySlug, city, lang), lang)}>{c.name}</Link>
              </h3>
              <p>{c.blurb}</p>
              <Link href={localeHref(toolLocationHref(c.slug, countrySlug, city, lang), lang)}>{t(dict, "common.use")}</Link>
            </article>
          ))}
        </div>
      </section>

      <section className="content-section faq" aria-label="Frequently asked questions">
        <h2>{t(dict, "common.faq")}</h2>
        {faq.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </section>

      <section className="content-section" aria-label={`Other cities in ${country.country}`}>
        <h2>{t(dict, "loc.city.otherCities", [country.country])}</h2>
        <div className="related">
          {otherCities.map((c) => (
            <Link key={c} href={localeHref(cityHref(countrySlug, c, lang), lang)}>
              {c}
            </Link>
          ))}
        </div>
      </section>

      <section className="content-section" aria-label="All locations">
        <h2>{t(dict, "loc.city.allLocations")}</h2>
        <p>
          <Link href={localeHref("/locations/", lang)}>
            {t(dict, "loc.city.browseAll")}
          </Link>{" "}
          {t(dict, "loc.city.orBack")}{" "}
          <Link href={localeHref(countryHref(countrySlug, lang), lang)}>{country.country}</Link>.
        </p>
      </section>
    </main>
  );
}
