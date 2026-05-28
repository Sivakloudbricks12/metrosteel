// lib/quotations/calcTotals.ts

export interface TotalsOptions {
  labourCost?: number;
  miscCost?: number;
  gstRate?: number;
  labourGstRate?: number;
  transportGstRate?: number;
  transportCost?: number;
  globalDiscount?: number;
}

/** Alias used by the PDF renderer */
export type QuotationExtras = TotalsOptions;

export interface Totals {
  miscCost: number;
  transportCost: number;
  labourCost: number;
  subTotal: number;
  discountTotal: number;
  taxTotal: number;
  grandTotal: number;
  rounded: number;
  labourGst: number;
  transportGst: number;
  materialsGst: number;
  globalDiscount: number;
  labourGstRate: number;
  transportGstRate: number;
}

export function calcTotals(
  items: Array<{ qty: number; rate: number; discount: number; taxRate: number; amount: number }>,
  options: TotalsOptions = {}
): Totals {
  const {
    labourCost = 0,
    miscCost = 0,
    gstRate = 18,
    labourGstRate = gstRate ?? 18,
    transportGstRate = gstRate ?? 18,
    transportCost = 0,
    globalDiscount = 0,
  } = options;

  // Sum raw line item bases (before per-item tax)
  const subTotal = items.reduce((sum, item) => {
    const base = item.qty * item.rate * (1 - item.discount / 100);
    return sum + base;
  }, 0);

  // Sum per-item discounts
  const discountTotal = items.reduce((sum, item) => {
    const gross = item.qty * item.rate;
    const discounted = gross * (item.discount / 100);
    return sum + discounted;
  }, 0);

  // Pre-tax subtotal including extras
  const preTax = subTotal + labourCost + transportCost + miscCost - globalDiscount;

  // GST on the pre-tax total (calculated from individual line items)
  const materialsGst = items.reduce((sum, item) => {
    const base = item.qty * item.rate * (1 - item.discount / 100);
    return sum + (base * (item.taxRate / 100));
  }, 0);

  // GST on Labour and Transport Cost using separate rates
  const labourGst = labourCost * (labourGstRate / 100);
  const transportGst = transportCost * (transportGstRate / 100);

  // Total tax sum = Materials GST + Labour GST + Transport GST
  const taxTotal = materialsGst + labourGst + transportGst;

  const rawGrand = preTax + taxTotal;

  // Round to nearest integer and track the rounding delta
  const grandTotal = Math.round(rawGrand);
  const rounded = grandTotal - rawGrand;

  return {
    subTotal,
    discountTotal,
    taxTotal,
    grandTotal,
    rounded,
    labourCost,
    miscCost,
    transportCost,
    labourGst,
    transportGst,
    materialsGst,
    globalDiscount,
    labourGstRate,
    transportGstRate,
  };
}