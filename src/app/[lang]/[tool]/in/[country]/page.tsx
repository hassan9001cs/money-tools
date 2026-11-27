import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ToolPage from "@/components/ToolPage";
import { TOOL_LOCATION_LOCALES, TOOL_SLUGS, getTool, toolFaq} from "@/lib/tools";
import {
  buildLangAlternates,
  getDictionary,
  localizedCanonical,
  t,
} from "@/lib/i18n";
import { LOCATIONS, getLocalContext, getLocation } from "@/data/locations";

export const dynamicParams = false;

export function generateStaticParams() {
  return TOOL_LOCATION_LOCALES.flatMap((lang) =>
    TOOL_SLUGS.flatMap((tool) =>
      LOCATIONS.map((c) => ({ lang, tool, country: c.slug })),
    ),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; tool: string; country: string }>;
}): Promise<Metadata> {
  const { lang, tool, country: countrySlug } = await params;
  const entry = getTool(tool);
  const loc = getLocation(countrySlug);
  if (!entry || !loc) return {};
  const dict = getDictionary(lang);
  const toolName = t(dict, `tool.${tool}.name`);
  const path = `/${tool}/in/${countrySlug}/`;
  return {
    title: t(dict, "toolLoc.titleCountry", [toolName, loc.country]),
    description: t(dict, "toolLoc.descCountry", [toolName, loc.country]),
    alternates: {
      canonical: localizedCanonical(path, lang),
      languages: buildLangAlternates(path, TOOL_LOCATION_LOCALES),
    },
  };
}

export default async function ToolCountryPage({
  params,
}: {
  params: Promise<{ lang: string; tool: string; country: string }>;
}) {
  const { lang, tool, country: countrySlug } = await params;
  const entry = getTool(tool);
  const loc = getLocation(countrySlug);
  if (!entry || !loc) notFound();
  const ctx = getLocalContext(countrySlug);
  const dict = getDictionary(lang);
  const toolName = t(dict, `tool.${tool}.name`);
  const Content = entry.Content;
  return (
    <ToolPage
      lang={lang}
      title={t(dict, "toolLoc.titleCountry", [toolName, loc.country])}
      lede={t(dict, `tool.${tool}.lede`)}
      updated={entry.updated}
      faq={toolFaq(entry.slug, dict)}
      related={entry.related}
      intro={t(dict, "toolLoc.introCountry", [toolName, loc.country, ctx.currency, ctx.languages])}
    >
      <Content lang={lang} />
    </ToolPage>
  );
}
