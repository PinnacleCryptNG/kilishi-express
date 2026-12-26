"use client";

import { useEffect, useRef, useState } from "react";
import { signOut } from "@/app/dashboard/actions";
import { ChevronIcon, PersonIcon, SignOutIcon } from "@/components/icons";
import { roleText, type Role } from "@/lib/dashboard";

type Props = { name: string; role: Role };

function SignOut() {
  return (
    <form action={signOut}>
      <button type="submit" className="flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-lg font-extrabold hover:bg-surface">
        <SignOutIcon className="h-6 w-6 shrink-0" />
        Sign out
      </button>
    </form>
  );
}

/** At the foot of the side menu. */
export function AccountCard({ name, role }: Props) {
  return (
    <div>
      <div className="flex items-center gap-3 px-3 py-2">
        <PersonIcon className="h-7 w-7 shrink-0" />
        <p className="min-w-0 leading-tight">
          <span className="block truncate text-lg font-extrabold">{name}</span>
          <span className="block text-muted">{roleText[role].label}</span>
        </p>
      </div>
      <SignOut />
    </div>
  );
}

/** On a phone the name stays tucked behind one button, so nothing is squeezed. */
export function AccountMenu({ name, role }: Props) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-label={`Your account, ${name}`}
        onClick={() => setOpen(!open)}
        className="flex min-h-12 items-center gap-2 rounded-xl bg-surface px-3"
      >
        <PersonIcon className="h-6 w-6" />
        <ChevronIcon className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open ? (
        <div className="absolute top-full right-0 z-40 mt-2 w-[min(18rem,calc(100vw-2rem))] rounded-2xl bg-bg p-2 ring-2 ring-ink">
          <p className="px-3 pt-2 pb-3 leading-tight">
            <span className="block text-xl font-extrabold break-words">{name}</span>
            <span className="text-muted">{roleText[role].label}</span>
          </p>
          <SignOut />
        </div>
      ) : null}
    </div>
  );
}
