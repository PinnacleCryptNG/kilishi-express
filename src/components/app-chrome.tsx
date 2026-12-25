"use client";

import type { ReactNode } from "react";
import { CartProvider, useCart } from "@/components/cart-context";
import { Header } from "@/components/header";
import { CartDrawer } from "@/components/cart-drawer";
import { MobileCartBar } from "@/components/mobile-cart-bar";
import { SiteFooter } from "@/components/site-footer";

function ChromeInner({ children }: { children: ReactNode }) {
  const { itemCount, ready, drawerOpen } = useCart();
  const padForBar = ready && itemCount > 0 && !drawerOpen;

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header />
      <main id="main" className={padForBar ? "pb-24 md:pb-0" : undefined}>
        {children}
      </main>
      <SiteFooter />
      <CartDrawer />
      <MobileCartBar />
    </>
  );
}

export function AppChrome({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <ChromeInner>{children}</ChromeInner>
    </CartProvider>
  );
}
