// Shared tool bodies: each tool page and each tool x location page
// renders the same Content component, so the calculator, method,
// worked example and limits are identical everywhere.
//
// Method + worked-example text is translated through the dictionaries
// (body.{slug}.method.*/example.*, English fallback via t()), following
// the faq.* pattern in lib/tools.ts. Limitations, tips, callouts and the
// Sources line stay English by design (out of scope for the body
// translation); calculator labels are also English-only.
import { Fragment } from "react";
import { getDictionary, localeHref, t } from "@/lib/i18n";

import SalaryCalculator from "@/components/calculators/salary-to-hourly";
import FreelanceCalculator from "@/components/calculators/freelance-hourly-rate";
import SeTaxCalculator from "@/components/calculators/self-employment-tax-calculator";
import PaycheckCalculator from "@/components/calculators/paycheck-calculator";
import InvoiceCalculator from "@/components/calculators/invoice-generator";
import BreakEvenCalculator from "@/components/calculators/break-even-calculator";
import MarginCalculator from "@/components/calculators/profit-margin-calculator";
import ZakatCalculator from "@/components/calculators/zakat-calculator";
import PercentageCalculator from "@/components/calculators/percentage-calculator";
import GpaCalculator from "@/components/calculators/gpa-calculator";

/** Tool body text: body.{slug}.{field}. Missing keys fall back to the
 *  English dictionary via t(). */
function body(dict: Record<string, string>, slug: string, field: string) {
  return t(dict, `body.${slug}.${field}`);
}

/** Render **bold** segments in a dictionary string. Numbers and figures
 *  stay exactly as written in the dictionary. */
function Rich({ text }: { text: string }) {
  const parts = text.split("**");
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <strong key={i}>{p}</strong>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        )
      )}
    </>
  );
}

/** A formula string; lines are separated by \n in the dictionary. */
function Formula({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="formula">
      {lines.map((l, i) => (
        <Fragment key={i}>
          {l}
          {i < lines.length - 1 && <br />}
        </Fragment>
      ))}
    </div>
  );
}

export function SalaryToHourlyContent({ lang }: { lang: string }) {
  const dict = getDictionary(lang);
  return (
    <>
            <SalaryCalculator />
            <section className="content-section">
              <h2>{body(dict, "salary-to-hourly", "method.heading")}</h2>
              <p>{body(dict, "salary-to-hourly", "method.p1")}</p>
              <Formula text={body(dict, "salary-to-hourly", "method.formula")} />
              <p>{body(dict, "salary-to-hourly", "method.p2")}</p>
              <div className="example">
                <h3>{body(dict, "salary-to-hourly", "example.heading")}</h3>
                <p><Rich text={body(dict, "salary-to-hourly", "example.p1")} /></p>
              </div>
              <h3>Limitations</h3>
              <p>This is a gross rate before tax, and it does not include bonuses, benefits, health insurance or retirement contributions. A job with a lower hourly rate but better benefits can still be worth more overall. Use the <a href={localeHref("/paycheck-calculator/", lang)}>Paycheck Calculator</a> to see take-home pay.</p>
              <p className="meta-line">Sources: method is standard payroll arithmetic; no external rate is used. Last updated 25 November 2026.</p>
            </section>
    </>
  );
}

export function FreelanceHourlyRateContent({ lang }: { lang: string }) {
  const dict = getDictionary(lang);
  return (
    <>
            <FreelanceCalculator />
            <section className="content-section">
              <h2>{body(dict, "freelance-hourly-rate", "method.heading")}</h2>
              <p>{body(dict, "freelance-hourly-rate", "method.p1")}</p>
              <Formula text={body(dict, "freelance-hourly-rate", "method.formula")} />
              <p>{body(dict, "freelance-hourly-rate", "method.p2")}</p>
              <div className="example">
                <h3>{body(dict, "freelance-hourly-rate", "example.heading")}</h3>
                <p><Rich text={body(dict, "freelance-hourly-rate", "example.p1")} /></p>
              </div>
              <h3>Limitations</h3>
              <p>This calculator covers income and expenses, not tax. Set aside a share of every payment for tax — use the <a href={localeHref("/self-employment-tax-calculator/", lang)}>Self-Employment Tax Calculator</a> to work out how much. Market rates in your field may be higher or lower than this minimum; treat the result as a floor, not a price list.</p>
              <p className="meta-line">Sources: method is standard freelance pricing arithmetic; platform fee figures are user-entered. Last updated 25 November 2026.</p>
            </section>
    </>
  );
}

export function SelfEmploymentTaxCalculatorContent({ lang }: { lang: string }) {
  const dict = getDictionary(lang);
  return (
    <>
            <SeTaxCalculator />
            <section className="content-section">
              <h2>{body(dict, "self-employment-tax-calculator", "method.heading")}</h2>
              <p>{body(dict, "self-employment-tax-calculator", "method.p1")}</p>
              <Formula text={body(dict, "self-employment-tax-calculator", "method.formula")} />
              <p>{body(dict, "self-employment-tax-calculator", "method.p2")}</p>
              <div className="example">
                <h3>{body(dict, "self-employment-tax-calculator", "example.heading")}</h3>
                <p><Rich text={body(dict, "self-employment-tax-calculator", "example.p1")} /></p>
                <p><Rich text={body(dict, "self-employment-tax-calculator", "example.p2")} /></p>
              </div>
              <div className="callout warn"><strong>Estimate only.</strong> This covers federal self-employment tax. It does not calculate federal income tax, state tax, or deductions such as the qualified business income deduction. Half of your SE tax is deductible from income for income-tax purposes. Tax rules change every year — this page is date-stamped for 2026 and should be re-checked each January.</div>
              <p className="meta-line">Sources: IRS — Self-Employment Tax (Schedule SE), Social Security Administration — 2026 wage base $184,500. Last updated 25 November 2026.</p>
            </section>
    </>
  );
}

export function PaycheckCalculatorContent({ lang }: { lang: string }) {
  const dict = getDictionary(lang);
  return (
    <>
            <PaycheckCalculator />
            <section className="content-section">
              <h2>{body(dict, "paycheck-calculator", "method.heading")}</h2>
              <p>{body(dict, "paycheck-calculator", "method.p1")}</p>
              <Formula text={body(dict, "paycheck-calculator", "method.formula")} />
              <div className="example">
                <h3>{body(dict, "paycheck-calculator", "example.heading")}</h3>
                <p><Rich text={body(dict, "paycheck-calculator", "example.p1")} /></p>
              </div>
              <div className="callout warn"><strong>Estimate only.</strong> State rates here are approximate flat rates used for illustration, not your state&apos;s real (usually graduated) tax table. Pre-tax deductions, local taxes and W-4 allowances are not included. Check your payslip or a tax professional for the exact figure.</div>
              <p className="meta-line">Sources: IRS 2026 federal brackets and standard deduction (simplified); Social Security Administration — 2026 wage base $184,500. Last updated 25 November 2026.</p>
            </section>
    </>
  );
}

export function InvoiceGeneratorContent({ lang }: { lang: string }) {
  const dict = getDictionary(lang);
  return (
    <>
            <InvoiceCalculator />
            <section className="content-section">
              <h2>{body(dict, "invoice-generator", "method.heading")}</h2>
              <p>{body(dict, "invoice-generator", "method.p1")}</p>
              <Formula text={body(dict, "invoice-generator", "method.formula")} />
              <div className="example">
                <h3>{body(dict, "invoice-generator", "example.heading")}</h3>
                <p><Rich text={body(dict, "invoice-generator", "example.p1")} /></p>
              </div>
              <h3>Tips that get you paid faster</h3>
              <p>Send the invoice the day the work is done, give a short payment term (7–14 days), state the payment method on the invoice itself, and number invoices in sequence so nothing gets lost. A polite late-payment note on the invoice is normal in both the US and the UK.</p>
              <p className="meta-line">Sources: standard invoicing practice (US IRS record-keeping guidance; UK HMRC invoicing requirements for VAT-registered businesses). Last updated 25 November 2026.</p>
            </section>
    </>
  );
}

export function BreakEvenCalculatorContent({ lang }: { lang: string }) {
  const dict = getDictionary(lang);
  return (
    <>
            <BreakEvenCalculator />
            <section className="content-section">
              <h2>{body(dict, "break-even-calculator", "method.heading")}</h2>
              <p>{body(dict, "break-even-calculator", "method.p1")}</p>
              <Formula text={body(dict, "break-even-calculator", "method.formula")} />
              <div className="example">
                <h3>{body(dict, "break-even-calculator", "example.heading")}</h3>
                <p><Rich text={body(dict, "break-even-calculator", "example.p1")} /></p>
              </div>
              <h3>Limitations</h3>
              <p>This assumes one product, one price and costs that stay fixed. Real businesses have many products, discounts and costs that step up as volume grows. Treat the result as a planning figure for a single product line, not a full business forecast.</p>
              <p className="meta-line">Sources: standard cost-volume-profit arithmetic. Last updated 25 November 2026.</p>
            </section>
    </>
  );
}

export function ProfitMarginCalculatorContent({ lang }: { lang: string }) {
  const dict = getDictionary(lang);
  return (
    <>
            <MarginCalculator />
            <section className="content-section">
              <h2>{body(dict, "profit-margin-calculator", "method.heading")}</h2>
              <p>{body(dict, "profit-margin-calculator", "method.p1")}</p>
              <Formula text={body(dict, "profit-margin-calculator", "method.formula")} />
              <div className="example">
                <h3>{body(dict, "profit-margin-calculator", "example.heading")}</h3>
                <p><Rich text={body(dict, "profit-margin-calculator", "example.p1")} /></p>
              </div>
              <h3>Limitations</h3>
              <p>Marketplace fee rates are approximate and change over time; shipping, payment processing and advertising costs are not included unless you add them to your cost. Always check the current fee schedule before pricing.</p>
              <p className="meta-line">Sources: standard margin/markup arithmetic; marketplace fee rates are approximate (Etsy, Amazon, eBay seller fee pages). Last updated 25 November 2026.</p>
            </section>
    </>
  );
}

export function ZakatCalculatorContent({ lang }: { lang: string }) {
  const dict = getDictionary(lang);
  return (
    <>
            <ZakatCalculator />
            <section className="content-section">
              <h2>{body(dict, "zakat-calculator", "method.heading")}</h2>
              <p>{body(dict, "zakat-calculator", "method.p1")}</p>
              <Formula text={body(dict, "zakat-calculator", "method.formula")} />
              <div className="example">
                <h3>{body(dict, "zakat-calculator", "example.heading")}</h3>
                <p><Rich text={body(dict, "zakat-calculator", "example.p1")} /></p>
              </div>
              <div className="callout warn"><strong>Calculation aid, not a fatwa — consult a qualified scholar.</strong> Rules differ on gold held for personal use, on shares, on retirement accounts and on business stock. This tool shows its method and both nisab options so you and your scholar can see exactly how the figure was reached.</div>
              <p className="meta-line">Sources: nisab 85g gold / 595g silver is the commonly used figure; the precise conversion 87.48g / 612.36g is also used by US charities. Gold and silver prices are entered by you — check the current price before calculating. Last updated 25 November 2026.</p>
            </section>
    </>
  );
}

export function PercentageCalculatorContent({ lang }: { lang: string }) {
  const dict = getDictionary(lang);
  return (
    <>
            <PercentageCalculator />
            <section className="content-section">
              <h2>{body(dict, "percentage-calculator", "method.heading")}</h2>
              <p>{body(dict, "percentage-calculator", "method.p1")}</p>
              <Formula text={body(dict, "percentage-calculator", "method.formula")} />
              <div className="example">
                <h3>{body(dict, "percentage-calculator", "example.heading")}</h3>
                <p><Rich text={body(dict, "percentage-calculator", "example.p1")} /></p>
              </div>
              <p className="meta-line">Sources: standard percentage arithmetic. Last updated 25 November 2026.</p>
            </section>
    </>
  );
}

export function GpaCalculatorContent({ lang }: { lang: string }) {
  const dict = getDictionary(lang);
  return (
    <>
            <GpaCalculator />
            <section className="content-section">
              <h2>{body(dict, "gpa-calculator", "method.heading")}</h2>
              <p>{body(dict, "gpa-calculator", "method.p1")}</p>
              <Formula text={body(dict, "gpa-calculator", "method.formula")} />
              <div className="example">
                <h3>{body(dict, "gpa-calculator", "example.heading")}</h3>
                <p><Rich text={body(dict, "gpa-calculator", "example.p1")} /></p>
              </div>
              <h3>Limitations</h3>
              <p>Grade scales differ between schools and countries, and some schools use plus/minus grades (A− = 3.7) or a 5.0 scale. This calculator uses the common US 4.0 mapping with optional weighted bonuses; check your school&apos;s scale before using the result for an application.</p>
              <p className="meta-line">Sources: standard US GPA method (4.0 scale, A=4, B=3, C=2, D=1, F=0). Last updated 25 November 2026.</p>
            </section>
    </>
  );
}
