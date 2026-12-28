/** Failures that happen before anything reaches the server, so asking again can never do a thing twice. */
const neverSent = new Set(["UND_ERR_CONNECT_TIMEOUT", "ENOTFOUND", "EAI_AGAIN", "ECONNREFUSED", "ENETUNREACH", "EHOSTUNREACH"]);
const reads = /\/rpc\/(shop_catalogue|shop_invoice|staff_me|staff_orders|staff_order|staff_products|staff_people|staff_sales|staff_settings)$/;

const READ_WAIT = 5_000;
const TRIES = 3;

export function isRead(url: string, method = "GET"): boolean {
  const verb = method.toUpperCase();
  return verb === "GET" || verb === "HEAD" || reads.test(new URL(url).pathname);
}

function wasNeverSent(error: unknown): boolean {
  const cause = error instanceof Error ? (error.cause as { code?: string; errors?: { code?: string }[] } | undefined) : undefined;
  const codes = [cause?.code, ...(cause?.errors ?? []).map((one) => one.code)].filter(Boolean) as string[];
  return codes.length > 0 && codes.every((code) => neverSent.has(code));
}

/**
 * Rides out a dropped connection to the database. Looking something up is tried again after
 * five quiet seconds. A change is only tried again when it certainly never left.
 */
export async function steadyFetch(input: RequestInfo | URL, init: RequestInit = {}, wait = READ_WAIT): Promise<Response> {
  // A Request's body can only be read once, so it gets a single try.
  if (input instanceof Request) return fetch(input, init);
  const read = isRead(String(input), init.method);
  for (let tries = 1; ; tries++) {
    const limits = [init.signal, read ? AbortSignal.timeout(wait) : null].filter((signal) => signal != null);
    try {
      return await fetch(input, { ...init, signal: limits.length ? AbortSignal.any(limits) : undefined });
    } catch (error) {
      if (tries === TRIES || init.signal?.aborted || !(read || wasNeverSent(error))) throw error;
      await new Promise((done) => setTimeout(done, 150 * tries));
    }
  }
}
