"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { CatalogueProvider } from "@/components/catalogue-context";
import type { LiveCatalogue } from "@/lib/catalog";
import { CartProvider, useCart } from "@/components/cart-context";
import { StorefrontProvider } from "@/components/storefront-context";
import { Header } from "@/components/header";
import { CartDrawer } from "@/components/cart-drawer";
import { MobileCartBar } from "@/components/mobile-cart-bar";
import { SaleBar } from "@/components/sale-bar";
import { SiteFooter } from "@/components/site-footer";
import { VisitSteps } from "@/components/visit-steps";

function ChromeInner({ children }: { children: ReactNode }) {
  const { itemCount, ready, drawerOpen } = useCart();
  const padForBar = ready && itemCount > 0 && !drawerOpen;

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SaleBar />
      <Header />
      <main id="main" className={padForBar ? "pb-24 md:pb-0" : undefined}>
        {children}
      </main>
      <SiteFooter />
      <CartDrawer />
      <MobileCartBar />
      <VisitSteps />
    </>
  );
}

export function AppChrome({ live, children }: { live: LiveCatalogue; children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <CatalogueProvider live={live}>
      <CartProvider>
        <StorefrontProvider>
          <ChromeInner>{children}</ChromeInner>
        </StorefrontProvider>
      </CartProvider>
      </CatalogueProvider>
    </MotionConfig>
  );
}
