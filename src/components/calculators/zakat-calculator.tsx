"use client";
import { useMemo, useState } from "react";
import { usd } from "@/lib/format";

export default function ZakatCalculator() {
  const [cash, setCash] = useState(8000);
  const [gold, setGold] = useState(3000);
  const [silver, setSilver] = useState(0);
  const [stock, setStock] = useState(0);
  const [invest, setInvest] = useState(0);
  const [owed, setOwed] = useState(500);
  const [debts, setDebts] = useState(500);
  const [goldPrice, setGoldPrice] = useState(115);
  const [silverPrice, setSilverPrice] = useState(1.33);
  const [basis, setBasis] = useState<"gold" | "silver">("gold");
  const [hawl, setHawl] = useState(true);
  const [persons, setPersons] = useState(4);
  const [fitranaAmt, setFitranaAmt] = useState(12);
  const [msg, setMsg] = useState("");

  const r = useMemo(() => {
    const total = cash + gold + silver + stock + invest + owed - debts;
    const nisabGold = 85 * goldPrice;
    const nisabSilver = 595 * silverPrice;
    const nisab = basis === "gold" ? nisabGold : nisabSilver;
    const due = total >= nisab && hawl;
    const zakat = due ? total * 0.025 : 0;
    return { total, nisabGold, nisabSilver, nisab, due, zakat, fitrana: persons * fitranaAmt };
  }, [cash, gold, silver, stock, invest, owed, debts, goldPrice, silverPrice, basis, hawl, persons, fitranaAmt]);

  async function downloadPdf() {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF();
    let y = 20;
    doc.setFontSize(16); doc.text("Zakat Calculation Record", 20, y); y += 10;
    doc.setFontSize(11);
    doc.text(`Date: ${new Date().toISOString().slice(0, 10)}`, 20, y); y += 7;
    doc.text(`Zakatable wealth: ${usd(r.total)}`, 20, y); y += 7;
    doc.text(`Nisab (${basis}): ${usd(r.nisab)}`, 20, y); y += 7;
    doc.text(`Zakat due (2.5%): ${usd(r.zakat)}`, 20, y); y += 7;
    doc.text(`Fitrana (${persons} persons): ${usd(r.fitrana)}`, 20, y); y += 10;
    doc.setFontSize(9);
    doc.text("Calculation aid, not a fatwa — consult a qualified scholar.", 20, y);
    doc.save("zakat-record.pdf");
    setMsg("PDF record downloaded — generated in your browser, nothing was uploaded.");
  }

  const moneyField = (id: string, label: string, v: number, set: (n: number) => void) => (
    <div className="field"><label htmlFor={id}>{label}</label><input id={id} type="number" min={0} value={v} onChange={(e) => set(Math.max(0, Number(e.target.value)))} /></div>
  );

  return (
    <div className="calculator">
      <div className="calc-grid">
        <div>
          <h3>Your assets (USD)</h3>
          {moneyField("cash", "Cash & savings", cash, setCash)}
          {moneyField("gold", "Gold (value)", gold, setGold)}
          {moneyField("silver", "Silver (value)", silver, setSilver)}
          {moneyField("stock", "Business stock", stock, setStock)}
          {moneyField("invest", "Investments / shares", invest, setInvest)}
          {moneyField("owed", "Money owed to you", owed, setOwed)}
          {moneyField("debts", "Debts due now (subtracted)", debts, setDebts)}
          <h3>Nisab</h3>
          <div className="field-row">
            <div className="field"><label htmlFor="gp">Gold price / gram (USD)</label><input id="gp" type="number" min={0} value={goldPrice} onChange={(e) => setGoldPrice(Math.max(0, Number(e.target.value)))} /></div>
            <div className="field"><label htmlFor="sp">Silver price / gram (USD)</label><input id="sp" type="number" min={0} step="0.01" value={silverPrice} onChange={(e) => setSilverPrice(Math.max(0, Number(e.target.value)))} /></div>
          </div>
          <p className="meta-line">Default prices as of 26 November 2026 — gold $115/g, silver $1.33/g. Metal prices move daily, so check the current price and update the fields before calculating.</p>
          <div className="field"><label htmlFor="basis">Nisab basis</label><select id="basis" value={basis} onChange={(e) => setBasis(e.target.value as "gold" | "silver")}><option value="gold">Gold — 85 g</option><option value="silver">Silver — 595 g</option></select></div>
          <div className="field"><label><input type="checkbox" checked={hawl} onChange={(e) => setHawl(e.target.checked)} /> A full lunar year (hawl) has passed</label></div>
          <h3>Fitrana (Zakat al-Fitr)</h3>
          <div className="field-row">
            <div className="field"><label htmlFor="persons">People in household</label><input id="persons" type="number" min={1} value={persons} onChange={(e) => setPersons(Math.max(1, Number(e.target.value)))} /></div>
            <div className="field"><label htmlFor="fitamt">Fitrana per person (USD)</label><input id="fitamt" type="number" min={0} value={fitranaAmt} onChange={(e) => setFitranaAmt(Math.max(0, Number(e.target.value)))} /></div>
          </div>
        </div>
        <div className="results" aria-live="polite">
          <h2>Your Zakat</h2>
          <p className="result-big">{r.due ? usd(r.zakat) : "$0.00"} <small>Zakat due</small></p>
          <table className="result-table"><tbody>
            <tr><td>Zakatable wealth</td><td>{usd(r.total)}</td></tr>
            <tr><td>Nisab (gold, 85 g)</td><td>{usd(r.nisabGold)}</td></tr>
            <tr><td>Nisab (silver, 595 g)</td><td>{usd(r.nisabSilver)}</td></tr>
            <tr><td>Nisab used ({basis})</td><td>{usd(r.nisab)}</td></tr>
            <tr><td>Above nisab &amp; hawl passed?</td><td>{r.due ? "Yes" : "No"}</td></tr>
            <tr><td>Fitrana ({persons} people)</td><td>{usd(r.fitrana)}</td></tr>
            <tr className="total"><td>Total to give (Zakat + Fitrana)</td><td>{usd(r.zakat + r.fitrana)}</td></tr>
          </tbody></table>
          {!r.due && <p className="meta-line">No Zakat is due on this figure — either wealth is below nisab or the lunar year has not passed. Fitrana is still due before Eid al-Fitr.</p>}
          <div style={{ marginTop: "1rem" }}>
            <button type="button" className="btn btn-primary" onClick={downloadPdf}>Download PDF record</button>
            {msg && <p className="meta-line" style={{ marginTop: ".5rem" }}>{msg}</p>}
          </div>
          <p className="meta-line">Calculation aid, not a fatwa — consult a qualified scholar.</p>
        </div>
      </div>
    </div>
  );
}
