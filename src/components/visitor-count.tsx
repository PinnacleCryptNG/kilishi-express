"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

/** An invoice address opens that order, and the dashboard is staff only: neither is ever counted. */
function shopPagesOnly(event: BeforeSendEvent) {
  const { pathname } = new URL(event.url);
  return /^\/(invoice|dashboard)(\/|$)/.test(pathname) ? null : event;
}

/** Counts visits to the shop pages in Vercel. */
export function VisitorCount() {
  return <Analytics beforeSend={shopPagesOnly} />;
}
