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
    title: t(dict, "tool.break-even-calculator.metaTitle"),
    description: t(dict, "tool.break-even-calculator.metaDesc"),
    alternates: {
      canonical: localizedCanonical("/break-even-calculator/", lang),
      languages: buildLangAlternates("/break-even-calculator/"),
    },
  };
}

export default async function BreakEvenCalculator({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const dict = getDictionary(lang);
  const tool = getTool("break-even-calculator")!;
  const Content = tool.Content;
  return (
    <ToolPage
      lang={lang}
      title={t(dict, "tool.break-even-calculator.name")}
      lede={t(dict, "tool.break-even-calculator.lede")}
      updated={tool.updated}
      faq={toolFaq(tool.slug, dict)}
      related={tool.related}
    >
      <Content lang={lang} />
    </ToolPage>
  );
}
