import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { before, test } from "node:test";
import { callLocal, localPeople, openLocalDb } from "../src/lib/server/local-db.ts";

/* eslint-disable @typescript-eslint/no-explicit-any */
let db: Awaited<ReturnType<typeof openLocalDb>>;
const shop = (name: string, args: object = {}): Promise<any> => callLocal(db, { role: "service_role" }, name, args);
const as = (who: "owner" | "staff") => (name: string, args: object = {}): Promise<any> =>
  callLocal(db, { role: "authenticated", userId: localPeople[who].id }, name, args);
const owner = as("owner");
const staff = as("staff");

const order = (over: object = {}) => ({
  requestId: randomUUID(), name: "Ada Test", phone: "0803 000 " + Math.floor(1000 + Math.random() * 9000),
  fulfilment: "pickup", payment: "pay-at-pickup", expectedTotal: 11000,
  items: [{ variantId: "spicy-regular|heat=hot|size=250g", quantity: 1 }, { variantId: "honey-regular|size=250g", quantity: 1 }],
  ...over,
});
const place = async (over: object = {}) => {
  const made = await shop("shop_create_order", order(over));
  assert.equal(made.error, undefined, made.error);
  const id = (await db.query<{ id: string }>("select id from orders where token = $1", [made.token])).rows[0].id;
  return { ...made, id };
};

before(async () => { db = await openLocalDb(); });

test("prices come from the database, not the browser", async () => {
  const made = await place();
  assert.equal(made.total, 11000);
  assert.match(made.ref, /^KXP-[2-9A-Y]{6}$/);
  assert.match(made.token, /^[0-9a-f]{32}$/);
  assert.equal((await shop("shop_create_order", order({ expectedTotal: 1 }))).error, "price_changed");
});

test("floss and suya spice sell in their own sizes", async () => {
  for (const [variantId, price, label] of [
    ["beef-floss|size=small", 2500, "Small"], ["beef-floss|size=500g", 20000, "500g"], ["beef-floss|size=1kg", 40000, "1kg"],
    ["chicken-floss|size=small", 3000, "Small"], ["chicken-floss|size=500g", 25000, "500g"], ["chicken-floss|size=1kg", 50000, "1kg"],
    ["suya-spice|size=small", 2000, "Small"], ["suya-spice|size=1kg", 20000, "1kg"],
  ] as const) {
    const made = await place({ items: [{ variantId, quantity: 2 }], expectedTotal: price * 2 });
    assert.deepEqual([made.total, made.items[0].label, made.items[0].unit], [price * 2, label, "pack"], variantId);
  }
});

test("a double tap makes one order", async () => {
  const same = order();
  const a = await shop("shop_create_order", same);
  const b = await shop("shop_create_order", same);
  assert.equal(a.token, b.token);
});

test("bad orders are refused", async () => {
  for (const over of [
    { name: "" }, { phone: "123" }, { items: [] }, { fulfilment: "drone" },
    { fulfilment: "delivery", address: "" }, { items: [{ variantId: "nope", quantity: 1 }] },
    { items: [{ variantId: "suya-spice|size=1kg", quantity: -2 }] }, { items: [{ variantId: "suya-spice|size=1kg", quantity: 0 }] },
  ]) assert.equal((await shop("shop_create_order", order(over))).error, "invalid", JSON.stringify(over));
});

test("one phone number cannot flood the shop", async () => {
  const phone = "08099998888";
  for (let i = 0; i < 8; i++) await place({ phone });
  assert.equal((await shop("shop_create_order", order({ phone }))).error, "too_many");
});

test("customers sharing a phone network can all order, but a flood is stopped", async () => {
  const clientHash = "shared-network";
  for (let i = 0; i < 30; i++) await place({ clientHash });
  await db.query("insert into orders (ref, token, request_id, client_hash, name, phone, fulfilment, payment, subtotal) select 'FLOOD-' || n, 'flood-' || n, gen_random_uuid(), $1, 'Flood', '08000000000', 'pickup', 'pay-at-pickup', 1 from generate_series(1, 170) n", [clientHash]);
  assert.equal((await shop("shop_create_order", order({ clientHash }))).error, "too_many");
  await db.query("delete from orders where client_hash = $1", [clientHash]);
});

test("the invoice hides the phone number and needs the exact link", async () => {
  const made = await place();
  const invoice = await shop("shop_invoice", { token: made.token });
  assert.equal(invoice.ref, made.ref);
  assert.ok(!("phone" in invoice));
  assert.equal(await shop("shop_invoice", { token: made.ref }), null);
  assert.equal(await shop("shop_invoice", {}), null);
});

test("visitors and strangers reach nothing", async () => {
  const tables = ["orders", "order_items", "staff", "prices", "products", "variants", "activity", "shop_settings", "reviews", "visit_counts"];
  for (const role of ["anon", "authenticated"]) {
    for (const table of tables) {
      await assert.rejects(db.transaction(async (tx) => { await tx.exec(`set local role ${role}`); await tx.query(`select * from public.${table}`); }), /permission denied/);
    }
    for (const name of ["shop_create_order", "shop_invoice", "shop_catalogue", "shop_reviews", "shop_visit"]) {
      await assert.rejects(db.transaction(async (tx) => { await tx.exec(`set local role ${role}`); await tx.query(`select public.${name}('{}'::jsonb)`); }), /permission denied/);
    }
  }
  const stranger = { role: "authenticated", userId: randomUUID() } as const;
  assert.equal(await callLocal(db, stranger, "staff_me", {}), null);
  const names = (await db.query<{ proname: string }>("select proname from pg_proc where proname like 'staff\\_%'")).rows.map((r) => r.proname);
  assert.ok(names.length >= 10);
  for (const name of names.filter((n) => n !== "staff_me")) {
    await assert.rejects(callLocal(db, stranger, name, {}), /not_allowed/, name);
    await assert.rejects(db.transaction(async (tx) => { await tx.exec("set local role anon"); await tx.query(`select public.${name}('{}'::jsonb)`); }), /permission denied/, name);
  }
  await assert.rejects(db.transaction(async (tx) => { await tx.exec("set local role authenticated"); await tx.query("select private.make_owner('a','b')"); }), /permission denied/);
});

test("staff cannot see sales, change prices or manage people", async () => {
  for (const [name, args] of [
    ["staff_reviews", {}], ["staff_save_review", { name: "Ada", words: "Nice", source: "shop" }], ["staff_delete_review", { id: randomUUID() }],
    ["staff_sales", {}], ["staff_visits", {}], ["staff_people", {}], ["staff_settings", {}], ["staff_save_settings", { bankName: "", kadunaFee: 0 }], ["staff_set_price", { productId: "suya-spice", choiceId: "1kg", price: 5 }],
    ["staff_set_photo", { productId: "suya-spice", photo: "x" }], ["staff_save_person", { userId: localPeople.staff.id, role: "manager" }],
  ] as const) await assert.rejects(staff(name, args), /not_allowed/, name);
  assert.ok((await staff("staff_orders")).orders.length > 0);
});

test("removed people lose access at once; nobody can remove or make an owner", async () => {
  const person = { userId: localPeople.staff.id, email: localPeople.staff.email, name: "Test staff", role: "staff" };
  await owner("staff_save_person", { ...person, active: false });
  await assert.rejects(staff("staff_orders"), /not_allowed/);
  assert.equal(await staff("staff_me"), null);
  await owner("staff_save_person", { ...person, active: true });
  assert.equal((await staff("staff_me")).role, "staff");
  await assert.rejects(owner("staff_save_person", { ...person, role: "owner" }), /not_allowed/);
  await assert.rejects(owner("staff_save_person", { ...person, userId: localPeople.owner.id }), /not_yourself/);
});

test("stock drops on confirm, returns on cancel, and blocks overselling", async () => {
  const id = "beef-floss|size=1kg";
  await staff("staff_set_stock", { id, stock: 3 });
  const buy = { items: [{ variantId: id, quantity: 2 }], expectedTotal: 80000 };
  const stock = async () => (await db.query<{ stock: number }>("select stock from variants where id = $1", [id])).rows[0].stock;
  const a = await place(buy);
  const b = await place(buy);
  assert.equal(await stock(), 3);
  await staff("staff_update_order", { id: a.id, change: "status", value: "confirmed" });
  assert.equal(await stock(), 1);
  await staff("staff_update_order", { id: a.id, change: "status", value: "ready" });
  assert.equal(await stock(), 1);
  await assert.rejects(staff("staff_update_order", { id: b.id, change: "status", value: "confirmed" }), /not_enough_stock:1:Beef Floss/);
  const refused = await shop("shop_create_order", order(buy));
  assert.deepEqual([refused.error, refused.left], ["sold_out", 1]);
  await staff("staff_update_order", { id: a.id, change: "status", value: "cancelled" });
  assert.equal(await stock(), 3);
  await staff("staff_set_stock", { id, stock: 0 });
  assert.deepEqual((await shop("shop_catalogue")).soldOut, [id]);
  await staff("staff_set_stock", { id, stock: null });
});

test("delivery needs a fee before it can be paid, and paid totals are fixed", async () => {
  const made = await place({ fulfilment: "delivery", address: "1 Test Street", cityState: "Lagos", country: "Nigeria" });
  assert.equal(made.payment, "bank-transfer");
  await assert.rejects(staff("staff_update_order", { id: made.id, change: "paid", value: true }), /fee_first/);
  await staff("staff_update_order", { id: made.id, change: "fee", value: 3500 });
  const paid = await staff("staff_update_order", { id: made.id, change: "paid", value: true });
  assert.deepEqual([paid.total, paid.status, Boolean(paid.paidAt)], [14500, "confirmed", true]);
  await assert.rejects(staff("staff_update_order", { id: made.id, change: "fee", value: 1 }), /already_paid/);
  assert.equal((await shop("shop_invoice", { token: made.token })).total, 14500);
  const sales = await owner("staff_sales", { days: 7 });
  assert.deepEqual([sales.total, sales.orders, sales.days.length, sales.delivery], [14500, 1, 7, 3500]);
  assert.ok(sales.products[0].variantId && sales.products[0].productId);
});

test("bank details show only while there is a final amount to transfer", async () => {
  const bank = { bankName: "Practice Bank", accountName: "Practice Account", accountNumber: "0000000000" };
  const seen = async (token: string) => (await shop("shop_invoice", { token })).bank;
  const transfer = await place({ payment: "bank-transfer" });
  assert.equal(await seen(transfer.token), null);
  for (const bad of [{ accountNumber: "123" }, { bankName: "" }, { kadunaFee: null }, { kadunaFee: -1 }]) {
    await assert.rejects(owner("staff_save_settings", { ...bank, kadunaFee: 2000, ...bad }), JSON.stringify(bad));
  }
  await owner("staff_save_settings", { ...bank, kadunaFee: 2000 });
  assert.deepEqual(await seen(transfer.token), bank);
  assert.equal(await seen((await place()).token), null); // paying at pickup
  assert.ok(!JSON.stringify(await shop("shop_catalogue")).includes(bank.accountNumber));
  await staff("staff_update_order", { id: transfer.id, change: "paid", value: true });
  assert.equal(await seen(transfer.token), null);
  await staff("staff_update_order", { id: transfer.id, change: "paid", value: false });
  await staff("staff_update_order", { id: transfer.id, change: "status", value: "cancelled" });
  assert.equal(await seen(transfer.token), null);
});

test("Kaduna has a flat delivery fee and other places wait for one", async () => {
  const to = { fulfilment: "delivery", address: "1 Test Street", cityState: "Lagos", country: "Ghana" };
  const near = await place({ ...to, area: "kaduna", expectedFee: 2000 });
  assert.deepEqual([near.deliveryFee, near.total, near.cityState, near.country], [2000, 13000, "Kaduna State", "Nigeria"]);
  assert.ok((await shop("shop_invoice", { token: near.token })).bank);
  const far = await place({ ...to, area: "outside", expectedFee: 0 });
  assert.deepEqual([far.deliveryFee, far.total, far.cityState], [null, 11000, "Lagos"]);
  assert.equal((await shop("shop_invoice", { token: far.token })).bank, null);
  await staff("staff_update_order", { id: far.id, change: "fee", value: 5000 });
  assert.ok((await shop("shop_invoice", { token: far.token })).bank);
  assert.equal((await shop("shop_create_order", order({ ...to, area: "kaduna", expectedFee: 1 }))).error, "price_changed");
  assert.equal((await place({ area: "kaduna", expectedFee: 0 })).deliveryFee, null); // picking up
  await staff("staff_update_order", { id: near.id, change: "status", value: "cancelled" });
});

test("only an owner can delete an order, and only a cancelled, unpaid one", async () => {
  const remove = (who: typeof owner, id: string) => who("staff_delete_order", { id });
  const made = await place();
  const kept = await place();
  await assert.rejects(remove(owner, made.id), /cancel_first/);
  await staff("staff_update_order", { id: made.id, change: "paid", value: true });
  await staff("staff_update_order", { id: made.id, change: "status", value: "cancelled" });
  await assert.rejects(remove(owner, made.id), /was_paid/);
  await staff("staff_update_order", { id: made.id, change: "status", value: "new" });
  await staff("staff_update_order", { id: made.id, change: "paid", value: false });
  await staff("staff_update_order", { id: made.id, change: "status", value: "cancelled" });
  await assert.rejects(remove(staff, made.id), /not_allowed/);
  await remove(owner, made.id);
  await remove(owner, made.id); // a second tap is harmless
  assert.equal(await shop("shop_invoice", { token: made.token }), null);
  const left = await db.query("select 1 from order_items where order_id = $1 union all select 1 from activity where order_id = $1", [made.id]);
  assert.equal(left.rows.length, 0);
  assert.equal((await shop("shop_invoice", { token: kept.token })).items.length, 2);
  await staff("staff_update_order", { id: kept.id, change: "status", value: "cancelled" });
});

test("a new price reaches the shop but not old invoices", async () => {
  const old = await place();
  await owner("staff_set_price", { productId: "honey-regular", choiceId: "250g", price: 6500 });
  assert.equal((await shop("shop_invoice", { token: old.token })).total, 11000);
  assert.equal((await shop("shop_create_order", order())).error, "price_changed");
  assert.equal((await place({ expectedTotal: 11500 })).total, 11500);
  await assert.rejects(owner("staff_set_price", { productId: "honey-regular", choiceId: "250g", price: 0 }));
});

test("only reviews chosen by an owner or manager reach the shop", async () => {
  const review = { name: " Ada ", place: "Kano", words: "Test words", source: "whatsapp", productId: "honey-regular" };
  await owner("staff_save_review", review);
  assert.deepEqual(await shop("shop_reviews"), []);
  const [saved] = await owner("staff_reviews");
  assert.deepEqual([saved.name, saved.shown, saved.productId], ["Ada", false, "honey-regular"]);
  await owner("staff_save_review", { ...review, id: saved.id, productId: "", shown: true });
  const shown = await shop("shop_reviews");
  assert.deepEqual([shown.length, shown[0].id, shown[0].productId], [1, saved.id, null]);
  for (const bad of [{ name: "x".repeat(61) }, { words: "" }, { words: "x".repeat(601) }, { source: "invented" }, { productId: "nope" }, { id: randomUUID() }]) {
    await assert.rejects(owner("staff_save_review", { ...review, ...bad }), JSON.stringify(bad).slice(0, 60));
  }
  await owner("staff_save_review", { id: saved.id, words: "No name given", source: "whatsapp", shown: true });
  assert.deepEqual((await shop("shop_reviews")).map((r: any) => [r.name, r.words]), [["", "No name given"]]);
  await owner("staff_delete_review", { id: saved.id });
  assert.deepEqual(await shop("shop_reviews"), []);
});

test("the reviews update can be run on the live database", async () => {
  const { readFileSync } = await import("node:fs");
  const update = readFileSync("supabase/updates/2026-12-29-reviews-and-tens.sql", "utf8");
  await db.exec("drop table public.reviews cascade; drop function public.shop_reviews, public.staff_reviews, public.staff_save_review, public.staff_delete_review");
  const names = readFileSync("supabase/updates/2026-12-29-reviews-without-names.sql", "utf8");
  await db.exec(update + update + names + names);
  await owner("staff_save_review", { words: "Test words", source: "shop", shown: true });
  assert.equal((await shop("shop_reviews")).length, 1);
  await assert.rejects(staff("staff_reviews"), /not_allowed/);
  await assert.rejects(db.transaction(async (tx) => { await tx.exec("set local role anon"); await tx.query("select public.shop_reviews('{}'::jsonb)"); }), /permission denied/);
});

test("a discount is worked out by the database, only between its dates, and stays on its own invoices", async () => {
  const days = async (first: number, last: number) =>
    (await db.query<{ a: string; b: string }>(
      "select ((now() at time zone 'Africa/Lagos')::date + $1::int)::text a, ((now() at time zone 'Africa/Lagos')::date + $2::int)::text b", [first, last])).rows[0];
  const set = async (percent: number, first: number, last: number) => {
    const { a, b } = await days(first, last);
    return owner("staff_save_sale", { percent, firstDay: a, lastDay: b });
  };
  const full = await place({ expectedTotal: 11500 });
  assert.deepEqual([(await shop("shop_catalogue")).sale, full.salePercent, full.items[0].listPrice], [null, 0, null]);

  await set(10, 1, 5); // tomorrow: announced to the site, but not taken off yet
  assert.deepEqual([(await shop("shop_catalogue")).sale.on, (await owner("staff_sale")).on], [false, false]);
  await place({ expectedTotal: 11500 });

  await set(10, 0, 4);
  const { a, b } = await days(0, 4);
  const now = await owner("staff_sale");
  assert.deepEqual([now.percent, now.on, now.firstDay, now.lastDay, now.today], [10, true, a, b, a]);
  assert.equal((await shop("shop_catalogue")).sale.on, true);
  assert.equal((await shop("shop_create_order", order({ expectedTotal: 11500 }))).error, "price_changed");
  const made = await place({ expectedTotal: 10350, fulfilment: "delivery", area: "kaduna", expectedFee: 2000, address: "1 Test Street", cityState: "Kaduna State", country: "Nigeria" });
  assert.deepEqual([made.subtotal, made.total, made.salePercent], [10350, 12350, 10]); // the delivery fee keeps its price
  assert.deepEqual(made.items.map((i: any) => [i.unitPrice, i.listPrice]), [[4500, 5000], [5850, 6500]]);

  // Every price in the shop, rounded the way the site rounds it.
  const { rows } = await db.query<{ price: number; percent: number; cut: number }>(
    "select price, percent, private.sale_price(price, percent) cut from (select distinct price from prices union select 999 union select 1) x, generate_series(1, 70) percent");
  for (const row of rows) assert.equal(row.cut, Math.floor((row.price * (100 - row.percent) + 50) / 100));

  await db.exec("update shop_settings set sale_starts = now() - interval '5 days', sale_ends = now() - interval '1 second'"); // it ends by itself
  assert.deepEqual([(await shop("shop_catalogue")).sale, (await owner("staff_sale")).percent], [null, 0]);
  await place({ expectedTotal: 11500 });

  await set(10, 0, 4);
  await owner("staff_save_sale", { percent: 0 });
  assert.equal((await shop("shop_catalogue")).sale, null);
  assert.equal((await shop("shop_invoice", { token: made.token })).total, 12350);
  for (const [percent, first, last] of [[71, 0, 4], [-1, 0, 4], [10, 4, 0], [10, -5, -1], [10, 0, 90]]) await assert.rejects(set(percent, first, last), /invalid/);
  await assert.rejects(staff("staff_sale"), /not_allowed/);
  await assert.rejects(staff("staff_save_sale", { percent: 50 }), /not_allowed/);
});

test("the discount update can be run on the live database", async () => {
  const { readFileSync } = await import("node:fs");
  const before = await place({ expectedTotal: 11500 });
  await db.exec("alter table shop_settings drop column sale_percent, drop column sale_starts, drop column sale_ends; alter table orders drop column sale_percent; alter table order_items drop column list_price; drop function public.staff_sale, public.staff_save_sale, private.sale_percent, private.sale_price");
  const update = readFileSync("supabase/updates/2026-12-31-website-discount.sql", "utf8");
  await db.exec(update + update);
  assert.equal((await shop("shop_invoice", { token: before.token })).total, 11500);
  assert.equal((await place({ expectedTotal: 11500 })).salePercent, 0);
  assert.equal((await owner("staff_sale")).percent, 0);
  await assert.rejects(db.transaction(async (tx) => { await tx.exec("set local role anon"); await tx.query("select public.staff_save_sale('{}'::jsonb)"); }), /permission denied/);
});

test("the visitors update can be run on the live database", async () => {
  const { readFileSync } = await import("node:fs");
  const before = await place({ expectedTotal: 11500 });
  await db.exec("drop table visit_counts; alter table orders drop column source; drop function public.staff_visits, public.shop_visit, private.known_source");
  const update = readFileSync("supabase/updates/2027-01-01-visitors.sql", "utf8");
  await db.exec(update + update);
  assert.equal((await shop("shop_invoice", { token: before.token })).total, 11500);
  await place({ source: "video", expectedTotal: 11500 });
  await shop("shop_visit", { source: "video", steps: ["visit"] });
  assert.deepEqual((await owner("staff_visits")).sources, [{ source: "video", visits: 1, orders: 1, value: 11500 }]);
  await assert.rejects(db.transaction(async (tx) => { await tx.exec("set local role anon"); await tx.query("select public.shop_visit('{}'::jsonb)"); }), /permission denied/);
});

test("visits are counted by step and source, and orders are credited to where they came from", async () => {
  await db.exec("delete from visit_counts; update orders set source = null");
  const empty = await owner("staff_visits", { days: 7 });
  assert.deepEqual([empty.since, empty.before, empty.steps.visit, empty.days.length], [null, null, 0, 7]);
  await shop("shop_visit", { source: "instagram", steps: ["visit", "looked", "looked"] });
  await Promise.all([1, 2].map(() => shop("shop_visit", { source: "instagram", steps: ["visit"] })));
  await shop("shop_visit", { source: "tiktok", steps: ["visit", "looked", "added", "opened", "made-up"] });
  for (const bad of [{}, { source: "<script>", steps: ["visit"] }, { source: "tiktok", steps: "visit" }])
    assert.equal((await shop("shop_visit", bad)).error, "invalid");
  await place({ source: "instagram", expectedTotal: 11500 });
  const gone = await place({ source: "instagram", expectedTotal: 11500 });
  await owner("staff_update_order", { id: gone.id, change: "status", value: "cancelled" });
  await place({ source: "nonsense", expectedTotal: 11500 }); // Still an order, just not credited.
  const seen = await owner("staff_visits", { days: 7 });
  assert.deepEqual(seen.steps, { visit: 4, looked: 2, added: 1, opened: 1, ordered: 1 });
  assert.deepEqual(seen.sources, [
    { source: "instagram", visits: 3, orders: 1, value: 11500 },
    { source: "tiktok", visits: 1, orders: 0, value: 0 },
  ]);
  assert.equal(seen.days.at(-1).total, 4);
  assert.equal(seen.before, null, "a period that was not counted is not compared");
  await db.exec("update visit_counts set day = day - 1 where source = 'tiktok'");
  const today = await owner("staff_visits", { days: 1 });
  assert.deepEqual([today.steps.visit, today.before], [3, 1]);
});

test("search finds an order by reference, name or phone", async () => {
  const made = await place({ name: "Zainab Search", phone: "08031234567", expectedTotal: 11500 });
  for (const search of [made.ref.toLowerCase(), "zainab", "0803 123", "+234 803".replace("+234 ", "0")]) {
    const found = await staff("staff_orders", { search });
    const row = found.orders.find((o: any) => o.ref === made.ref);
    assert.ok(row, search);
    assert.ok(row.items[0].variantId && row.items[0].quantity);
  }
});

test("setup can run twice without losing anything", async () => {
  const { readFileSync } = await import("node:fs");
  await db.exec(readFileSync("supabase/schema.sql", "utf8") + readFileSync("supabase/seed.sql", "utf8"));
  const price = await db.query<{ price: number }>("select price from prices where product_id = 'honey-regular' and choice_id = '250g'");
  assert.equal(price.rows[0].price, 6500);
});

test("setup.sql is up to date and runs whole", async () => {
  const { readFileSync } = await import("node:fs");
  const setup = readFileSync("supabase/setup.sql", "utf8");
  assert.ok(setup.includes(readFileSync("supabase/schema.sql", "utf8")), "run npm run setup-sql");
  await db.exec("create schema storage; create table storage.buckets (id text primary key, name text, public boolean)");
  await db.exec(setup);
  const made = await db.query<{ said: string }>("select private.make_owner('nobody@kilishi.test', 'X') as said");
  assert.match(made.rows[0].said, /No user with that email/);
});
