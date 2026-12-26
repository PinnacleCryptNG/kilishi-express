import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { sessionCookie } from "@/lib/session-cookie";
import { steadyFetch } from "@/lib/steady-fetch";
import type { PGlite } from "@electric-sql/pglite";

const url = process.env.SUPABASE_URL;
const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
const secretKey = process.env.SUPABASE_SECRET_KEY;

export const supabaseReady = Boolean(url && publishableKey && secretKey);
/** A practice database inside the dev server, until Supabase is connected. */
export const localMode = process.env.NODE_ENV === "development" && !supabaseReady;
export const databaseReady = supabaseReady || localMode;
export const LOCAL_COOKIE = "kxp-local-person";

export class DatabaseError extends Error {}

const store = globalThis as unknown as { kxpLocalDb?: Promise<PGlite> };

async function local(role: "service_role" | "authenticated", name: string, args: object) {
  if (process.env.NODE_ENV !== "development") throw new DatabaseError("not_connected");
  const { callLocal, localPeople, openLocalDb } = await import("./local-db");
  store.kxpLocalDb ??= openLocalDb(".data/db");
  const db = await store.kxpLocalDb;
  if (role === "service_role") return callLocal(db, { role }, name, args);
  const who = (await cookies()).get(LOCAL_COOKIE)?.value;
  const person = who === "owner" || who === "staff" ? localPeople[who] : null;
  if (!person) throw new DatabaseError("not_allowed");
  return callLocal(db, { role, userId: person.id }, name, args);
}

/** Full-access client. Server only, and only after the caller has been checked. */
export function adminClient() {
  if (!supabaseReady) throw new DatabaseError("not_connected");
  return createClient(url!, secretKey!, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => steadyFetch(input, init) },
  });
}

/** Acts as the signed-in person, so the database applies their own access. */
export async function sessionClient() {
  if (!supabaseReady) throw new DatabaseError("not_connected");
  const jar = await cookies();
  return createServerClient(url!, publishableKey!, {
    global: { fetch: (input, init) => steadyFetch(input, init) },
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => jar.set(name, value, { ...options, ...sessionCookie }));
        } catch {
          // Pages cannot set cookies; proxy.ts has already refreshed the session.
        }
      },
    },
  });
}

async function run(role: "service_role" | "authenticated", name: string, args: object): Promise<unknown> {
  if (localMode) {
    try {
      return await local(role, name, args);
    } catch (error) {
      throw new DatabaseError(error instanceof Error ? error.message : "failed");
    }
  }
  const client = role === "service_role" ? adminClient() : await sessionClient();
  const { data, error } = await client.rpc(name, { p: args });
  // 42501 is "permission denied": signed out, or not on the staff list.
  // PGRST30x: the session ran out.
  if (error) throw new DatabaseError(error.code === "42501" || error.code?.startsWith("PGRST30") ? "not_allowed" : error.message);
  return data;
}

export const shopCall = <T,>(name: `shop_${string}`, args: object = {}) =>
  run("service_role", name, args) as Promise<T>;
export async function staffCall<T>(name: `staff_${string}`, args: object = {}): Promise<T> {
  await connection();
  return run("authenticated", name, args) as Promise<T>;
}
