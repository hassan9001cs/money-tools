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
    title: t(dict, "legal.terms.title"),
    description: t(dict, "legal.terms.desc"),
    alternates: {
      canonical: localizedCanonical("/terms/", lang),
      languages: buildLangAlternates("/terms/"),
    },
  };
}

export default async function Terms({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return (
    <main className="container prose" style={{ paddingTop: "2rem" }}>
      <h1>Terms of Use</h1>
      <p className="meta-line">Last updated: 25 November 2026</p>
      <h2>Estimates, not advice</h2>
      <p>All calculators on this site provide estimates and general information only. They are not financial advice, tax advice, legal advice or religious rulings (fatwa). Results depend on the numbers you enter and on the rules in force at the time — tax rates, thresholds and Zakat nisab values change, and they differ by country, state and school of thought.</p>
      <h2>Your responsibility</h2>
      <p>You are responsible for checking any result before you act on it. For tax, check the primary source (the IRS and the Social Security Administration in the United States) or ask a qualified tax professional. For Zakat, consult a qualified scholar. Do not rely on this site as your only source for a payment, a filing or a religious obligation.</p>
      <h2>Accuracy</h2>
      <p>We take care to get the formulas right and to date-stamp pages when rules change, but we do not guarantee that any result is complete, current or correct for your situation. We are not liable for any loss arising from use of the calculators.</p>
      <h2>Acceptable use</h2>
      <p>You may use the calculators for personal and business purposes. You may not use the site to break the law, to mislead others, or to scrape or copy the site in bulk. The invoice and Zakat PDF downloads are generated in your browser for your own use.</p>
      <h2>Advertising</h2>
      <p>This site may display advertisements through Google AdSense. Advertisements do not imply our endorsement of the advertiser, its products or its services.</p>
      <h2>Changes</h2>
      <p>We may update these terms and the calculators at any time. The &quot;Last updated&quot; date on this page shows when the terms last changed.</p>
    </main>
  );
}
