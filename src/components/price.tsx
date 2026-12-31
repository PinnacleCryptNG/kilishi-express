import { formatNaira } from "@/lib/format";

/** The usual price, struck through, for beside the one being charged. Nothing when they match. */
export function WasPrice({ was, now, text, className = "" }: { was?: number | null; now: number; text?: string; className?: string }) {
  if (was == null || was <= now) return null;
  return (
    <s className={`was-price ${className}`}>
      <span className="sr-only">Was </span>
      {text ?? formatNaira(was)}
    </s>
  );
}
