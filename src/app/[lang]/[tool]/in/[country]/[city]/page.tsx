import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ToolPage from "@/components/ToolPage";
import CityLocalSection from "@/components/CityLocalSection";
import { getCityContent } from "@/lib/cityContent";
import { TOOL_LOCATION_LOCALES, TOOL_SLUGS, getTool, toolFaq} from "@/lib/tools";
import {
  buildLangAlternates,
  getDictionary,
  localizedCanonical,
  t,
} from "@/lib/i18n";
import {
  LOCATIONS,
  allCityPairs,
  getCity,
  getLocalContext,
  slugify,
} from "@/data/locations";

export const dynamicParams = false;

export function generateStaticParams() {
  return TOOL_LOCATION_LOCALES.flatMap((lang) =>
    TOOL_SLUGS.flatMap((tool) =>
      allCityPairs().map(({ country, city }) => ({
        lang,
        tool,
        country: country.slug,
        city: slugify(city),
      })),
    ),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; tool: string; country: string; city: string }>;
}): Promise<Metadata> {
  const { lang, tool, country: countrySlug, city: citySlug } = await params;
  const entry = getTool(tool);
  const found = getCity(countrySlug, citySlug);
  if (!entry || !found) return {};
  const { country, city } = found;
  const dict = getDictionary(lang);
  const toolName = t(dict, `tool.${tool}.name`);
  const path = `/${tool}/in/${countrySlug}/${citySlug}/`;
  const local = getCityContent(countrySlug, city);
  const description = t(dict, "toolLoc.desc", [toolName, city, country.country]);
  return {
    title: t(dict, "toolLoc.title", [toolName, city, country.country]),
    description:
      local && description.length + ` Local example in ${local.currency}.`.length <= 160
        ? `${description} Local example in ${local.currency}.`
        : description,
    alternates: {
      canonical: localizedCanonical(path, lang),
      languages: buildLangAlternates(path, TOOL_LOCATION_LOCALES),
    },
  };
}

export default async function ToolCityPage({
  params,
}: {
  params: Promise<{ lang: string; tool: string; country: string; city: string }>;
}) {
  const { lang, tool, country: countrySlug, city: citySlug } = await params;
  const entry = getTool(tool);
  const found = getCity(countrySlug, citySlug);
  if (!entry || !found) notFound();
  const { country, city } = found;
  const ctx = getLocalContext(countrySlug);
  const dict = getDictionary(lang);
  const toolName = t(dict, `tool.${tool}.name`);
  const Content = entry.Content;
  const local = getCityContent(countrySlug, city);
  return (
    <ToolPage
      lang={lang}
      title={t(dict, "toolLoc.title", [toolName, city, country.country])}
      lede={t(dict, `tool.${tool}.lede`)}
      updated={entry.updated}
      faq={toolFaq(entry.slug, dict)}
      related={entry.related}
      intro={t(dict, "toolLoc.intro", [toolName, city, country.country, ctx.currency, ctx.languages])}
    >
      <Content lang={lang} />
      {local ? (
        <CityLocalSection tool={tool} toolName={toolName} content={local} />
      ) : null}
    </ToolPage>
  );
}
