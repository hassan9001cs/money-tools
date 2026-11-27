"use client";

import { useEffect } from "react";
import { isLocale, RTL_LOCALES } from "@/lib/i18n";

/** Static export has no server to set <html lang/dir> per locale (the root
 *  layout renders <html> without knowing the [lang] segment), so set them in
 *  the browser as soon as the [lang] layout mounts. */
export default function LangDirSetter({ lang }: { lang: string }) {
  useEffect(() => {
    const l = isLocale(lang) ? lang : "en";
    document.documentElement.lang = l;
    document.documentElement.dir = (RTL_LOCALES as string[]).includes(l) ? "rtl" : "ltr";
  }, [lang]);
  return null;
}
