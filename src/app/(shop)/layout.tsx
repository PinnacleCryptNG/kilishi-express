import type { ReactNode } from "react";
import { AppChrome } from "@/components/app-chrome";
import { openingGate } from "@/components/opening";
import { VisitorCount } from "@/components/visitor-count";
import { getLiveCatalogue } from "@/lib/server/catalogue";

export default async function ShopLayout({ children }: { children: ReactNode }) {
  const live = await getLiveCatalogue();
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: openingGate }} />
      <AppChrome live={live}>{children}</AppChrome>
      <VisitorCount />
    </>
  );
}
