import JSZip from "jszip";
import type { Payment } from "@/mock/payments";
import { generatePaymentReceiptPdfBlob, sanitizePaymentFilename } from "./paymentReceiptPdf";

export function filterPaymentsByDate(
  payments: Payment[],
  startDate: string,
  endDate: string,
): Payment[] {
  if (!startDate || !endDate) return [];
  return payments.filter((p) => p.date >= startDate && p.date <= endDate);
}

export async function exportPaymentsZip(
  payments: Payment[],
  options?: { zipName?: string; onProgress?: (done: number, total: number) => void },
): Promise<void> {
  if (payments.length === 0) {
    throw new Error("No payments in the selected date range.");
  }

  const zip = new JSZip();
  const folder = zip.folder("payment-receipts");
  if (!folder) throw new Error("Could not create ZIP folder.");

  let done = 0;
  for (const payment of payments) {
    const blob = generatePaymentReceiptPdfBlob(payment);
    const buffer = await blob.arrayBuffer();
    folder.file(`${sanitizePaymentFilename(payment.id)}.pdf`, buffer);
    done += 1;
    options?.onProgress?.(done, payments.length);
  }

  const zipBlob = await zip.generateAsync({ type: "blob" });
  const name =
    options?.zipName ??
    `metro-payment-receipts_${payments[0]?.date ?? "export"}_to_${payments[payments.length - 1]?.date ?? "export"}.zip`;

  const url = URL.createObjectURL(zipBlob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
