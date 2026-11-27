"use client";
import { useMemo, useState } from "react";
import { num } from "@/lib/format";

const GRADES: { label: string; points: number }[] = [
  { label: "A", points: 4 },
  { label: "A−", points: 3.7 },
  { label: "B+", points: 3.3 },
  { label: "B", points: 3 },
  { label: "B−", points: 2.7 },
  { label: "C+", points: 2.3 },
  { label: "C", points: 2 },
  { label: "D", points: 1 },
  { label: "F", points: 0 },
];
type Row = { name: string; credits: number; grade: number; level: "regular" | "honors" | "ap" };

export default function GpaCalculator() {
  const [scale, setScale] = useState<4 | 5>(4);
  const [rows, setRows] = useState<Row[]>([
    { name: "Maths", credits: 3, grade: 4, level: "regular" },
    { name: "English", credits: 3, grade: 3, level: "regular" },
    { name: "Science", credits: 4, grade: 4, level: "regular" },
  ]);
  const [curGpa, setCurGpa] = useState(3.2);
  const [curCredits, setCurCredits] = useState(30);
  const [target, setTarget] = useState(3.5);
  const [newCredits, setNewCredits] = useState(15);

  const r = useMemo(() => {
    let points = 0; let credits = 0;
    rows.forEach((row) => {
      let p = row.grade;
      if (scale === 5) { if (row.level === "honors") p += 0.5; if (row.level === "ap") p += 1; }
      points += p * row.credits; credits += row.credits;
    });
    const gpa = credits > 0 ? points / credits : 0;
    const totalCredits = curCredits + newCredits;
    const needed = newCredits > 0 ? (target * totalCredits - curGpa * curCredits) / newCredits : 0;
    const cum = totalCredits > 0 ? (curGpa * curCredits + gpa * newCredits) / totalCredits : 0;
    return { gpa, points, credits, needed, cum };
  }, [rows, scale, curGpa, curCredits, target, newCredits]);

  function updateRow(i: number, patch: Partial<Row>) {
    setRows(rows.map((row, idx) => (idx === i ? { ...row, ...patch } : row)));
  }

  return (
    <div className="calculator">
      <div className="calc-grid">
        <div>
          <div className="field"><label htmlFor="scale">Scale</label><select id="scale" value={scale} onChange={(e) => setScale(Number(e.target.value) as 4 | 5)}><option value={4}>4.0 (unweighted)</option><option value={5}>5.0 (weighted — Honors +0.5, AP +1.0)</option></select></div>
          <h3>This semester&apos;s courses</h3>
          {rows.map((row, i) => (
            <div className="gpa-row" key={i}>
              <input aria-label={`Course ${i + 1} name`} placeholder="Course" value={row.name} onChange={(e) => updateRow(i, { name: e.target.value })} />
              <input aria-label={`Course ${i + 1} credits`} type="number" min={0} step="0.5" value={row.credits} onChange={(e) => updateRow(i, { credits: Math.max(0, Number(e.target.value)) })} />
              <select aria-label={`Course ${i + 1} grade`} value={row.grade} onChange={(e) => updateRow(i, { grade: Number(e.target.value) })}>
                {GRADES.map((g) => (<option key={g.label} value={g.points}>{g.label} ({g.points})</option>))}
              </select>
              <button type="button" className="btn-danger" onClick={() => setRows(rows.filter((_, idx) => idx !== i))}>Remove</button>
            </div>
          ))}
          <button type="button" className="btn btn-primary" onClick={() => setRows([...rows, { name: "", credits: 3, grade: 4, level: "regular" }])}>+ Add course</button>
          <h3 style={{ marginTop: "1.25rem" }}>Goal GPA solver</h3>
          <div className="field-row">
            <div className="field"><label htmlFor="curgpa">Current GPA</label><input id="curgpa" type="number" step="0.01" min={0} max={5} value={curGpa} onChange={(e) => setCurGpa(Number(e.target.value))} /></div>
            <div className="field"><label htmlFor="curcr">Current credits</label><input id="curcr" type="number" min={0} value={curCredits} onChange={(e) => setCurCredits(Math.max(0, Number(e.target.value)))} /></div>
          </div>
          <div className="field-row">
            <div className="field"><label htmlFor="target">Target GPA</label><input id="target" type="number" step="0.01" min={0} max={5} value={target} onChange={(e) => setTarget(Number(e.target.value))} /></div>
            <div className="field"><label htmlFor="newcr">New credits this semester</label><input id="newcr" type="number" min={0} value={newCredits} onChange={(e) => setNewCredits(Math.max(0, Number(e.target.value)))} /></div>
          </div>
        </div>
        <div className="results" aria-live="polite">
          <h2>Your GPA</h2>
          <p className="result-big">{num(r.gpa)} <small>semester GPA</small></p>
          <table className="result-table"><tbody>
            <tr><td>Total grade points</td><td>{num(r.points, 1)}</td></tr>
            <tr><td>Total credits</td><td>{num(r.credits, 0)}</td></tr>
            <tr><td>Needed this semester for {num(target)} overall</td><td>{r.needed > scale ? `Not reachable (${num(r.needed)})` : num(r.needed)}</td></tr>
            <tr className="total"><td>Cumulative GPA if you earn {num(r.gpa)} now</td><td>{num(r.cum)}</td></tr>
          </tbody></table>
        </div>
      </div>
    </div>
  );
}
