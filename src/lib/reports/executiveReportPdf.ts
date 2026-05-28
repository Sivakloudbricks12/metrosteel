import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { THEME_COLORS } from "@/constants/theme";
import { InventoryItem } from "@/mock/inventory";
import { Payment } from "@/mock/payments";
import { Invoice } from "@/mock/invoices";

interface ReportData {
  grossRevenue: number;
  profitMargin: number;
  quoteConversionRate: number;
  salesPerformanceData: Array<{ month: string; sales: number; target: number }>;
  materials: InventoryItem[];
  payments: Payment[];
  invoices: Invoice[];
}

export function downloadExecutiveReport(
  timeframe: "YTD" | "6M" | "30D",
  data: ReportData
) {
  const {
    grossRevenue,
    profitMargin,
    quoteConversionRate,
    salesPerformanceData,
    materials,
    payments,
    invoices,
  } = data;

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });
  const W = 210;
  const pageH = 297;

  // ── HELPER FUNCTIONS ──────────────────────────────────────────────────────
  const hex = (h: string): [number, number, number] => {
    const r = parseInt(h.slice(1, 3), 16);
    const g = parseInt(h.slice(3, 5), 16);
    const b = parseInt(h.slice(5, 7), 16);
    return [r, g, b];
  };

  const drawRect = (
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    style: "F" | "S" | "FD" = "F",
  ) => {
    doc.setFillColor(...hex(color));
    doc.rect(x, y, w, h, style);
  };

  const drawRoundedRect = (
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    color: string,
  ) => {
    doc.setFillColor(...hex(color));
    doc.roundedRect(x, y, w, h, r, r, "F");
  };

  const text = (
    str: string,
    x: number,
    y: number,
    opts: {
      size?: number;
      color?: string;
      bold?: boolean;
      align?: "left" | "center" | "right";
    } = {},
  ) => {
    doc.setFontSize(opts.size ?? 10);
    doc.setFont("helvetica", opts.bold ? "bold" : "normal");
    doc.setTextColor(...hex(opts.color ?? THEME_COLORS.textDark));
    doc.text(str, x, y, { align: opts.align ?? "left" });
  };

  const drawLine = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string,
    w = 0.3,
  ) => {
    doc.setDrawColor(...hex(color));
    doc.setLineWidth(w);
    doc.line(x1, y1, x2, y2);
  };

  const addPageFooter = (pageNum: number, total: number) => {
    drawLine(
      14,
      pageH - 14,
      W - 14,
      pageH - 14,
      THEME_COLORS.borderLight,
      0.3,
    );
    text(
      "METRO STEEL FABRICATORS  ·  Confidential & Proprietary",
      14,
      pageH - 8,
      { size: 7, color: THEME_COLORS.textLight },
    );
    text(`Page ${pageNum} of ${total}`, W - 14, pageH - 8, {
      size: 7,
      color: THEME_COLORS.textLight,
      align: "right",
    });
  };

  const formatRupeeCr = (amount: number) => {
    if (amount >= 10000000) return `Rs. ${(amount / 10000000).toFixed(2)} Cr`;
    return `Rs. ${(amount / 100000).toFixed(2)}L`;
  };

  // ── PAGE 1: COVER ─────────────────────────────────────────────────────────
  // Deep navy background
  drawRect(0, 0, W, pageH, THEME_COLORS.textDarkest);

  // Accent stripe — left edge
  drawRect(0, 0, 5, pageH, THEME_COLORS.primary);

  // Large geometric block — upper right
  drawRect(120, 0, 90, 100, THEME_COLORS.primaryDark);

  // Diagonal accent strip simulation via thin lines
  for (let i = 0; i < 6; i++) {
    doc.setDrawColor(...hex(THEME_COLORS.primary));
    doc.setLineWidth(0.15);
    doc.line(120 + i * 14, 0, 120 + i * 14 + 50, 100);
  }

  // Company logo placeholder — stylised "M" badge
  drawRoundedRect(14, 22, 28, 28, 3, THEME_COLORS.primary);
  text("M", 28, 42, {
    size: 20,
    color: "#ffffff",
    bold: true,
    align: "center",
  });

  // Company name
  text("METRO STEEL", 50, 34, {
    size: 22,
    color: THEME_COLORS.bgMuted,
    bold: true,
  });
  text("FABRICATORS", 50, 44, {
    size: 22,
    color: THEME_COLORS.primary,
    bold: true,
  });

  // Thin separator
  drawLine(14, 60, 140, 60, THEME_COLORS.primaryDark, 0.5);

  // Report title block
  text("BUSINESS INTELLIGENCE", 14, 80, {
    size: 9,
    color: "#38bdf8",
    bold: true,
  });
  text("Executive Analytics", 14, 92, {
    size: 28,
    color: THEME_COLORS.bgLight,
    bold: true,
  });
  text("& Performance Report", 14, 104, {
    size: 28,
    color: THEME_COLORS.textLight,
    bold: false,
  });

  drawLine(14, 115, 80, 115, THEME_COLORS.primary, 1.2);

  // Metadata pill cards
  const pills = [
    {
      label: "PERIOD",
      value:
        timeframe === "YTD"
          ? "Year-to-Date 2026"
          : timeframe === "6M"
            ? "Last 6 Months"
            : "Last 30 Days",
    },
    {
      label: "GENERATED",
      value: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      }),
    },
    { label: "CLASSIFICATION", value: "Confidential — Board Use Only" },
  ];
  pills.forEach((p, i) => {
    const y = 132 + i * 18;
    drawRoundedRect(14, y - 5, 160, 13, 2, THEME_COLORS.primaryDark);
    text(p.label, 20, y + 3, { size: 6.5, color: "#38bdf8", bold: true });
    text(p.value, 75, y + 3, { size: 7.5, color: "#cbd5e1" });
  });

  // Bottom tagline
  drawRect(0, pageH - 30, W, 30, THEME_COLORS.primaryDark);
  text("Precision. Quality. Excellence in Steel.", W / 2, pageH - 14, {
    size: 9,
    color: THEME_COLORS.textMuted,
    align: "center",
  });
  text(
    "www.metrosteel.in  ·  contact@metrosteel.in  ·  +91 40 0000 0000",
    W / 2,
    pageH - 7,
    { size: 7, color: THEME_COLORS.textDark, align: "center" },
  );

  // ── PAGE 2: EXECUTIVE SUMMARY ─────────────────────────────────────────────
  doc.addPage();

  // Header band
  drawRect(0, 0, W, 36, THEME_COLORS.textDarkest);
  drawRect(0, 0, 5, 36, THEME_COLORS.primary);
  text("EXECUTIVE SUMMARY", 14, 15, {
    size: 7.5,
    color: "#38bdf8",
    bold: true,
  });
  text(
    "Key Performance Indicators  ·  " +
      (timeframe === "YTD"
        ? "Year-to-Date 2026"
        : timeframe === "6M"
          ? "Last 6 Months"
          : "Last 30 Days"),
    14,
    24,
    { size: 10, color: THEME_COLORS.bgMuted, bold: true },
  );

  // KPI CARDS — 2×2 grid
  const kpiData = [
    {
      label: "GROSS REVENUE",
      value: formatRupeeCr(grossRevenue),
      sub: "+14.2% vs last period",
      accent: THEME_COLORS.primary,
      light: "#e0f2fe",
    },
    {
      label: "PROFIT MARGIN",
      value: `${profitMargin}%`,
      sub: "+2.1 pts improvement",
      accent: THEME_COLORS.success,
      light: "#d1fae5",
    },
    {
      label: "QUOTE CONVERSION",
      value: `${quoteConversionRate}%`,
      sub: "+3.4% close rate lift",
      accent: THEME_COLORS.warning,
      light: "#fef3c7",
    },
  ];
  const kpiCardW = (W - 28 - 8) / 3;
  kpiData.forEach((kpi, i) => {
    const cx = 14 + i * (kpiCardW + 4);
    const cy = 44;
    drawRoundedRect(cx, cy, kpiCardW, 28, 3, THEME_COLORS.bgLight);
    doc.setDrawColor(...hex(THEME_COLORS.borderLight));
    doc.setLineWidth(0.3);
    doc.roundedRect(cx, cy, kpiCardW, 28, 3, 3, "S");
    // accent bar left
    drawRect(cx, cy, 3.5, 28, kpi.accent);
    text(kpi.label, cx + 8, cy + 9, {
      size: 6,
      color: THEME_COLORS.textMuted,
      bold: true,
    });
    text(kpi.value, cx + 8, cy + 19, {
      size: 13,
      color: THEME_COLORS.textDarkest,
      bold: true,
    });
    text(kpi.sub, cx + 8, cy + 25, { size: 6, color: kpi.accent });
  });

  // Divider
  const divY = 109;
  drawLine(14, divY, W - 14, divY, THEME_COLORS.borderLight);
  text("MONTHLY REVENUE PERFORMANCE", 14, divY + 8, {
    size: 7.5,
    color: THEME_COLORS.primary,
    bold: true,
  });

  // Monthly performance table
  const salesHeaders = [
    ["Month", "Actual Collections", "Target", "Variance", "Status"],
  ];
  const salesRows = salesPerformanceData.map((d) => {
    const varPct = Math.round(((d.sales - d.target) / d.target) * 100);
    return [
      d.month,
      `Rs. ${d.sales.toLocaleString("en-IN")}`,
      `Rs. ${d.target.toLocaleString("en-IN")}`,
      `${varPct >= 0 ? "+" : ""}${varPct}%`,
      varPct >= 0 ? "On Track" : "Below Target",
    ];
  });
  autoTable(doc, {
    startY: divY + 12,
    head: salesHeaders,
    body: salesRows,
    theme: "plain",
    headStyles: {
      fillColor: [2, 6, 23],
      textColor: [248, 250, 252],
      fontSize: 7.5,
      fontStyle: "bold",
      cellPadding: { top: 4, bottom: 4, left: 5, right: 5 },
    },
    bodyStyles: {
      fontSize: 8,
      cellPadding: { top: 3.5, bottom: 3.5, left: 5, right: 5 },
      textColor: [30, 41, 59],
    },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 22 },
      1: { halign: "right" },
      2: { halign: "right", textColor: [100, 116, 139] },
      3: { halign: "center", fontStyle: "bold" },
      4: { halign: "center" },
    },
    didParseCell(data) {
      if (data.column.index === 4 && data.section === "body") {
        const val = String(data.cell.raw);
        data.cell.styles.textColor = val.startsWith("On Track")
          ? [16, 185, 129]
          : [239, 68, 68];
      }
      if (data.column.index === 3 && data.section === "body") {
        const val = String(data.cell.raw);
        data.cell.styles.textColor = val.startsWith("+")
          ? [16, 185, 129]
          : [239, 68, 68];
      }
    },
    tableLineColor: [226, 232, 240],
    tableLineWidth: 0.3,
  });

  addPageFooter(2, 3);

  // ── PAGE 3: OPERATIONS DETAIL ─────────────────────────────────────────────
  doc.addPage();

  drawRect(0, 0, W, 36, THEME_COLORS.textDarkest);
  drawRect(0, 0, 5, 36, "#10b981");
  text("OPERATIONAL INTELLIGENCE", 14, 15, {
    size: 7.5,
    color: "#34d399",
    bold: true,
  });
  text("Inventory Valuation  &  Financial Ageing Analysis", 14, 24, {
    size: 10,
    color: THEME_COLORS.bgMuted,
    bold: true,
  });

  // ── Inventory section
  let y = 46;
  drawRoundedRect(14, y, W - 28, 10, 2, "#0f172a");
  text("▪  INVENTORY VALUATION LEDGER", 19, y + 7, {
    size: 7.5,
    color: "#38bdf8",
    bold: true,
  });
  y += 14;

  // Inventory quick stats
  const totalStockVal = materials.reduce(
    (s, m) => s + m.quantity * m.price,
    0,
  );
  const lowStock = materials.filter((m) => m.quantity <= m.minStock).length;
  const cats = new Set(materials.map((m) => m.category)).size;
  const invStats = [
    {
      label: "Total Valuation",
      value: `Rs. ${totalStockVal.toLocaleString("en-IN")}`,
      accent: THEME_COLORS.primary,
    },
    {
      label: "Low Stock Alerts",
      value: `${lowStock} Items`,
      accent: THEME_COLORS.danger,
    },
    {
      label: "Categories",
      value: `${cats} Types`,
      accent: THEME_COLORS.secondary,
    },
  ];
  const sw = (W - 28 - 8) / 3;
  invStats.forEach((s, i) => {
    const sx = 14 + i * (sw + 4);
    drawRoundedRect(sx, y, sw, 16, 2, THEME_COLORS.bgLight);
    doc.setDrawColor(...hex(THEME_COLORS.borderLight));
    doc.roundedRect(sx, y, sw, 16, 2, 2, "S");
    drawRect(sx, y, 3, 16, s.accent);
    text(s.label, sx + 7, y + 6, { size: 6, color: THEME_COLORS.textMuted });
    text(s.value, sx + 7, y + 12.5, {
      size: 8.5,
      color: THEME_COLORS.textDarkest,
      bold: true,
    });
  });
  y += 22;

  // Inventory table
  const invHeaders = [
    ["Material", "Category", "Qty", "Unit Price", "Valuation", "Status"],
  ];
  const invRows = materials.map((m) => {
    const isLow = m.quantity <= m.minStock;
    return [
      m.name,
      m.category,
      `${m.quantity} ${m.unit}`,
      `Rs. ${m.price.toLocaleString("en-IN")}`,
      `Rs. ${(m.quantity * m.price).toLocaleString("en-IN")}`,
      isLow ? "LOW" : "OK",
    ];
  });
  autoTable(doc, {
    startY: y,
    head: invHeaders,
    body: invRows,
    theme: "plain",
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [248, 250, 252],
      fontSize: 7,
      fontStyle: "bold",
      cellPadding: 3,
    },
    bodyStyles: { fontSize: 7.5, cellPadding: 3, textColor: [30, 41, 59] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      0: { fontStyle: "bold" },
      2: { halign: "right" },
      3: { halign: "right" },
      4: { halign: "right", fontStyle: "bold" },
      5: { halign: "center", fontStyle: "bold" },
    },
    didParseCell(data) {
      if (data.column.index === 5 && data.section === "body") {
        data.cell.styles.textColor =
          data.cell.raw === "LOW" ? [239, 68, 68] : [16, 185, 129];
      }
    },
    tableLineColor: [226, 232, 240],
    tableLineWidth: 0.3,
    margin: { left: 14, right: 14 },
  });

  // ── Financial section
  const finY = (doc as any).lastAutoTable.finalY + 12;
  drawRoundedRect(14, finY, W - 28, 10, 2, "#0f172a");
  text("▪  FINANCIAL COLLECTIONS & AGED RECEIVABLES", 19, finY + 7, {
    size: 7.5,
    color: "#34d399",
    bold: true,
  });

  const finStatsY = finY + 14;
  const grossInv = invoices.reduce((s, inv) => s + inv.amount, 0);
  const cleared = payments
    .filter((p) => p.status === "COMPLETED")
    .reduce((s, p) => s + p.amount, 0);
  const outstanding = payments
    .filter((p) => p.status === "PENDING")
    .reduce((s, p) => s + p.amount, 0);
  const finStats = [
    {
      label: "Gross Invoiced",
      value: `Rs. ${grossInv.toLocaleString("en-IN")}`,
      accent: THEME_COLORS.primary,
    },
    {
      label: "Cleared",
      value: `Rs. ${cleared.toLocaleString("en-IN")}`,
      accent: THEME_COLORS.success,
    },
    {
      label: "Outstanding",
      value: `Rs. ${outstanding.toLocaleString("en-IN")}`,
      accent: THEME_COLORS.warning,
    },
  ];
  finStats.forEach((s, i) => {
    const sx = 14 + i * (sw + 4);
    drawRoundedRect(sx, finStatsY, sw, 16, 2, THEME_COLORS.bgLight);
    doc.setDrawColor(...hex(THEME_COLORS.borderLight));
    doc.roundedRect(sx, finStatsY, sw, 16, 2, 2, "S");
    drawRect(sx, finStatsY, 3, 16, s.accent);
    text(s.label, sx + 7, finStatsY + 6, {
      size: 6,
      color: THEME_COLORS.textMuted,
    });
    text(s.value, sx + 7, finStatsY + 12.5, {
      size: 8.5,
      color: THEME_COLORS.textDarkest,
      bold: true,
    });
  });

  const finHeaders = [["Client", "Payment ID", "Amount", "Date", "Status"]];
  const finRows = payments
    .slice(0, 20)
    .map((p) => [
      p.client,
      p.id,
      `Rs. ${p.amount.toLocaleString("en-IN")}`,
      p.date,
      p.status,
    ]);
  autoTable(doc, {
    startY: finStatsY + 20,
    head: finHeaders,
    body: finRows,
    theme: "plain",
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [248, 250, 252],
      fontSize: 7,
      fontStyle: "bold",
      cellPadding: 3,
    },
    bodyStyles: { fontSize: 7.5, cellPadding: 3, textColor: [30, 41, 59] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      0: { fontStyle: "bold" },
      2: { halign: "right", fontStyle: "bold" },
      3: { halign: "center" },
      4: { halign: "center", fontStyle: "bold" },
    },
    didParseCell(data) {
      if (data.column.index === 4 && data.section === "body") {
        data.cell.styles.textColor =
          data.cell.raw === "COMPLETED" ? [16, 185, 129] : [245, 158, 11];
      }
    },
    tableLineColor: [226, 232, 240],
    tableLineWidth: 0.3,
    margin: { left: 14, right: 14 },
  });

  addPageFooter(3, 3);

  doc.save(
    `MetroSteel-Intelligence-Report-${timeframe}-${new Date().toISOString().split("T")[0]}.pdf`,
  );
}
