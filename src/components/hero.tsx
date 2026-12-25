import Image from "next/image";
import { HeroActions } from "@/components/hero-actions";

export function Hero() {
  return (
    <section className="bg-ink text-white">
      <div className="grid lg:grid-cols-2">
        <div className="flex flex-col justify-center px-4 py-12 sm:px-8 lg:px-12 lg:py-16">
          <h1 className="text-4xl leading-[1.1] sm:text-5xl">
            Fresh and Delightful Kaduna Kilishi
          </h1>
          <p className="measure mt-4 text-white">
            100% Natural, Halal Certified beef jerky and Nigerian pantry
            staples, packed fresh in Kaduna and shipped worldwide.
          </p>
          <HeroActions />
        </div>
        <div className="relative min-h-[320px] lg:min-h-[560px]">
          <Image
            src="/images/hero-kilishi-strip.jpg"
            alt="A full strip of spiced Kilishi Express kilishi held in hand"
            width={810}
            height={1080}
            className="h-full w-full object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
            preload
            fetchPriority="high"
          />
        </div>
      </div>
    </section>
  );
}
