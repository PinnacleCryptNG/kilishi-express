/** The website discount as the database keeps it. Sent before it starts too. */
export type LiveSale = { percent: number; startsAt: string; endsAt: string; on: boolean };

/** What a page needs while the discount is running. */
export type Sale = { percent: number; endsAt: string };

/** Whole naira, rounded the same way as private.sale_price in the database. */
export const salePrice = (price: number, percent: number) => Math.floor((price * (100 - percent) + 50) / 100);

export const runningSale = (sale: LiveSale | null | undefined): Sale | null =>
  sale?.on ? { percent: sale.percent, endsAt: sale.endsAt } : null;

/** The last whole day of the discount in Kaduna, such as "Monday 4 January". */
export function saleLastDay(endsAt: string): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", weekday: "long", day: "numeric", month: "long" })
    .format(new Date(new Date(endsAt).getTime() - 1))
    .replace(",", "");
}
