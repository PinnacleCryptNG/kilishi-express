import type { ReactNode } from "react";
import { brand } from "@/lib/brand";
import {
  EmailIcon,
  InstagramIcon,
  PhoneIcon,
  TikTokIcon,
  WhatsAppIcon,
} from "@/components/BrandIcons";

const links = [
  {
    href: brand.whatsappUrl,
    label: "WhatsApp Kilishi Express",
    icon: WhatsAppIcon,
    external: true,
  },
  {
    href: brand.callUrl,
    label: "Call Kilishi Express",
    icon: PhoneIcon,
    external: false,
  },
  {
    href: `mailto:${brand.email}`,
    label: "Email Kilishi Express",
    icon: EmailIcon,
    external: false,
  },
  {
    href: brand.instagramUrl,
    label: "Instagram @kilishixpress.kd",
    icon: InstagramIcon,
    external: true,
  },
  {
    href: brand.tiktokUrl,
    label: "TikTok @kilishixpress.kd",
    icon: TikTokIcon,
    external: true,
  },
] as const;

export function SocialLinks({
  tone = "light",
}: {
  tone?: "light" | "dark";
}) {
  const idle =
    tone === "dark"
      ? "border-white/15 text-on-dark hover:border-accent hover:bg-accent hover:text-white"
      : "border-line text-ink hover:border-accent hover:bg-accent-soft hover:text-accent";

  return (
    <ul className="flex flex-wrap gap-2">
      {links.map((link) => (
        <li key={link.label}>
          <a
            href={link.href}
            aria-label={link.label}
            target={link.external ? "_blank" : undefined}
            rel={link.external ? "noreferrer" : undefined}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border transition-colors ${idle}`}
          >
            <link.icon className="h-5 w-5" />
          </a>
        </li>
      ))}
    </ul>
  );
}

export function IconLink({
  href,
  label,
  children,
  external = false,
}: {
  href: string;
  label: string;
  children: ReactNode;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-ink transition-colors hover:bg-accent-soft hover:text-accent"
    >
      {children}
    </a>
  );
}
