"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useCart } from "@/components/cart-context";
import { arrive, LINK_KEY, parseNote, reach, readSource, type VisitNote, type VisitSource, type VisitStep } from "@/lib/visit";

const KEY = "kxp-visit";
/** How this page was opened. Read once, as moving around the shop doesn't change it. */
let arrivedFrom: VisitSource | null = null;
/** Stands in when the browser won't keep anything. */
let inMemory: VisitNote | null = null;

function load(): VisitNote | null {
  try {
    return parseNote(window.localStorage.getItem(KEY)) ?? inMemory;
  } catch {
    return inMemory;
  }
}

function save(note: VisitNote) {
  inMemory = note;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(note));
  } catch {
    // Private windows can refuse; the copy above still works until the page closes.
  }
}

function current(): VisitNote {
  const first = arrivedFrom === null;
  arrivedFrom ??= readSource(window.location.href, document.referrer, navigator.userAgent);
  // After the first look, only a new day starts a new count.
  return arrive(load(), first ? arrivedFrom : "direct", Date.now());
}

function count(step: VisitStep) {
  const { note, fresh } = reach(current(), step);
  save(note);
  if (!fresh.length) return;
  // Counting must never get in the way of shopping, so a failure is let go.
  fetch("/visit", { method: "POST", keepalive: true, body: JSON.stringify({ source: note.source, steps: fresh }) }).catch(() => undefined);
}

/** Where this customer came from, to go with their order. */
export const visitSource = (): VisitSource => current().source;

/** Counts how far each visit gets, for the Visitors page in the dashboard. */
export function VisitSteps() {
  const pathname = usePathname();
  const { drawerOpen, itemCount, lastAddedAt } = useCart();
  const step: VisitStep =
    drawerOpen && itemCount > 0 ? "opened" : lastAddedAt ? "added" : pathname.startsWith("/shop/") ? "looked" : "visit";

  useEffect(() => {
    count(step);
    // The tag has done its job. Left in, it would follow the link when a customer shares it.
    const url = new URL(window.location.href);
    if (!url.searchParams.has(LINK_KEY)) return;
    url.searchParams.delete(LINK_KEY);
    window.history.replaceState(window.history.state, "", url);
  }, [step]);

  return null;
}
