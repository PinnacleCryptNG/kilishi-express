"use client";

import { useState } from "react";
import { CheckIcon, ShareIcon } from "@/components/icons";

/** Opens the phone's own share sheet, or copies the link where there isn't one. */
export function ShareButton({ title }: { title: string }) {
  const [result, setResult] = useState<"copied" | "failed" | null>(null);

  const share = async () => {
    const url = window.location.origin + window.location.pathname;
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      // Closing the share sheet rejects too, and needs no message.
      await navigator.share({ title, url }).catch(() => undefined);
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setResult("copied");
    } catch {
      setResult("failed");
    }
    window.setTimeout(() => setResult(null), 2500);
  };

  return (
    <button
      type="button"
      onClick={share}
      className="mt-2 -ml-1 inline-flex min-h-11 items-center gap-3 rounded-xl px-1 text-lg font-extrabold underline-offset-4 hover:underline"
    >
      {result === "copied" ? <CheckIcon className="h-5 w-5" /> : <ShareIcon className="h-5 w-5" />}
      <span aria-live="polite">
        {result === "copied" ? "Link copied" : result === "failed" ? "Copy it from the address bar" : "Send this to someone"}
      </span>
    </button>
  );
}
