import type { Metadata } from "next";
import {
  LOCALES,
  buildLangAlternates,
  getDictionary,
  localeHref,
  localizedCanonical,
  t,
} from "@/lib/i18n";
import Link from "next/link";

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
    title: t(dict, "legal.about.title"),
    description: t(dict, "legal.about.desc"),
    alternates: {
      canonical: localizedCanonical("/about/", lang),
      languages: buildLangAlternates("/about/"),
    },
  };
}

export default async function About({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return (
    <main className="container prose" style={{ paddingTop: "2rem" }}>
      <h1>About Money Tools</h1>
      <p>Money Tools is a small collection of free calculators for freelancers, sole traders and small-business owners. It was built by one developer to answer the money questions that come up again and again: what is my salary per hour, what rate should I charge, how much tax should I set aside, when will I break even, and how much Zakat do I owe?</p>
      <h2>What we believe</h2>
      <ul>
        <li><strong>Interest-free.</strong> No tool on this site charges, pays or compounds interest. Finance here means pricing, profit-sharing and honest arithmetic — never riba.</li>
        <li><strong>Private.</strong> Every calculation runs in your browser. Your salary, profit and assets are never sent to a server, because there is no server to send them to.</li>
        <li><strong>Checkable.</strong> Every tool shows its formula, a worked example and its sources. If a number looks wrong, you should be able to find out why.</li>
      </ul>
      <h2>What this site is not</h2>
      <p>This site is not a bank, a tax adviser, an accountant or a religious authority. Calculators give estimates and general information. Tax rules change every year and differ by state and country; Zakat rulings differ between scholars. For a decision that matters, check the primary source linked on each page — the IRS, the Social Security Administration, or a qualified scholar — or ask a professional.</p>
      <h2>Contact</h2>
      <p>Found a wrong number or a tool that does not work? Please tell us via the <Link href={localeHref("/contact/", lang)}>contact page</Link>. Corrections are fixed as a priority, because a wrong tax or Zakat number is worse than no number at all.</p>
      <p className="meta-line">Last updated: 25 November 2026</p>
    </main>
  );
}
