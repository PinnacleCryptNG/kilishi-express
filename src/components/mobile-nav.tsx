"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { brand } from "@/lib/brand";
import { BrandLogo } from "@/components/brand-logo";
import { Tear } from "@/components/tear";
import {
  CloseIcon,
  EmailIcon,
  InstagramIcon,
  PhoneIcon,
  TikTokIcon,
  WhatsAppIcon,
} from "@/components/icons";
import { useStorefront } from "@/components/storefront-context";

const links = [
  { label: "Shop", action: "shop" as const },
  { label: "Wholesale", href: "/#wholesale" },
  { label: "Our kilishi", href: "/#story" },
  { label: "Visit us", href: "/#contact" },
];

const contacts = [
  { href: brand.whatsappUrl, value: brand.whatsappLocal, icon: WhatsAppIcon, label: brand.whatsappLocal, external: true },
  { href: brand.callUrl, value: brand.callLocal, icon: PhoneIcon, label: brand.callLocal, external: false },
  { href: `mailto:${brand.email}`, value: brand.email, icon: EmailIcon, label: brand.email, external: false },
  { href: brand.instagramUrl, value: brand.instagramHandle, icon: InstagramIcon, label: brand.instagramHandle, external: true },
  { href: brand.tiktokUrl, value: brand.tiktokHandle, icon: TikTokIcon, label: brand.tiktokHandle, external: true },
];

export function MobileNav({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { browseCollection } = useStorefront();
  const reduceMotion = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <motion.button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-surface-dark/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            onClick={onClose}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="absolute inset-y-0 left-0 flex h-dvh w-full max-w-md flex-col overflow-x-hidden overflow-y-auto overscroll-contain bg-sheet text-on-sheet pb-[env(safe-area-inset-bottom)]"
            initial={reduceMotion ? { opacity: 0 } : { x: "-100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { x: "-100%" }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 380, damping: 36 }
            }
          >
            <div className="sticky top-0 z-10 flex h-[4.5rem] shrink-0 items-center justify-between bg-bg px-4 text-ink">
              <BrandLogo />
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl"
                aria-label="Close menu"
              >
                <CloseIcon className="h-6 w-6" aria-hidden="true" />
              </button>
              <div className="absolute inset-x-0 top-full">
                <Tear side="top" seed={11} fibre={false} className="text-bg" />
              </div>
            </div>

            <Image
              src="/images/cutout/honey.webp"
              alt=""
              width={586}
              height={902}
              sizes="220px"
              className="absolute top-[16rem] -right-8 h-[19rem] w-auto rotate-12 [@media(max-height:36rem)]:top-24 [@media(max-height:36rem)]:h-[15rem]"
            />
            <nav className="relative flex-1 px-5 pt-14 pb-4" aria-label="Mobile">
              <ul className="space-y-1">
                {links.map((link) => (
                  <li key={link.label}>
                    {link.href ? (
                      <Link
                        href={link.href}
                        className="flex min-h-14 items-center font-display text-[2.6rem] leading-none"
                        onClick={onClose}
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className="flex min-h-14 w-full items-center text-left font-display text-[2.6rem] leading-none"
                        onClick={() => {
                          browseCollection("all");
                          onClose();
                        }}
                      >
                        {link.label}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </nav>

            <div className="relative px-5 pb-5 text-lg">
              <ul className="space-y-1">
                {contacts.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      aria-label={item.label}
                      target={item.external ? "_blank" : undefined}
                      rel={item.external ? "noreferrer" : undefined}
                      className="flex min-h-11 items-center gap-3"
                      onClick={onClose}
                    >
                      <item.icon className="h-5 w-5" />
                      <span>{item.value}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
