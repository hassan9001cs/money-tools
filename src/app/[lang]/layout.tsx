import type { Metadata } from "next";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import LangDirSetter from "@/components/LangDirSetter";
import { toolCards } from "@/lib/tools";
import {
  LOCALES,
  getDictionary,
  localeHref,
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
    metadataBase: new URL("https://example.com"),
    title: {
      default: t(dict, "home.hero.title"),
      template: "%s",
    },
    description: t(dict, "home.hero.lede"),
    openGraph: {
      type: "website",
      siteName: "Money Tools",
      title: t(dict, "home.hero.title"),
      description: t(dict, "home.hero.lede"),
      // TODO (before launch): replace https://example.com with the real
      // custom domain. The image is public/og-image.png (1200x630).
      images: [
        {
          url: "https://example.com/og-image.png",
          width: 1200,
          height: 630,
          alt: "Money Tools — free calculators for freelancers & small businesses",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: t(dict, "home.hero.title"),
      description: t(dict, "home.hero.lede"),
      images: ["https://example.com/og-image.png"],
    },
  };
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const dict = getDictionary(lang);
  const cards = toolCards(dict);
  const popular = [cards[0], cards[2], cards[4], cards[7]];
  const more = [cards[1], cards[3], cards[5], cards[6], cards[8], cards[9]];
  return (
    <>
      <LangDirSetter lang={lang} />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" href={localeHref("/", lang)}>
            <span className="brand-mark" aria-hidden="true">
              $
            </span>
            Money<span>Tools</span>
          </Link>
          <div className="header-actions">
            <nav className="main-nav" aria-label="Main navigation">
              <Link href={localeHref("/", lang)}>{t(dict, "nav.calculators")}</Link>
              <Link href={localeHref("/salary-to-hourly/", lang)}>{t(dict, "nav.salary")}</Link>
              <Link href={localeHref("/zakat-calculator/", lang)}>{t(dict, "nav.zakat")}</Link>
              <Link href={localeHref("/invoice-generator/", lang)}>{t(dict, "nav.invoice")}</Link>
              <Link href={localeHref("/locations/", lang)}>{t(dict, "nav.locations")}</Link>
              <Link href={localeHref("/about/", lang)}>{t(dict, "nav.about")}</Link>
            </nav>
            <LanguageSwitcher lang={lang} />
            <ThemeToggle />
          </div>
        </div>
      </header>
      <div id="main">{children}</div>
      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <h3>{t(dict, "footer.about")}</h3>
              <p>{t(dict, "footer.about.text")}</p>
            </div>
            <div>
              <h3>{t(dict, "footer.popular")}</h3>
              <ul>
                {popular.map((c) => (
                  <li key={c.slug}>
                    <Link href={localeHref(c.href, lang)}>{c.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>{t(dict, "footer.more")}</h3>
              <ul>
                {more.map((c) => (
                  <li key={c.slug}>
                    <Link href={localeHref(c.href, lang)}>{c.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>{t(dict, "footer.site")}</h3>
              <ul>
                <li>
                  <Link href={localeHref("/locations/", lang)}>{t(dict, "footer.locations")}</Link>
                </li>
                <li>
                  <Link href={localeHref("/about/", lang)}>{t(dict, "nav.about")}</Link>
                </li>
                <li>
                  <Link href={localeHref("/privacy/", lang)}>Privacy Policy</Link>
                </li>
                <li>
                  <Link href={localeHref("/terms/", lang)}>Terms</Link>
                </li>
                <li>
                  <Link href={localeHref("/contact/", lang)}>Contact</Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <p>{t(dict, "footer.disclaimer")}</p>
          </div>
        </div>
      </footer>
    </>
  );
}
