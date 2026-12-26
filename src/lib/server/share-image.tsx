import "server-only";
import { readFile } from "node:fs/promises";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { fontPath, pngPicture } from "@/lib/server/invoice";

export const shareSize = { width: 1200, height: 630 };

const uri = (png: Buffer) => `data:image/png;base64,${png.toString("base64")}`;

/** The picture WhatsApp, Instagram and Facebook show for a shared link. */
export async function shareImage({
  title,
  line,
  pictures,
  background,
  color,
  titleColor,
}: {
  title: string;
  line: string;
  pictures: string[];
  background: string;
  color: string;
  titleColor: string;
}) {
  const [logo, sansita, body, ...cutouts] = await Promise.all([
    pngPicture("/images/studio/logo-clean.png", 420),
    readFile(fontPath("sansita")),
    readFile(fontPath("alegreya-800")),
    ...pictures.map((src) => pngPicture(src, 560)),
  ]);
  const middle = (cutouts.length - 1) / 2;

  const image = new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background, color, fontFamily: "Body" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 620, padding: "44px 0 48px 56px" }}>
          <div style={{ display: "flex", background: "#ffffff", padding: "14px 24px", borderRadius: 16, alignSelf: "flex-start" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={uri(logo)} alt="" width={194} height={100} />
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: "Sansita", fontSize: title.length > 18 ? 88 : 112, lineHeight: 0.98, color: titleColor }}>
              {title}
            </div>
            <div style={{ fontSize: 36, lineHeight: 1.2, marginTop: 22 }}>{line}</div>
          </div>
        </div>
        <div style={{ display: "flex", width: 580, alignItems: "center", justifyContent: "center" }}>
          {cutouts.map((png, index) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={index}
              src={uri(png)}
              alt=""
              style={{
                ...(cutouts.length === 1 ? { maxWidth: 520, maxHeight: 540 } : { height: 400 }),
                marginLeft: index ? -96 : 0,
                transform: `rotate(${cutouts.length === 1 ? 4 : (index - middle) * 9}deg)`,
              }}
            />
          ))}
        </div>
      </div>
    ),
    {
      ...shareSize,
      fonts: [
        { name: "Sansita", data: sansita, style: "normal", weight: 400 },
        { name: "Body", data: body, style: "normal", weight: 400 },
      ],
    },
  );
  // WhatsApp drops heavy previews; a JPEG stays well under its limit.
  const jpeg = await sharp(Buffer.from(await image.arrayBuffer())).jpeg({ quality: 86 }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": "image/jpeg" } });
}
