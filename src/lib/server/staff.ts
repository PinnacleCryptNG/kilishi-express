import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import type { Me, Role } from "@/lib/dashboard";
import { databaseReady, DatabaseError, staffCall } from "@/lib/server/db";

export const getMe = cache(async (): Promise<Me | null> => {
  await connection();
  if (!databaseReady) return null;
  try {
    return await staffCall<Me | null>("staff_me");
  } catch (error) {
    if (error instanceof DatabaseError && error.message.includes("not_allowed")) return null;
    throw error;
  }
});

/** For pages. The database checks again on every read and change. */
export async function requireStaff(roles: Role[] = ["owner", "manager", "staff"]): Promise<Me> {
  const me = await getMe();
  if (!me) redirect("/dashboard/sign-in");
  if (!roles.includes(me.role)) redirect("/dashboard");
  return me;
}

/** Checks the person and reads the page's data together, so a page waits for one trip, not two. */
export async function staffPage<T>(name: `staff_${string}`, args: object = {}, roles?: Role[]): Promise<{ me: Me; data: T }> {
  const reading = staffCall<T>(name, args);
  reading.catch(() => {}); // Someone without access is sent away below before this is looked at.
  const me = await requireStaff(roles);
  return { me, data: await reading };
}

export function plainError(error: unknown): string {
  const message = error instanceof Error ? error.message : "";
  const short = message.match(/not_enough_stock:(\d+):(.+)/);
  if (short) return `Only ${short[1]} left of ${short[2]}. Update the stock on the Products page first.`;
  if (message.includes("not_allowed")) return "Your account can’t do this. Ask the owner for access.";
  if (message.includes("fee_first")) return "Set the delivery fee first, so the total is right.";
  if (message.includes("already_paid")) return "This order is paid. Mark it as not paid before changing the fee.";
  if (message.includes("cancel_first")) return "Cancel this order before you delete it.";
  if (message.includes("was_paid")) return "This order was paid, so it stays as a record.";
  if (message.includes("cancelled")) return "This order is cancelled. Reopen it first.";
  console.error(error);
  return "That didn’t save. Check your connection and try again.";
}
