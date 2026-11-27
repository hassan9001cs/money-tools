// Hand-rolled i18n, Swavent-style: a [lang] route segment + flat JSON
// dictionaries. No next-intl. Keys are the English strings' identifiers;
// a missing key falls back to the English dictionary (never to an empty string).
// Static export note: there is no server middleware on GitHub Pages, so locale
// detection/redirect for bare paths is handled by the root page (client-side).
import en from "../../dictionaries/en.json";
import de from "../../dictionaries/de.json";
import fr from "../../dictionaries/fr.json";
import es from "../../dictionaries/es.json";
import it from "../../dictionaries/it.json";
import pt from "../../dictionaries/pt.json";
import ar from "../../dictionaries/ar.json";

export const LOCALES = ["en", "de", "fr", "es", "it", "pt", "ar"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  de: "Deutsch",
  fr: "Français",
  es: "Español",
  it: "Italiano",
  pt: "Português",
  ar: "العربية",
};
export const RTL_LOCALES: Locale[] = ["ar"];

const DICTS: Record<Locale, Record<string, string>> = { en, de, fr, es, it, pt, ar };

export function isLocale(s: string): s is Locale {
  return (LOCALES as readonly string[]).includes(s);
}

export function getDictionary(lang: string): Record<string, string> {
  return DICTS[isLocale(lang) ? lang : DEFAULT_LOCALE];
}

/** Translate a key, filling {0}, {1}... slots. Falls back to English, then to the key itself. */
export function t(
  dict: Record<string, string>,
  key: string,
  args: (string | number)[] = []
): string {
  let s = dict[key] ?? (en as Record<string, string>)[key] ?? key;
  args.forEach((a, i) => {
    s = s.split(`{${i}}`).join(String(a));
  });
  return s;
}

/** Prefix a root-relative path with /{lang}, leaving external, api, _next and
 *  file paths alone, and never double-prefixing. */
export function localeHref(href: string, lang: string): string {
  const l = isLocale(lang) ? lang : DEFAULT_LOCALE;
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  if (/^\/(api|_next)\//.test(href)) return href;
  if (/\.[a-z0-9]+$/i.test(href.split("?")[0].split("#")[0])) return href;
  const first = href.split("/")[1];
  if (isLocale(first)) return href;
  return `/${l}${href === "/" ? "" : href}`;
}

/** hreflang alternates for a path, Swavent-style: every locale + x-default -> English.
 *  `langs` lets tool x location pages list only the languages they exist in. */
export function buildLangAlternates(
  path: string,
  langs: readonly string[] = LOCALES
): Record<string, string> {
  const SITE = "https://example.com"; // TODO (before launch): real custom domain.
  const clean = path === "/" ? "" : path.replace(/\/$/, "");
  const out: Record<string, string> = {};
  for (const l of langs) out[l] = `${SITE}/${l}${clean}`;
  out["x-default"] = `${SITE}/en${clean}`;
  return out;
}

export function localizedCanonical(path: string, lang: string): string {
  const SITE = "https://example.com"; // TODO (before launch): real custom domain.
  const clean = path === "/" ? "" : path.replace(/\/$/, "");
  return `${SITE}/${isLocale(lang) ? lang : DEFAULT_LOCALE}${clean}`;
}
