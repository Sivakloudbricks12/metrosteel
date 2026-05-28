import JSZip from "jszip";
import type { Quotation } from "@/mock/quotations";
import { generateQuotationPdfBlob, sanitizeFilename } from "./quotationPdf";

export function filterQuotationsByDate(
  quotations: Quotation[],
  startDate: string,
  endDate: string,
): Quotation[] {
  if (!startDate || !endDate) return [];
  return quotations.filter((q) => q.date >= startDate && q.date <= endDate);
}

export async function exportQuotationsZip(
  quotations: Quotation[],
  options?: { zipName?: string; onProgress?: (done: number, total: number) => void },
): Promise<void> {
  if (quotations.length === 0) {
    throw new Error("No quotations in the selected date range.");
  }

  const zip = new JSZip();
  const folder = zip.folder("quotations");
  if (!folder) throw new Error("Could not create ZIP folder.");

  let done = 0;
  for (const quote of quotations) {
    const blob = generateQuotationPdfBlob(quote);
    const buffer = await blob.arrayBuffer();
    folder.file(`${sanitizeFilename(quote.id)}.pdf`, buffer);
    done += 1;
    options?.onProgress?.(done, quotations.length);
  }

  const zipBlob = await zip.generateAsync({ type: "blob" });
  const name =
    options?.zipName ??
    `metro-quotations-${quotations[0]?.date ?? "export"}_to_${quotations[quotations.length - 1]?.date ?? "export"}.zip`;

  const url = URL.createObjectURL(zipBlob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
