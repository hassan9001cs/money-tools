"use client";
import { useMemo, useState } from "react";
import { usd, pct } from "@/lib/format";

const FEES: { name: string; pctFee: number; fixed: number; minFee?: number }[] = [
  { name: "No marketplace (direct sale)", pctFee: 0, fixed: 0 },
  { name: "Etsy (approx. 9.5% + $0.45 incl. payment processing)", pctFee: 9.5, fixed: 0.45 },
  { name: "Amazon (approx. 15%, $0.30 min per item)", pctFee: 15, fixed: 0, minFee: 0.3 },
  { name: "eBay (approx. 13.25% + $0.30 per order)", pctFee: 13.25, fixed: 0.3 },
];

export default function MarginCalculator() {
  const [cost, setCost] = useState(10);
  const [price, setPrice] = useState(20);
  const [feeIdx, setFeeIdx] = useState(1);
  const [targetMargin, setTargetMargin] = useState(40);

  const r = useMemo(() => {
    const fee = FEES[feeIdx];
    let feeAmt = price * (fee.pctFee / 100) + (price > 0 ? fee.fixed : 0);
    // Amazon charges at least $0.30 per item (most categories).
    if (price > 0 && fee.minFee) feeAmt = Math.max(feeAmt, fee.minFee);
    const net = price - feeAmt;
    const profit = price - cost;
    const netProfit = net - cost;
    const margin = price > 0 ? (profit / price) * 100 : 0;
    const markup = cost > 0 ? (profit / cost) * 100 : 0;
    const netMargin = net > 0 ? (netProfit / net) * 100 : 0;
    const priceForTarget = targetMargin < 100 ? cost / (1 - targetMargin / 100) : 0;
    return { fee, feeAmt, net, profit, netProfit, margin, markup, netMargin, priceForTarget };
  }, [cost, price, feeIdx, targetMargin]);

  return (
    <div className="calculator">
      <div className="calc-grid">
        <div>
          <div className="field-row">
            <div className="field"><label htmlFor="cost">Cost per item (USD)</label><input id="cost" type="number" min={0} value={cost} onChange={(e) => setCost(Math.max(0, Number(e.target.value)))} /></div>
            <div className="field"><label htmlFor="price">Selling price (USD)</label><input id="price" type="number" min={0} value={price} onChange={(e) => setPrice(Math.max(0, Number(e.target.value)))} /></div>
          </div>
          <div className="field"><label htmlFor="fee">Marketplace</label><select id="fee" value={feeIdx} onChange={(e) => setFeeIdx(Number(e.target.value))}>{FEES.map((f, i) => (<option key={f.name} value={i}>{f.name}</option>))}</select></div>
          <div className="field"><label htmlFor="target">Target margin (%) — price needed</label><input id="target" type="number" min={0} max={95} value={targetMargin} onChange={(e) => setTargetMargin(Math.min(95, Math.max(0, Number(e.target.value))))} /></div>
          <p className="meta-line">Marketplace fees are approximate and change — check the current fee page before pricing.</p>
        </div>
        <div className="results" aria-live="polite">
          <h2>Your margin</h2>
          <p className="result-big">{pct(r.margin)} <small>margin</small></p>
          <table className="result-table"><tbody>
            <tr><td>Profit per item</td><td>{usd(r.profit)}</td></tr>
            <tr><td>Markup on cost</td><td>{pct(r.markup)}</td></tr>
            <tr><td>Marketplace fee</td><td>−{usd(r.feeAmt)}</td></tr>
            <tr><td>You keep (after fee)</td><td>{usd(r.net)}</td></tr>
            <tr><td>Margin after fee</td><td>{pct(r.netMargin)}</td></tr>
            <tr className="total"><td>Price for {targetMargin}% margin (before fees)</td><td>{usd(r.priceForTarget)}</td></tr>
          </tbody></table>
        </div>
      </div>
    </div>
  );
}
