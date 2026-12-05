export function formatTzs(amount: number): string {
  return `TZS ${amount.toLocaleString('en-TZ', { maximumFractionDigits: 0 })}`;
}
