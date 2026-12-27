import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { connection } from "next/server";
import { cache } from "react";
import sharp from "sharp";
import type { Invoice } from "@/lib/invoice";
import { databaseReady, shopCall } from "@/lib/server/db";

export const getInvoice = cache(async (token: string): Promise<Invoice | null> => {
  await connection();
  if (!databaseReady || !/^[0-9a-f]{32}$/.test(token)) return null;
  return shopCall<Invoice | null>("shop_invoice", { token });
});

export const fontPath = (name: string) => path.join(process.cwd(), "src/assets/fonts", `${name}.ttf`);

/** The PDF and preview renderers can't read webp, so pictures become small PNGs. */
/** The logo has no box behind it, so it comes in white for dark colours and one dark green for bright ones. */
export const logoOn = (ink: string) =>
  ink === "#ffffff" ? "/images/studio/logo-light.png" : "/images/studio/logo-ink.png";

export async function pngPicture(src: string, height: number): Promise<Buffer> {
  const file = await readFile(path.join(process.cwd(), "public", src));
  return sharp(file).resize({ height, width: height, fit: "inside" }).png({ palette: true }).toBuffer();
}

/** Exact size for a picture inside a box: the share picture renderer stretches it otherwise. */
export async function fitted(png: Buffer, maxWidth: number, maxHeight: number) {
  const { width, height } = await sharp(png).metadata();
  const scale = Math.min(maxWidth / width, maxHeight / height);
  return {
    src: `data:image/png;base64,${png.toString("base64")}`,
    width: Math.round(width * scale),
    height: Math.round(height * scale),
  };
}
