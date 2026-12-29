import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Review } from "@/lib/reviews";
import { CATALOGUE_TAG } from "@/lib/server/catalogue";
import { databaseReady, shopCall } from "@/lib/server/db";

async function readReviews(): Promise<Review[]> {
  "use cache";
  cacheTag(CATALOGUE_TAG);
  cacheLife("minutes");
  return shopCall<Review[]>("shop_reviews");
}

/** Reviews the shop has chosen to show. None means the section stays away. */
export async function getReviews(): Promise<Review[]> {
  if (!databaseReady) return [];
  try {
    return await readReviews();
  } catch (error) {
    console.error("Could not read the reviews", error);
    return [];
  }
}
