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
    title: t(dict, "tool.salary-to-hourly.metaTitle"),
    description: t(dict, "tool.salary-to-hourly.metaDesc"),
    alternates: {
      canonical: localizedCanonical("/salary-to-hourly/", lang),
      languages: buildLangAlternates("/salary-to-hourly/"),
    },
  };
}

export default async function SalaryToHourly({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const dict = getDictionary(lang);
  const tool = getTool("salary-to-hourly")!;
  const Content = tool.Content;
  return (
    <ToolPage
      lang={lang}
      title={t(dict, "tool.salary-to-hourly.name")}
      lede={t(dict, "tool.salary-to-hourly.lede")}
      updated={tool.updated}
      faq={toolFaq(tool.slug, dict)}
      related={tool.related}
    >
      <Content lang={lang} />
    </ToolPage>
  );
}
