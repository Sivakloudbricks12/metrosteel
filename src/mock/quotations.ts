export type QuotationStatus =
  | "DRAFT"
  | "SENT"
  | "VIEWED"
  | "APPROVED"
  | "REJECTED"
  | "EXPIRED";

export interface LineItem {
  id: string;
  description: string;
  qty: number;
  unit: string;
  rate: number;
  discount: number;
  taxRate: number;
  amount: number;
  hsn?: string;
}

export interface Quotation {
  id: string;
  leadId: string;
  companyName: string;
  contactPerson?: string;
  contactEmail?: string;
  projectReference?: string;
  date: string;
  expiryDate: string;
  currency: string;
  items: LineItem[];
  subTotal: number;
  discountTotal: number;
  taxTotal: number;
  grandTotal: number;
  status: QuotationStatus;
  version: number;
  description?: string;
  paymentTerms?: string;
  notes?: string;
  owner?: string;
  sendViaEmail?: boolean;
  sendViaWhatsApp?: boolean;
  // Additional cost fields for calculations
  labourCost?: number;
  miscCost?: number;
  gstRate?: number;
  labourGstRate?: number;
  transportGstRate?: number;
  transportCost?: number;
  globalDiscount?: number;
  remark?: string;
}

export const MOCK_QUOTATIONS: Quotation[] = [

//   {
//     id: "QT-2026-002",
//     leadId: "LD-1002",
//     companyName: "Larsen & Toubro",
//     contactPerson: "Priya Nair",
//     contactEmail: "priya.nair@lnt.com",
//     projectReference: "TRA-2026-014",
//     date: "2026-05-12",
//     expiryDate: "2026-06-12",
//     currency: "INR",
//     status: "SENT",
//     version: 2,
//     items: [
//       {
//         id: "1",
//         description: "Industrial Platform Assembly",
//         qty: 2,
//         unit: "Set",
//         rate: 0,
//         discount: 0,
//         taxRate: 18,
//         amount: 900000,
//       },
//     ],
//     subTotal: 900000,
//     discountTotal: 0,
//     taxTotal: 162000,
//     grandTotal: 1062000,
//     description: "Complete assembly and commissioning of industrial platform assemblies.",
//     paymentTerms: "30% on order confirmation, 40% after delivery, 30% on project sign-off.",
//     owner: "Aarav Mehta",
//     notes: "Follow up with the project coordinator before shipment.",
//   },
 ];
