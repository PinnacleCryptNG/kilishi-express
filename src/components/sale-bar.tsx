"use client";

import { useCatalogue } from "@/components/catalogue-context";
import { saleLastDay } from "@/lib/sale";

/** Above the header on every shop page while a discount is running. */
export function SaleBar() {
  const { sale } = useCatalogue();
  if (!sale) return null;
  return (
    <aside className="sale-bar" aria-label="Discount">
      <p className="figure sale-bar-cut">{sale.percent}% off everything</p>
      <p className="sale-bar-text">
        Only when you order on this website. <span className="whitespace-nowrap">Ends {saleLastDay(sale.endsAt)}.</span>
      </p>
    </aside>
  );
}
