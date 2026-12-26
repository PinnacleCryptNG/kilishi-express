"use client";

import { useSyncExternalStore } from "react";

const OPENS = 10;
const CLOSES = 19;

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}

function getStatus(): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Lagos",
      hour: "2-digit",
      hourCycle: "h23",
    }).format(new Date()),
  );
  if (hour >= OPENS && hour < CLOSES) return "Open now for pickup until 7pm";
  return hour < OPENS ? "Pickup opens today at 10am" : "Pickup opens tomorrow at 10am";
}

/** Shop status in Kaduna time, whatever timezone the visitor is in. */
export function PickupStatus() {
  const status = useSyncExternalStore(subscribe, getStatus, () => "Pickup every day, 10am to 7pm");
  return <>{status}</>;
}
