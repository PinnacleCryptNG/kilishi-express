import { readFile } from "node:fs/promises";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { formatNaira } from "@/lib/format";
import { awaitingFee, paymentText, pictureFor } from "@/lib/invoice";
import { fitted, fontPath, getInvoice, logoOn, pngPicture } from "@/lib/server/invoice";
import { labelSvg } from "@/lib/server/label-svg";

export const alt = "Kilishi Express invoice";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

const uri = (png: Buffer) => `data:image/png;base64,${png.toString("base64")}`;

/** Shown in the WhatsApp chat, so it never carries a name, phone or address. */
export default async function InvoicePreview({ params }: { params: Promise<{ token: string }> }) {
  const invoice = await getInvoice((await params).token);
  if (!invoice) return new Response("Not found", { status: 404 });

  const settled = Boolean(invoice.paidAt) && invoice.status !== "cancelled";
  const ink = settled ? "#ffffff" : "#2a0f0a";
  const pictures = [...new Set(invoice.items.map(pictureFor))].slice(0, 3);
  const [logo, heading, body, ...cutouts] = await Promise.all([
    pngPicture(logoOn(ink), 420),
    readFile(fontPath("heading")),
    readFile(fontPath("body-800")),
    ...pictures.map((src) => pngPicture(src, 430)),
  ]);

  const packs = await Promise.all(cutouts.map((png) => fitted(png, cutouts.length === 1 ? 460 : 250, cutouts.length === 1 ? 470 : cutouts.length === 2 ? 400 : 330)));

  const image = new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: settled ? "#2b7a30" : "#ffc20e", color: ink, fontFamily: "Body" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={labelSvg("lines", 1200, 630)} alt="" width={1200} height={630} style={{ position: "absolute", left: 0, top: 0 }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 660, padding: "36px 0 84px 56px" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={uri(logo)} alt="" width={232} height={120} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: "Heading", fontSize: 124, lineHeight: 0.95, color: settled ? "#ffffff" : "#c4121a" }}>
              {paymentText(invoice).title.toUpperCase()}
            </div>
            <div style={{ fontFamily: "Heading", fontSize: 104, lineHeight: 1, marginTop: 10 }}>{formatNaira(invoice.total)}</div>
            <div style={{ fontSize: 34, marginTop: 4 }}>
              {`${awaitingFee(invoice) ? "Before delivery, i" : "I"}nvoice ${invoice.ref}`}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", width: 540, alignItems: "center", justifyContent: "center" }}>
          {packs.map((pack, index) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={index}
              src={pack.src}
              alt=""
              width={pack.width}
              height={pack.height}
              style={{
                marginLeft: index ? -64 : 0,
                transform: `rotate(${(index - (cutouts.length - 1) / 2) * 9}deg)`,
              }}
            />
          ))}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={labelSvg("tear", 1200, 90)} alt="" width={1200} height={90} style={{ position: "absolute", left: 0, bottom: 0 }} />
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Heading", data: heading, style: "normal", weight: 400 },
        { name: "Body", data: body, style: "normal", weight: 400 },
      ],
    },
  );
  // WhatsApp drops heavy previews; a JPEG stays well under its limit.
  const jpeg = await sharp(Buffer.from(await image.arrayBuffer())).jpeg({ quality: 84 }).toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, max-age=60" },
  });
}
