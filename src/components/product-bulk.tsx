import Link from "next/link";
import { ByTheKilo } from "@/components/wholesale-banner";
import { Tear } from "@/components/tear";
import type { FlavourId } from "@/lib/flavours";

/** The kilo prices for one flavour, on that flavour's page. */
export function ProductBulk({ flavour }: { flavour: FlavourId }) {
  return (
    <section id="bulk" data-flavour={flavour} className="label-field relative overflow-x-clip text-on-sheet">
      <Tear side="top" seed={5} fibre={false} className="text-bg" />
      <div className="mx-auto max-w-7xl px-4 pt-20 pb-24 sm:px-6 lg:pt-28 lg:pb-32">
        <h2 className="text-5xl text-(--word) sm:text-6xl lg:text-7xl">One pack won’t be enough</h2>
        <p className="mt-3 max-w-xl text-xl">
          Get it loose, by the kilo. Sharing it out or reselling? We also do{" "}
          <Link href="/#wholesale" className="py-3 font-extrabold underline underline-offset-4">
            sealed packs in tens
          </Link>
          .
        </p>
        <ByTheKilo key={flavour} only={flavour} />
      </div>
      <Tear side="bottom" seed={31} className="text-brand" />
    </section>
  );
}
