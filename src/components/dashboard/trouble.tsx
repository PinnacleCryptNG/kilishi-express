"use client";

import { useTransition } from "react";
import { Band, button } from "@/components/dashboard/ui";

export function Trouble({ retry }: { retry: () => void }) {
  const [trying, start] = useTransition();
  return (
    <>
      <Band tone="red" title="No connection" text={<p>The dashboard couldn’t reach your orders just now. Nothing is lost.</p>} />
      <div className="dash-wrap">
        <button type="button" className={button.dark} disabled={trying} onClick={() => start(() => retry())}>
          {trying ? "Trying again…" : "Try again"}
        </button>
      </div>
    </>
  );
}
