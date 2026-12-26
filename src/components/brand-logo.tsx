import Image from "next/image";
import { BrandEmblem } from "@/components/BrandIcons";

export function BrandLogo({
  variant = "light",
}: {
  variant?: "light" | "dark";
}) {
  if (variant === "dark") {
    return (
      <span className="inline-flex items-center gap-2.5">
        <BrandEmblem className="h-9 w-9" />
        <span className="font-display text-lg font-semibold tracking-tight text-white">
          Kilishi Express
          <span className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-accent align-middle" />
        </span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2">
      <Image
        src="/images/studio/logo-clean.png"
        alt="Kilishi Express"
        width={883}
        height={456}
        className="h-9 w-auto"
        preload
      />
      <span className="hidden font-display text-xs font-semibold tracking-wide text-muted lg:inline">
        kXPFOODS.NG®
      </span>
    </span>
  );
}
