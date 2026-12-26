import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: { absolute: "Kilishi Express dashboard" },
  robots: { index: false, follow: false },
};

// Lets the bottom menu sit clear of the iPhone home bar.
export const viewport: Viewport = { viewportFit: "cover" };

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-dvh bg-surface">{children}</div>;
}
