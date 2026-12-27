import type { ReactNode } from "react";
import Image from "next/image";
import { BrandLogo } from "@/components/brand-logo";
import { Tear } from "@/components/tear";

/** The way in: a red sheet, torn over the packs it guards. */
export function Gate({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main data-tone="red" className="printed grid min-h-dvh grid-rows-[auto_1fr] bg-sheet lg:grid-rows-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)]">
      <div className="relative flex h-56 items-end justify-center overflow-hidden sm:h-72 lg:h-auto lg:items-center" aria-hidden="true">
        {[
          { src: "/images/cutout/honey.webp", look: "-rotate-12 -mr-8 h-[92%] lg:h-[24rem]" },
          { src: "/images/cutout/spicy.webp", look: "z-10 h-[108%] lg:h-[30rem]" },
          { src: "/images/cutout/tigernut.webp", look: "rotate-12 -ml-8 h-[92%] lg:h-[24rem]" },
        ].map((pack) => (
          <Image key={pack.src} src={pack.src} alt="" width={586} height={902} sizes="(min-width: 1024px) 320px, 190px" preload className={`relative top-8 w-auto max-w-none object-contain lg:top-0 ${pack.look}`} />
        ))}
      </div>
      <div className="relative z-20 flex flex-col bg-bg px-5 pt-9 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:px-10 lg:justify-center lg:px-14">
        <div className="absolute inset-x-0 bottom-full lg:hidden">
          <Tear side="bottom" seed={9} fibre={false} className="text-bg" />
        </div>
        <div className="mx-auto w-full max-w-md lg:mx-0">
          <BrandLogo />
          <h1 className="dash-title dash-title-long mt-6">{title}</h1>
          {children}
        </div>
      </div>
    </main>
  );
}
