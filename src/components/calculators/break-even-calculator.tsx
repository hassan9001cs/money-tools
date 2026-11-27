"use client";
import { useMemo, useState } from "react";
import { usd, num } from "@/lib/format";

export default function BreakEvenCalculator() {
  const [fixed, setFixed] = useState(2000);
  const [variable, setVariable] = useState(12);
  const [price, setPrice] = useState(20);
  const [targetUnits, setTargetUnits] = useState(300);

  const r = useMemo(() => {
    const contrib = price - variable;
    const beUnits = contrib > 0 ? fixed / contrib : Infinity;
    const beRevenue = Number.isFinite(beUnits) ? beUnits * price : Infinity;
    const profitAtTarget = targetUnits * contrib - fixed;
    const bars = [0, 0.5, 1, 1.5, 2].map((m) => {
      const units = Number.isFinite(beUnits) ? Math.round(beUnits * m) : 0;
      return { label: `${units} units`, profit: units * contrib - fixed };
    });
    const maxAbs = Math.max(1, ...bars.map((b) => Math.abs(b.profit)));
    return { contrib, beUnits, beRevenue, profitAtTarget, bars, maxAbs };
  }, [fixed, variable, price, targetUnits]);

  return (
    <div className="calculator">
      <div className="calc-grid">
        <div>
          <div className="field"><label htmlFor="fixed">Fixed costs (USD / month)</label><input id="fixed" type="number" min={0} value={fixed} onChange={(e) => setFixed(Math.max(0, Number(e.target.value)))} /></div>
          <div className="field"><label htmlFor="var">Variable cost per unit (USD)</label><input id="var" type="number" min={0} value={variable} onChange={(e) => setVariable(Math.max(0, Number(e.target.value)))} /></div>
          <div className="field"><label htmlFor="price">Selling price per unit (USD)</label><input id="price" type="number" min={0} value={price} onChange={(e) => setPrice(Math.max(0, Number(e.target.value)))} /></div>
          <div className="field"><label htmlFor="target">Units you expect to sell / month</label><input id="target" type="number" min={0} value={targetUnits} onChange={(e) => setTargetUnits(Math.max(0, Number(e.target.value)))} /></div>
          {r.contrib <= 0 && <div className="callout warn">Price must be higher than variable cost per unit — otherwise every sale loses money and there is no break-even point.</div>}
        </div>
        <div className="results" aria-live="polite">
          <h2>Your break-even point</h2>
          <p className="result-big">{Number.isFinite(r.beUnits) ? `${num(r.beUnits, 0)} units` : "—"} <small>per month</small></p>
          <table className="result-table"><tbody>
            <tr><td>Contribution per unit</td><td>{usd(r.contrib)}</td></tr>
            <tr><td>Break-even revenue</td><td>{Number.isFinite(r.beRevenue) ? usd(r.beRevenue) : "—"}</td></tr>
            <tr><td>Profit at {targetUnits} units</td><td>{usd(r.profitAtTarget)}</td></tr>
          </tbody></table>
          <div className="bar-chart" aria-label="Profit at different sales volumes">
            {r.bars.map((b) => (
              <div className="bar-row" key={b.label}>
                <span>{b.label}</span>
                <span className="bar-track"><span className="bar-fill" style={{ width: `${Math.min(100, (Math.abs(b.profit) / r.maxAbs) * 100)}%`, background: b.profit >= 0 ? "#0f766e" : "#b91c1c" }} /></span>
                <span>{usd(b.profit)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
