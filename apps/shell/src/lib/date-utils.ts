/**
 * Signed difference in whole calendar months between targetDate and today.
 * Negative = already past, 0 = this month, positive = months away.
 */
export function monthsRemaining(targetDate: string): number {
  const now = new Date();
  const target = new Date(targetDate);
  return (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth());
}
