/** Default chart currency formatter (₹ locale). */
export function formatCurrencyINR(amount: number): string {
  return amount.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });
}
