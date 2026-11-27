"use client";
import { useMemo, useState } from "react";
import { usd } from "@/lib/format";

const WAGE_BASE = 184500;
const STATES: { name: string; rate: number }[] = [
  { name: "Texas (no state income tax)", rate: 0 },
  { name: "Florida (no state income tax)", rate: 0 },
  { name: "Washington (no state income tax)", rate: 0 },
  { name: "California (approx. 3%)", rate: 3 },
  { name: "New York (approx. 4.5%)", rate: 4.5 },
  { name: "New Jersey (approx. 3%)", rate: 3 },
  { name: "Illinois (approx. 4.95%)", rate: 4.95 },
  { name: "Pennsylvania (approx. 3.07%)", rate: 3.07 },
  { name: "Ohio (approx. 2.75% flat above $26,050)", rate: 2.75 },
  { name: "Georgia (approx. 4.99%)", rate: 4.99 },
  { name: "Other / average (approx. 4%)", rate: 4 },
];

function federalTax(annual: number, married: boolean): number {
  const std = married ? 32200 : 16100;
  const taxable = Math.max(0, annual - std);
  // 2026 federal brackets (IRS Rev. Proc. 2025-32, IR-2025-103): tops of each bracket.
  const brackets: [number, number][] = married
    ? [[24800, 0.10], [100800, 0.12], [211400, 0.22], [403550, 0.24], [512450, 0.32], [768700, 0.35], [10000000, 0.37]]
    : [[12400, 0.10], [50400, 0.12], [105700, 0.22], [201775, 0.24], [256225, 0.32], [640600, 0.35], [10000000, 0.37]];
  let tax = 0; let prev = 0;
  for (const [limit, rate] of brackets) {
    if (taxable <= prev) break;
    tax += (Math.min(taxable, limit) - prev) * rate;
    prev = limit;
  }
  return tax;
}

export default function PaycheckCalculator() {
  const [gross, setGross] = useState(5000);
  const [freq, setFreq] = useState(12);
  const [married, setMarried] = useState(false);
  const [stateIdx, setStateIdx] = useState(0);

  const r = useMemo(() => {
    const annual = gross * freq;
    const fed = federalTax(annual, married);
    const ss = Math.min(annual, WAGE_BASE) * 0.062;
    const med = annual * 0.0145 + Math.max(0, annual - (married ? 250000 : 200000)) * 0.009;
    const stateRate = STATES[stateIdx].rate;
    const state = annual * (stateRate / 100);
    const totalTax = fed + ss + med + state;
    const netAnnual = annual - totalTax;
    return { annual, fed, ss, med, state, totalTax, netAnnual, netPeriod: netAnnual / freq };
  }, [gross, freq, married, stateIdx]);

  return (
    <div className="calculator">
      <div className="calc-grid">
        <div>
          <div className="field"><label htmlFor="gross">Gross pay per period (USD)</label><input id="gross" type="number" min={0} value={gross} onChange={(e) => setGross(Math.max(0, Number(e.target.value)))} /></div>
          <div className="field-row">
            <div className="field"><label htmlFor="freq">Pay frequency</label><select id="freq" value={freq} onChange={(e) => setFreq(Number(e.target.value))}><option value={12}>Monthly (12×)</option><option value={26}>Bi-weekly (26×)</option><option value={52}>Weekly (52×)</option><option value={24}>Semi-monthly (24×)</option><option value={1}>Annual (1×)</option></select></div>
            <div className="field"><label htmlFor="filing">Filing status</label><select id="filing" value={married ? "m" : "s"} onChange={(e) => setMarried(e.target.value === "m")}><option value="s">Single</option><option value="m">Married filing jointly</option></select></div>
          </div>
          <div className="field"><label htmlFor="state">State</label><select id="state" value={stateIdx} onChange={(e) => setStateIdx(Number(e.target.value))}>{STATES.map((s, i) => (<option key={s.name} value={i}>{s.name}</option>))}</select></div>
          <p className="meta-line">State rates are approximate flat rates for this estimate — real state tax is usually graduated. Pre-tax deductions (401(k), health insurance) are not included.</p>
        </div>
        <div className="results" aria-live="polite">
          <h2>Estimated take-home pay</h2>
          <p className="result-big">{usd(r.netPeriod)} <small>per period</small></p>
          <table className="result-table"><tbody>
            <tr><td>Gross / year</td><td>{usd(r.annual)}</td></tr>
            <tr><td>Federal income tax</td><td>−{usd(r.fed / freq)}</td></tr>
            <tr><td>Social Security (6.2%)</td><td>−{usd(r.ss / freq)}</td></tr>
            <tr><td>Medicare (1.45%)</td><td>−{usd(r.med / freq)}</td></tr>
            <tr><td>State tax (approx.)</td><td>−{usd(r.state / freq)}</td></tr>
            <tr className="total"><td>Take-home / year</td><td>{usd(r.netAnnual)}</td></tr>
          </tbody></table>
        </div>
      </div>
    </div>
  );
}
