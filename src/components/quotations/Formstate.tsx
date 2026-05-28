import {
  type LineItem,
  type Quotation,
  type QuotationStatus,
} from "@/mock/quotations";

export type FormState = Omit<
  Quotation,
  "subTotal" | "discountTotal" | "taxTotal" | "grandTotal"
> & {
  sendViaEmail: boolean;
  sendViaWhatsApp: boolean;
  labourCost: number;
  miscCost: number;
  gstRate: number;
  labourGstRate: number;
  transportGstRate: number;
  transportCost: number;
  globalDiscount: number;
  remark: string;
};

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

export const emptyForm = (id: string): FormState => ({
  id,
  version: 1,
  status: "DRAFT",
  companyName: "",
  contactPerson: "",
  contactEmail: "",
  leadId: "",
  projectReference: "",
  date: new Date().toISOString().split("T")[0],
  expiryDate: new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
  currency: "INR",
  items: [newItem()],
  paymentTerms: "50% advance, 50% on completion",
  description: "",
  notes: "",
  owner: "Aarav Mehta",
  sendViaEmail: false,
  sendViaWhatsApp: false,
  labourCost: 0,
  miscCost: 0,
  gstRate: 18,
  labourGstRate: 18,
  transportGstRate: 18,
  transportCost: 0,
  globalDiscount: 0,
  remark: "",
});
