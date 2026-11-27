import type { Metadata } from "next";
import {
  LOCALES,
  buildLangAlternates,
  getDictionary,
  localeHref,
  localizedCanonical,
  t,
} from "@/lib/i18n";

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
    title: t(dict, "legal.contact.title"),
    description: t(dict, "legal.contact.desc"),
    alternates: {
      canonical: localizedCanonical("/contact/", lang),
      languages: buildLangAlternates("/contact/"),
    },
  };
}

export default async function Contact({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const dict = getDictionary(lang);
  return (
    <main className="container prose" style={{ paddingTop: "2rem" }}>
      <h1>{t(dict, "legal.contact.h1")}</h1>
      <p>{t(dict, "legal.contact.p1")}</p>
      <h2>{t(dict, "legal.contact.h2")}</h2>
      <p>Email: <strong>hello@example.com</strong></p>
      <p className="callout warn">TODO (before launch): replace the placeholder email above with a real contact address, and remove this notice.</p>
      <p>{t(dict, "legal.contact.p3")}</p>
      <ul>
        <li>{t(dict, "legal.contact.li1")}</li>
        <li>{t(dict, "legal.contact.li2")}</li>
        <li>{t(dict, "legal.contact.li3")}</li>
      </ul>
      <p>{t(dict, "legal.contact.p5")}</p>
      <p className="meta-line">Last updated: 25 November 2026</p>
    </main>
  );
}
