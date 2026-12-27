import type { CSSProperties, ReactNode } from "react";
import { PackRow } from "@/components/pack-tile";
import { Tear } from "@/components/tear";

export type Tone = "yellow" | "red" | "green" | "orange" | "roast";

/** Every place in the dashboard opens on its own label colour. */
export function Band({
  tone,
  title,
  text,
  aside,
  above,
  art,
  children,
}: {
  tone: Tone;
  title: string;
  text?: ReactNode;
  aside?: ReactNode;
  above?: ReactNode;
  /** Cut-out packs that stand in the header. */
  art?: string[];
  children?: ReactNode;
}) {
  // The longest word sets the size, so a long surname never breaks in two.
  const longest = Math.max(...title.split(/[\s-]+/).map((word) => word.length + 1));
  const short = title.length < 10;
  return (
    <div data-tone={tone} className="printed overflow-hidden bg-sheet text-on-sheet">
      <div className="dash-wrap relative pt-6 pb-14 sm:pt-9 sm:pb-20">
        {art?.length ? <div data-title={title} className={`band-art ${short ? "" : "max-sm:hidden"} ${text || children ? "" : "band-art-low"}`}><PackRow srcs={art} /></div> : null}
        {above}
        <div className={`relative z-2 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 ${art ? "xl:justify-start" : ""}`}>
          <div className="min-w-0 max-w-full">
            <h1 className={`dash-title ${short ? "" : "dash-title-long"}`} style={{ "--longest": longest } as CSSProperties}>{title}</h1>
            {text ? <div className={`mt-3 max-w-[30rem] text-lg leading-snug sm:mt-4 ${art?.length && short ? "min-[22.5rem]:max-sm:mr-34" : ""}`}>{text}</div> : null}
          </div>
          {aside}
        </div>
        <div className="relative z-2">{children}</div>
      </div>
      <Tear side="bottom" seed={9} fibre={false} className="text-surface" />
    </div>
  );
}

const base =
  "inline-flex min-h-13 items-center justify-center gap-2.5 rounded-xl px-5 text-center text-lg leading-tight font-extrabold transition-colors disabled:cursor-default disabled:opacity-50";

export const button = {
  main: `${base} bg-accent text-white hover:bg-accent-hover`,
  dark: `${base} bg-ink text-white hover:bg-roast-soft`,
  money: `${base} bg-[#2b7a30] text-white hover:bg-brand`,
  yellow: `${base} bg-field text-ink hover:bg-ink hover:text-white`,
  quiet: `${base} bg-surface text-ink hover:bg-line`,
};

export const field =
  "min-h-13 w-full min-w-0 rounded-xl border-2 border-[#8d7a74] bg-bg px-3.5 text-lg text-ink placeholder:text-muted focus:border-ink";

export const card = "rounded-2xl bg-bg p-4 sm:p-6";
