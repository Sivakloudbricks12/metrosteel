import { jsPDF } from "jspdf";
import type { Payment } from "@/mock/payments";
import { getClientProfile } from "@/mock/payment-clients";
import { THEME_COLORS } from "@/constants/theme";


const COMPANY = {
  name: "Metro Fabrication Pvt. Ltd.",
  tagline: "Precision Fabrication & Structural Solutions",
  address: "Balanagar Industrial Estate, Hyderabad, Telangana — 500037",
  gstin: "36AABCM1234D1ZK",
  email: "billing@metrofab.in",
  phone: "+91 40 2987 6500",
};

const esc = (v: unknown) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

export const fmtINR = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

const fmtINRPdf = (n: number) => {
  const abs = Math.abs(Math.round(n));
  const s = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(abs);
  return n < 0 ? `- Rs. ${s}` : `Rs. ${s}`;
};

const pdfText = (s: string) =>
  String(s).replace(/\u20b9/g, "Rs. ").replace(/[^\x09\x0A\x0D\x20-\x7E]/g, "");

const fmtDate = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  } catch {
    return iso;
  }
};

function statusStyles(status: Payment["status"]) {
  if (status === "COMPLETED") {
    return { badge: "completed", label: "CLEARED", color: THEME_COLORS.success, bg: "#ecfdf5", border: "#a7f3d0" };
  }
  if (status === "PENDING") {
    return { badge: "pending", label: "PENDING", color: THEME_COLORS.warning, bg: "#fffbeb", border: "#fde68a" };
  }
  return { badge: "failed", label: "FAILED", color: THEME_COLORS.danger, bg: "#fef2f2", border: "#fecaca" };
}

export function buildPaymentReceiptHtml(payment: Payment): string {
  const client = getClientProfile(payment.client);
  const st = statusStyles(payment.status);
  const refLine =
    payment.method === "UPI" && payment.upiId
      ? `UPI Ref: ${payment.upiId}`
      : payment.method === "NEFT" && payment.neftRef
        ? `UTR No: ${payment.neftRef}`
        : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <title>Payment Receipt ${esc(payment.id)}</title>
  <style>
    @page { size: A5 portrait; margin: 10mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    @media print { * { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
    body { font-family: "Segoe UI", system-ui, Arial, sans-serif; font-size: 9pt; color: ${THEME_COLORS.textDark}; background: ${THEME_COLORS.borderLight}; }
    .page { width: 148mm; margin: 0 auto; background: #fff; overflow: hidden; position: relative; }
    .top { height: 6px; background: linear-gradient(90deg, ${THEME_COLORS.primary500}, ${THEME_COLORS.secondary500}); }
    .head { padding: 14px 16px 10px; border-bottom: 2px solid #0ea5e9; display: flex; gap: 12px; align-items: center; }
    .logo { width: 44px; height: 44px; border-radius: 10px; background: linear-gradient(135deg, ${THEME_COLORS.primary500}, ${THEME_COLORS.secondary500}); color: #fff; font-size: 22pt; font-weight: 900; display: flex; align-items: center; justify-content: center; }
    .brand h1 { font-size: 13pt; color: ${THEME_COLORS.primary500}; font-weight: 800; }
    .brand p { font-size: 7pt; color: ${THEME_COLORS.textMuted}; margin-top: 2px; }
    .title-row { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px 8px; }
    .title { font-size: 11pt; font-weight: 800; letter-spacing: 0.08em; }
    .badge { font-size: 8pt; font-weight: 800; padding: 4px 10px; border-radius: 999px; border: 1px solid ${st.border}; color: ${st.color}; background: ${st.bg}; }
    .body { padding: 0 16px 16px; }
    table.meta { width: 100%; border-collapse: collapse; font-size: 8.5pt; }
    table.meta td { padding: 5px 0; border-bottom: 1px dashed ${THEME_COLORS.borderLight}; vertical-align: top; }
    table.meta td:first-child { color: ${THEME_COLORS.textMuted}; font-weight: 600; width: 38%; }
    table.meta td:last-child { font-weight: 700; text-align: right; }
    .amount-box { margin-top: 14px; padding: 12px 14px; background: ${THEME_COLORS.bgMuted}; border: 1px solid ${THEME_COLORS.borderLight}; border-radius: 10px; display: flex; justify-content: space-between; align-items: center; }
    .amount-box .lbl { font-size: 7pt; font-weight: 800; color: ${THEME_COLORS.primaryDark}; text-transform: uppercase; letter-spacing: 0.1em; }
    .amount-box .val { font-size: 14pt; font-weight: 900; color: ${THEME_COLORS.primary500}; font-variant-numeric: tabular-nums; }
    .foot { margin-top: 12px; font-size: 7pt; color: ${THEME_COLORS.textLight}; line-height: 1.5; text-align: center; }
    .bar { height: 6px; background: linear-gradient(90deg, ${THEME_COLORS.primary500}, ${THEME_COLORS.secondary500}); margin-top: 10px; }
  </style>
</head>
<body>
  <div class="page">
    <div class="top"></div>
    <div class="head">
      <div class="logo">M</div>
      <div class="brand">
        <h1>METRO FABRICATION</h1>
        <p>${esc(COMPANY.tagline)}</p>
        <p>${esc(COMPANY.address)} · GSTIN ${esc(COMPANY.gstin)}</p>
      </div>
    </div>
    <div class="title-row">
      <span class="title">PAYMENT RECEIPT</span>
    </div>
    <div class="body">
      <table class="meta">
        <tr><td>Receipt No.</td><td>${esc(payment.id)}</td></tr>
        <tr><td>Invoice Ref.</td><td>${esc(payment.invoiceId || "N/A")}</td></tr>
        <tr><td>Received From</td><td>${esc(payment.client)}</td></tr>
        ${client ? `<tr><td>Client GSTIN</td><td>${esc(client.gstin)}</td></tr>` : ""}
        ${client ? `<tr><td>Total Budget</td><td>${fmtINR(client.totalInvoiced)}</td></tr>` : ""}
        <tr><td>Payment Date</td><td>${esc(fmtDate(payment.date))}</td></tr>
        <tr><td>Method</td><td>${esc(payment.method)}</td></tr>
        ${refLine ? `<tr><td>Reference</td><td style="font-size:7.5pt">${esc(refLine)}</td></tr>` : ""}
        <tr><td>Status</td><td style="color:${st.color}">${esc(payment.status)}</td></tr>
        ${client ? `<tr><td style="color:#ef4444;">Remaining Balance</td><td style="color:#ef4444;">${fmtINR(Math.max(0, client.totalInvoiced - payment.amount))}</td></tr>` : ""}
      </table>
      <div class="amount-box">
        <span class="lbl">Amount received</span>
        <span class="val">${fmtINR(payment.amount)}</span>
      </div>
      <p class="foot">
        Computer-generated receipt · ${esc(COMPANY.email)} · ${esc(COMPANY.phone)}<br/>
        Thank you for your payment.
      </p>
    </div>
    <div class="bar"></div>
  </div>
</body>
</html>`;
}

export function generatePaymentReceiptPdfBlob(payment: Payment): Blob {
  const client = getClientProfile(payment.client);
  const st = statusStyles(payment.status);
  const doc = new jsPDF({ unit: "mm", format: "a5", orientation: "portrait" });
  const margin = 12;
  const pageW = 148;

  doc.setFillColor(2, 132, 199);
  doc.rect(0, 0, pageW, 3, "F");

  let y = 10;
  doc.setFillColor(14, 165, 233);
  doc.roundedRect(margin, y, 10, 10, 2, 2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("M", margin + 2.5, y + 7);

  doc.setTextColor(2, 132, 199);
  doc.setFontSize(12);
  doc.text("METRO FABRICATION", margin + 13, y + 4);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(100, 116, 139);
  doc.text(pdfText(COMPANY.tagline), margin + 13, y + 8);
  doc.text(pdfText(`GSTIN: ${COMPANY.gstin}`), margin + 13, y + 11.5);

  y += 16;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text("PAYMENT RECEIPT", margin, y);

  y += 8;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageW - margin, y);
  y += 6;

  const rows: [string, string][] = [
    ["Receipt No.", payment.id],
    ["Invoice Ref.", payment.invoiceId || "N/A"],
    ["Client", payment.client],
    ["Date", fmtDate(payment.date)],
    ["Method", payment.method],
    ["Status", payment.status],
  ];
  if (payment.upiId) rows.push(["UPI Ref", payment.upiId]);
  if (payment.neftRef) rows.push(["UTR No", payment.neftRef]);
  if (client) {
    rows.push(["GSTIN", client.gstin]);
    rows.push(["Total Budget", fmtINRPdf(client.totalInvoiced)]);
    rows.push(["Remaining", fmtINRPdf(Math.max(0, client.totalInvoiced - payment.amount))]);
  }

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  rows.forEach(([label, val]) => {
    doc.setTextColor(100, 116, 139);
    doc.text(pdfText(label), margin, y);
    doc.setTextColor(30, 41, 59);
    doc.setFont("helvetica", "bold");
    const lines = doc.splitTextToSize(pdfText(val), 70);
    doc.text(lines, pageW - margin, y, { align: "right" });
    doc.setFont("helvetica", "normal");
    y += Math.max(5, lines.length * 4);
  });

  y += 4;
  doc.setFillColor(240, 249, 255);
  doc.roundedRect(margin, y, pageW - 2 * margin, 14, 3, 3, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(3, 105, 161);
  doc.text("AMOUNT RECEIVED", margin + 4, y + 6);
  doc.setFontSize(12);
  doc.setTextColor(2, 132, 199);
  doc.text(pdfText(fmtINRPdf(payment.amount)), pageW - margin - 4, y + 9, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6);
  doc.setTextColor(148, 163, 184);
  doc.text(pdfText("Authorized — Metro Fabrication Finance"), pageW / 2, 200, { align: "center" });

  return doc.output("blob");
}

export function sanitizePaymentFilename(id: string): string {
  return id.replace(/[^\w.-]+/g, "_");
}

export function downloadPaymentReceiptPdf(payment: Payment) {
  const blob = generatePaymentReceiptPdfBlob(payment);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Receipt-${sanitizePaymentFilename(payment.id)}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}
