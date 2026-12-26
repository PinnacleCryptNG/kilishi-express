import Image from "next/image";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { Tear } from "@/components/tear";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col bg-field text-ink">
      <div className="relative z-10 flex h-[4.5rem] items-center justify-center bg-bg">
        <Link href="/" aria-label="Kilishi Express home">
          <BrandLogo />
        </Link>
        <div className="absolute inset-x-0 top-full">
          <Tear side="top" seed={11} fibre={false} className="text-bg" />
        </div>
      </div>
      <div className="mx-auto flex max-w-2xl flex-1 flex-col items-center justify-center px-4 pt-20 pb-16 text-center">
        <Image src="/images/cutout/pile.webp" alt="" width={920} height={568} sizes="320px" className="h-auto w-72" />
        <h1 className="mt-6 text-5xl text-accent sm:text-7xl">Somebody finished this one</h1>
        <p className="mt-4 text-xl">This page isn’t in the shop, but there’s plenty more kilishi.</p>
        <Link
          href="/#shop"
          className="mt-8 inline-flex min-h-14 items-center rounded-xl bg-ink px-7 text-xl font-extrabold text-white hover:bg-accent"
        >
          See what we have
        </Link>
      </div>
    </main>
  );
}
