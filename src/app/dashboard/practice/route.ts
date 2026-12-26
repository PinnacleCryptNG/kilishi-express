import { LOCAL_COOKIE, localMode } from "@/lib/server/db";

/** Practice mode only: opens the dashboard as a made-up person. */
export async function POST(request: Request) {
  const who = localMode ? (await request.formData()).get("who") : null;
  if (who !== "owner" && who !== "staff") return new Response("Not found", { status: 404 });
  return new Response(null, {
    status: 303,
    headers: { Location: "/dashboard", "Set-Cookie": `${LOCAL_COOKIE}=${who}; Path=/; HttpOnly; SameSite=Lax` },
  });
}
