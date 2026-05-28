/* src/utils/format.ts */

/**
 * Formats a number as Indian Rupees.
 * @param value Number to format.
 * @param showSymbol Whether to prepend the ₹ symbol. Defaults to true.
 * @returns Formatted string, e.g., "₹ 12,34,567.00".
 */
export function formatINR(value: number, showSymbol: boolean = true): string {
  const formatter = new Intl.NumberFormat('en-IN', {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const formatted = formatter.format(value);
  return showSymbol ? `₹ ${formatted}` : formatted;
}

/**
 * Formats a number into a compact representation using Indian terms.
 * - Thousands => K (e.g., 12.3K)
 * - Lakhs => L (e.g., 4.5L)
 * - Crores => Cr (e.g., 1.2Cr)
 * @param value Number to format.
 * @returns Compact string.
 */
export function formatCompact(value: number): string {
  const abs = Math.abs(value);
  let result: string;
  if (abs >= 1e7) {
    result = `${(value / 1e7).toFixed(2)}Cr`;
  } else if (abs >= 1e5) {
    result = `${(value / 1e5).toFixed(2)}L`;
  } else if (abs >= 1e3) {
    result = `${(value / 1e3).toFixed(2)}K`;
  } else {
    result = value.toString();
  }
  return result;
}

/**
 * Formats a monetary amount in Indian Rupees using Crore/Lakh notation.
 * For values < 1 lakh, returns standard INR format.
 * @param amount Number to format.
 * @returns Formatted string, e.g., "1.23 Cr" or "₹ 12,345.00".
 */
export function formatRupeeCr(amount: number): string {
  const abs = Math.abs(amount);
  if (abs >= 1e7) {
    return `${(amount / 1e7).toFixed(2)} Cr`;
  }
  if (abs >= 1e5) {
    return `${(amount / 1e5).toFixed(2)} L`;
  }
  return formatINR(amount);
}
