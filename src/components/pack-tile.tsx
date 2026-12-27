import Image from "next/image";
import { pictureFor, toneFor } from "@/lib/invoice";

/** A cut-out pack standing on its own label colour. Used wherever an order is listed. */
export function PackTile({
  item,
  src,
  className = "h-22 w-20",
  sizes = "80px",
}: {
  item: { productId: string; variantId: string };
  src?: string;
  className?: string;
  sizes?: string;
}) {
  return (
    <span data-tone={toneFor(item)} className={`printed flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-sheet p-1.5 ${className}`}>
      <Image src={src ?? pictureFor(item)} alt="" width={176} height={220} sizes={sizes} className="h-full w-full object-contain drop-shadow-[0_4px_4px_rgb(42_15_10/0.35)]" />
    </span>
  );
}

/** Up to three packs standing in a coloured header, like a shelf. */
export function PackRow({ srcs, className = "" }: { srcs: string[]; className?: string }) {
  const packs = [...new Set(srcs)].slice(0, 3);
  return (
    <span aria-hidden="true" data-count={packs.length} className={`pack-row ${className}`}>
      {packs.map((src) => (
        <Image key={src} src={src} alt="" width={293} height={451} sizes="(min-width: 1024px) 180px, 110px" className="pack-row-item" />
      ))}
    </span>
  );
}
