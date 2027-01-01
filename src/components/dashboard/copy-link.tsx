"use client";

import { useState } from "react";
import { button } from "@/components/dashboard/ui";

export function CopyLink({ url, name }: { url: string; name: string }) {
  const [result, setResult] = useState<"copied" | "failed" | null>(null);
  const copy = async () => {
    setResult(await navigator.clipboard.writeText(url).then(() => "copied" as const, () => "failed" as const));
    window.setTimeout(() => setResult(null), 2500);
  };
  return (
    <button type="button" onClick={copy} aria-label={`Copy the ${name} link`} className={`${button.quiet} min-w-30 shrink-0`}>
      <span aria-live="polite">{result === "copied" ? "Copied" : result === "failed" ? "Try again" : "Copy link"}</span>
    </button>
  );
}
