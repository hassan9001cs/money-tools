import type { ReactNode } from "react";
import Link from "next/link";
import { getDictionary, localeHref, t } from "@/lib/i18n";
import { getTool } from "@/lib/tools";

export type FaqItem = { q: string; a: string };
export type RelatedTool = { href: string; label: string };

export function FaqJsonLd({ items, pageName }: { items: FaqItem[]; pageName: string }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    name: pageName,
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
  );
}

export default function ToolPage({
  title,
  lede,
  updated,
  faq,
  related,
  lang,
  intro,
  children,
}: {
  title: string;
  lede: string;
  updated: string;
  faq: FaqItem[];
  related: RelatedTool[];
  lang: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  const dict = getDictionary(lang);
  return (
    <main className="container">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href={localeHref("/", lang)}>{t(dict, "common.home")}</Link> &nbsp;/&nbsp;{" "}
        <Link href={localeHref("/", lang)}>{t(dict, "nav.calculators")}</Link> &nbsp;/&nbsp; {title}
      </nav>
      <header className="tool-head">
        <h1>{title}</h1>
        <p className="lede">{lede}</p>
        <p className="meta-line">
          {t(dict, "common.lastUpdated")}: {updated} · {t(dict, "common.freeLine")}
        </p>
      </header>
      <FaqJsonLd items={faq} pageName={title} />
      {intro ? <p className="lede">{intro}</p> : null}
      {children}
      <section className="content-section faq" aria-label="Frequently asked questions">
        <h2>{t(dict, "common.faq")}</h2>
        {faq.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </section>
      <section className="content-section" aria-label="Related tools">
        <h2>{t(dict, "common.related")}</h2>
        <div className="related">
          {related.map((r) => {
            const slug = r.href.replace(/^\/|\/$/g, "");
            const tool = getTool(slug);
            const label = tool ? t(dict, `tool.${slug}.name`) : r.label;
            return (
              <Link key={r.href} href={localeHref(r.href, lang)}>
                {label}
              </Link>
            );
          })}
          <Link href={localeHref("/", lang)}>{t(dict, "common.allCalculators")}</Link>
          <Link href={localeHref("/locations/", lang)}>{t(dict, "common.locationsLink")}</Link>
        </div>
      </section>
    </main>
  );
}
