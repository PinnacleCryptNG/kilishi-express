"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CashIcon, OrdersIcon, PeopleIcon, PouchIcon, ReviewIcon, SalesIcon, VisitIcon } from "@/components/icons";
import type { Role } from "@/lib/dashboard";

const places = [
  { href: "/dashboard", tone: "yellow", label: "Orders", icon: OrdersIcon, roles: ["owner", "manager", "staff"] },
  { href: "/dashboard/products", tone: "green", label: "Products", icon: PouchIcon, roles: ["owner", "manager", "staff"] },
  { href: "/dashboard/sales", tone: "red", label: "Sales", icon: SalesIcon, roles: ["owner", "manager"] },
  { href: "/dashboard/visitors", tone: "green", label: "Visitors", icon: VisitIcon, roles: ["owner", "manager"], sideOnly: true },
  { href: "/dashboard/reviews", tone: "yellow", label: "Reviews", icon: ReviewIcon, roles: ["owner", "manager"] },
  { href: "/dashboard/payment", tone: "roast", label: "Payment", icon: CashIcon, roles: ["owner"] },
  { href: "/dashboard/staff", tone: "orange", label: "Staff", icon: PeopleIcon, roles: ["owner"] },
];

/** Down the side on a computer, under the thumb on a phone or tablet. A seventh place would not fit there, so Visitors opens from Sales. */
export function DashboardNav({ role, place }: { role: Role; place: "side" | "dock" }) {
  const path = usePathname();
  const side = place === "side";
  return (
    <nav aria-label="Dashboard" className={side ? "grid gap-1.5" : "dash-dock"}>
      {places.filter((entry) => entry.roles.includes(role) && (side || !entry.sideOnly)).map(({ href, tone, label, icon: Icon }) => {
        const current = href === "/dashboard" ? path === href || path.startsWith("/dashboard/orders") : path.startsWith(href) || (!side && href === "/dashboard/sales" && path.startsWith("/dashboard/visitors"));
        return (
          <Link
            key={href}
            href={href}
            data-tone={tone}
            aria-current={current ? "page" : undefined}
            className={`${
              side
                ? "flex min-h-14 items-center gap-3.5 rounded-xl px-4 text-xl"
                : "flex min-h-15 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl dash-label max-[23rem]:tracking-tight sm:flex-row sm:gap-2.5 sm:text-lg"
            } leading-none font-extrabold transition-colors ${current ? "bg-sheet text-on-sheet" : "text-ink hover:bg-surface"}`}
          >
            <Icon className={`${side ? "h-7 w-7" : "h-6.5 w-6.5"} shrink-0`} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
