"use server";

import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { updateTag } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import sharp from "sharp";
import type { Person, Result, Role, ShopSettings, SignInResult } from "@/lib/dashboard";
import { sourceText, type ReviewSource, type StaffReview } from "@/lib/reviews";
import { CATALOGUE_TAG } from "@/lib/server/catalogue";
import { adminClient, LOCAL_COOKIE, localMode, sessionClient, staffCall, supabaseReady } from "@/lib/server/db";
import { plainError } from "@/lib/server/staff";

const field = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
const wholeNumber = (value: unknown, max = 100_000_000) =>
  typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= max;

async function change(name: `staff_${string}`, args: object): Promise<Result> {
  try {
    await staffCall(name, args);
  } catch (error) {
    return { error: plainError(error) };
  }
  updateTag(CATALOGUE_TAG);
  return {};
}

// Signing in -------------------------------------------------------------------

export async function signIn(_before: SignInResult, form: FormData): Promise<SignInResult> {
  if (!supabaseReady) return { error: "The dashboard isn’t connected yet." };
  const client = await sessionClient();
  const { error } = await client.auth.signInWithPassword({
    email: field(form, "email"),
    password: String(form.get("password") ?? ""),
  });
  if (error) {
    return {
      error: error.status === 429
        ? "Too many tries. Wait a few minutes, then try again."
        : "That email and password don’t match.",
    };
  }
  const { data } = await client.rpc("staff_me", { p: {} });
  if (!data) {
    await client.auth.signOut();
    return { error: "This account doesn’t have access. Ask the owner to add you." };
  }
  return { signedIn: true };
}

export async function signOut() {
  if (supabaseReady) await (await sessionClient()).auth.signOut({ scope: "local" });
  (await cookies()).delete(LOCAL_COOKIE);
  redirect("/dashboard/sign-in");
}

export async function choosePassword(
  before: SignInResult,
  form: FormData,
): Promise<SignInResult> {
  if (!supabaseReady) return { error: "The dashboard isn’t connected yet." };
  const password = String(form.get("password") ?? "");
  if (password.length < 10) return { ...before, error: "Use at least 10 characters." };
  const client = await sessionClient();
  // The link works once. After that the session it opened is enough to try again.
  if (!before.checked) {
    const { error } = await client.auth.verifyOtp({ type: "recovery", token_hash: field(form, "token") });
    if (error) return { error: "This link has expired or was already used. Ask the owner for a new one." };
  }
  const { error } = await client.auth.updateUser({ password });
  if (error) return { checked: true, error: "Choose a different password. That one is too easy to guess." };
  return { signedIn: true };
}

// Orders, stock and prices --------------------------------------------------------

export async function updateOrder(
  id: string,
  kind: "status" | "paid" | "fee",
  value: string | number | boolean | null,
): Promise<Result> {
  if (kind === "fee" && value !== null && !wholeNumber(value)) {
    return { error: "Enter the fee in naira, numbers only." };
  }
  return change("staff_update_order", { id, change: kind, value });
}

/** Leaves the page itself, as the order it shows is gone. */
export async function deleteOrder(id: string): Promise<Result> {
  const result = await change("staff_delete_order", { id });
  if (result.error) return result;
  redirect("/dashboard?show=cancelled");
}

export async function setStock(id: string, stock: number | null): Promise<Result> {
  if (stock !== null && !wholeNumber(stock, 1_000_000)) return { error: "Enter a whole number." };
  return change("staff_set_stock", { id, stock });
}

export async function setPrice(productId: string, choiceId: string, price: number | null): Promise<Result> {
  if (!wholeNumber(price) || !price) return { error: "Enter the price in naira, numbers only." };
  return change("staff_set_price", { productId, choiceId, price });
}

/** Only call this after checking the person may change things. */
async function storePhoto(file: FormDataEntryValue | null): Promise<{ photo?: string; error?: string }> {
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a photo." };
  let picture: Buffer;
  try {
    // Re-made from its pixels, so nothing else hidden in the file is kept.
    picture = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 50_000_000 })
      .rotate()
      .resize({ width: 1400, height: 1400, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84 })
      .toBuffer();
  } catch {
    return { error: "That file isn’t a photo we can read. Try a JPG or PNG." };
  }
  const name = `${randomUUID()}.webp`;
  if (localMode) {
    const folder = path.join(process.cwd(), "public/uploads");
    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, name), picture);
    return { photo: `/uploads/${name}` };
  }
  const bucket = adminClient().storage.from("products");
  const { error } = await bucket.upload(name, picture, { contentType: "image/webp", cacheControl: "31536000" });
  if (error) return { error: plainError(error) };
  return { photo: bucket.getPublicUrl(name).data.publicUrl };
}

export async function setPhoto(productId: string, form: FormData | null): Promise<Result> {
  if (!form) return change("staff_set_photo", { productId, photo: null });
  try {
    // Checks permission and the product before anything is stored.
    await staffCall("staff_set_photo", { productId });
  } catch (error) {
    return { error: plainError(error) };
  }
  const stored = await storePhoto(form.get("photo"));
  if (!stored.photo) return { error: stored.error };
  return change("staff_set_photo", { productId, photo: stored.photo });
}

// Reviews -------------------------------------------------------------------------

export async function saveReview(form: FormData): Promise<Result> {
  const id = field(form, "id") || null;
  const name = field(form, "name");
  const place = field(form, "place");
  const words = field(form, "words");
  const source = field(form, "source") as ReviewSource;
  if (name.length > 60) return { error: "Keep the name short." };
  if (place.length > 60) return { error: "Keep the city short." };
  if (words.length < 2) return { error: "Paste what they said." };
  if (words.length > 600) return { error: "That’s too long to show. Keep it under 600 letters." };
  if (!Object.hasOwn(sourceText, source)) return { error: "Choose where they said it." };
  let photo: string | null;
  try {
    // Checks permission before anything is stored, and keeps the photo already there.
    const reviews = await staffCall<StaffReview[]>("staff_reviews");
    photo = reviews.find((review) => review.id === id)?.photo ?? null;
  } catch (error) {
    return { error: plainError(error) };
  }
  if (form.get("removePhoto")) photo = null;
  const file = form.get("photo");
  if (file instanceof File && file.size > 0) {
    const stored = await storePhoto(file);
    if (!stored.photo) return { error: stored.error };
    photo = stored.photo;
  }
  return change("staff_save_review", {
    id, name, place, words, source, productId: field(form, "productId"), photo, shown: form.get("shown") === "on",
  });
}

export async function deleteReview(id: string): Promise<Result> {
  return change("staff_delete_review", { id });
}

// Bank details and the Kaduna fee ---------------------------------------------------

export async function saveSettings(settings: ShopSettings): Promise<Result> {
  const bankName = String(settings.bankName ?? "").trim();
  const accountName = String(settings.accountName ?? "").trim();
  const accountNumber = String(settings.accountNumber ?? "").replace(/\s/g, "");
  if (bankName || accountName || accountNumber) {
    if (bankName.length < 2) return { error: "Enter the bank’s name." };
    if (accountName.length < 2) return { error: "Enter the name on the account." };
    if (!/^\d{10}$/.test(accountNumber)) return { error: "The account number should be 10 digits." };
  }
  if (!wholeNumber(settings.kadunaFee, 1_000_000)) return { error: "Enter the delivery fee in naira, numbers only." };
  return change("staff_save_settings", { bankName, accountName, accountNumber, kadunaFee: settings.kadunaFee });
}

// The website discount --------------------------------------------------------------

export async function saveSale(sale: { percent: number; firstDay: string; lastDay: string }): Promise<Result> {
  if (sale.percent === 0) return change("staff_save_sale", { percent: 0 });
  const day = /^\d{4}-\d{2}-\d{2}$/;
  if (!wholeNumber(sale.percent, 70) || sale.percent < 1) return { error: "Enter a discount from 1 to 70 percent." };
  if (!day.test(sale.firstDay) || !day.test(sale.lastDay)) return { error: "Choose the first and last day." };
  if (sale.lastDay < sale.firstDay) return { error: "The last day is before the first day." };
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());
  if (sale.lastDay < today) return { error: "The last day has already passed." };
  if (Date.parse(sale.lastDay) - Date.parse(sale.firstDay) > 60 * 86_400_000) return { error: "A discount can run for up to 60 days." };
  return change("staff_save_sale", { percent: sale.percent, firstDay: sale.firstDay, lastDay: sale.lastDay });
}

// People --------------------------------------------------------------------------

export type PersonResult = Result & { link?: string; name?: string };

/** Makes a one-time link the owner sends themselves, so no email setup is needed. */
async function signInLink(email: string) {
  const admin = adminClient();
  const { data, error } = await admin.auth.admin.generateLink({ type: "recovery", email });
  if (error) throw error;
  const host = (await headers()).get("host") ?? "";
  // Only a published site has https; the copy on this computer does not.
  const scheme = /^(localhost|127\.0\.0\.1)(:|$)/.test(host) ? "http" : "https";
  const base = (process.env.NEXT_PUBLIC_SITE_URL || `${scheme}://${host}`).replace(/\/$/, "");
  return { userId: data.user.id, link: `${base}/dashboard/welcome?token=${data.properties.hashed_token}` };
}

export async function addPerson(_before: PersonResult, form: FormData): Promise<PersonResult> {
  const name = field(form, "name");
  const email = field(form, "email").toLowerCase();
  const role = field(form, "role") as Role;
  if (name.length < 2) return { error: "Enter their name." };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Enter their email address." };
  if (role !== "manager" && role !== "staff") return { error: "Choose what they can do." };
  try {
    const people = await staffCall<Person[]>("staff_people"); // owners only
    if (people.some((person) => person.email === email)) return { error: "They’re already on the list below." };
    if (!supabaseReady) return { error: "Adding staff works once Supabase is connected." };
    const { error } = await adminClient().auth.admin.createUser({ email, email_confirm: true });
    if (error && error.code !== "email_exists") throw error;
    const { userId, link } = await signInLink(email);
    await staffCall("staff_save_person", { userId, email, name, role });
    updateTag(CATALOGUE_TAG);
    return { link, name };
  } catch (error) {
    return { error: plainError(error) };
  }
}

export async function newLink(userId: string): Promise<PersonResult> {
  try {
    const people = await staffCall<Person[]>("staff_people");
    const person = people.find((entry) => entry.userId === userId && entry.active);
    if (!person) return { error: "They don’t have access right now." };
    if (!supabaseReady) return { error: "Sign-in links work once Supabase is connected." };
    return { link: (await signInLink(person.email)).link, name: person.name };
  } catch (error) {
    return { error: plainError(error) };
  }
}

export async function savePerson(person: Person): Promise<Result> {
  return change("staff_save_person", {
    userId: person.userId,
    email: person.email,
    name: person.name,
    role: person.role,
    active: person.active,
  });
}
