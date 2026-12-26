"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { brand } from "@/lib/brand";
import { BrandLogo } from "@/components/brand-logo";
import {
  EmailIcon,
  InstagramIcon,
  PhoneIcon,
  TikTokIcon,
  WhatsAppIcon,
} from "@/components/BrandIcons";
import { useStorefront } from "@/components/storefront-context";

const links = [
  { label: "Shop", action: "shop" as const },
  { label: "Wholesale", href: "/#wholesale" },
  { label: "Our Story", href: "/#story" },
  { label: "Contact", href: "/#contact" },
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
            className="absolute inset-y-0 left-0 flex h-dvh w-full max-w-sm flex-col bg-bg pb-[env(safe-area-inset-bottom)]"
            initial={reduceMotion ? { opacity: 0 } : { x: "-100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { x: "-100%" }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 380, damping: 36 }
            }
          >
            <div className="flex items-center justify-between px-4 py-3">
              <BrandLogo variant="light" />
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-4 py-4" aria-label="Mobile">
              <ul className="space-y-1">
                {links.map((link) => (
                  <li key={link.label}>
                    {link.href ? (
                      <Link
                        href={link.href}
                        className="flex min-h-12 items-center font-display text-2xl font-semibold text-ink"
                        onClick={onClose}
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className="flex min-h-12 w-full items-center text-left font-display text-2xl font-semibold text-ink"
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

            <div className="border-t border-line px-4 py-4">
              <ul className="space-y-1">
                {contacts.map((item) => (
                  <li key={item.value}>
                    <a
                      href={item.href}
                      aria-label={item.label}
                      target={item.external ? "_blank" : undefined}
                      rel={item.external ? "noreferrer" : undefined}
                      className="flex min-h-11 items-center gap-3 text-ink"
                      onClick={onClose}
                    >
                      <item.icon className="h-5 w-5 text-muted" />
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
