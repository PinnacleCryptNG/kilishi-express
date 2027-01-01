import type { BankDetails, Invoice, InvoiceItem, OrderStatus } from "@/lib/invoice";
import type { VisitSource } from "@/lib/visit";

export type Role = "owner" | "manager" | "staff";
export type Me = { userId: string; name: string; email: string; role: Role };

export const roleText: Record<Role, { label: string; can: string }> = {
  owner: { label: "Owner", can: "Everything, including who has access" },
  manager: { label: "Manager", can: "Orders, stock, prices, photos, sales and reviews" },
  staff: { label: "Staff", can: "Orders and stock only" },
};

export type OrderRow = {
  id: string;
  ref: string;
  name: string;
  fulfilment: "pickup" | "delivery";
  cityState: string;
  status: OrderStatus;
  paidAt: string | null;
  createdAt: string;
  needsFee: boolean;
  total: number;
  items: Omit<InvoiceItem, "unitPrice" | "listPrice">[];
};
export type OrderList = { counts: Partial<Record<OrderStatus, number>>; orders: OrderRow[] };
export type StaffOrder = Invoice & {
  id: string;
  phone: string;
  activity: { at: string; who: string; what: string }[];
};
export type StockProduct = {
  id: string;
  name: string;
  unit: "pack" | "kg";
  photo: string | null;
  prices: { choiceId: string; label: string; price: number }[];
  variants: { id: string; label: string; stock: number | null }[];
};
export type Sales = {
  total: number;
  orders: number;
  before: number;
  delivery: number;
  unpaid: number;
  days: { day: string; total: number }[];
  products: (Omit<InvoiceItem, "unitPrice" | "listPrice"> & { total: number })[];
};
/** Counted once per phone or browser each day, so nobody is identified. */
export type Visits = {
  /** The first day anything was counted, or null before the first visit. */
  since: string | null;
  before: number | null;
  steps: { visit: number; looked: number; added: number; opened: number; ordered: number };
  sources: { source: VisitSource; visits: number; orders: number; value: number }[];
  days: { day: string; total: number }[];
};
export type Person = { userId: string; name: string; email: string; role: Role; active: boolean; me: boolean };

export type ShopSettings = BankDetails & { kadunaFee: number };

/** Days are Kaduna dates such as 2027-01-04. Percent is 0 when there is no discount. */
export type SaleSettings = { today: string; percent: number; on: boolean; firstDay: string | null; lastDay: string | null };

export type Result = { error?: string };
export type SignInResult = Result & { signedIn?: boolean; checked?: boolean };

export function statusText(status: OrderStatus, fulfilment: "pickup" | "delivery"): string {
  if (status === "new") return "New";
  if (status === "confirmed") return "Packing";
  if (status === "ready") return fulfilment === "pickup" ? "Ready for pickup" : "Out for delivery";
  if (status === "done") return fulfilment === "pickup" ? "Collected" : "Delivered";
  return "Cancelled";
}

/** Turns a Nigerian or international number into the form wa.me needs. */
export function whatsappNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("0") && !digits.startsWith("00") ? `234${digits.slice(1)}` : digits.replace(/^00/, "");
}
