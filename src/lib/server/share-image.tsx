import "server-only";
import { readFile } from "node:fs/promises";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { fitted, fontPath, logoOn, pngPicture } from "@/lib/server/invoice";
import { labelSvg } from "@/lib/server/label-svg";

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
  const [logo, heading, body, ...cutouts] = await Promise.all([
    pngPicture(logoOn(color), 420),
    readFile(fontPath("heading")),
    readFile(fontPath("body-800")),
    ...pictures.map((src) => pngPicture(src, 560)),
  ]);
  const middle = (cutouts.length - 1) / 2;

  const packs = await Promise.all(cutouts.map((png) => fitted(png, cutouts.length === 1 ? 500 : 300, cutouts.length === 1 ? 510 : 390)));

  const image = new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background, color, fontFamily: "Body" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={labelSvg("lines", 1200, 630)} alt="" width={1200} height={630} style={{ position: "absolute", left: 0, top: 0 }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 620, padding: "40px 0 84px 56px" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={uri(logo)} alt="" width={194} height={100} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: "Heading", fontSize: title.length > 18 ? 108 : 132, lineHeight: 0.98, color: titleColor }}>
              {title.toUpperCase()}
            </div>
            <div style={{ fontSize: 36, lineHeight: 1.2, marginTop: 22 }}>{line}</div>
          </div>
        </div>
        <div style={{ display: "flex", width: 580, alignItems: "center", justifyContent: "center" }}>
          {packs.map((pack, index) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={index}
              src={pack.src}
              alt=""
              width={pack.width}
              height={pack.height}
              style={{
                marginLeft: index ? -96 : 0,
                transform: `rotate(${cutouts.length === 1 ? 4 : (index - middle) * 9}deg)`,
              }}
            />
          ))}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={labelSvg("tear", 1200, 90)} alt="" width={1200} height={90} style={{ position: "absolute", left: 0, bottom: 0 }} />
      </div>
    ),
    {
      ...shareSize,
      fonts: [
        { name: "Heading", data: heading, style: "normal", weight: 400 },
        { name: "Body", data: body, style: "normal", weight: 400 },
      ],
    },
  );
  // WhatsApp drops heavy previews; a JPEG stays well under its limit.
  const jpeg = await sharp(Buffer.from(await image.arrayBuffer())).jpeg({ quality: 86 }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": "image/jpeg" } });
}
