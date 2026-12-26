"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Looks for new orders every half minute while the page is on screen. */
export function LiveRefresh({ fresh }: { fresh: number }) {
  const router = useRouter();
  useEffect(() => {
    document.title = fresh > 0 ? `(${fresh}) Orders | Kilishi Express` : "Orders | Kilishi Express";
  }, [fresh]);
  useEffect(() => {
    const look = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const timer = window.setInterval(look, 30_000);
    document.addEventListener("visibilitychange", look);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", look);
    };
  }, [router]);
  return null;
}
