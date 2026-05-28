import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { Invoice } from "@/mock/invoices";
import { normalizeInvoiceItems } from "@/mock/invoices";

const COMPANY = {
  name: "Metro Fabrication Pvt. Ltd.",
  tagline: "Precision Fabrication & Structural Solutions",
  address:
    "48-11/3-6, Industrial Estate, Balanagar, Hyderabad, Telangana, India — 500037",
  cin: "U28999TS2018PTC123456",
  gstin: "36AABCM1234D1ZK",
  pan: "AABCM1234D",
  email: "billing@metrofab.in",
  web: "www.metrofab.in",
  phone: "+91 40 2987 6500",
  bank: {
    accountName: "Metro Fabrication Pvt. Ltd.",
    bank: "HDFC Bank",
    accountNo: "50200012345678",
    ifsc: "HDFC0001234",
    branch: "Balanagar, Hyderabad",
  },
};

export const fmtINR = (v: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(v);

export const fmtINRPdf = (v: number) => {
  const abs = Math.abs(Math.round(v));
  const n = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(abs);
  return v < 0 ? `- Rs. ${n}` : `Rs. ${n}`;
};

const pdfText = (s: string) =>
  String(s)
    .replace(/\u20b9/g, "Rs. ")
    .replace(/\u2212|\u2013|\u2014/g, "-")
    .replace(/[^\x09\x0A\x0D\x20-\x7E]/g, "");

const esc = (val: unknown): string =>
  String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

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

function amountInWords(n: number): string {
  const num = Math.round(n);
  if (num === 0) return "Zero Rupees Only";
  const ones = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen",
  ];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const two = (x: number) => {
    if (x < 20) return ones[x];
    return `${tens[Math.floor(x / 10)]}${x % 10 ? ` ${ones[x % 10]}` : ""}`.trim();
  };
  const three = (x: number) => {
    if (x < 100) return two(x);
    return `${ones[Math.floor(x / 100)]} Hundred${x % 100 ? ` ${two(x % 100)}` : ""}`.trim();
  };
  let words = "";
  let rupees = num;
  if (rupees >= 1_00_00_000) { words += `${three(Math.floor(rupees / 1_00_00_000))} Crore `; rupees %= 1_00_00_000; }
  if (rupees >= 1_00_000) { words += `${three(Math.floor(rupees / 1_00_000))} Lakh `; rupees %= 1_00_000; }
  if (rupees >= 1000) { words += `${three(Math.floor(rupees / 1000))} Thousand `; rupees %= 1000; }
  if (rupees > 0) words += three(rupees);
  return `${words.trim()} Rupees Only`;
}

function prepare(inv: Invoice): Invoice {
  const items = normalizeInvoiceItems(inv.items?.length ? inv.items : []);
  return { ...inv, items };
}

// ─── HTML invoice ─────────────────────────────────────────────────────────────
export function buildInvoiceHtml(inv: Invoice): string {
  const invoice = prepare(inv);
  const items = invoice.items;

  const labour = invoice.labourCost ?? 0;
  const transport = invoice.transportCost ?? 0;
  const misc = invoice.miscCost ?? 0;
  const discount = invoice.globalDiscount ?? 0;
  const gstRate = invoice.gstRate ?? 18;
  const extraBase = labour + transport + misc;
  const extraGst = Math.round(extraBase * (gstRate / 100));
  const balance = Math.max(0, invoice.amount - invoice.paidAmount);

  const itemRows = items
    .map(
      (item, i) => `
      <tr class="${i % 2 === 1 ? "alt" : ""}">
        <td class="c">${i + 1}</td>
        <td class="desc">${esc(item.description)}</td>
        <td class="c">${esc(item.sac)}</td>
        <td class="r">${item.qty}</td>
        <td class="c">${esc(item.unit)}</td>
        <td class="r">${fmtINR(item.unitPrice)}</td>
        <td class="c">${item.gstRate ?? 0}%</td>
        <td class="r amt">${fmtINR(item.amount)}</td>
      </tr>`,
    )
    .join("");

  // Extra cost rows — only render if > 0
  const extraRows = [
    labour > 0 ? `<div class="row"><span>Labour Cost</span><span>${fmtINR(labour)}</span></div>` : "",
    transport > 0 ? `<div class="row"><span>Transport Cost</span><span>${fmtINR(transport)}</span></div>` : "",
    misc > 0 ? `<div class="row"><span>Miscellaneous</span><span>${fmtINR(misc)}</span></div>` : "",
    discount > 0 ? `<div class="row disc"><span>Discount</span><span>- ${fmtINR(discount)}</span></div>` : "",
    extraBase > 0 ? `<div class="row"><span>GST on Extra (${gstRate}%)</span><span>${fmtINR(extraGst)}</span></div>` : "",
  ].join("");

  const watermark = `
    <div class="wm" aria-hidden="true">
      <div class="wm-logo">M</div>
      <div class="wm-text">METRO FABRICATION</div>
    </div>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <title>Tax Invoice ${esc(invoice.id)}</title>
  <style>
    @page { size: A4 portrait; margin: 10mm 12mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    @media print {
      html, body { width: 210mm; height: auto; }
      * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
    body {
      font-family: "Segoe UI", system-ui, Arial, sans-serif;
      font-size: 8.5pt;
      color: #1e293b;
      background: #e2e8f0;
    }
    .page {
      width: 210mm;
      margin: 0 auto;
      background: #fff;
      position: relative;
      overflow: hidden;
    }
    .top-bar {
      height: 14px;
      background: linear-gradient(90deg, #0284c7 0%, #0ea5e9 55%, #38bdf8 100%);
      position: relative;
    }
    .top-bar::after {
      content: "";
      position: absolute;
      right: 0; top: 0;
      border-style: solid;
      border-width: 0 0 14px 28px;
      border-color: transparent transparent #fff transparent;
    }
    .wm {
      position: absolute;
      inset: 28% 8% auto;
      text-align: center;
      opacity: 0.06;
      pointer-events: none;
      z-index: 0;
    }
    .wm-logo  { font-size: 120pt; font-weight: 900; color: #0ea5e9; line-height: 1; }
    .wm-text  { font-size: 22pt; font-weight: 800; letter-spacing: 0.2em; color: #0284c7; }
    .inner    { position: relative; z-index: 1; padding: 0 16px 12px; }
    .head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 12px 0 8px;
      border-bottom: 2px solid #0ea5e9;
    }
    .logo-wrap { display: flex; gap: 10px; align-items: center; }
    .logo-box {
      width: 48px; height: 48px; border-radius: 8px;
      background: linear-gradient(135deg, #0284c7, #0ea5e9);
      color: #fff; font-size: 26pt; font-weight: 900;
      display: flex; align-items: center; justify-content: center;
    }
    .brand h1 { font-size: 14pt; font-weight: 800; color: #0284c7; letter-spacing: 0.02em; }
    .brand p  { font-size: 7pt; color: #64748b; margin-top: 2px; }
    .tax-title {
      text-align: center; font-size: 13pt; font-weight: 800;
      letter-spacing: 0.15em; color: #0f172a; margin-top: 10px;
    }
    .addr-grid {
      display: grid; grid-template-columns: 1fr 1fr;
      border: 1px solid #1e293b; margin-top: 10px; font-size: 7.5pt;
    }
    .addr-grid > div { padding: 8px 10px; vertical-align: top; }
    .addr-grid > div:first-child { border-right: 1px solid #1e293b; }
    .addr-label {
      font-weight: 800; font-size: 7pt; text-transform: uppercase;
      margin-bottom: 6px; color: #0f172a;
    }
    .meta-table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 7.5pt; }
    .meta-table td { border: 1px solid #cbd5e1; padding: 4px 8px; }
    .meta-table td:first-child { background: #f1f5f9; font-weight: 600; width: 38%; color: #475569; }
    .section-title {
      font-size: 7pt; font-weight: 800; text-transform: uppercase;
      letter-spacing: 0.1em; margin: 12px 0 6px; color: #334155;
    }
    table.lines { width: 100%; border-collapse: collapse; font-size: 7.5pt; }
    table.lines th {
      background: #e2e8f0; border: 1px solid #94a3b8;
      padding: 5px 4px; font-size: 6.5pt; text-transform: uppercase;
    }
    table.lines td { border: 1px solid #cbd5e1; padding: 4px 5px; }
    table.lines tr.alt td { background: #f8fafc; }
    .c { text-align: center; }
    .r { text-align: right; }
    .desc { text-align: left; }
    .amt { font-weight: 700; }

    /* ── Summary box ── */
    .totals-note {
      margin-top: 8px; font-size: 7.5pt; line-height: 1.5;
      padding: 8px; border: 1px dashed #cbd5e1; background: #f8fafc;
    }
    .sum-wrap { display: flex; justify-content: flex-end; margin-top: 8px; }
    .sum-box  { width: 260px; border: 1px solid #0ea5e9; font-size: 7.5pt; }
    .sum-box .row {
      display: flex; justify-content: space-between;
      padding: 4px 10px; border-bottom: 1px solid #e2e8f0;
    }
    .sum-box .row.sub   { color: #475569; }
    .sum-box .row.disc  { color: #dc2626; }
    .sum-box .row.gst   { color: #0369a1; }
    .sum-box .row.grand {
      background: #0ea5e9; color: #fff;
      font-weight: 800; font-size: 9pt; padding: 6px 10px;
    }
    .sum-box .row.paid  { background: #f0fdf4; color: #166534; }
    .sum-box .row.bal   { background: #fff7ed; color: #9a3412; font-weight: 700; }
    .sum-box .sep {
      height: 1px; background: #0ea5e9; margin: 0;
    }

    .bank { margin-top: 12px; font-size: 7pt; line-height: 1.55; }
    .bank strong { color: #0f172a; }
    .terms { margin-top: 8px; font-size: 6.5pt; color: #475569; line-height: 1.45; }
    .sign  { margin-top: 16px; font-size: 7.5pt; }
    .sign .note { font-size: 6.5pt; font-style: italic; color: #64748b; margin-top: 4px; }
    .footer {
      margin-top: 14px; padding-top: 8px; border-top: 1px solid #cbd5e1;
      text-align: center; font-size: 6.5pt; color: #64748b;
    }
    .footer-bar { height: 8px; background: linear-gradient(90deg, #0284c7, #0ea5e9); margin-top: 8px; }
  </style>
</head>
<body>
  <div class="page">
    <div class="top-bar"></div>
    ${watermark}
    <div class="inner">

      <div class="head">
        <div class="logo-wrap">
          <div class="logo-box">M</div>
          <div class="brand">
            <h1>METRO FABRICATION</h1>
            <p>${esc(COMPANY.tagline)}</p>
          </div>
        </div>
      </div>

      <div class="tax-title">TAX INVOICE</div>

      <div class="addr-grid">
        <div>
          <div class="addr-label">Service Provider</div>
          <strong>${esc(COMPANY.name)}</strong><br/>
          ${esc(COMPANY.address)}<br/><br/>
          <strong>CIN:</strong> ${esc(COMPANY.cin)}<br/>
          <strong>GSTIN:</strong> ${esc(COMPANY.gstin)}<br/>
          <strong>PAN:</strong> ${esc(COMPANY.pan)}<br/>
          <strong>Email:</strong> ${esc(COMPANY.email)}<br/>
          <strong>Web:</strong> ${esc(COMPANY.web)}<br/>
          <strong>Ph:</strong> ${esc(COMPANY.phone)}
        </div>
        <div>
          <div class="addr-label">Bill To</div>
          <strong>${esc(invoice.companyName)}</strong><br/>
          ${esc(invoice.billToAddress)}<br/><br/>
          <strong>GSTIN:</strong> ${esc(invoice.clientGstin || "N/A")}<br/>
          <strong>Contact:</strong> ${esc(invoice.contactPerson)} — ${esc(invoice.contactPhone)}<br/>
          <strong>Project:</strong> ${esc(invoice.projectReference)}
        </div>
      </div>

      <table class="meta-table">
        <tr><td>Invoice Number</td><td>${esc(invoice.id)}</td></tr>
        <tr><td>Invoice Date</td><td>${esc(fmtDate(invoice.date))}</td></tr>
        <tr><td>Billing Period</td><td>${esc(invoice.billingPeriod)}</td></tr>
        <tr><td>Place of Supply</td><td>${esc(invoice.placeOfSupply)}</td></tr>
        <tr><td>Payment Terms</td><td>${esc(invoice.paymentTerms)}</td></tr>
        <tr><td>Due Date</td><td>${esc(fmtDate(invoice.dueDate))}</td></tr>
        <tr><td>Currency</td><td>INR (Indian Rupee)</td></tr>
        <tr><td>Reverse Charge</td><td>No</td></tr>
      </table>

      <div class="section-title">Description of Supply / Services</div>
      <table class="lines">
        <thead>
          <tr>
            <th>Line</th>
            <th>Description</th>
            <th>SAC</th>
            <th>Qty</th>
            <th>Unit</th>
            <th>Unit Price (₹)</th>
            <th>GST %</th>
            <th>Amount (₹)</th>
          </tr>
        </thead>
        <tbody>${itemRows}</tbody>
      </table>

      <div class="totals-note">
        <strong>Total Invoice Value (in words):</strong> ${esc(amountInWords(invoice.amount))}<br/>
        <strong>Material Taxable Value:</strong> ${fmtINR(invoice.taxableAmount)} &nbsp;|&nbsp;
        <strong>GST on Materials:</strong> ${fmtINR(invoice.taxAmount - extraGst)}
        ${extraBase > 0 ? `&nbsp;|&nbsp; <strong>GST on Extra Costs:</strong> ${fmtINR(extraGst)}` : ""}
      </div>

      <!-- ── Summary box — fully populated ── -->
      <div class="sum-wrap">
        <div class="sum-box">
          <div class="row sub"><span>Materials (Taxable)</span><span>${fmtINR(invoice.taxableAmount)}</span></div>
          ${labour > 0 ? `<div class="row sub"><span>Labour Cost</span><span>${fmtINR(labour)}</span></div>` : ""}
          ${transport > 0 ? `<div class="row sub"><span>Transport Cost</span><span>${fmtINR(transport)}</span></div>` : ""}
          ${misc > 0 ? `<div class="row sub"><span>Miscellaneous</span><span>${fmtINR(misc)}</span></div>` : ""}
          ${discount > 0 ? `<div class="row disc"><span>Discount</span><span>- ${fmtINR(discount)}</span></div>` : ""}
          <div class="row gst"><span>GST (Total)</span><span>${fmtINR(invoice.taxAmount)}</span></div>
          <div class="sep"></div>
          <div class="row grand"><span>Grand Total</span><span>${fmtINR(invoice.amount)}</span></div>
          <div class="row paid"><span>Amount Received</span><span>${fmtINR(invoice.paidAmount)}</span></div>
          <div class="row bal"><span>Balance Due</span><span>${fmtINR(balance)}</span></div>
        </div>
      </div>

      <div class="bank">
        <div class="addr-label">Remittance Details</div>
        <strong>Account Name:</strong> ${esc(COMPANY.bank.accountName)}<br/>
        <strong>Bank:</strong> ${esc(COMPANY.bank.bank)} &nbsp;|&nbsp;
        <strong>A/C No:</strong> ${esc(COMPANY.bank.accountNo)}<br/>
        <strong>IFSC:</strong> ${esc(COMPANY.bank.ifsc)} &nbsp;|&nbsp;
        <strong>Branch:</strong> ${esc(COMPANY.bank.branch)}
      </div>

      <div class="terms">
        <strong>Terms:</strong> Payment as per agreed terms. Title passes on full payment.
        Disputes subject to Hyderabad jurisdiction.
        This is a computer-generated tax invoice.
      </div>

      <div class="sign">
        <strong>For ${esc(COMPANY.name)}</strong><br/><br/>
        Authorized Signatory<br/>
        <span class="note">(System-generated invoice — signature not required for digital copy.)</span>
      </div>

      <div class="footer">
        ${esc(COMPANY.phone)} &nbsp;·&nbsp; ${esc(COMPANY.email)} &nbsp;·&nbsp; ${esc(COMPANY.web)}<br/>
        ${esc(COMPANY.address)}
      </div>
      <div class="footer-bar"></div>
    </div>
  </div>
</body>
</html>`;
}

// ─── Print helper ─────────────────────────────────────────────────────────────
export function printInvoice(inv: Invoice, options?: { autoPrint?: boolean }) {
  const html = buildInvoiceHtml(inv);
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
    const tryPrint = () => { try { win.focus(); win.print(); } catch { /* user can print manually */ } };
    win.addEventListener("load", () => setTimeout(tryPrint, 400), { once: true });
    setTimeout(tryPrint, 1200);
  }
  setTimeout(revoke, 120_000);
}

// ─── PDF (jsPDF) ──────────────────────────────────────────────────────────────
export function generateInvoicePdfBlob(inv: Invoice): Blob {
  const invoice = prepare(inv);
  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
  const margin = 12;
  const pageW = 210;
  const contentW = pageW - 2 * margin;

  const labour = invoice.labourCost ?? 0;
  const transport = invoice.transportCost ?? 0;
  const misc = invoice.miscCost ?? 0;
  const discount = invoice.globalDiscount ?? 0;
  const gstRate = invoice.gstRate ?? 18;
  const extraBase = labour + transport + misc;
  const extraGst = Math.round(extraBase * (gstRate / 100));
  const balance = Math.max(0, invoice.amount - invoice.paidAmount);

  // ── Top colour bar ──
  doc.setFillColor(2, 132, 199);
  doc.rect(0, 0, pageW, 4, "F");

  // ── Logo + company name ──
  let y = 10;
  doc.setFillColor(14, 165, 233);
  doc.roundedRect(margin, y, 10, 10, 2, 2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("M", margin + 3.2, y + 7.2);

  doc.setTextColor(2, 132, 199);
  doc.setFontSize(14);
  doc.text("METRO FABRICATION", margin + 13, y + 5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text(pdfText(COMPANY.tagline.toUpperCase()), margin + 13, y + 9);

  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("TAX INVOICE", pageW / 2, y + 14, { align: "center" });

  // ── Provider / Bill-to boxes ──
  y += 20;
  doc.setDrawColor(30, 41, 59);
  doc.setLineWidth(0.3);
  doc.rect(margin, y, contentW / 2 - 1, 32);
  doc.rect(margin + contentW / 2 + 1, y, contentW / 2 - 1, 32);

  doc.setFontSize(6);
  doc.setTextColor(71, 85, 105);
  doc.text("SERVICE PROVIDER", margin + 2, y + 4);
  doc.text("BILL TO", margin + contentW / 2 + 3, y + 4);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text(pdfText(COMPANY.name), margin + 2, y + 9);
  const provLines = doc.splitTextToSize(pdfText(COMPANY.address), contentW / 2 - 6);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.text(provLines.slice(0, 3), margin + 2, y + 13);
  doc.text(pdfText(`GSTIN: ${COMPANY.gstin}`), margin + 2, y + 24);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.text(pdfText(invoice.companyName), margin + contentW / 2 + 3, y + 9);
  doc.setFont("helvetica", "normal");
  const billLines = doc.splitTextToSize(pdfText(invoice.billToAddress), contentW / 2 - 6);
  doc.text(billLines.slice(0, 3), margin + contentW / 2 + 3, y + 13);
  doc.text(pdfText(`GSTIN: ${invoice.clientGstin || "N/A"}`), margin + contentW / 2 + 3, y + 24);

  // ── Meta table ──
  y += 36;
  const meta: [string, string][] = [
    ["Invoice Number", invoice.id],
    ["Invoice Date", fmtDate(invoice.date)],
    ["Billing Period", invoice.billingPeriod],
    ["Place of Supply", invoice.placeOfSupply],
    ["Payment Terms", invoice.paymentTerms],
    ["Due Date", fmtDate(invoice.dueDate)],
  ];
  autoTable(doc, {
    startY: y,
    body: meta,
    theme: "grid",
    margin: { left: margin, right: margin },
    styles: { fontSize: 7, cellPadding: 1.5 },
    columnStyles: { 0: { cellWidth: 45, fontStyle: "bold", fillColor: [241, 245, 249] } },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  y = ((doc as any).lastAutoTable?.finalY ?? y) + 6;

  // ── Line items table ──
  const tableBody = invoice.items.map((item, i) => [
    String(i + 1),
    pdfText(item.description),
    pdfText(item.sac),
    String(item.qty),
    pdfText(item.unit),
    fmtINRPdf(item.unitPrice),
    `${item.gstRate ?? 0}%`,
    fmtINRPdf(item.amount),
  ]);

  autoTable(doc, {
    startY: y,
    head: [["#", "Description", "SAC", "Qty", "Unit", "Unit Price", "GST %", "Amount"]],
    body: tableBody,
    theme: "grid",
    margin: { left: margin, right: margin },
    styles: { fontSize: 7, cellPadding: 1.5, overflow: "linebreak" },
    headStyles: { fillColor: [226, 232, 240], textColor: [51, 65, 85], fontStyle: "bold" },
    columnStyles: {
      0: { cellWidth: 8, halign: "center" },
      1: { cellWidth: 44 },
      2: { cellWidth: 14, halign: "center" },
      3: { cellWidth: 12, halign: "right" },
      4: { cellWidth: 12, halign: "center" },
      5: { cellWidth: 20, halign: "right" },
      6: { cellWidth: 14, halign: "center" },
      7: { cellWidth: 26, halign: "right", fontStyle: "bold" },
    },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let finalY = (doc as any).lastAutoTable?.finalY ?? y + 20;
  if (finalY > 220) finalY = 220;

  // ── "In words" note (left of summary box) ──
  const boxW = 76;
  const boxX = pageW - margin - boxW;
  doc.setFontSize(6.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    pdfText(`In words: ${amountInWords(invoice.amount)}`),
    margin,
    finalY + 4,
    { maxWidth: contentW - boxW - 4 },
  );

  // ── Summary box — all cost rows ──
  // Build rows: only show extra costs that are > 0
  const summaryRows: Array<{
    label: string;
    value: string;
    style: "normal" | "disc" | "gst" | "grand" | "paid" | "bal";
  }> = [
      { label: "Materials (Taxable)", value: fmtINRPdf(invoice.taxableAmount), style: "normal" },
      ...(labour > 0 ? [{ label: "Labour Cost", value: fmtINRPdf(labour), style: "normal" as const }] : []),
      ...(transport > 0 ? [{ label: "Transport Cost", value: fmtINRPdf(transport), style: "normal" as const }] : []),
      ...(misc > 0 ? [{ label: "Miscellaneous", value: fmtINRPdf(misc), style: "normal" as const }] : []),
      ...(discount > 0 ? [{ label: "Discount", value: `- ${fmtINRPdf(discount)}`, style: "disc" as const }] : []),
      { label: "GST (Total)", value: fmtINRPdf(invoice.taxAmount), style: "gst" },
      { label: "Grand Total", value: fmtINRPdf(invoice.amount), style: "grand" },
      { label: "Amount Received", value: fmtINRPdf(invoice.paidAmount), style: "paid" },
      { label: "Balance Due", value: fmtINRPdf(balance), style: "bal" },
    ];

  let sy = finalY + 10;
  const rowH = 5.2;

  summaryRows.forEach(({ label, value, style }) => {
    const isGrand = style === "grand";
    const isPaid = style === "paid";
    const isBal = style === "bal";
    const isDisc = style === "disc";
    const isGst = style === "gst";
    const h = isGrand ? 7 : rowH;

    // Background fills
    if (isGrand) {
      doc.setFillColor(14, 165, 233);
      doc.rect(boxX, sy - 4, boxW, h, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
    } else if (isPaid) {
      doc.setFillColor(240, 253, 244);
      doc.rect(boxX, sy - 3.5, boxW, rowH, "F");
      doc.setTextColor(22, 101, 52);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
    } else if (isBal) {
      doc.setFillColor(255, 247, 237);
      doc.rect(boxX, sy - 3.5, boxW, rowH, "F");
      doc.setTextColor(154, 52, 18);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7);
    } else if (isDisc) {
      doc.setTextColor(220, 38, 38);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
    } else if (isGst) {
      doc.setTextColor(3, 105, 161);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
    } else {
      doc.setTextColor(51, 65, 85);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
    }

    doc.text(pdfText(label), boxX + 2, sy);
    doc.text(pdfText(value), boxX + boxW - 2, sy, { align: "right" });
    sy += isGrand ? h + 2 : rowH;
  });

  // ── Bank details ──
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6);
  doc.setTextColor(100, 116, 139);
  doc.text(
    pdfText(
      `Remit to: ${COMPANY.bank.accountName} | ${COMPANY.bank.bank} | A/C ${COMPANY.bank.accountNo} | IFSC ${COMPANY.bank.ifsc}`,
    ),
    margin, 278, { maxWidth: contentW },
  );
  doc.text(pdfText(`${COMPANY.name} | GSTIN ${COMPANY.gstin}`), margin, 285);

  // ── Bottom colour bar ──
  doc.setFillColor(2, 132, 199);
  doc.rect(0, 292, pageW, 5, "F");

  return doc.output("blob");
}

export function sanitizeFilename(id: string): string {
  return id.replace(/[^\w.-]+/g, "_");
}

export function downloadInvoicePdf(inv: Invoice) {
  const blob = generateInvoicePdfBlob(inv);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${sanitizeFilename(inv.id)}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}