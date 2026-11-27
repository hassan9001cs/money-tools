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
    title: t(dict, "tool.percentage-calculator.metaTitle"),
    description: t(dict, "tool.percentage-calculator.metaDesc"),
    alternates: {
      canonical: localizedCanonical("/percentage-calculator/", lang),
      languages: buildLangAlternates("/percentage-calculator/"),
    },
  };
}

export default async function PercentageCalculator({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const dict = getDictionary(lang);
  const tool = getTool("percentage-calculator")!;
  const Content = tool.Content;
  return (
    <ToolPage
      lang={lang}
      title={t(dict, "tool.percentage-calculator.name")}
      lede={t(dict, "tool.percentage-calculator.lede")}
      updated={tool.updated}
      faq={toolFaq(tool.slug, dict)}
      related={tool.related}
    >
      <Content lang={lang} />
    </ToolPage>
  );
}
