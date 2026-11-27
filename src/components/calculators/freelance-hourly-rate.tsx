"use client";
import { useMemo, useState } from "react";
import { usd, num } from "@/lib/format";

export default function FreelanceCalculator() {
  const [target, setTarget] = useState(60000);
  const [expenses, setExpenses] = useState(6000);
  const [hoursWeek, setHoursWeek] = useState(40);
  const [weeks, setWeeks] = useState(48);
  const [billablePct, setBillablePct] = useState(70);
  const [feePct, setFeePct] = useState(10);

  const r = useMemo(() => {
    const totalHours = hoursWeek * weeks;
    const billableHours = totalHours * (billablePct / 100);
    const needed = target + expenses;
    const baseRate = billableHours > 0 ? needed / billableHours : 0;
    const rate = feePct >= 100 ? baseRate : baseRate / (1 - feePct / 100);
    return { totalHours, billableHours, needed, baseRate, rate };
  }, [target, expenses, hoursWeek, weeks, billablePct, feePct]);

  return (
    <div className="calculator">
      <div className="calc-grid">
        <div>
          <div className="field"><label htmlFor="target">Target annual income (USD)</label><input id="target" type="number" min={0} value={target} onChange={(e) => setTarget(Math.max(0, Number(e.target.value)))} /></div>
          <div className="field"><label htmlFor="exp">Annual business expenses (USD)</label><input id="exp" type="number" min={0} value={expenses} onChange={(e) => setExpenses(Math.max(0, Number(e.target.value)))} /></div>
          <div className="field-row">
            <div className="field"><label htmlFor="hw">Hours / week</label><input id="hw" type="number" min={1} max={80} value={hoursWeek} onChange={(e) => setHoursWeek(Math.max(1, Number(e.target.value)))} /></div>
            <div className="field"><label htmlFor="wk">Working weeks / year</label><input id="wk" type="number" min={1} max={52} value={weeks} onChange={(e) => setWeeks(Math.max(1, Number(e.target.value)))} /></div>
          </div>
          <div className="field-row">
            <div className="field"><label htmlFor="bill">Billable time (%)</label><input id="bill" type="number" min={10} max={100} value={billablePct} onChange={(e) => setBillablePct(Math.min(100, Math.max(10, Number(e.target.value))))} /></div>
            <div className="field"><label htmlFor="fee">Platform fee (%)</label><input id="fee" type="number" min={0} max={50} value={feePct} onChange={(e) => setFeePct(Math.min(50, Math.max(0, Number(e.target.value))))} /></div>
          </div>
        </div>
        <div className="results" aria-live="polite">
          <h2>Your minimum rate</h2>
          <p className="result-big">{usd(r.rate)} <small>per hour</small></p>
          <table className="result-table"><tbody>
            <tr><td>Income + expenses to cover</td><td>{usd(r.needed)}</td></tr>
            <tr><td>Billable hours / year</td><td>{num(r.billableHours, 0)} of {num(r.totalHours, 0)}</td></tr>
            <tr><td>Rate before platform fee</td><td>{usd(r.baseRate)}</td></tr>
            <tr><td>Day rate (8 hrs, after fee)</td><td>{usd(r.rate * 8)}</td></tr>
            <tr className="total"><td>Monthly income at this rate</td><td>{usd((r.rate * (1 - feePct / 100) * r.billableHours) / 12)}</td></tr>
          </tbody></table>
        </div>
      </div>
    </div>
  );
}
