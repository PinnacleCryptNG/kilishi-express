export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString("en-NG")}`;
}

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}
