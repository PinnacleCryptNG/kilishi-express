import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { emptyLive, type LiveCatalogue } from "@/lib/catalog";
import { databaseReady, shopCall } from "@/lib/server/db";

export const CATALOGUE_TAG = "catalogue";

async function readLive(): Promise<LiveCatalogue> {
  "use cache";
  cacheTag(CATALOGUE_TAG);
  cacheLife("minutes");
  return shopCall<LiveCatalogue>("shop_catalogue");
}

/** Prices, photos and sold-out packs as the shop last set them. */
export async function getLiveCatalogue(): Promise<LiveCatalogue> {
  if (!databaseReady) return emptyLive;
  try {
    return await readLive();
  } catch (error) {
    // The shop stays open on the built-in prices; checkout still checks them.
    console.error("Could not read the live catalogue", error);
    return emptyLive;
  }
}
