import type { ComponentType } from "react";
import type { FaqItem, RelatedTool } from "@/components/ToolPage";
import { slugify } from "@/data/locations";
import { t } from "@/lib/i18n";

import { SalaryToHourlyContent } from "@/components/tool-content";
import { FreelanceHourlyRateContent } from "@/components/tool-content";
import { SelfEmploymentTaxCalculatorContent } from "@/components/tool-content";
import { PaycheckCalculatorContent } from "@/components/tool-content";
import { InvoiceGeneratorContent } from "@/components/tool-content";
import { BreakEvenCalculatorContent } from "@/components/tool-content";
import { ProfitMarginCalculatorContent } from "@/components/tool-content";
import { ZakatCalculatorContent } from "@/components/tool-content";
import { PercentageCalculatorContent } from "@/components/tool-content";
import { GpaCalculatorContent } from "@/components/tool-content";

export type ToolEntry = {
  slug: string;
  tag: string;
  updated: string;
  related: RelatedTool[];
  Content: ComponentType<{ lang: string }>;
};

export const TOOL_SLUGS = [  "salary-to-hourly",
  "freelance-hourly-rate",
  "self-employment-tax-calculator",
  "paycheck-calculator",
  "invoice-generator",
  "break-even-calculator",
  "profit-margin-calculator",
  "zakat-calculator",
  "percentage-calculator",
  "gpa-calculator",
] as const;

export const TOOL_REGISTRY: Record<string, ToolEntry> = {
  "salary-to-hourly": {
    slug: "salary-to-hourly",
    tag: "Pay",
    updated: "25 November 2026",
    related: [
        { href: "/freelance-hourly-rate/", label: "Freelance Hourly Rate Calculator" },
        { href: "/paycheck-calculator/", label: "Paycheck Calculator" },
        { href: "/self-employment-tax-calculator/", label: "Self-Employment Tax Calculator" },
      ],
    Content: SalaryToHourlyContent,
  },
  "freelance-hourly-rate": {
    slug: "freelance-hourly-rate",
    tag: "Freelance",
    updated: "25 November 2026",
    related: [
        { href: "/salary-to-hourly/", label: "Salary to Hourly Calculator" },
        { href: "/self-employment-tax-calculator/", label: "Self-Employment Tax Calculator" },
        { href: "/invoice-generator/", label: "Invoice Generator" },
      ],
    Content: FreelanceHourlyRateContent,
  },
  "self-employment-tax-calculator": {
    slug: "self-employment-tax-calculator",
    tag: "Tax",
    updated: "25 November 2026",
    related: [
        { href: "/freelance-hourly-rate/", label: "Freelance Hourly Rate Calculator" },
        { href: "/paycheck-calculator/", label: "Paycheck Calculator" },
        { href: "/invoice-generator/", label: "Invoice Generator" },
      ],
    Content: SelfEmploymentTaxCalculatorContent,
  },
  "paycheck-calculator": {
    slug: "paycheck-calculator",
    tag: "Pay",
    updated: "25 November 2026",
    related: [
        { href: "/salary-to-hourly/", label: "Salary to Hourly Calculator" },
        { href: "/self-employment-tax-calculator/", label: "Self-Employment Tax Calculator" },
        { href: "/freelance-hourly-rate/", label: "Freelance Hourly Rate Calculator" },
      ],
    Content: PaycheckCalculatorContent,
  },
  "invoice-generator": {
    slug: "invoice-generator",
    tag: "Business",
    updated: "25 November 2026",
    related: [
        { href: "/freelance-hourly-rate/", label: "Freelance Hourly Rate Calculator" },
        { href: "/break-even-calculator/", label: "Break-Even Calculator" },
        { href: "/profit-margin-calculator/", label: "Profit Margin Calculator" },
      ],
    Content: InvoiceGeneratorContent,
  },
  "break-even-calculator": {
    slug: "break-even-calculator",
    tag: "Business",
    updated: "25 November 2026",
    related: [
        { href: "/profit-margin-calculator/", label: "Profit Margin Calculator" },
        { href: "/freelance-hourly-rate/", label: "Freelance Hourly Rate Calculator" },
        { href: "/invoice-generator/", label: "Invoice Generator" },
      ],
    Content: BreakEvenCalculatorContent,
  },
  "profit-margin-calculator": {
    slug: "profit-margin-calculator",
    tag: "Business",
    updated: "25 November 2026",
    related: [
        { href: "/break-even-calculator/", label: "Break-Even Calculator" },
        { href: "/freelance-hourly-rate/", label: "Freelance Hourly Rate Calculator" },
        { href: "/percentage-calculator/", label: "Percentage Calculator" },
      ],
    Content: ProfitMarginCalculatorContent,
  },
  "zakat-calculator": {
    slug: "zakat-calculator",
    tag: "Zakat",
    updated: "25 November 2026",
    related: [
        { href: "/profit-margin-calculator/", label: "Profit Margin Calculator" },
        { href: "/break-even-calculator/", label: "Break-Even Calculator" },
        { href: "/percentage-calculator/", label: "Percentage Calculator" },
      ],
    Content: ZakatCalculatorContent,
  },
  "percentage-calculator": {
    slug: "percentage-calculator",
    tag: "Maths",
    updated: "25 November 2026",
    related: [
        { href: "/profit-margin-calculator/", label: "Profit Margin Calculator" },
        { href: "/break-even-calculator/", label: "Break-Even Calculator" },
        { href: "/gpa-calculator/", label: "GPA Calculator" },
      ],
    Content: PercentageCalculatorContent,
  },
  "gpa-calculator": {
    slug: "gpa-calculator",
    tag: "Education",
    updated: "25 November 2026",
    related: [
        { href: "/percentage-calculator/", label: "Percentage Calculator" },
        { href: "/salary-to-hourly/", label: "Salary to Hourly Calculator" },
        { href: "/break-even-calculator/", label: "Break-Even Calculator" },
      ],
    Content: GpaCalculatorContent,
  },
};

export function getTool(slug: string): ToolEntry | undefined {
  return TOOL_REGISTRY[slug];
}

/** Tool FAQ, translated through the dictionaries (faq.{slug}.q{n}/a{n}).
 *  Missing keys fall back to the English dictionary via t(). */
export function toolFaq(slug: string, dict: Record<string, string>): FaqItem[] {
  const items: FaqItem[] = [];
  for (let n = 1; n <= 8; n++) {
    const q = t(dict, `faq.${slug}.q${n}`);
    if (q === `faq.${slug}.q${n}`) break; // no more questions for this tool
    items.push({ q, a: t(dict, `faq.${slug}.a${n}`) });
  }
  return items;
}


/** Tool cards for listings (home, locations): name/blurb translated. */
export function toolCards(dict: Record<string, string>) {
  return TOOL_SLUGS.map((slug) => ({
    slug,
    href: `/${slug}/`,
    tag: TOOL_REGISTRY[slug].tag,
    name: dict[`tool.${slug}.name`] ?? TOOL_REGISTRY[slug].slug,
    blurb: dict[`tool.${slug}.blurb`] ?? "",
  }));
}
/**
 * Tool x location pages exist only for these locales. English first:
 * the full 7-language matrix (7 x 6,160 pages) builds but its output is
 * ~3.5 GB, past GitHub Pages' 1 GB site limit, so it is deferred.
 * Flip this to LOCALES when the host can take the full matrix.
 */
export const TOOL_LOCATION_LOCALES: string[] = ["en"];

/**
 * Link to the tool x location page when it exists for this locale,
 * otherwise fall back to the base tool page (never a 404).
 */
export function toolLocationHref(
  toolSlug: string,
  countrySlug: string,
  city: string | null,
  lang: string,
): string {
  if (!TOOL_LOCATION_LOCALES.includes(lang)) return `/${toolSlug}/`;
  const cityPart = city ? `/${slugify(city)}` : "";
  return `/${toolSlug}/in/${countrySlug}${cityPart}/`;
}
