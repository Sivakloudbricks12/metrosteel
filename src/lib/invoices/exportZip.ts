import JSZip from "jszip";
import type { Invoice } from "@/mock/invoices";
import { generateInvoicePdfBlob, sanitizeFilename } from "./invoicePdf";

export function filterInvoicesByDate(
  invoices: Invoice[],
  startDate: string,
  endDate: string,
): Invoice[] {
  if (!startDate || !endDate) return [];
  return invoices.filter((inv) => inv.date >= startDate && inv.date <= endDate);
}

export async function exportInvoicesZip(
  invoices: Invoice[],
  options?: { zipName?: string; onProgress?: (done: number, total: number) => void },
): Promise<void> {
  if (invoices.length === 0) {
    throw new Error("No invoices in the selected date range.");
  }

  const zip = new JSZip();
  const folder = zip.folder("invoices");
  if (!folder) throw new Error("Could not create ZIP folder.");

  let done = 0;
  for (const inv of invoices) {
    const blob = generateInvoicePdfBlob(inv);
    const buffer = await blob.arrayBuffer();
    folder.file(`${sanitizeFilename(inv.id)}.pdf`, buffer);
    done += 1;
    options?.onProgress?.(done, invoices.length);
  }

  const zipBlob = await zip.generateAsync({ type: "blob" });
  const name =
    options?.zipName ??
    `metro-invoices-${invoices[0]?.date ?? "export"}_to_${invoices[invoices.length - 1]?.date ?? "export"}.zip`;

  const url = URL.createObjectURL(zipBlob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
