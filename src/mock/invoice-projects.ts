/** Dummy invoice projects — autofill client, address, line items (no quotation dependency). */
export type InvoiceProjectOption = {
  id: string;
  label: string;
  companyName: string;
  billToAddress: string;
  contactPerson: string;
  contactPhone: string;
  clientGstin: string;
  projectReference: string;
  placeOfSupply: string;
  paymentTerms: string;
  billingPeriod: string;
  items: { description: string; sac: string; qty: number; unit: string; unitPrice: number; gstRate: number }[];
};

export const INVOICE_PROJECT_OPTIONS: InvoiceProjectOption[] = [
  {
    id: "proj-gantry-12",
    label: "Gantry Girder 12m — Tata Projects",
    companyName: "Tata Projects Ltd",
    billToAddress: "Plot 42, Industrial Area, Pune, Maharashtra 411001",
    contactPerson: "R. Mehta",
    contactPhone: "+91 98765 11101",
    clientGstin: "27AAACT2727Q1ZW",
    projectReference: "TP/GANTRY/12M/2026",
    placeOfSupply: "Maharashtra, India",
    paymentTerms: "Net 15 Days",
    billingPeriod: "May 2026",
    items: [
      { description: "Fabrication — Gantry Girder 12m (MS)", sac: "995439", qty: 1, unit: "Lot", unitPrice: 620000, gstRate: 18 },
      { description: "On-site erection & alignment", sac: "995439", qty: 1, unit: "Lot", unitPrice: 180000, gstRate: 18 },
      { description: "Transport to site (Pune)", sac: "996519", qty: 1, unit: "Trip", unitPrice: 94000, gstRate: 18 },
    ],
  },
  {
    id: "proj-pipe-rack",
    label: "Pipe Rack Module B — L&T",
    companyName: "Larsen & Toubro",
    billToAddress: "L&T Campus, Mount Poonamallee Rd, Chennai, Tamil Nadu 600089",
    contactPerson: "S. Krishnan",
    contactPhone: "+91 98400 22110",
    clientGstin: "33AAACL0140P5ZM",
    projectReference: "LT/PRB/MOD-B/2026",
    placeOfSupply: "Tamil Nadu, India",
    paymentTerms: "Net 30 Days",
    billingPeriod: "Apr–May 2026",
    items: [
      { description: "Pipe rack structural fabrication", sac: "995439", qty: 1, unit: "Lot", unitPrice: 380000, gstRate: 18 },
      { description: "Welding & NDT as per spec", sac: "998314", qty: 1, unit: "Lot", unitPrice: 70000, gstRate: 18 },
    ],
  },
  {
    id: "proj-roof-nodes",
    label: "Terminal Roof Nodes — GMR Infra",
    companyName: "GMR Infra",
    billToAddress: "GMR Hyderabad International Airport, Shamshabad, Telangana 500409",
    contactPerson: "A. Reddy",
    contactPhone: "+91 90000 33445",
    clientGstin: "36AABCG1234F1Z5",
    projectReference: "GMR/ROOF/NODES/Q2",
    placeOfSupply: "Telangana, India",
    paymentTerms: "Net 21 Days",
    billingPeriod: "May 2026",
    items: [
      { description: "Roof node fabrication (set of 24)", sac: "995439", qty: 24, unit: "Nos", unitPrice: 18500, gstRate: 18 },
      { description: "Hot-dip galvanizing", sac: "998811", qty: 24, unit: "Nos", unitPrice: 3200, gstRate: 18 },
    ],
  },
  {
    id: "proj-walkway",
    label: "Walkway Bridges — GMR Infra",
    companyName: "GMR Infra",
    billToAddress: "GMR Hyderabad International Airport, Shamshabad, Telangana 500409",
    contactPerson: "A. Reddy",
    contactPhone: "+91 90000 33445",
    clientGstin: "36AABCG1234F1Z5",
    projectReference: "GMR/WALK/BR-2026",
    placeOfSupply: "Telangana, India",
    paymentTerms: "Net 21 Days",
    billingPeriod: "Mar–May 2026",
    items: [
      { description: "Pedestrian walkway bridge — supply", sac: "995439", qty: 2, unit: "Nos", unitPrice: 245000, gstRate: 18 },
      { description: "Installation & handrail", sac: "995439", qty: 2, unit: "Nos", unitPrice: 55000, gstRate: 18 },
    ],
  },
  {
    id: "proj-loading-bay",
    label: "Loading Bay Frame — Adani Ports",
    companyName: "Adani Ports & SEZ",
    billToAddress: "Mundra Port, Kutch, Gujarat 370421",
    contactPerson: "V. Shah",
    contactPhone: "+91 98250 77881",
    clientGstin: "24AABCA1234B1Z2",
    projectReference: "APSEZ/LBF/2026-01",
    placeOfSupply: "Gujarat, India",
    paymentTerms: "Net 15 Days",
    billingPeriod: "May 2026",
    items: [
      { description: "Loading bay MS frame fabrication", sac: "995439", qty: 1, unit: "Lot", unitPrice: 290000, gstRate: 18 },
      { description: "Primer & industrial enamel coat", sac: "998811", qty: 1, unit: "Lot", unitPrice: 60000, gstRate: 18 },
    ],
  },
];

export function getInvoiceProjectById(id: string): InvoiceProjectOption | undefined {
  return INVOICE_PROJECT_OPTIONS.find((p) => p.id === id);
}
