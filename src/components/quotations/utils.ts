import type { LineItem, QuotationStatus } from "@/mock/quotations";

export const STATUS_META: Record<QuotationStatus, { label: string; dot: string; chip: string }> = {
  DRAFT: {
    label: "Draft",
    dot: "bg-slate-400",
    chip: "bg-slate-100 text-slate-700 ring-slate-200",
  },
  SENT: {
    label: "Sent",
    dot: "bg-primary-500",
    chip: "bg-primary-50 text-primary-700 ring-primary-200",
  },
  VIEWED: {
    label: "Viewed",
    dot: "bg-secondary-500",
    chip: "bg-secondary-50 text-secondary-700 ring-secondary-200",
  },
  APPROVED: {
    label: "Approved",
    dot: "bg-success-500",
    chip: "bg-success-50 text-success-700 ring-success-200",
  },
  REJECTED: {
    label: "Rejected",
    dot: "bg-danger-500",
    chip: "bg-danger-50 text-danger-700 ring-danger-200",
  },
  EXPIRED: {
    label: "Expired",
    dot: "bg-warning-500",
    chip: "bg-warning-50 text-warning-700 ring-warning-200",
  },
};

export const METRO_STEEL_CATALOG = {
  MATERIALS: [
    { name: "MS Plate IS 2062 E250", unit: "KG", rate: 58 },
    { name: "MS Plate IS 2062 E350 (High Tensile)", unit: "KG", rate: 64 },
    { name: "MS Channel ISMC 150", unit: "KG", rate: 56 },
    { name: "MS Angle 50x50x5", unit: "KG", rate: 55 },
    { name: "TMT Bar Fe 500D (12mm)", unit: "KG", rate: 60 },
    { name: "RHS Section 100x50x4", unit: "KG", rate: 62 },
    { name: "SHS Section 50x50x3.2", unit: "KG", rate: 61 },
    { name: "Chequered Plate 6mm", unit: "KG", rate: 60 },
  ],
  WORK: [
    { name: "CNC Plasma Plate Cutting", unit: "MM", rate: 12 },
    { name: "Hydraulic Plate Bending & Pressing", unit: "Bends", rate: 25 },
    { name: "MIG Structural Welding & Assembly", unit: "Hours", rate: 450 },
    { name: "Shot Blasting (Sa 2.5 standard)", unit: "SQM", rate: 180 },
    { name: "Red Oxide Primer Paint Coating", unit: "SQM", rate: 75 },
    { name: "Hot Dip Galvanizing (80 Microns)", unit: "MT", rate: 16000 },
    { name: "Precision Drilling & Punching", unit: "Holes", rate: 8 },
  ],
};

export const fmtINR = (v: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(v);

export const fmtCompact = (v: number) => {
  if (v >= 1e7) return `₹${(v / 1e7).toFixed(2)}Cr`;
  if (v >= 1e5) return `₹${(v / 1e5).toFixed(2)}L`;
  if (v >= 1e3) return `₹${(v / 1e3).toFixed(1)}K`;
  return `₹${v}`;
};

export function calcTotals(items: LineItem[]) {
  const subTotal = items.reduce((s, i) => s + i.qty * i.rate, 0);
  const discountTotal = items.reduce((s, i) => s + (i.qty * i.rate * i.discount) / 100, 0);
  const taxable = subTotal - discountTotal;
  const taxTotal = items.reduce(
    (s, i) => s + (i.qty * i.rate * (1 - i.discount / 100) * i.taxRate) / 100,
    0,
  );
  return { subTotal, discountTotal, taxTotal, grandTotal: taxable + taxTotal };
}

export const newItem = (): LineItem => ({
  id: Math.random().toString(36).slice(2, 9),
  description: "",
  qty: 1,
  unit: "Nos",
  rate: 0,
  discount: 0,
  taxRate: 18,
  amount: 0,
  hsn: "",
});
