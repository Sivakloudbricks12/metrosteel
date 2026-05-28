export interface ClientProfile {
  name: string;
  gstin: string;
  email: string;
  phone: string;
  city: string;
  totalInvoiced: number;
  totalPaid: number;
  totalPending: number;
  lastInvoiceId: string;
  preferredMethod: "NEFT" | "UPI" | "CHEQUE" | "CASH";
  upiId?: string;
  neftAccountNo?: string;
  neftIfsc?: string;
}

export const DUMMY_CLIENTS: ClientProfile[] = [
  {
    name: "Tata Projects Ltd",
    gstin: "27AAACT2727Q1Z8",
    email: "accounts@tataprojects.com",
    phone: "+91-22-6745-8000",
    city: "Mumbai",
    totalInvoiced: 18000,
    totalPaid: 7000,
    totalPending: 11000,
    lastInvoiceId: "INV-2026-001",
    preferredMethod: "NEFT",
    neftAccountNo: "00110045678901",
    neftIfsc: "SBIN0001234",
  },
  {
    name: "Larsen & Toubro",
    gstin: "27AAACL1234B1Z2",
    email: "finance@lntecc.com",
    phone: "+91-22-6752-5656",
    city: "Mumbai",
    totalInvoiced: 34000,
    totalPaid: 34000,
    totalPending: 0,
    lastInvoiceId: "INV-2026-002",
    preferredMethod: "NEFT",
    neftAccountNo: "00220056789012",
    neftIfsc: "HDFC0002345",
  },
  // {
  //   name: "Shapoorji Pallonji",
  //   gstin: "27AAACS5432C1Z5",
  //   email: "payments@shapoorji.com",
  //   phone: "+91-22-6749-0000",
  //   city: "Mumbai",
  //   totalInvoiced: 98000,
  //   totalPaid: 49000,
  //   totalPending: 49000,
  //   lastInvoiceId: "INV-2026-004",
  //   preferredMethod: "CHEQUE",
  // },
  // {
  //   name: "Afcons Infrastructure",
  //   gstin: "27AAACF8765D1Z3",
  //   email: "accounts@afcons.com",
  //   phone: "+91-22-6680-7070",
  //   city: "Mumbai",
  //   totalInvoiced: 21000,
  //   totalPaid: 10000,
  //   totalPending: 11000,
  //   lastInvoiceId: "INV-2026-005",
  //   preferredMethod: "UPI",
  //   upiId: "afcons.payments@icici",
  // },
  // {
  //   name: "KEC International",
  //   gstin: "27AAACK3456E1Z7",
  //   email: "finance@kecrpg.com",
  //   phone: "+91-22-4040-1515",
  //   city: "Mumbai",
  //   totalInvoiced: 8000,
  //   totalPaid: 2000,
  //   totalPending: 6000,
  //   lastInvoiceId: "INV-2026-003",
  //   preferredMethod: "NEFT",
  //   neftAccountNo: "00330067890123",
  //   neftIfsc: "AXIS0003456",
  // },
  // {
  //   name: "Welspun Corp",
  //   gstin: "24AAACW9876F1Z4",
  //   email: "accounts@welspun.com",
  //   phone: "+91-2836-661444",
  //   city: "Anjar",
  //   totalInvoiced: 42000,
  //   totalPaid: 42000,
  //   totalPending: 0,
  //   lastInvoiceId: "INV-2026-006",
  //   preferredMethod: "UPI",
  //   upiId: "welspun.corp@hdfcbank",
  // },
  // {
  //   name: "JSW Steel",
  //   gstin: "29AAACJ2345G1Z6",
  //   email: "payments@jsw.in",
  //   phone: "+91-22-4286-1000",
  //   city: "Mumbai",
  //   totalInvoiced: 20000,
  //   totalPaid: 14000,
  //   totalPending: 6000,
  //   lastInvoiceId: "INV-2026-027",
  //   preferredMethod: "NEFT",
  //   neftAccountNo: "00440078901234",
  //   neftIfsc: "ICIC0004567",
  // },
  // {
  //   name: "Bharat Heavy Electricals",
  //   gstin: "07AAACB7654H1Z9",
  //   email: "finance@bhel.in",
  //   phone: "+91-11-6633-7000",
  //   city: "New Delhi",
  //   totalInvoiced: 12000,
  //   totalPaid: 10000,
  //   totalPending: 2000,
  //   lastInvoiceId: "INV-2026-024",
  //   preferredMethod: "CHEQUE",
  // },
];

export function getClientProfile(name: string): ClientProfile | undefined {
  return DUMMY_CLIENTS.find((c) => c.name === name);
}
