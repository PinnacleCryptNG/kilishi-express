/** Where a visit can come from. The database keeps the same list in private.known_source(). */
export const sourceNames = {
  instagram: "Instagram",
  tiktok: "TikTok",
  whatsapp: "WhatsApp",
  video: "Promo video",
  facebook: "Facebook",
  google: "Google search",
  other: "Other websites",
  direct: "No source given",
} as const;
export type VisitSource = keyof typeof sourceNames;

/** The places that get their own link to post. */
export const postLinks: VisitSource[] = ["instagram", "tiktok", "whatsapp", "video"];
export const LINK_KEY = "from";

/** The steps on the way to an order. Reaching one means the ones before it were reached too. */
export const visitSteps = ["visit", "looked", "added", "opened"] as const;
export type VisitStep = (typeof visitSteps)[number];

const isSource = (value: unknown): value is VisitSource => typeof value === "string" && Object.hasOwn(sourceNames, value);

/** A link made in the dashboard says it outright. Without one, the browser may give a hint. */
export function readSource(address: string, referrer: string, browser: string): VisitSource {
  const url = new URL(address);
  const tagged = url.searchParams.get(LINK_KEY)?.toLowerCase();
  if (isSource(tagged)) return tagged;
  const host = URL.canParse(referrer) ? new URL(referrer).hostname : "";
  const at = (name: string) => host === name || host.endsWith(`.${name}`);
  // Android apps name themselves here, such as android-app://com.instagram.android.
  if (at("instagram.com") || host === "com.instagram.android" || /\bInstagram\b/.test(browser)) return "instagram";
  if (at("tiktok.com") || /TikTok|musical_ly|BytedanceWebview/i.test(browser)) return "tiktok";
  if (at("whatsapp.com") || at("wa.me") || host === "com.whatsapp") return "whatsapp";
  if (at("facebook.com") || /\bFBA[NV]\b/.test(browser)) return "facebook";
  if (/(^|\.)google\.[a-z.]+$/.test(host) || host === "com.google.android.googlequicksearchbox") return "google";
  return host && host !== url.hostname ? "other" : "direct";
}

/** Kept on the visitor's own device. It holds no name or number, only what has been counted. */
export type VisitNote = { day: string; source: VisitSource; cameAt: number; steps: VisitStep[] };

const REMEMBER_MS = 7 * 86_400_000;

export const kadunaDay = (now: number) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);

export function parseNote(raw: string | null): VisitNote | null {
  try {
    const note = JSON.parse(raw ?? "null") as VisitNote | null;
    return note && isSource(note.source) && typeof note.cameAt === "number" && Array.isArray(note.steps) ? note : null;
  } catch {
    return null;
  }
}

/**
 * Starts a new count on a new day, or when someone arrives from a different
 * place. Someone who comes back on their own within a week is still credited to
 * the post that first brought them.
 */
export function arrive(note: VisitNote | null, source: VisitSource, now: number): VisitNote {
  const day = kadunaDay(now);
  const keep = note && source === "direct" && now - note.cameAt < REMEMBER_MS;
  const from = keep ? note.source : source;
  const cameAt = keep ? note.cameAt : now;
  if (note && note.day === day && note.source === from) return { ...note, cameAt };
  return { day, source: from, cameAt, steps: [] };
}

/** The steps to send now, including any earlier one that was passed over. */
export function reach(note: VisitNote, step: VisitStep): { note: VisitNote; fresh: VisitStep[] } {
  const fresh = visitSteps.slice(0, visitSteps.indexOf(step) + 1).filter((entry) => !note.steps.includes(entry));
  return { note: fresh.length ? { ...note, steps: [...note.steps, ...fresh] } : note, fresh };
}
