import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";

/**
 * A real Postgres that runs inside the dev server, so the shop and dashboard
 * work before Supabase is connected. Never used in production.
 */

export type LocalCaller = { role: "service_role" } | { role: "authenticated"; userId: string };

export const localPeople = {
  owner: { id: "00000000-0000-4000-8000-000000000001", email: "owner@kilishi.test", name: "Test owner" },
  staff: { id: "00000000-0000-4000-8000-000000000002", email: "staff@kilishi.test", name: "Test staff" },
} as const;

const supabaseShim = `
  create role anon; create role authenticated; create role service_role;
  create schema auth;
  create table auth.users (id uuid primary key, email text unique);
  create function auth.uid() returns uuid language sql stable as $$
    select (nullif(current_setting('request.jwt.claims', true), '')::json ->> 'sub')::uuid $$;
`;

export async function openLocalDb(folder?: string, root = process.cwd()): Promise<PGlite> {
  if (folder) mkdirSync(path.dirname(folder), { recursive: true });
  const db = new PGlite(folder);
  const ready = await db.query("select 1 from pg_namespace where nspname = 'auth'");
  if (ready.rows.length === 0) {
    await db.exec(supabaseShim);
    await db.exec("grant usage on schema auth to anon, authenticated, service_role");
  }
  for (const file of ["schema.sql", "seed.sql"]) {
    await db.exec(readFileSync(path.join(root, "supabase", file), "utf8"));
  }
  for (const [role, person] of Object.entries(localPeople)) {
    await db.query("insert into auth.users values ($1, $2) on conflict do nothing", [person.id, person.email]);
    await db.query(
      "insert into public.staff (user_id, email, name, role) values ($1, $2, $3, $4) on conflict do nothing",
      [person.id, person.email, person.name, role],
    );
  }
  if (folder) {
    await addPracticeOrders(db);
    await addPracticeReviews(db);
    await addPracticeVisits(db);
  }
  return db;
}

/** Clearly marked examples, so the reviews section can be seen before real ones arrive. Local only. */
async function addPracticeReviews(db: PGlite) {
  const { rows } = await db.query<{ n: number }>("select count(*)::int as n from public.reviews");
  if (rows[0].n > 0) return;
  const examples = [
    ["spicy-regular", "whatsapp", "Example. A short message looks like this."],
    ["honey-regular", "instagram", "Example. This one shows how a longer message will look. The customer’s own words go here exactly as they sent them, with nothing added, so a few sentences still read well on a phone."],
    ["tigernut-regular", "whatsapp", "Example. The colour follows the pack they bought."],
    ["bundle-spicy-10", "google", "Example. A medium message sits here, about the size of one or two lines typed in a chat after dinner."],
    [null, "shop", "Example. No product picked."],
  ] as const;
  for (const [productId, source, words] of examples) {
    await db.query(
      "insert into public.reviews (name, place, words, source, product_id, shown) values ('Customer', 'City', $1, $2, $3, true)",
      [words, source, productId],
    );
  }
}

/** Made-up orders so the practice dashboard has something in it. Local only. */
async function addPracticeOrders(db: PGlite) {
  const { rows } = await db.query<{ n: number }>("select count(*)::int as n from public.orders");
  if (rows[0].n > 0) return;
  const baskets = [
    { total: 10000, items: [["spicy-regular|heat=hot|size=250g", 2]] },
    { total: 12000, items: [["honey-regular|size=500g", 1]] },
    { total: 63000, items: [["spicy-wholesale|heat=extra-hot|weight=3kg", 1]] },
    { total: 9000, items: [["tigernut-regular|size=100g", 3]] },
    { total: 34000, items: [["bundle-spicy-10|heat=hot", 1], ["bundle-other-10|flavor=honey", 1]] },
    { total: 40000, items: [["beef-floss|size=1kg", 1]] },
    { total: 27500, items: [["unbranded-dozen", 1]] },
  ] as const;
  for (let i = 0; i < 36; i++) {
    const basket = baskets[(i * 5) % baskets.length];
    const delivery = i % 3 === 0;
    const made = (await callLocal(db, { role: "service_role" }, "shop_create_order", {
      requestId: crypto.randomUUID(),
      name: `Practice Customer ${i + 1}`,
      phone: `0800000${String(1000 + i)}`,
      fulfilment: delivery ? "delivery" : "pickup",
      payment: i % 2 ? "bank-transfer" : "pay-at-pickup",
      address: "1 Practice Street",
      cityState: "Kano",
      country: "Nigeria",
      expectedTotal: basket.total,
      items: basket.items.map(([variantId, quantity]) => ({ variantId, quantity })),
    })) as { token: string };
    const days = Math.floor((i * i) / 16);
    // The first four stay new, the next two are being packed, the rest are finished.
    await db.query(
      `update public.orders set created_at = now() - $2::int * interval '1 day' - $3::int * interval '1 hour',
         status = $4, delivery_fee = case when $5 then 3500 end,
         paid_at = case when $4 <> 'new' then now() - $2::int * interval '1 day' end,
         stock_taken = $4 <> 'new'
       where token = $1`,
      [made.token, days, i % 5, i < 4 ? "new" : i < 6 ? "confirmed" : "done", delivery && i > 3],
    );
  }
}

/** Made-up visits, so the practice Visitors page has something in it. Local only. */
async function addPracticeVisits(db: PGlite) {
  const { rows } = await db.query<{ n: number }>("select count(*)::int as n from public.visit_counts");
  if (rows[0].n > 0) return;
  await db.exec(`
    insert into public.visit_counts (day, source, step, total)
    select (now() at time zone 'Africa/Lagos')::date - back, source, step,
      ceil(busy * part * (1 + (back * 7 % 5) / 4.0) / (1 + back / 25.0))::int
    from generate_series(0, 44) back,
      (values ('instagram', 21), ('tiktok', 13), ('whatsapp', 9), ('video', 17), ('direct', 11), ('google', 4), ('other', 1)) s (source, busy),
      (values ('visit', 1.0), ('looked', 0.55), ('added', 0.2), ('opened', 0.13)) t (step, part)
    where source <> 'video' or back < 5;
    update public.orders o set source = (array['whatsapp', 'instagram', 'video', 'instagram', 'whatsapp', 'direct', 'tiktok'])[1 + n % 7]
    from (select id, row_number() over (order by created_at desc) as n from public.orders) r where r.id = o.id and o.source is null;
  `);
}

export async function callLocal(db: PGlite, caller: LocalCaller, name: string, args: object): Promise<unknown> {
  if (!/^(shop|staff)_[a-z_]+$/.test(name)) throw new Error(`Unknown function ${name}`);
  return db.transaction(async (tx) => {
    await tx.exec(`set local role ${caller.role}`);
    await tx.query("select set_config('request.jwt.claims', $1, true)", [
      JSON.stringify(caller.role === "authenticated" ? { sub: caller.userId } : {}),
    ]);
    const { rows } = await tx.query<{ result: unknown }>(`select public.${name}($1::jsonb) as result`, [
      JSON.stringify(args),
    ]);
    return rows[0]?.result ?? null;
  });
}
