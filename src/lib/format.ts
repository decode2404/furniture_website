/**
 * Formats a whole-rupee integer in Indian numbering style (e.g. ₹1,45,000).
 */
export function formatInr(amountInr: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amountInr);
}

/**
 * Extracts the 18% GST portion embedded inside a GST-inclusive INR price.
 */
export function extractIncludedGst(inclusiveInr: number, gstRate = 18): {
  baseAmountInr: number;
  gstAmountInr: number;
} {
  const divisor = 1 + gstRate / 100;
  const baseAmountInr = Math.round(inclusiveInr / divisor);
  const gstAmountInr = inclusiveInr - baseAmountInr;
  return { baseAmountInr, gstAmountInr };
}
