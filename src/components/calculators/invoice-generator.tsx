"use client";
import { useMemo, useState } from "react";
import { usd } from "@/lib/format";

type Item = { desc: string; qty: number; price: number };

export default function InvoiceCalculator() {
  const [variant, setVariant] = useState<"US" | "UK">("US");
  const [business, setBusiness] = useState("Your Business Name");
  const [client, setClient] = useState("Client Name");
  const [invNo, setInvNo] = useState("INV-001");
  const [date, setDate] = useState("2026-11-25");
  const [dueDays, setDueDays] = useState(14);
  const [taxPct, setTaxPct] = useState(0);
  const [items, setItems] = useState<Item[]>([
    { desc: "Design work", qty: 10, price: 50 },
    { desc: "Website fixes", qty: 1, price: 150 },
  ]);
  const [msg, setMsg] = useState("");

  const r = useMemo(() => {
    const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
    const tax = subtotal * (taxPct / 100);
    return { subtotal, tax, total: subtotal + tax };
  }, [items, taxPct]);

  function updateItem(i: number, patch: Partial<Item>) {
    setItems(items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  }
  function addItem() { setItems([...items, { desc: "", qty: 1, price: 0 }]); }
  function removeItem(i: number) { setItems(items.filter((_, idx) => idx !== i)); }

  async function downloadPdf() {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF();
    let y = 20;
    doc.setFontSize(18); doc.text("INVOICE", 20, y); y += 10;
    doc.setFontSize(11);
    doc.text(`Invoice: ${invNo}`, 20, y); y += 7;
    doc.text(`Date: ${date}    Due in ${dueDays} days`, 20, y); y += 10;
    doc.text(`From: ${business}`, 20, y); y += 7;
    doc.text(`To: ${client}`, 20, y); y += 10;
    items.forEach((it) => { doc.text(`${it.desc} — ${it.qty} × ${usd(it.price)} = ${usd(it.qty * it.price)}`, 20, y); y += 7; });
    y += 4;
    doc.text(`Subtotal: ${usd(r.subtotal)}`, 20, y); y += 7;
    doc.text(`${variant === "UK" ? "VAT" : "Tax"} (${taxPct}%): ${usd(r.tax)}`, 20, y); y += 7;
    doc.setFontSize(13); doc.text(`Total due: ${usd(r.total)}`, 20, y);
    doc.save(`${invNo}.pdf`);
    setMsg("PDF downloaded — generated in your browser, nothing was uploaded.");
  }

  return (
    <div className="calculator">
      <div className="calc-grid">
        <div>
          <div className="field-row">
            <div className="field"><label htmlFor="variant">Variant</label><select id="variant" value={variant} onChange={(e) => setVariant(e.target.value as "US" | "UK")}><option value="US">United States</option><option value="UK">United Kingdom</option></select></div>
            <div className="field"><label htmlFor="invno">Invoice number</label><input id="invno" value={invNo} onChange={(e) => setInvNo(e.target.value)} /></div>
          </div>
          <div className="field-row">
            <div className="field"><label htmlFor="biz">Your business</label><input id="biz" value={business} onChange={(e) => setBusiness(e.target.value)} /></div>
            <div className="field"><label htmlFor="cli">Client</label><input id="cli" value={client} onChange={(e) => setClient(e.target.value)} /></div>
          </div>
          <div className="field-row">
            <div className="field"><label htmlFor="invdate">Date</label><input id="invdate" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
            <div className="field"><label htmlFor="due">Due in (days)</label><input id="due" type="number" min={0} value={dueDays} onChange={(e) => setDueDays(Math.max(0, Number(e.target.value)))} /></div>
          </div>
          <div className="field"><label htmlFor="tax">{variant === "UK" ? "VAT" : "Tax"} (%)</label><input id="tax" type="number" min={0} max={50} value={taxPct} onChange={(e) => setTaxPct(Math.max(0, Number(e.target.value)))} /></div>
          <h3>Items</h3>
          {items.map((it, i) => (
            <div className="gpa-row" key={i}>
              <input aria-label={`Item ${i + 1} description`} placeholder="Description" value={it.desc} onChange={(e) => updateItem(i, { desc: e.target.value })} />
              <input aria-label={`Item ${i + 1} quantity`} type="number" min={0} value={it.qty} onChange={(e) => updateItem(i, { qty: Math.max(0, Number(e.target.value)) })} />
              <input aria-label={`Item ${i + 1} price`} type="number" min={0} value={it.price} onChange={(e) => updateItem(i, { price: Math.max(0, Number(e.target.value)) })} />
              <button type="button" className="btn-danger" onClick={() => removeItem(i)}>Remove</button>
            </div>
          ))}
          <button type="button" className="btn btn-primary" onClick={addItem}>+ Add item</button>
        </div>
        <div>
          <div className="invoice-preview" aria-live="polite">
            <h3>INVOICE — {invNo}</h3>
            <p>{business} · {date} · Due in {dueDays} days</p>
            <p><strong>Bill to:</strong> {client}</p>
            <table className="invoice-table"><thead><tr><th>Description</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead><tbody>
              {items.map((it, i) => (<tr key={i}><td>{it.desc || "—"}</td><td>{it.qty}</td><td>{usd(it.price)}</td><td>{usd(it.qty * it.price)}</td></tr>))}
            </tbody></table>
            <p>Subtotal: {usd(r.subtotal)}<br />{variant === "UK" ? "VAT" : "Tax"} ({taxPct}%): {usd(r.tax)}<br /><strong>Total due: {usd(r.total)}</strong></p>
          </div>
          <div style={{ marginTop: "1rem" }}>
            <button type="button" className="btn btn-primary" onClick={downloadPdf}>Download PDF</button>
            {msg && <p className="meta-line" style={{ marginTop: ".5rem" }}>{msg}</p>}
            <p className="meta-line">PDF is generated in your browser. Nothing is uploaded.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
