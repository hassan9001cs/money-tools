import type { Metadata } from "next";
import ToolPage from "@/components/ToolPage";
import { getTool, toolFaq} from "@/lib/tools";
import {
  LOCALES,
  buildLangAlternates,
  getDictionary,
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
    title: t(dict, "tool.freelance-hourly-rate.metaTitle"),
    description: t(dict, "tool.freelance-hourly-rate.metaDesc"),
    alternates: {
      canonical: localizedCanonical("/freelance-hourly-rate/", lang),
      languages: buildLangAlternates("/freelance-hourly-rate/"),
    },
  };
}

export default async function FreelanceHourlyRate({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const dict = getDictionary(lang);
  const tool = getTool("freelance-hourly-rate")!;
  const Content = tool.Content;
  return (
    <ToolPage
      lang={lang}
      title={t(dict, "tool.freelance-hourly-rate.name")}
      lede={t(dict, "tool.freelance-hourly-rate.lede")}
      updated={tool.updated}
      faq={toolFaq(tool.slug, dict)}
      related={tool.related}
    >
      <Content lang={lang} />
    </ToolPage>
  );
}
