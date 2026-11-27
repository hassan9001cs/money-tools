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
    title: t(dict, "legal.privacy.title"),
    description: t(dict, "legal.privacy.desc"),
    alternates: {
      canonical: localizedCanonical("/privacy/", lang),
      languages: buildLangAlternates("/privacy/"),
    },
  };
}

export default async function Privacy({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return (
    <main className="container prose" style={{ paddingTop: "2rem" }}>
      <h1>Privacy Policy</h1>
      <p className="meta-line">Last updated: 25 November 2026</p>
      <h2>What we collect</h2>
      <p>Almost nothing. The calculators on this site run entirely in your browser. The numbers you type into a calculator — your salary, profit, costs, grades or Zakat assets — are processed on your device and are never sent to us, stored by us, or shared with anyone. We do not ask you to create an account, and we do not ask for your name, email or payment details to use a calculator.</p>
      <p>We may use a privacy-friendly analytics service to count page visits in aggregate (for example, which tools are most used). That data does not identify you and is not linked to anything you type into a calculator.</p>
      <h2>Cookies and advertising</h2>
      <p>We use Google AdSense to show advertisements. Google and its partners may use cookies to serve ads based on your visit to this site and other sites on the internet. Specifically:</p>
      <ul>
        <li>Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites.</li>
        <li>Google&apos;s use of advertising cookies enables it and its partners to serve ads to you based on your visit to this site and/or other sites on the internet.</li>
        <li>You may opt out of personalised advertising by visiting <a href="https://www.google.com/settings/ads">Google Ads Settings</a>. Alternatively, you can opt out of a third-party vendor&apos;s use of cookies for personalised advertising by visiting <a href="https://www.aboutads.info/choices/">www.aboutads.info/choices</a>.</li>
        <li>Visitors from the European Economic Area, the UK and Switzerland may be asked for consent before personalised ads are shown, through a Google-certified consent management platform.</li>
      </ul>
      <p>We do not control the cookies set by Google or other advertisers, and we do not receive personal data about you from them.</p>
      <h2>Links to other sites</h2>
      <p>Our pages link to primary sources such as the IRS and the Social Security Administration. Those sites have their own privacy policies, which we do not control.</p>
      <h2>Children</h2>
      <p>This site is intended for adults. If you are under 18, please use it with a parent or guardian.</p>
      <h2>Changes</h2>
      <p>If this policy changes, the new version will be posted on this page with a new &quot;Last updated&quot; date.</p>
      <h2>Contact</h2>
      <p>Questions about this policy can be sent via our <a href={localeHref("/contact/", lang)}>contact page</a>.</p>
    </main>
  );
}
