// Local content for the 26 priority cities' tool x location pages.
// Data lives in ../data/cityContent.json (one entry per priority city).
// Exchange rates are dated 26 November 2026 — see rateSource per entry.
// Salary figures are ILLUSTRATIVE examples (round numbers, not averages);
// every derived figure below is computed from them, never typed in by hand.
import data from "../data/cityContent.json";
import { slugify } from "@/data/locations";

export type CityContent = {
  city: string;
  country: string;
  currency: string;
  currencyName: string;
  currencySymbol: string;
  /** Local currency units per 1 USD (1 for USD cities). */
  usdRate: number;
  rateDate: string;
  rateSource: string;
  timezone: string;
  taxLine: string;
  /** 2 paragraphs: currency/timezone, then a city-specific note. */
  notes: string[];
  gpaNote: string;
  /** Illustrative annual salary in local currency — an example, not an average. */
  salaryExample: number;
};

const CONTENT = data as Record<string, CityContent>;

export function getCityContent(
  countrySlug: string,
  city: string,
): CityContent | undefined {
  return CONTENT[`${countrySlug}/${slugify(city)}`];
}

/** Grouped number, e.g. 40000 -> "40,000", 19.23 -> "19.23". */
export function fmtNum(n: number, decimals = 0): string {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/** Money in the city's currency, e.g. "£40,000" / "SAR 150,000" / "¥6,000,000". */
export function fmtMoney(n: number, c: CityContent, decimals = 0): string {
  return `${c.currencySymbol}${fmtNum(n, decimals)}`;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export type LocalExample = { heading: string; lines: string[] };

/**
 * Per-tool local example for a priority city. All figures are computed here
 * from the city's salaryExample and usdRate — the text never contains a
 * hand-typed result. US-only tools (SE tax, paycheck) return an honest
 * scope note instead of a fake local calculation.
 */
export function buildLocalExample(
  tool: string,
  toolName: string,
  c: CityContent,
): LocalExample {
  const S = c.salaryExample;
  const R = c.usdRate;
  const hourly = round2(S / 2080); // 40 h/week x 52 weeks
  const monthly = Math.round(S / 12);
  const usdNote =
    c.currency === "USD"
      ? null
      : `That is roughly $${fmtNum(Math.round(S / R))} a year at the ${c.rateDate} rate of ${fmtNum(R, R < 10 ? 4 : 2)} ${c.currency} per US dollar.`;

  switch (tool) {
    case "salary-to-hourly":
      return {
        heading: `Local example — ${toolName} in ${c.city}`,
        lines: [
          `Example: a ${fmtMoney(S, c)} salary a year in ${c.city} is about ${fmtMoney(hourly, c, 2)} an hour (40 hours a week, 52 weeks a year), or about ${fmtMoney(monthly, c)} a month before tax.`,
          ...(usdNote ? [usdNote] : []),
        ],
      };
    case "freelance-hourly-rate":
      return {
        heading: `Local example — ${toolName} in ${c.city}`,
        lines: [
          `Example: to earn ${fmtMoney(S, c)} a year as a freelancer in ${c.city}, billing 1,200 hours a year, you need to charge about ${fmtMoney(round2(S / 1200), c, 2)} an hour before expenses and tax.`,
          ...(usdNote ? [usdNote] : []),
        ],
      };
    case "self-employment-tax-calculator":
      return c.currency === "USD"
        ? {
            heading: `Local note — ${toolName} in ${c.city}`,
            lines: [
              `This calculator covers US federal self-employment tax — 15.3% on 92.35% of net profit. If you freelance from ${c.city}, use it for your US federal SE tax; state tax is separate. ${c.taxLine}`,
            ],
          }
        : {
            heading: `Local note — ${toolName} in ${c.city}`,
            lines: [
              `This calculator covers US federal self-employment tax only (15.3% on 92.35% of net profit). It does not calculate tax in ${c.country}. ${c.taxLine}`,
            ],
          };
    case "paycheck-calculator":
      return c.currency === "USD"
        ? {
            heading: `Local note — ${toolName} in ${c.city}`,
            lines: [
              `This calculator estimates US take-home pay, including federal tax and the state rates in its table. ${c.taxLine}`,
            ],
          }
        : {
            heading: `Local note — ${toolName} in ${c.city}`,
            lines: [
              `This calculator estimates US take-home pay only — it does not apply to payroll in ${c.country}. ${c.taxLine}`,
            ],
          };
    case "invoice-generator": {
      const total = round2(10 * hourly);
      return {
        heading: `Local example — ${toolName} in ${c.city}`,
        lines: [
          `Example: 10 hours of work at ${fmtMoney(hourly, c, 2)} an hour comes to ${fmtMoney(total, c, 2)} — try it in the invoice generator above, in ${c.currency}.`,
        ],
      };
    }
    case "break-even-calculator": {
      const price = Math.round(hourly * 2);
      const variable = Math.round(price * 0.4);
      const fixed = monthly;
      const units = round2(fixed / (price - variable) * 10) / 10;
      return {
        heading: `Local example — ${toolName} in ${c.city}`,
        lines: [
          `Example: a ${c.city} freelancer sells a service at ${fmtMoney(price, c)} a unit, spends ${fmtMoney(variable, c)} per unit on variable costs, and has ${fmtMoney(fixed, c)} of fixed costs a month. Break-even is ${fmtMoney(fixed, c)} ÷ (${fmtMoney(price, c)} − ${fmtMoney(variable, c)}) = about ${fmtNum(units, 1)} units a month.`,
        ],
      };
    }
    case "profit-margin-calculator": {
      const price = round2(20 * R);
      const cost = round2(11 * R);
      const margin = round2(((price - cost) / price) * 1000) / 10;
      return {
        heading: `Local example — ${toolName} in ${c.city}`,
        lines: [
          `Example: buy for ${fmtMoney(cost, c, 2)} and sell for ${fmtMoney(price, c, 2)} in ${c.city} and the margin is (${fmtMoney(price, c, 2)} − ${fmtMoney(cost, c, 2)}) ÷ ${fmtMoney(price, c, 2)} = ${fmtNum(margin, 1)}%.`,
        ],
      };
    }
    case "zakat-calculator": {
      const nisabGold = Math.round(85 * 115 * R);
      const nisabSilver = Math.round(595 * 1.33 * R);
      const zakat = S * 0.025;
      return {
        heading: `Local example — ${toolName} in ${c.city}`,
        lines: [
          `Example: the gold nisab in ${c.city} is 85 g × $115 a gram = ${fmtMoney(nisabGold, c)} at the ${c.rateDate} rate, and the silver nisab is ${fmtMoney(nisabSilver, c)}. If your zakatable wealth is ${fmtMoney(S, c)}, Zakat at 2.5% is ${fmtMoney(zakat, c)}.`,
        ],
      };
    }
    case "percentage-calculator": {
      const rise = S * 0.08;
      return {
        heading: `Local example — ${toolName} in ${c.city}`,
        lines: [
          `Example: an 8% rise on a ${fmtMoney(S, c)} salary in ${c.city} is ${fmtMoney(rise, c)} more a year — ${fmtMoney(S, c)} becomes ${fmtMoney(S + rise, c)}.`,
        ],
      };
    }
    case "gpa-calculator":
      return {
        heading: `Local note — ${toolName} in ${c.city}`,
        lines: [
          c.gpaNote,
          `Example: three A grades (4.0) and one B (3.0) average to (4.0 + 4.0 + 4.0 + 3.0) ÷ 4 = 3.75.`,
        ],
      };
    default:
      return {
        heading: `Local example — ${toolName} in ${c.city}`,
        lines: [],
      };
  }
}
