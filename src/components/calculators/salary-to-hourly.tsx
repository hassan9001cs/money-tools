"use client";
import { useMemo, useState } from "react";
import { usd, num } from "@/lib/format";

export default function SalaryCalculator() {
  const [salary, setSalary] = useState(60000);
  const [hoursWeek, setHoursWeek] = useState(40);
  const [ptoWeeks, setPtoWeeks] = useState(2);
  const [otHours, setOtHours] = useState(0);
  const [salaryB, setSalaryB] = useState(55000);
  const [hoursB, setHoursB] = useState(35);

  const r = useMemo(() => {
    const weeksWorked = Math.max(1, 52 - ptoWeeks);
    const baseHours = hoursWeek * weeksWorked;
    const otPayHours = otHours * weeksWorked * 0.5;
    const hourly = salary / Math.max(1, baseHours + otPayHours);
    const daily = hourly * (hoursWeek / 5);
    const weekly = salary / 52;
    const monthly = salary / 12;
    const hourlyB = salaryB / Math.max(1, hoursB * weeksWorked);
    return { weeksWorked, baseHours, hourly, daily, weekly, monthly, hourlyB };
  }, [salary, hoursWeek, ptoWeeks, otHours, salaryB, hoursB]);

  return (
    <div className="calculator">
      <div className="calc-grid">
        <div>
          <div className="field"><label htmlFor="salary">Annual salary (USD)</label><input id="salary" type="number" min={0} value={salary} onChange={(e) => setSalary(Math.max(0, Number(e.target.value)))} /></div>
          <div className="field-row">
            <div className="field"><label htmlFor="hours">Hours per week</label><input id="hours" type="number" min={1} max={80} value={hoursWeek} onChange={(e) => setHoursWeek(Math.max(1, Number(e.target.value)))} /></div>
            <div className="field"><label htmlFor="pto">Paid time off (weeks / year)</label><input id="pto" type="number" min={0} max={20} value={ptoWeeks} onChange={(e) => setPtoWeeks(Math.max(0, Number(e.target.value)))} /></div>
          </div>
          <div className="field"><label htmlFor="ot">Overtime hours per week <span className="hint">(paid at 1.5×)</span></label><input id="ot" type="number" min={0} max={40} value={otHours} onChange={(e) => setOtHours(Math.max(0, Number(e.target.value)))} /></div>
          <h3>Compare a second job</h3>
          <div className="field-row">
            <div className="field"><label htmlFor="salaryB">Job B salary (USD)</label><input id="salaryB" type="number" min={0} value={salaryB} onChange={(e) => setSalaryB(Math.max(0, Number(e.target.value)))} /></div>
            <div className="field"><label htmlFor="hoursB">Job B hours / week</label><input id="hoursB" type="number" min={1} max={80} value={hoursB} onChange={(e) => setHoursB(Math.max(1, Number(e.target.value)))} /></div>
          </div>
        </div>
        <div className="results" aria-live="polite">
          <h2>Your rates</h2>
          <p className="result-big">{usd(r.hourly)} <small>per hour</small></p>
          <table className="result-table"><tbody>
            <tr><td>Per day ({num(hoursWeek / 5, 1)} hrs)</td><td>{usd(r.daily)}</td></tr>
            <tr><td>Per week</td><td>{usd(r.weekly)}</td></tr>
            <tr><td>Per month</td><td>{usd(r.monthly)}</td></tr>
            <tr><td>Hours worked / year</td><td>{num(r.baseHours, 0)}</td></tr>
            <tr><td>Job B hourly rate</td><td>{usd(r.hourlyB)}</td></tr>
            <tr className="total"><td>Better hourly rate</td><td>{r.hourly >= r.hourlyB ? "Job A" : "Job B"}</td></tr>
          </tbody></table>
        </div>
      </div>
    </div>
  );
}
