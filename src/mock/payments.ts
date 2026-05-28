export interface Payment {
  id: string;
  invoiceId: string;
  client: string;
  amount: number;
  method: "NEFT" | "UPI" | "CHEQUE" | "CASH";
  date: string;
  status: "COMPLETED" | "PENDING" | "FAILED";
  neftRef?: string;
  upiId?: string;
}

export const MOCK_PAYMENTS: Payment[] = [
  {
    id: "PAY-1001",
    invoiceId: "INV-2026-001",
    client: "Tata Projects Ltd",
    amount: 500000,
    method: "NEFT",
    date: "2026-05-14",
    status: "COMPLETED",
    neftRef: "NEFT20260514001 / SBIN0001234",
  }

];
