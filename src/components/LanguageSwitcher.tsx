"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALES, LOCALE_LABELS, isLocale, type Locale } from "@/lib/i18n";

/** Switch language by replacing the first URL segment, keeping the rest of
 *  the path (Swavent's LanguageSwitcher pattern). */
export default function LanguageSwitcher({ lang }: { lang: string }) {
  const pathname = usePathname() || "/";
  const parts = pathname.split("/").filter(Boolean);
  const rest = isLocale(parts[0] ?? "") ? parts.slice(1) : parts;
  return (
    <label className="lang-switcher" aria-label="Language">
      <span className="lang-globe" aria-hidden="true">🌐</span>
      <select
        aria-label="Language"
        value={isLocale(lang) ? lang : "en"}
        onChange={(e) => {
          const next = e.target.value as Locale;
          // Keep the /money-tools basePath when deployed as a GitHub Pages
          // project site; at the custom-domain root there is no prefix.
          const base = window.location.pathname.startsWith("/money-tools/")
            ? "/money-tools"
            : "";
          window.location.href = `${base}/${next}${rest.length ? "/" + rest.join("/") : "/"}`;
        }}
      >
        {LOCALES.map((l) => (
          <option key={l} value={l}>
            {LOCALE_LABELS[l]}
          </option>
        ))}
      </select>
    </label>
  );
}
