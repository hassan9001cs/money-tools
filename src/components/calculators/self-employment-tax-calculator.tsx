"use client";
import { useMemo, useState } from "react";
import { usd, pct } from "@/lib/format";

const WAGE_BASE = 184500;

export default function SeTaxCalculator() {
  const [profit, setProfit] = useState(100000);
  const [w2, setW2] = useState(0);
  const [status, setStatus] = useState<"single" | "married">("single");

  const r = useMemo(() => {
    const seTaxable = profit * 0.9235;
    const ssBase = Math.max(0, WAGE_BASE - w2);
    const ssTaxable = Math.min(seTaxable, ssBase);
    const ss = ssTaxable * 0.124;
    const medicare = seTaxable * 0.029;
    const addThreshold = status === "single" ? 200000 : 250000;
    const addBase = Math.max(0, seTaxable + w2 - addThreshold);
    const addMedicare = addBase * 0.009;
    const total = ss + medicare + addMedicare;
    return { seTaxable, ssTaxable, ss, medicare, addMedicare, total, quarterly: total / 4, setAside: profit > 0 ? (total / profit) * 100 : 0 };
  }, [profit, w2, status]);

  return (
    <div className="calculator">
      <div className="calc-grid">
        <div>
          <div className="field"><label htmlFor="profit">Net profit — Schedule C (USD / year)</label><input id="profit" type="number" min={0} value={profit} onChange={(e) => setProfit(Math.max(0, Number(e.target.value)))} /></div>
          <div className="field"><label htmlFor="w2">W-2 wages, if any (USD / year) <span className="hint">— already taxed for Social Security</span></label><input id="w2" type="number" min={0} value={w2} onChange={(e) => setW2(Math.max(0, Number(e.target.value)))} /></div>
          <div className="field"><label htmlFor="status">Filing status</label><select id="status" value={status} onChange={(e) => setStatus(e.target.value as "single" | "married")}><option value="single">Single</option><option value="married">Married filing jointly</option></select></div>
          <p className="meta-line">2026 rules: SE tax 15.3% = 12.4% Social Security + 2.9% Medicare, on 92.35% of profit. Wage base $184,500. Minimum net earnings $400.</p>
        </div>
        <div className="results" aria-live="polite">
          <h2>Your self-employment tax</h2>
          <p className="result-big">{usd(r.total)} <small>per year</small></p>
          <table className="result-table"><tbody>
            <tr><td>SE taxable income (92.35%)</td><td>{usd(r.seTaxable)}</td></tr>
            <tr><td>Social Security (12.4%)</td><td>{usd(r.ss)}</td></tr>
            <tr><td>Medicare (2.9%)</td><td>{usd(r.medicare)}</td></tr>
            {r.addMedicare > 0 && <tr><td>Additional Medicare (0.9%)</td><td>{usd(r.addMedicare)}</td></tr>}
            <tr><td>Quarterly payment (SE tax ÷ 4)</td><td>{usd(r.quarterly)}</td></tr>
            <tr className="total"><td>Set aside from every payment</td><td>{pct(r.setAside)} of profit</td></tr>
          </tbody></table>
          <p className="meta-line">Quarterly dates (2026): 15 Apr, 15 Jun, 15 Sep 2026 and 15 Jan 2027 — Form 1040-ES. This is SE tax only, not income tax.</p>
        </div>
      </div>
    </div>
  );
}
