import Image from "next/image";
import { brand } from "@/lib/brand";

export function SiteFooter() {
  return (
    <footer id="contact" className="scroll-mt-24 bg-surface-dark text-on-dark">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-16 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div>
          <span className="inline-block rounded-md bg-bg px-3 py-1.5">
            <Image
              src="/images/studio/logo-clean.png"
              alt="Kilishi Express"
              width={883}
              height={456}
              className="h-8 w-auto"
            />
          </span>
          <p className="mt-4 text-on-dark-muted">{brand.motto}</p>
        </div>
        <ul className="space-y-1 text-[15px]">
          <li>
            <a
              href={brand.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center text-on-dark"
            >
              WhatsApp {brand.whatsappLocal}
            </a>
          </li>
          <li>
            <a href={brand.callUrl} className="inline-flex min-h-11 items-center text-on-dark">
              Call {brand.callLocal}
            </a>
          </li>
          <li>
            <a
              href={`mailto:${brand.email}`}
              className="inline-flex min-h-11 items-center text-on-dark"
            >
              {brand.email}
            </a>
          </li>
          <li>
            <a
              href={brand.instagramUrl}
              className="inline-flex min-h-11 items-center text-on-dark"
              target="_blank"
              rel="noreferrer"
            >
              Instagram {brand.instagramHandle}
            </a>
          </li>
          <li>
            <a
              href={brand.tiktokUrl}
              className="inline-flex min-h-11 items-center text-on-dark"
              target="_blank"
              rel="noreferrer"
            >
              TikTok {brand.tiktokHandle}
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
