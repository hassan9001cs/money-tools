"use client";
import { useMemo, useState } from "react";
import { num } from "@/lib/format";

export default function PercentageCalculator() {
  const [pct, setPct] = useState(20);
  const [of, setOf] = useState(250);
  const [oldV, setOldV] = useState(80);
  const [newV, setNewV] = useState(100);
  const [price, setPrice] = useState(80);
  const [disc, setDisc] = useState(25);

  const r = useMemo(() => ({
    ofResult: (of * pct) / 100,
    change: oldV !== 0 ? ((newV - oldV) / oldV) * 100 : 0,
    changePoints: newV - oldV,
    discounted: price * (1 - disc / 100),
    saved: price * (disc / 100),
  }), [pct, of, oldV, newV, price, disc]);

  return (
    <div className="calculator">
      <div className="calc-grid">
        <div>
          <h3>What is X% of Y?</h3>
          <div className="field-row">
            <div className="field"><label htmlFor="pct">Percentage (%)</label><input id="pct" type="number" value={pct} onChange={(e) => setPct(Number(e.target.value))} /></div>
            <div className="field"><label htmlFor="of">Of (number)</label><input id="of" type="number" value={of} onChange={(e) => setOf(Number(e.target.value))} /></div>
          </div>
          <h3>Percentage increase / decrease</h3>
          <div className="field-row">
            <div className="field"><label htmlFor="old">Old value</label><input id="old" type="number" value={oldV} onChange={(e) => setOldV(Number(e.target.value))} /></div>
            <div className="field"><label htmlFor="new">New value</label><input id="new" type="number" value={newV} onChange={(e) => setNewV(Number(e.target.value))} /></div>
          </div>
          <h3>Discount</h3>
          <div className="field-row">
            <div className="field"><label htmlFor="price">Original price</label><input id="price" type="number" min={0} value={price} onChange={(e) => setPrice(Math.max(0, Number(e.target.value)))} /></div>
            <div className="field"><label htmlFor="disc">Discount (%)</label><input id="disc" type="number" min={0} max={100} value={disc} onChange={(e) => setDisc(Math.min(100, Math.max(0, Number(e.target.value))))} /></div>
          </div>
        </div>
        <div className="results" aria-live="polite">
          <h2>Results</h2>
          <table className="result-table"><tbody>
            <tr><td>{pct}% of {of}</td><td>{num(r.ofResult)}</td></tr>
            <tr><td>Change from {oldV} to {newV}</td><td>{num(r.change)}%</td></tr>
            <tr><td>Change in points</td><td>{num(r.changePoints)}</td></tr>
            <tr><td>Discounted price</td><td>${num(r.discounted)}</td></tr>
            <tr className="total"><td>You save</td><td>${num(r.saved)}</td></tr>
          </tbody></table>
        </div>
      </div>
    </div>
  );
}
