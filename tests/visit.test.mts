import assert from "node:assert/strict";
import { test } from "node:test";
import { arrive, parseNote, reach, readSource } from "../src/lib/visit.ts";

const shop = "https://www.kilishiexpress.ng/";
const chrome = "Mozilla/5.0 (Linux; Android 14) Chrome/130 Mobile Safari/537.36";
const hour = 3_600_000;
const noon = Date.parse("2027-01-02T12:00:00+01:00");

test("a visit is credited to the right place", () => {
  for (const [address, referrer, browser, expected] of [
    [`${shop}?from=video`, "https://l.instagram.com/", chrome, "video"],
    [`${shop}?from=TikTok`, "", chrome, "tiktok"],
    [`${shop}?from=constructor`, "", chrome, "direct"],
    [shop, "https://l.instagram.com/", chrome, "instagram"],
    [shop, "", `${chrome} Instagram 350.0`, "instagram"],
    [shop, "", `${chrome} musical_ly_2023`, "tiktok"],
    [shop, "android-app://com.whatsapp/", chrome, "whatsapp"],
    [shop, "https://www.google.com.ng/", chrome, "google"],
    [shop, "https://notgoogle.com/", chrome, "other"],
    [shop, "https://www.kilishiexpress.ng/invoice/x", chrome, "direct"],
    [shop, "", chrome, "direct"],
  ] as const) assert.equal(readSource(address, referrer, browser), expected, `${address} ${referrer}`);
});

test("each step counts once a day, and a skipped step is filled in", () => {
  let note = arrive(null, "instagram", noon);
  let step = reach(note, "visit");
  assert.deepEqual(step.fresh, ["visit"]);
  step = reach(step.note, "added");
  assert.deepEqual(step.fresh, ["looked", "added"]);
  note = arrive(step.note, "direct", noon + hour);
  assert.equal(note.source, "instagram");
  assert.deepEqual(reach(note, "looked").fresh, []);
});

test("a new day or a different link starts a new count", () => {
  const first = reach(arrive(null, "instagram", noon), "opened").note;
  const midnight = arrive(first, "direct", Date.parse("2027-01-03T00:00:01+01:00"));
  assert.deepEqual([midnight.day, midnight.source, midnight.steps], ["2027-01-03", "instagram", []]);
  assert.deepEqual(arrive(first, "video", noon + hour).steps, []);
  assert.equal(arrive(first, "direct", noon + 8 * 24 * hour).source, "direct");
});

test("a damaged note is ignored", () => {
  for (const raw of [null, "", "{", "[]", "5", '{"source":"x"}']) assert.equal(parseNote(raw), null, String(raw));
});
