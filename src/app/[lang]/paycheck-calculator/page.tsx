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
    title: t(dict, "tool.paycheck-calculator.metaTitle"),
    description: t(dict, "tool.paycheck-calculator.metaDesc"),
    alternates: {
      canonical: localizedCanonical("/paycheck-calculator/", lang),
      languages: buildLangAlternates("/paycheck-calculator/"),
    },
  };
}

export default async function PaycheckCalculator({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const dict = getDictionary(lang);
  const tool = getTool("paycheck-calculator")!;
  const Content = tool.Content;
  return (
    <ToolPage
      lang={lang}
      title={t(dict, "tool.paycheck-calculator.name")}
      lede={t(dict, "tool.paycheck-calculator.lede")}
      updated={tool.updated}
      faq={toolFaq(tool.slug, dict)}
      related={tool.related}
    >
      <Content lang={lang} />
    </ToolPage>
  );
}
