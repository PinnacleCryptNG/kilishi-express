"use client";

import type { ReactNode } from "react";
import { CartProvider, useCart } from "@/components/cart-context";
import { StorefrontProvider } from "@/components/storefront-context";
import { AnnouncementBar, Header } from "@/components/header";
import { CartDrawer } from "@/components/cart-drawer";
import { MobileCartBar } from "@/components/mobile-cart-bar";
import { SiteFooter } from "@/components/site-footer";
import { SearchModal } from "@/components/search-modal";
import { QuickView } from "@/components/quick-view";

function ChromeInner({ children }: { children: ReactNode }) {
  const { itemCount, ready, drawerOpen } = useCart();
  const padForBar = ready && itemCount > 0 && !drawerOpen;

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <AnnouncementBar />
      <Header />
      <main id="main" className={padForBar ? "pb-24 md:pb-0" : undefined}>
        {children}
      </main>
      <SiteFooter />
      <CartDrawer />
      <MobileCartBar />
      <SearchModal />
      <QuickView />
    </>
  );
}

export function AppChrome({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <StorefrontProvider>
        <ChromeInner>{children}</ChromeInner>
      </StorefrontProvider>
    </CartProvider>
  );
}
