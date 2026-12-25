import Image from "next/image";
import { brand } from "@/lib/brand";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-bg">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div>
          <Image
            src="/images/logo-kilishi-express-mark.jpg"
            alt="Kilishi Express"
            width={917}
            height={489}
            className="h-12 w-auto mix-blend-multiply"
          />
          <p className="mt-4 text-muted">
            {brand.legalName}
            <br />
            {brand.motto}
          </p>
        </div>
        <div className="text-muted">
          <p>{brand.address}</p>
          <p className="mt-2">
            <a
              href={brand.whatsappUrl}
              className="inline-flex min-h-11 items-center text-ink"
            >
              WhatsApp {brand.whatsappDisplay}
            </a>
          </p>
          <p>
            <a
              href={brand.callUrl}
              className="inline-flex min-h-11 items-center text-ink"
            >
              Call {brand.callDisplay}
            </a>
          </p>
          <p>
            <a
              href={`mailto:${brand.email}`}
              className="inline-flex min-h-11 items-center text-ink"
            >
              {brand.email}
            </a>
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <a
            href={brand.instagramUrl}
            className="inline-flex min-h-11 items-center text-ink"
            target="_blank"
            rel="noreferrer"
          >
            Instagram {brand.instagramHandle}
          </a>
          <a
            href={brand.tiktokUrl}
            className="inline-flex min-h-11 items-center text-ink"
            target="_blank"
            rel="noreferrer"
          >
            TikTok {brand.tiktokHandle}
          </a>
        </div>
      </div>
    </footer>
  );
}
