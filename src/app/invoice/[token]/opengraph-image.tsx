import { readFile } from "node:fs/promises";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { formatNaira } from "@/lib/format";
import { awaitingFee, paymentText, pictureFor } from "@/lib/invoice";
import { fontPath, getInvoice, pngPicture } from "@/lib/server/invoice";

export const alt = "Kilishi Express invoice";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

const uri = (png: Buffer) => `data:image/png;base64,${png.toString("base64")}`;

/** Shown in the WhatsApp chat, so it never carries a name, phone or address. */
export default async function InvoicePreview({ params }: { params: Promise<{ token: string }> }) {
  const invoice = await getInvoice((await params).token);
  if (!invoice) return new Response("Not found", { status: 404 });

  const pictures = [...new Set(invoice.items.map(pictureFor))].slice(0, 3);
  const [logo, sansita, body, bodyExt, ...cutouts] = await Promise.all([
    pngPicture("/images/studio/logo-clean.png", 420),
    readFile(fontPath("sansita")),
    readFile(fontPath("alegreya-800")),
    readFile(fontPath("alegreya-ext-800")),
    ...pictures.map((src) => pngPicture(src, 430)),
  ]);
  const settled = Boolean(invoice.paidAt) && invoice.status !== "cancelled";
  const ink = settled ? "#ffffff" : "#2a0f0a";

  const image = new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: settled ? "#2b7a30" : "#ffc20e", color: ink, fontFamily: "Body" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 640, padding: "44px 0 48px 56px" }}>
          <div style={{ display: "flex", background: "#ffffff", padding: "14px 24px", borderRadius: 16, alignSelf: "flex-start" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={uri(logo)} alt="" width={194} height={100} />
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: "Sansita", fontSize: 92, lineHeight: 1, color: settled ? "#ffffff" : "#c4121a" }}>
              {paymentText(invoice).title}
            </div>
            <div style={{ fontSize: 76, lineHeight: 1.15, marginTop: 14 }}>{formatNaira(invoice.total)}</div>
            <div style={{ fontSize: 34, marginTop: 4 }}>
              {`${awaitingFee(invoice) ? "Before delivery, i" : "I"}nvoice ${invoice.ref}`}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", width: 560, alignItems: "center", justifyContent: "center" }}>
          {cutouts.map((png, index) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={index}
              src={uri(png)}
              alt=""
              style={{
                maxWidth: cutouts.length === 1 ? 480 : 300,
                maxHeight: 470,
                marginLeft: index ? -90 : 0,
                transform: `rotate(${(index - (cutouts.length - 1) / 2) * 9}deg)`,
              }}
            />
          ))}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Sansita", data: sansita, style: "normal", weight: 400 },
        { name: "Body", data: body, style: "normal", weight: 400 },
        { name: "BodyExt", data: bodyExt, style: "normal", weight: 400 },
      ],
    },
  );
  // WhatsApp drops heavy previews; a JPEG stays well under its limit.
  const jpeg = await sharp(Buffer.from(await image.arrayBuffer())).jpeg({ quality: 84 }).toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=60" },
  });
}
