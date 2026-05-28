export interface InvoiceLineItem {
  description: string;
  sac: string;
  qty: number;
  unit: string;

  unitPrice: number;
  amount: number;
  gstRate: number;
}

export interface Invoice {
  id: string;
  companyName: string;
  projectReference: string;
  billToAddress: string;
  contactPerson: string;
  contactPhone: string;
  clientGstin: string;
  placeOfSupply: string;
  paymentTerms: string;
  billingPeriod: string;
  date: string;
  dueDate: string;
  items: InvoiceLineItem[];
  /** Global GST rate for the invoice (percentage) */
  gstRate?: number;
  taxableAmount: number;
  taxAmount: number;
  amount: number;
  paidAmount: number;
  status: "PAID" | "PARTIAL" | "OVERDUE" | "CANCELLED" | "PENDING";
  /** @deprecated kept for store compatibility — always dummy ref */
  quotationId?: string;
  // Extra cost breakdown fields
  labourCost?: number;
  labourGstRate?: number;
  labourGstAmount?: number;
  transportCost?: number;
  transportGstRate?: number;
  transportGstAmount?: number;
  materialGstAmount?: number;
  miscCost?: number;
  globalDiscount?: number;
  remark?: string;
}

function line(
  description: string,
  sac: string,
  qty: number,
  unit: string,
  unitPrice: number,
  gstRate: number = 18,
): InvoiceLineItem {
  return { description, sac, qty, unit, unitPrice, amount: qty * unitPrice, gstRate };
}

function totals(items: InvoiceLineItem[]) {
  const taxableAmount = items.reduce((s, i) => s + i.amount, 0);
  const taxAmount = Math.round(items.reduce((s, i) => s + (i.amount * (i.gstRate || 0)) / 100, 0));
  return { taxableAmount, taxAmount, amount: taxableAmount + taxAmount };
}

const GST = 18;

const inv1Items = [
  line("Fabrication — Gantry Girder 12m (MS)", "995439", 1, "Lot", 620000),
  line("On-site erection & alignment", "995439", 1, "Lot", 180000),
  line("Transport to site (Pune)", "996519", 1, "Trip", 94000),
];
const inv1 = totals(inv1Items);

const inv2Items = [
  line("Pipe rack structural fabrication", "995439", 1, "Lot", 380000),
  line("Welding & NDT as per spec", "998314", 1, "Lot", 70000),
];
const inv2 = totals(inv2Items);

const inv3Items = [
  line("Roof node fabrication (set of 24)", "995439", 24, "Nos", 18500),
  line("Hot-dip galvanizing", "998811", 24, "Nos", 3200),
];
const inv3 = totals(inv3Items);

const inv4Items = [
  line("Pedestrian walkway bridge — supply", "995439", 2, "Nos", 245000),
  line("Installation & handrail", "995439", 2, "Nos", 55000),
];
const inv4 = totals(inv4Items);

const inv5Items = [
  line("Loading bay MS frame fabrication", "995439", 1, "Lot", 290000),
  line("Primer & industrial enamel coat", "998811", 1, "Lot", 60000),
];
const inv5 = totals(inv5Items);

export const MOCK_INVOICES: Invoice[] = [
  {
    id: "INV-2026-001",
    companyName: "Tata Projects Ltd",
    projectReference: "TP/GANTRY/12M/2026",
    billToAddress: "Plot 42, Industrial Area, Pune, Maharashtra 411001",
    contactPerson: "R. Mehta",
    contactPhone: "+91 98765 11101",
    clientGstin: "27AAACT2727Q1ZW",
    placeOfSupply: "Maharashtra, India",
    paymentTerms: "Net 15 Days",
    billingPeriod: "May 2026",
    date: "2026-05-12",
    dueDate: "2026-06-12",
    items: inv1Items,
    gstRate: 18,
    ...inv1,
    // extra costs (example values)
    // extra costs (example values)
    labourCost: 50000,
    transportCost: 20000,
    miscCost: 10000,
    globalDiscount: 0,
    amount: computeInvoiceAmount({
      ...inv1,
      labourCost: 50000,
      transportCost: 20000,
      miscCost: 10000,
      globalDiscount: 0,
    }),

    paidAmount: 500000,
    status: "PARTIAL",
    quotationId: "DUMMY",
  },
  {
    id: "INV-2026-002",
    companyName: "Larsen & Toubro",
    projectReference: "LT/PRB/MOD-B/2026",
    billToAddress: "L&T Campus, Mount Poonamallee Rd, Chennai, Tamil Nadu 600089",
    contactPerson: "S. Krishnan",
    contactPhone: "+91 98400 22110",
    clientGstin: "33AAACL0140P5ZM",
    placeOfSupply: "Tamil Nadu, India",
    paymentTerms: "Net 30 Days",
    billingPeriod: "Apr–May 2026",
    date: "2026-05-15",
    dueDate: "2026-06-15",
    items: inv2Items,
    gstRate: 18,
    ...inv2,
    // No extra costs for this invoice
    // No extra costs for this invoice
    labourCost: 20000,
    transportCost: 30000,
    miscCost: 0,
    globalDiscount: 0,
    amount: computeInvoiceAmount({
      ...inv2,
      labourCost: 20000,
      transportCost: 30000,
      miscCost: 0,
      globalDiscount: 0,
    }),


    paidAmount: inv2.amount,
    status: "PAID",
    quotationId: "DUMMY",
  },
  {
    id: "INV-2026-003",
    companyName: "Reliance Industries",
    projectReference: "RIL/SHED/PH-2/2026",
    billToAddress: "Jamnagar Refinery Complex, Gujarat 361140",
    contactPerson: "P. Joshi",
    contactPhone: "+91 98120 44556",
    clientGstin: "24AABCR1234C1Z8",
    placeOfSupply: "Gujarat, India",
    paymentTerms: "Net 30 Days",
    billingPeriod: "Apr 2026",
    date: "2026-04-10",
    dueDate: "2026-05-10",
    items: [
      line("Industrial shed structural package", "995439", 1, "Lot", 980000),
      line("Crane beam & purlins", "995439", 1, "Lot", 220000),
    ],
    gstRate: 18,
    ...totals([
      line("Industrial shed structural package", "995439", 1, "Lot", 980000),
      line("Crane beam & purlins", "995439", 1, "Lot", 220000),
    ]),
    // extra costs (none for this invoice)
    labourCost: 50000,
    transportCost: 10000,
    miscCost: 0,
    globalDiscount: 0,
    amount: computeInvoiceAmount({
      ...totals([
        line("Industrial shed structural package", "995439", 1, "Lot", 980000),
        line("Crane beam & purlins", "995439", 1, "Lot", 220000),
      ]),
      labourCost: 50000,
      transportCost: 10000,
      miscCost: 0,
      globalDiscount: 0,
    }),


    paidAmount: 0,
    status: "OVERDUE",
    quotationId: "DUMMY",
  },
  {
    id: "INV-2026-004",
    companyName: "Godrej Properties",
    projectReference: "GP/TOWER/A-WING",
    billToAddress: "Godrej One, Pirojshanagar, Mumbai, Maharashtra 400079",
    contactPerson: "N. Kapoor",
    contactPhone: "+91 98200 11223",
    clientGstin: "27AABCG5678D1Z3",
    placeOfSupply: "Maharashtra, India",
    paymentTerms: "Net 15 Days",
    billingPeriod: "May 2026",
    date: "2026-05-18",
    dueDate: "2026-06-18",
    items: inv5Items,
    gstRate: 18,
    ...inv5,
    labourCost: 10000,
    transportCost: 10000,
    miscCost: 0,
    globalDiscount: 0,
    amount: computeInvoiceAmount({
      ...inv5,
      labourCost: 10000,
      transportCost: 10000,
      miscCost: 0,
      globalDiscount: 0,
    }),


    paidAmount: 0,
    status: "PENDING",
    quotationId: "DUMMY",
  },
  {
    id: "INV-2026-005",
    companyName: "GMR Infra",
    projectReference: "GMR/ROOF/NODES/Q2",
    billToAddress: "GMR Hyderabad International Airport, Shamshabad, Telangana 500409",
    contactPerson: "A. Reddy",
    contactPhone: "+91 90000 33445",
    clientGstin: "36AABCG1234F1Z5",
    placeOfSupply: "Telangana, India",
    paymentTerms: "Net 21 Days",
    billingPeriod: "May 2026",
    date: "2026-05-20",
    dueDate: "2026-06-20",
    items: inv3Items,
    gstRate: 18,
    ...inv3,
    labourCost: 20000,
    transportCost: 5000,
    miscCost: 0,
    globalDiscount: 0,
    amount: computeInvoiceAmount({
      ...inv3,
      labourCost: 20000,
      transportCost: 5000,
      miscCost: 0,
      globalDiscount: 0,
    }),
    paidAmount: computeInvoiceAmount({
      ...inv3,
      labourCost: 20000,
      transportCost: 5000,
      miscCost: 0,
      globalDiscount: 0,
    }),
    status: "PAID",
    quotationId: "DUMMY",
  },
  {
    id: "INV-2026-006",
    companyName: "GMR Infra",
    projectReference: "GMR/WALK/BR-2026",
    billToAddress: "GMR Hyderabad International Airport, Shamshabad, Telangana 500409",
    contactPerson: "A. Reddy",
    contactPhone: "+91 90000 33445",
    clientGstin: "36AABCG1234F1Z5",
    placeOfSupply: "Telangana, India",
    paymentTerms: "Net 21 Days",
    billingPeriod: "Mar–May 2026",
    date: "2026-05-08",
    dueDate: "2026-06-08",
    items: inv4Items,
    gstRate: 18,
    ...inv4,
    labourCost: 30000,
    transportCost: 10000,
    miscCost: 0,
    globalDiscount: 0,
      amount: computeInvoiceAmount({
        ...inv4,
        taxableAmount: calcInvoiceTotals(inv4Items).taxableAmount,
        taxAmount: calcInvoiceTotals(inv4Items).taxAmount,
        labourCost: 30000,
        transportCost: 10000,
        miscCost: 0,
        globalDiscount: 0,
        gstRate: 18,
      }),
      paidAmount: computeInvoiceAmount({
        ...inv4,
        taxableAmount: calcInvoiceTotals(inv4Items).taxableAmount,
        taxAmount: calcInvoiceTotals(inv4Items).taxAmount,
        labourCost: 30000,
        transportCost: 10000,
        miscCost: 0,
        globalDiscount: 0,
        gstRate: 18,
      }),
      status: "PAID",
      quotationId: "DUMMY",
  },
];

export function calcInvoiceTotals(
  items: InvoiceLineItem[]
): { taxableAmount: number; taxAmount: number; amount: number } {
  const taxableAmount = items.reduce((s, i) => s + (i.qty * i.unitPrice || i.amount), 0);
  // Compute tax per line item using each item's gstRate
  const taxAmount = Math.round(
    items.reduce((s, i) => {
      const itemAmt = i.qty * i.unitPrice || i.amount;
      return s + (itemAmt * (i.gstRate || 0)) / 100;
    }, 0)
  );
  return { taxableAmount, taxAmount, amount: taxableAmount + taxAmount };
}

export function normalizeInvoiceItems(items: InvoiceLineItem[]): InvoiceLineItem[] {
  return items.map((i) => ({
    ...i,
    amount: i.qty * i.unitPrice,
  }));
}

/** Compute total invoice amount including extra costs, GST on extra, and discount */
export function computeInvoiceAmount(inv: { taxableAmount: number; taxAmount: number; gstRate?: number; labourCost?: number; transportCost?: number; miscCost?: number; globalDiscount?: number; }): number {
  const baseAmount = inv.taxableAmount + inv.taxAmount;
  const extraBase = (inv.labourCost ?? 0) + (inv.transportCost ?? 0) + (inv.miscCost ?? 0);
  const extraTax = Math.round(extraBase * ((inv.gstRate ?? 0) / 100));
  const discount = inv.globalDiscount ?? 0;
  return baseAmount + extraBase + extraTax - discount;
}

/** Compact display for large INR values in stats/cells */
export function formatINRCompact(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_00_00_000) return `₹${(value / 1_00_00_000).toFixed(2)} Cr`;
  if (abs >= 1_00_000) return `₹${(value / 1_00_000).toFixed(2)} L`;
  if (abs >= 1_000) return `₹${(value / 1_000).toFixed(1)}K`;
  return `₹${value.toLocaleString("en-IN")}`;
}
