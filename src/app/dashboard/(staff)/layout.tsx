import type { ReactNode } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { AccountCard, AccountMenu } from "@/components/dashboard/account";
import { DashboardNav } from "@/components/dashboard/nav";
import { localMode } from "@/lib/server/db";
import { requireStaff } from "@/lib/server/staff";

export const instant = false;

export default async function StaffLayout({ children }: { children: ReactNode }) {
  const me = await requireStaff();
  return (
    <div className="lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto bg-bg p-4 lg:flex">
        <Link href="/dashboard" aria-label="Orders" className="mb-8 self-start px-2 pt-2">
          <BrandLogo />
        </Link>
        <DashboardNav role={me.role} place="side" />
        <div className="mt-auto grid gap-4 pt-6">
          {localMode ? <p className="rounded-xl bg-accent-soft px-3 py-2.5 leading-snug">Practice mode. These orders are made up.</p> : null}
          <AccountCard name={me.name} role={me.role} />
        </div>
      </aside>

      <div className="min-w-0">
        <header className="dash-safe flex min-h-18 items-center justify-between gap-4 bg-bg py-2 lg:hidden">
          <Link href="/dashboard" aria-label="Orders" className="shrink-0">
            <BrandLogo />
          </Link>
          <div className="flex min-w-0 items-center gap-3">
            {localMode ? <p className="text-right leading-tight text-muted">Practice mode</p> : null}
            <AccountMenu name={me.name} role={me.role} />
          </div>
        </header>
        <main className="dash-main">{children}</main>
      </div>
      <DashboardNav role={me.role} place="dock" />
    </div>
  );
}
