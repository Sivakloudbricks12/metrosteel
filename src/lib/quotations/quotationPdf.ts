import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { Quotation } from "@/mock/quotations";
import { calcTotals, type QuotationExtras } from "./calcTotals";
import { THEME_COLORS } from "@/constants/theme";


const COMPANY = {
  name: "Metro Steels",
  tagline: "Precision Fabrication & Structural Solutions",
  address: "Hyderabad, Telangana, India",
  phone: "+91 98765 43210",
  email: "info@metrosteels.in",
  web: "www.metrosteels.in",
  gstin: "36AAAAA0000A1Z5",
};

export const fmtINR = (v: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(v);

/** Helvetica-safe amounts for jsPDF (no ₹ or special Unicode). */
export const fmtINRPdf = (v: number) => {
  const abs = Math.abs(Math.round(v));
  const n = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(abs);
  return v < 0 ? `- Rs. ${n}` : `Rs. ${n}`;
};

/** Strip characters that render incorrectly in jsPDF default fonts. */
const pdfText = (s: string) =>
  String(s)
    .replace(/\u20b9/g, "Rs. ")
    .replace(/\u2212|\u2013|\u2014/g, "-")
    .replace(/\u00b7/g, " | ")
    .replace(/[^\x09\x0A\x0D\x20-\x7E]/g, "");

const fmtDate = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
};

const esc = (val: unknown): string =>
  String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export function getQuotationExtras(quote: Quotation): QuotationExtras {
  return {
    labourCost: quote.labourCost ?? 0,
    miscCost: quote.miscCost ?? 0,
    transportCost: quote.transportCost ?? 0,
    globalDiscount: quote.globalDiscount ?? 0,
    gstRate: quote.gstRate ?? 18,
    labourGstRate: quote.labourGstRate ?? quote.gstRate ?? 18,
    transportGstRate: quote.transportGstRate ?? quote.gstRate ?? 18,
  };
};

type PdfViewModel = {
  quote: Quotation;
  t: ReturnType<typeof calcTotals>;
  extras: QuotationExtras;
};

function buildViewModel(quote: Quotation): PdfViewModel {
  const extras = getQuotationExtras(quote);
  const t = calcTotals(quote.items, extras);
  return { quote, t, extras };
}

function sheetScale(quote: Quotation): number {
  const rows = quote.items.length;
  const hasScope = Boolean(quote.description?.trim());
  let scale = 1;
  if (rows > 16) scale = 0.76;
  else if (rows > 12) scale = 0.84;
  else if (rows > 8) scale = 0.91;
  if (hasScope) scale -= 0.03;
  return Math.max(0.72, scale);
}

type MoneyFmt = (v: number) => string;

function summaryRows(
  vm: PdfViewModel,
  money: MoneyFmt = fmtINR,
): { label: string; value: string; accent?: boolean; discount?: boolean }[] {
  const { t, quote } = vm;
  const rows: { label: string; value: string; accent?: boolean; discount?: boolean }[] = [
    { label: "Material Cost", value: money(t.subTotal) },
  ];
  if (t.materialsGst > 0) {
    rows.push({ label: "GST from Materials", value: money(t.materialsGst) });
  }
  if (t.labourCost > 0) {
    rows.push({ label: "Labour Cost", value: money(t.labourCost) });
    rows.push({ label: `GST from Labour Cost (${quote.labourGstRate ?? quote.gstRate ?? 18}%)`, value: money(t.labourGst) });
  }
  if (t.transportCost > 0) {
    rows.push({ label: "Transportation Cost", value: money(t.transportCost) });
    rows.push({ label: `GST from Transportation Cost (${quote.transportGstRate ?? quote.gstRate ?? 18}%)`, value: money(t.transportGst) });
  }
  if (t.miscCost > 0) {
    const remarkStr = quote.remark ? ` (${quote.remark})` : "";
    rows.push({ label: `Miscellaneous Cost${remarkStr}`, value: money(t.miscCost) });
  }
  if (t.globalDiscount > 0) {
    rows.push({ label: "Misc / Global Discount", value: `- ${money(t.globalDiscount)}`, discount: true });
  }
  if (Math.abs(t.rounded) > 0) {
    rows.push({
      label: "Rounding adjustment",
      value: `${t.rounded > 0 ? "+" : ""}${money(t.rounded)}`,
    });
  }
  rows.push({ label: "Grand Total", value: money(t.grandTotal), accent: true });
  return rows;
}

export function buildQuotationHtml(quote: Quotation): string {
  const vm = buildViewModel(quote);
  const { quote: q } = vm;
  const scale = sheetScale(q);

  const itemRows = q.items
    .map(
      (item, i) => `
      <tr class="${i % 2 === 1 ? "alt" : ""}">
        <td class="num">${i + 1}</td>
        <td class="desc">${esc(item.description) || "—"}</td>
        <td class="r qty">${esc(item.qty)} <span class="muted">${esc(item.unit)}</span></td>
        <td class="r">${fmtINR(item.rate)}</td>
        <td class="r muted">${esc(item.discount)}%</td>
        <td class="r muted">${esc(item.taxRate)}%</td>
        <td class="r amt">${fmtINR(item.amount)}</td>
      </tr>`,
    )
    .join("");

  const summaryHtml = summaryRows(vm)
    .map((row) => {
      if (row.accent) {
        return `<div class="sum-row grand"><span>${row.label}</span><span>${row.value}</span></div>`;
      }
      if (row.discount) {
        return `<div class="sum-row disc"><span>${row.label}</span><span>${row.value}</span></div>`;
      }
      return `<div class="sum-row"><span>${row.label}</span><span>${row.value}</span></div>`;
    })
    .join("");

  const contactBits = [q.contactPerson, q.contactEmail].filter(Boolean).map(esc);
  const scopeBlock = q.description
    ? `<div class="scope"><span class="scope-label">Scope of work</span><p>${esc(q.description)}</p></div>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <title>Quotation ${esc(q.id)} — ${esc(COMPANY.name)}</title>
  <style>
    @page { size: A4 portrait; margin: 12mm 14mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    @media print {
      html, body { width: 210mm; height: auto; min-height: 0; }
      * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
    body {
      font-family: "Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif;
      font-size: 9pt;
      line-height: 1.45;
      color: ${THEME_COLORS.textDark};
      background: ${THEME_COLORS.bgMuted};
    }
    .page {
      width: 210mm;
      margin: 0 auto;
      background: #fff;
      display: flex;
      flex-direction: column;
      height: auto;
      min-height: 0;
      transform: scale(${scale});
      transform-origin: top center;
    }
    .accent-bar { height: 3px; background: linear-gradient(90deg, ${THEME_COLORS.primary}, ${THEME_COLORS.primary}, ${THEME_COLORS.primary}); flex-shrink: 0; }

    /* ── Header ── */
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 14px 18px 12px;
      border-bottom: 1px solid ${THEME_COLORS.borderLight};
      flex-shrink: 0;
    }
    .brand-name {
      font-size: 20pt;
      font-weight: 700;
      letter-spacing: -0.03em;
      color: ${THEME_COLORS.textDarkest};
      line-height: 1.1;
    }
    .brand-name em { font-style: normal; color: ${THEME_COLORS.primary}; font-weight: 800; }
    .brand-tag {
      font-size: 7pt;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: ${THEME_COLORS.textMuted};
      margin-top: 4px;
      font-weight: 600;
    }
    .brand-meta {
      margin-top: 8px;
      font-size: 7.5pt;
      color: ${THEME_COLORS.textMuted};
      line-height: 1.55;
    }
    .brand-meta strong { color: ${THEME_COLORS.textDark}; font-weight: 600; }
    .doc-side { text-align: right; min-width: 148px; }
    .doc-type {
      font-size: 7pt;
      font-weight: 700;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: ${THEME_COLORS.primary};
    }
    .doc-id {
      font-size: 11pt;
      font-weight: 700;
      color: ${THEME_COLORS.textDarkest};
      margin-top: 2px;
      font-variant-numeric: tabular-nums;
    }
    .doc-meta {
      margin-top: 8px;
      font-size: 7.5pt;
      color: ${THEME_COLORS.textMuted};
    }
    .doc-meta div { display: flex; justify-content: flex-end; gap: 10px; margin-top: 2px; }
    .doc-meta span:first-child { color: ${THEME_COLORS.textLight}; min-width: 52px; text-align: right; }
    .doc-meta span:last-child { font-weight: 600; color: ${THEME_COLORS.textDark}; }
    /* ── Parties ── */
    .parties {
      display: grid;
      grid-template-columns: 1.4fr 1fr;
      gap: 14px;
      padding: 12px 18px;
      background: ${THEME_COLORS.bgLight};
      border-bottom: 1px solid ${THEME_COLORS.borderLight};
      flex-shrink: 0;
    }
    .party-label {
      font-size: 6.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      color: ${THEME_COLORS.textLight};
      margin-bottom: 4px;
    }
    .party-name { font-size: 11pt; font-weight: 700; color: ${THEME_COLORS.textDarkest}; }
    .party-sub { font-size: 8pt; color: ${THEME_COLORS.textMuted}; margin-top: 3px; }
    .ref-grid { display: grid; gap: 6px; }
    .ref-item {
      display: flex;
      justify-content: space-between;
      font-size: 7.5pt;
      padding: 4px 0;
      border-bottom: 1px dashed ${THEME_COLORS.borderLight};
    }
    .ref-item:last-child { border-bottom: none; }
    .ref-item span:first-child { color: ${THEME_COLORS.textLight}; }
    .ref-item span:last-child { font-weight: 600; color: ${THEME_COLORS.textDark}; text-align: right; max-width: 58%; }

    .content { padding: 10px 18px 0; flex: 0 0 auto; }
    .items-section { flex: 0 0 auto; }
    .scope {
      background: ${THEME_COLORS.bgLight};
      border: 1px solid ${THEME_COLORS.borderLight};
      border-radius: 6px;
      padding: 8px 10px;
      margin-bottom: 10px;
      font-size: 8pt;
      color: ${THEME_COLORS.textDark};
    }
    .scope-label {
      font-size: 6.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: ${THEME_COLORS.textMuted};
      display: block;
      margin-bottom: 4px;
    }
    .scope p { line-height: 1.45; }

    .table-title {
      font-size: 7pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: ${THEME_COLORS.textMuted};
      margin-bottom: 6px;
    }
    table.items {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
      font-size: 8pt;
    }
    table.items thead th {
      background: ${THEME_COLORS.bgMuted};
      color: ${THEME_COLORS.textMuted};
      font-size: 6.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      padding: 7px 6px;
      border-bottom: 2px solid ${THEME_COLORS.borderMuted};
      text-align: left;
    }
    table.items thead th.r { text-align: right; }
    table.items tbody td {
      padding: 6px 6px;
      border-bottom: 1px solid ${THEME_COLORS.bgMuted};
      vertical-align: top;
      color: ${THEME_COLORS.textDark};
    }
    table.items tbody tr.alt td { background: ${THEME_COLORS.bgLight}; }
    table.items .num { width: 22px; color: ${THEME_COLORS.textLight}; font-size: 7pt; font-weight: 600; }
    table.items .desc { font-weight: 500; word-break: break-word; }
    table.items .r { text-align: right; white-space: nowrap; }
    table.items .amt { font-weight: 700; color: ${THEME_COLORS.textDarkest}; }
    .muted { color: ${THEME_COLORS.textLight}; font-weight: 400; font-size: 7pt; }

    .bottom {
      margin-top: 0;
      padding: 14px 18px 10px;
      display: grid;
      grid-template-columns: 1fr 200px;
      gap: 16px;
      align-items: start;
      flex: 0 0 auto;
    }
    .terms-grid { display: grid; gap: 8px; }
    .term-box {
      border: 1px solid ${THEME_COLORS.borderLight};
      border-radius: 6px;
      padding: 8px 10px;
      background: #fff;
    }
    .term-box .tl {
      font-size: 6.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: ${THEME_COLORS.textLight};
      margin-bottom: 3px;
    }
    .term-box .tv { font-size: 7.5pt; color: ${THEME_COLORS.textDark}; line-height: 1.4; }

    .summary {
      border: 1px solid ${THEME_COLORS.borderLight};
      border-radius: 8px;
      overflow: hidden;
      background: #fff;
    }
    .summary-hd {
      background: ${THEME_COLORS.textDarkest};
      color: #fff;
      font-size: 7pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      padding: 8px 12px;
    }
    .summary-body { padding: 6px 12px 10px; }
    .sum-row {
      display: flex;
      justify-content: space-between;
      font-size: 8pt;
      padding: 5px 0;
      border-bottom: 1px solid ${THEME_COLORS.bgMuted};
      color: ${THEME_COLORS.textMuted};
    }
    .sum-row span:last-child { font-weight: 600; color: ${THEME_COLORS.textDark}; font-variant-numeric: tabular-nums; }
    .sum-row.disc span:last-child { color: ${THEME_COLORS.danger}; }
    .sum-row.grand {
      border-bottom: none;
      border-top: 2px solid ${THEME_COLORS.primary};
      margin-top: 4px;
      padding-top: 8px;
      font-size: 9pt;
    }
    .sum-row.grand span:first-child { font-weight: 700; color: ${THEME_COLORS.textDarkest}; text-transform: uppercase; letter-spacing: 0.04em; }
    .sum-row.grand span:last-child { font-size: 13pt; font-weight: 800; color: ${THEME_COLORS.primary}; }

    .footer {
      flex: 0 0 auto;
      margin-top: 0;
      padding: 10px 18px;
      border-top: 1px solid ${THEME_COLORS.borderLight};
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 6.5pt;
      color: ${THEME_COLORS.textLight};
      background: ${THEME_COLORS.bgLight};
    }
    .footer strong { color: ${THEME_COLORS.textMuted}; font-weight: 600; }
    .footer .gst { color: ${THEME_COLORS.textMuted}; }
  </style>
</head>
<body>
  <div class="page">
    <div class="accent-bar"></div>
    <header class="header">
      <div class="brand">
        <div class="brand-name">Metro <em>Steels</em></div>
        <div class="brand-tag">${esc(COMPANY.tagline)}</div>
        <div class="brand-meta">
          ${esc(COMPANY.address)}<br/>
          <strong>Ph:</strong> ${esc(COMPANY.phone)} &nbsp;·&nbsp;
          <strong>Email:</strong> ${esc(COMPANY.email)}<br/>
          <strong>GSTIN:</strong> ${esc(COMPANY.gstin)} &nbsp;·&nbsp; ${esc(COMPANY.web)}
        </div>
      </div>
      <div class="doc-side">
        <div class="doc-type">Tax Quotation</div>
        <div class="doc-id">${esc(q.id)}</div>
        <div class="doc-meta">
          <div><span>Version</span><span>${esc(q.version)}.0</span></div>
          <div><span>Date</span><span>${esc(fmtDate(q.date))}</span></div>
          <div><span>Valid till</span><span>${esc(fmtDate(q.expiryDate))}</span></div>
          <div><span>Currency</span><span>${esc(q.currency || "INR")}</span></div>
        </div>
      </div>
    </header>

    <section class="parties">
      <div>
        <div class="party-label">Bill to</div>
        <div class="party-name">${esc(q.companyName) || "—"}</div>
        ${contactBits.length ? `<div class="party-sub">${contactBits.join(" · ")}</div>` : ""}
      </div>
      <div class="ref-grid">
        <div class="ref-item"><span>Lead / CRM ID</span><span>${esc(q.leadId) || "—"}</span></div>
        <div class="ref-item"><span>Project reference</span><span>${esc(q.projectReference) || "—"}</span></div>
        <div class="ref-item"><span>Prepared by</span><span>${esc(q.owner) || "—"}</span></div>
      </div>
    </section>

    <main class="content">
      ${scopeBlock}
      <div class="items-section">
        <div class="table-title">Line items</div>
        <table class="items">
          <colgroup>
            <col style="width:4%"/><col style="width:30%"/><col style="width:12%"/>
            <col style="width:14%"/><col style="width:8%"/><col style="width:8%"/><col style="width:16%"/>
          </colgroup>
          <thead>
            <tr>
              <th>#</th>
              <th>Description</th>
              <th class="r">Qty</th>
              <th class="r">Rate</th>
              <th class="r">Disc</th>
              <th class="r">GST</th>
              <th class="r">Amount</th>
            </tr>
          </thead>
          <tbody>${itemRows}</tbody>
        </table>
      </div>
    </main>

    <div class="bottom">
      <div class="terms-grid">
        <div class="term-box">
          <div class="tl">Payment terms</div>
          <div class="tv">${esc(q.paymentTerms) || "As mutually agreed"}</div>
        </div>
        ${q.notes?.trim() ? `<div class="term-box"><div class="tl">Notes</div><div class="tv">${esc(q.notes)}</div></div>` : ""}
        <div class="term-box">
          <div class="tl">Declaration</div>
          <div class="tv">This is a computer-generated quotation and does not require a physical signature. Prices are valid until the date mentioned above.</div>
        </div>
      </div>
      <div class="summary">
        <div class="summary-hd">Amount summary</div>
        <div class="summary-body">${summaryHtml}</div>
      </div>
    </div>

    <footer class="footer">
      <span>Thank you for your business.</span>
      <span><strong>${esc(COMPANY.name)}</strong> <span class="gst">· GSTIN ${esc(COMPANY.gstin)}</span></span>
    </footer>
  </div>
</body>
</html>`;
}

/** Open quotation HTML in a new tab (reliable preview / print). */
export function printQuotation(quote: Quotation, options?: { autoPrint?: boolean }): void {
  const html = buildQuotationHtml(quote);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const win = window.open(url, "_blank", "noopener,noreferrer,width=920,height=1000");
  if (!win) {
    URL.revokeObjectURL(url);
    alert("Preview blocked: please allow popups for this site, then try again.");
    return;
  }

  const revoke = () => URL.revokeObjectURL(url);
  if (options?.autoPrint !== false) {
    const tryPrint = () => {
      try {
        win.focus();
        win.print();
      } catch {
        /* user can print manually */
      }
    };
    win.addEventListener("load", () => setTimeout(tryPrint, 400), { once: true });
    setTimeout(tryPrint, 1200);
  }
  setTimeout(revoke, 120_000);
}

/** Programmatic A4 PDF for ZIP export — matches print template styling. */
export function generateQuotationPdfBlob(quote: Quotation): Blob {
  const vm = buildViewModel(quote);
  const { quote: q } = vm;
  const rowCount = q.items.length;

  let fontSize = 8;
  if (rowCount > 14) fontSize = 6.5;
  else if (rowCount > 10) fontSize = 7;

  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
  const margin = 14;
  const pageW = 210;
  const contentW = pageW - 2 * margin;

  // Accent bar
  doc.setFillColor(234, 88, 12);
  doc.rect(0, 0, pageW, 1.5, "F");

  // Header — light professional layout
  let y = 10;
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("Metro Steels", margin, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text(COMPANY.tagline.toUpperCase(), margin, y + 5);
  doc.setFontSize(7);
  doc.setTextColor(71, 85, 105);
  doc.text(`${COMPANY.address}  |  ${COMPANY.phone}  |  ${COMPANY.email}`, margin, y + 9);
  doc.text(`GSTIN: ${COMPANY.gstin}`, margin, y + 13);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(234, 88, 12);
  doc.text("TAX QUOTATION", pageW - margin, y, { align: "right" });
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);
  doc.text(pdfText(q.id), pageW - margin, y + 5, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(71, 85, 105);
  doc.text(`Date: ${fmtDate(q.date)}  |  Valid: ${fmtDate(q.expiryDate)}`, pageW - margin, y + 10, {
    align: "right",
  });

  y = 28;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageW - margin, y);
  y += 6;

  // Bill to + refs
  doc.setFillColor(250, 250, 250);
  doc.rect(margin, y, contentW, 22, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6);
  doc.setTextColor(148, 163, 184);
  doc.text("BILL TO", margin + 3, y + 5);
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(pdfText(q.companyName || "-"), margin + 3, y + 11);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  const contact = pdfText([q.contactPerson, q.contactEmail].filter(Boolean).join(" | "));
  if (contact) doc.text(contact, margin + 3, y + 16);

  const refX = margin + contentW * 0.55;
  doc.setFontSize(7);
  const refs: [string, string][] = [
    ["Lead / CRM", q.leadId || "-"],
    ["Project ref.", q.projectReference || "-"],
    ["Prepared by", q.owner || "-"],
  ];
  let ry = y + 5;
  refs.forEach(([label, val]) => {
    doc.setTextColor(148, 163, 184);
    doc.text(label, refX, ry);
    doc.setTextColor(30, 41, 59);
    doc.text(pdfText(val), pageW - margin, ry, { align: "right" });
    ry += 5;
  });

  y += 26;
  if (q.description?.trim()) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(7);
    doc.setTextColor(51, 65, 85);
    const scopeLines = doc.splitTextToSize(pdfText(q.description), contentW - 6);
    doc.text(scopeLines.slice(0, 3), margin + 3, y + 4);
    y += scopeLines.slice(0, 3).length * 3.5 + 6;
    doc.setFont("helvetica", "normal");
  }

  const tableBody = q.items.map((item, i) => [
    String(i + 1),
    pdfText(item.description || "-"),
    pdfText(`${item.qty} ${item.unit}`),
    fmtINRPdf(item.rate),
    `${item.discount}%`,
    `${item.taxRate}%`,
    fmtINRPdf(item.amount),
  ]);

  autoTable(doc, {
    startY: y,
    head: [["#", "Description", "Qty", "Rate", "Disc", "GST", "Amount"]],
    body: tableBody,
    theme: "plain",
    margin: { left: margin, right: margin },
    styles: {
      fontSize,
      cellPadding: 1.8,
      overflow: "linebreak",
      lineColor: [241, 245, 249],
      lineWidth: 0.1,
      textColor: [30, 41, 59],
    },
    headStyles: {
      fillColor: [241, 245, 249],
      textColor: [71, 85, 105],
      fontStyle: "bold",
      fontSize: fontSize - 0.5,
    },
    alternateRowStyles: { fillColor: [250, 250, 250] },
    columnStyles: {
      0: { cellWidth: 8, halign: "center" },
      1: { cellWidth: 58 },
      2: { cellWidth: 22, halign: "right" },
      3: { cellWidth: 26, halign: "right" },
      4: { cellWidth: 14, halign: "right" },
      5: { cellWidth: 14, halign: "right" },
      6: { cellWidth: 28, halign: "right", fontStyle: "bold" },
    },
    showHead: "everyPage",
    pageBreak: "avoid",
    rowPageBreak: "avoid",
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let finalY = (doc as any).lastAutoTable?.finalY ?? y + 30;
  if (finalY > 235) finalY = 235;

  // Summary box (right)
  const boxW = 72;
  const boxX = pageW - margin - boxW;
  const boxY = finalY + 4;
  const summary = summaryRows(vm, fmtINRPdf);
  const boxH = 8 + summary.length * 5.5 + 4;

  doc.setFillColor(15, 23, 42);
  doc.rect(boxX, boxY, boxW, 7, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(6);
  doc.setFont("helvetica", "bold");
  doc.text("AMOUNT SUMMARY", boxX + 3, boxY + 4.5);

  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(255, 255, 255);
  doc.rect(boxX, boxY + 7, boxW, boxH, "FD");

  let sy = boxY + 12;
  doc.setFont("helvetica", "normal");
  summary.forEach((row) => {
    if (row.accent) {
      doc.setDrawColor(234, 88, 12);
      doc.line(boxX + 2, sy - 2, boxX + boxW - 2, sy - 2);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(15, 23, 42);
      doc.text(pdfText(row.label), boxX + 3, sy + 2);
      doc.setTextColor(234, 88, 12);
      doc.setFontSize(11);
      doc.text(pdfText(row.value), boxX + boxW - 3, sy + 2, { align: "right" });
      sy += 8;
      return;
    }
    doc.setFontSize(7);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 116, 139);
    doc.text(pdfText(row.label), boxX + 3, sy);
    doc.setTextColor(row.discount ? 220 : 30, row.discount ? 38 : 41, row.discount ? 38 : 59);
    doc.text(pdfText(row.value), boxX + boxW - 3, sy, { align: "right" });
    sy += 5;
  });

  // Payment terms (left)
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "bold");
  doc.text("PAYMENT TERMS", margin, boxY + 4);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(51, 65, 85);
  const payLines = doc.splitTextToSize(
    pdfText(q.paymentTerms || "As mutually agreed"),
    contentW - boxW - 10,
  );
  doc.text(payLines.slice(0, 4), margin, boxY + 9);

  // Footer
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, 287, pageW - margin, 287);
  doc.setFontSize(6);
  doc.setTextColor(148, 163, 184);
  doc.text("Thank you for your business.", margin, 291);
  doc.text(pdfText(`${COMPANY.name} | GSTIN ${COMPANY.gstin}`), pageW - margin, 291, { align: "right" });

  return doc.output("blob");
}

export function sanitizeFilename(id: string): string {
  return id.replace(/[^\w.-]+/g, "_");
}
