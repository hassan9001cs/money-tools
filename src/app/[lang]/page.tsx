import type { Metadata } from "next";
import Link from "next/link";
import { toolCards } from "@/lib/tools";
import { LOCALES, buildLangAlternates, getDictionary, localeHref, localizedCanonical, t } from "@/lib/i18n";
import { LOCATIONS, PRIORITY_CITIES, cityHref } from "@/data/locations";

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
    title: t(dict, "home.hero.title"),
    description: t(dict, "home.hero.lede"),
    alternates: {
      canonical: localizedCanonical("/", lang),
      languages: buildLangAlternates("/"),
    },
  };
}

export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const dict = getDictionary(lang);
  const cards = toolCards(dict);
  const featured = [cards[0], cards[2], cards[7]];
  return (
    <main>
      <section className="hero">
        <div className="container">
          <p className="hero-eyebrow">{t(dict, "home.hero.eyebrow")}</p>
          <h1>{t(dict, "home.hero.title")}</h1>
          <p className="lead">{t(dict, "home.hero.lede")}</p>
          <div className="cta-row">
            <Link className="btn" href={localeHref("/salary-to-hourly/", lang)}>
              {t(dict, "tool.salary-to-hourly.name")}
            </Link>
            <Link className="btn btn-outline" href={localeHref("/self-employment-tax-calculator/", lang)}>
              {t(dict, "tool.self-employment-tax-calculator.name")}
            </Link>
          </div>
          <p className="hero-note">{t(dict, "home.hero.note")}</p>
          <ul className="hero-trust" aria-label="Why use these tools">
            <li>{t(dict, "home.trust.1")}</li>
            <li>{t(dict, "home.trust.2")}</li>
            <li>{t(dict, "home.trust.3")}</li>
            <li>{t(dict, "home.trust.4")}</li>
          </ul>
        </div>
      </section>

      <section className="section featured">
        <div className="container">
          <h2>{t(dict, "home.featured.title")}</h2>
          <p className="section-intro">{t(dict, "home.featured.intro")}</p>
          <div className="grid" style={{ marginTop: "1.5rem" }}>
            {featured.map((c) => (
              <article className="card tool-card featured-card" key={c.slug}>
                <span className="tag">{c.tag}</span>
                <h3>
                  <Link href={localeHref(c.href, lang)}>{c.name}</Link>
                </h3>
                <p>{c.blurb}</p>
                <Link href={localeHref(c.href, lang)}>{t(dict, "common.use")}</Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2>{t(dict, "home.all.title")}</h2>
          <p className="section-intro">{t(dict, "home.all.intro")}</p>
          <div className="grid" style={{ marginTop: "1.5rem" }}>
            {cards.map((c) => (
              <article className="card tool-card" key={c.slug}>
                <span className="tag">{c.tag}</span>
                <h3>
                  <Link href={localeHref(c.href, lang)}>{c.name}</Link>
                </h3>
                <p>{c.blurb}</p>
                <Link href={localeHref(c.href, lang)}>{t(dict, "common.use")}</Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <h2>{t(dict, "home.browse.title")}</h2>
          <p className="section-intro">{t(dict, "home.browse.intro")}</p>
          <div className="related" style={{ marginTop: "1.25rem" }}>
            {PRIORITY_CITIES.map((p) => {
              const country = LOCATIONS.find((c) => c.slug === p.country);
              return (
                <Link key={`${p.country}/${p.city}`} href={localeHref(cityHref(p.country, p.city, lang), lang)}>
                  {p.city}, {country ? country.country : p.country}
                </Link>
              );
            })}
            <Link href={localeHref("/locations/", lang)}>{t(dict, "home.browse.all")}</Link>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <h2>{t(dict, "home.how.title")}</h2>
          <div className="steps" style={{ marginTop: "1.25rem" }}>
            <div className="step">
              <span className="step-num">1</span>
              <h3>{t(dict, "home.how.1.title")}</h3>
              <p>{t(dict, "home.how.1.text")}</p>
            </div>
            <div className="step">
              <span className="step-num">2</span>
              <h3>{t(dict, "home.how.2.title")}</h3>
              <p>{t(dict, "home.how.2.text")}</p>
            </div>
            <div className="step">
              <span className="step-num">3</span>
              <h3>{t(dict, "home.how.3.title")}</h3>
              <p>{t(dict, "home.how.3.text")}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="card">
            <h2>{t(dict, "home.why.title")}</h2>
            <p>
              <strong>{t(dict, "home.why.interest.title")}</strong> {t(dict, "home.why.interest.text")}
            </p>
            <p>
              <strong>{t(dict, "home.why.private.title")}</strong> {t(dict, "home.why.private.text")}
            </p>
            <p>
              <strong>{t(dict, "home.why.check.title")}</strong> {t(dict, "home.why.check.text")}
            </p>
            <p style={{ marginBottom: 0 }}>
              {t(dict, "home.why.start.a")}{" "}
              <Link href={localeHref("/salary-to-hourly/", lang)}>
                {t(dict, "tool.salary-to-hourly.name")}
              </Link>{" "}
              {t(dict, "home.why.start.b")}{" "}
              <Link href={localeHref("/self-employment-tax-calculator/", lang)}>
                {t(dict, "tool.self-employment-tax-calculator.name")}
              </Link>{" "}
              {t(dict, "home.why.start.c")}
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
