import { createServerClient } from "@supabase/ssr";
import { sessionCookie } from "@/lib/session-cookie";
import { steadyFetch } from "@/lib/steady-fetch";
import { NextResponse, type NextRequest } from "next/server";

/** Keeps a dashboard session fresh. Access itself is decided by the database. */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return response;

  // Nobody signed in: go straight to sign-in instead of loading a page first.
  const { pathname } = request.nextUrl;
  const open = pathname === "/dashboard/sign-in" || pathname === "/dashboard/welcome";
  const hasSession = request.cookies.getAll().some(({ name }) => /^sb-.+-auth-token(\.\d+)?$/.test(name));
  if (!hasSession) {
    if (open || request.method !== "GET") return response;
    return NextResponse.redirect(new URL("/dashboard/sign-in", request.url));
  }

  const client = createServerClient(url, key, {
    global: { fetch: (input, init) => steadyFetch(input, init) },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, { ...options, ...sessionCookie }));
      },
    },
  });
  await client.auth.getClaims();
  return response;
}

export const config = { matcher: "/dashboard/:path*" };
