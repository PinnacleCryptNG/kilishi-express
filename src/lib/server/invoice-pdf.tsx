import "server-only";
import { Document, Font, G, Image, Page, Path, StyleSheet, Svg, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { sealPath } from "@/components/icons";
import { TEAR_HEIGHT, tornEdge } from "@/components/tear";
import { brand } from "@/lib/brand";
import { formatNaira } from "@/lib/format";
import {
  awaitingFee,
  handoverText,
  paymentText,
  pictureFor,
  quantityText, savedOn,
  shopDate,
  toneFor,
  type Invoice,
  spacedNumber,
} from "@/lib/invoice";
import { fontPath, pngPicture } from "@/lib/server/invoice";
import { graphLines } from "@/lib/server/label-svg";

Font.register({ family: "Heading", src: fontPath("heading") });
Font.register({
  family: "Body",
  fonts: [
    { src: fontPath("body-500"), fontWeight: 400 },
    { src: fontPath("body-800"), fontWeight: 700 },
  ],
});
Font.registerHyphenationCallback((word) => [word]);

const PAGE = 595.28;
const SIDE = 44;
const HEAD = 108;
const FOOT = 30;

const sheets: Record<string, string> = { red: "#c4121a", yellow: "#ffc20e", green: "#2b7a30", orange: "#f58a07" };

const s = StyleSheet.create({
  page: {
    paddingTop: 36,
    paddingBottom: FOOT + 14,
    paddingHorizontal: SIDE,
    fontFamily: "Body",
    fontSize: 12,
    color: "#2a0f0a",
    lineHeight: 1.35,
  },
  row: { flexDirection: "row", justifyContent: "space-between" },
  big: { fontFamily: "Heading", lineHeight: 1 },
  heading: { fontFamily: "Heading", fontSize: 24, lineHeight: 1.1, marginBottom: 4 },
  muted: { color: "#6a504a" },
  bold: { fontWeight: 700 },
  band: {
    position: "relative",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    overflow: "hidden",
    borderRadius: 9,
    paddingVertical: 12,
    paddingHorizontal: 18,
    marginTop: 12,
    marginBottom: 16,
  },
  item: { flexDirection: "row", alignItems: "center", marginBottom: 9 },
  tile: {
    position: "relative",
    width: 60,
    height: 64,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderRadius: 7,
    marginRight: 14,
  },
  rule: { borderTopWidth: 2, borderTopStyle: "dotted", borderTopColor: "#cfc9c0", paddingTop: 11, marginTop: 5 },
});

function Lines({ width, height, square = 16 }: { width: number; height: number; square?: number }) {
  const { fine, strong } = graphLines(width, height, square);
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: "absolute", top: 0, left: 0 }}>
      <Path d={fine} stroke="#ffffff" strokeWidth={0.6} strokeOpacity={0.2} />
      <Path d={strong} stroke="#ffffff" strokeWidth={0.6} strokeOpacity={0.42} />
    </Svg>
  );
}

/** White paper torn along a coloured strip: rising from its foot, or hanging from its top. */
function Paper({ from, seed }: { from: "foot" | "top"; seed: number }) {
  const width = 900;
  const height = (PAGE / width) * TEAR_HEIGHT;
  return (
    <Svg
      width={PAGE}
      height={height}
      viewBox={`0 0 ${width} ${TEAR_HEIGHT}`}
      style={{ position: "absolute", left: 0, ...(from === "foot" ? { bottom: -0.5 } : { top: -0.5 }) }}
    >
      <G transform={from === "foot" ? `translate(0 ${TEAR_HEIGHT}) scale(1 -1)` : "translate(0 0)"}>
        <Path d={tornEdge(seed, 0)} fill="#ffffff" />
      </G>
    </Svg>
  );
}

export async function renderInvoicePdf(invoice: Invoice): Promise<Buffer> {
  const payment = paymentText(invoice);
  const handover = handoverText(invoice);
  const settled = Boolean(invoice.paidAt) && invoice.status !== "cancelled";
  // Rows tighten on a bigger order, so four products still fit one page.
  const tile = invoice.items.length > 3 ? 50 : 64;
  const sheet = settled ? sheets.green : sheets.red;
  const [logo, ...pictures] = await Promise.all([
    pngPicture("/images/studio/logo-clean.png", 420),
    ...invoice.items.map((item) => pngPicture(pictureFor(item), 260)),
  ]);
  const shelf = [...new Set(invoice.items.map(pictureFor))].slice(0, 3);
  const packs = await Promise.all(shelf.map((src) => pngPicture(src, 420)));

  return renderToBuffer(
    <Document title={`Kilishi Express invoice ${invoice.ref}`} author={brand.name}>
      <Page size="A4" style={s.page}>
        {/* The same torn header as the invoice page, with the customer's packs standing in it. */}
        <View style={{ position: "relative", height: HEAD, marginTop: -36, marginHorizontal: -SIDE, overflow: "hidden", backgroundColor: sheet }}>
          <Lines width={PAGE} height={HEAD} square={19} />
          <View style={{ position: "absolute", right: SIDE, bottom: 0, flexDirection: "row", alignItems: "flex-end" }}>
            {packs.map((pack, index) => (
              <Image
                key={index}
                src={pack}
                style={{
                  maxWidth: 110,
                  height: 98 - index * 8,
                  objectFit: "contain",
                  marginLeft: index ? -14 : 0,
                  transform: `rotate(${packs.length === 1 ? 4 : (index - (packs.length - 1) / 2) * 7}deg)`,
                }}
              />
            ))}
          </View>
          <Paper from="foot" seed={21} />
        </View>
        <View style={{ height: 2, marginTop: -1, marginHorizontal: -SIDE, backgroundColor: "#ffffff" }} />

        <View style={[s.row, { marginTop: 4, alignItems: "flex-start" }]}>
          <Image src={logo} style={{ width: 132, height: 68, objectFit: "contain" }} />
          <View style={{ alignItems: "flex-end" }}>
            <Text style={[s.big, { fontSize: 54 }]}>INVOICE</Text>
            <Text style={[s.bold, { fontSize: 14, marginTop: 2 }]}>{invoice.ref}</Text>
            <Text style={s.muted}>{shopDate(invoice.createdAt)}</Text>
          </View>
        </View>

        <View style={[s.band, settled ? { backgroundColor: sheets.green, color: "#ffffff" } : { backgroundColor: sheets.yellow }]} wrap={false}>
          <Lines width={PAGE - SIDE * 2} height={invoice.bank ? 180 : 120} square={19} />
          <View style={{ flex: 1 }}>
            <Text style={[s.big, { fontSize: 46 }]}>{payment.title.toUpperCase()}</Text>
            <Text style={{ marginTop: 4, fontSize: 13 }}>{payment.detail}</Text>
            {invoice.bank ? (
              <>
                <Text style={[s.big, { fontSize: 30, marginTop: 8 }]}>{spacedNumber(invoice.bank.accountNumber)}</Text>
                <Text style={[s.bold, { fontSize: 13, marginTop: 2 }]}>{`${invoice.bank.accountName}, ${invoice.bank.bankName}`}</Text>
              </>
            ) : null}
          </View>
          {settled ? (
            <Svg width={66} height={66} viewBox="0 0 24 24" style={{ transform: "rotate(-12deg)" }}>
              <Path d={sealPath} fill="#ffffff" fillRule="evenodd" />
            </Svg>
          ) : null}
        </View>

        {invoice.items.map((item, index) => (
          <View key={item.variantId} style={[s.item, { marginBottom: tile === 64 ? 9 : 7 }]} wrap={false}>
            <View style={[s.tile, { height: tile, backgroundColor: sheets[toneFor(item)] }]}>
              <Lines width={60} height={tile} square={12} />
              <Image src={pictures[index]} style={{ width: 50, height: tile - 8, objectFit: "contain" }} />
            </View>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={[s.bold, { fontSize: 14, lineHeight: 1.2 }]}>{item.name}</Text>
              {item.label ? <Text style={s.muted}>{item.label}</Text> : null}
              <Text style={s.muted}>{`${quantityText(item)} × ${formatNaira(item.unitPrice)}`}</Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              {item.listPrice ? <Text style={[s.muted, { textDecoration: "line-through" }]}>{formatNaira(item.listPrice * item.quantity)}</Text> : null}
              <Text style={[s.big, { fontSize: 25 }]}>{formatNaira(item.unitPrice * item.quantity)}</Text>
            </View>
          </View>
        ))}

        {/* Kept together, so an address never lands on a page by itself. */}
        <View wrap={false}>
          <View style={s.rule}>
            {invoice.salePercent ? (
              <View style={[s.row, { marginBottom: invoice.fulfilment === "delivery" ? 0 : 8 }]}>
                <Text>{`${invoice.salePercent}% website discount`}</Text>
                <Text>{`You saved ${formatNaira(savedOn(invoice))}`}</Text>
              </View>
            ) : null}
            {invoice.fulfilment === "delivery" ? (
              <>
                <View style={s.row}>
                  <Text>Packs</Text>
                  <Text>{formatNaira(invoice.subtotal)}</Text>
                </View>
                <View style={[s.row, { marginBottom: 8 }]}>
                  <Text>Delivery</Text>
                  <Text>
                    {invoice.deliveryFee === null ? "To be confirmed" : invoice.deliveryFee === 0 ? "Free" : formatNaira(invoice.deliveryFee)}
                  </Text>
                </View>
              </>
            ) : null}
            <View style={[s.row, { alignItems: "flex-end" }]}>
              <Text style={[s.big, { fontSize: 28 }]}>{awaitingFee(invoice) ? "Total before delivery" : "Total"}</Text>
              <Text style={[s.big, { fontSize: 46 }]}>{formatNaira(invoice.total)}</Text>
            </View>
          </View>

          <View style={[s.row, { marginTop: 16 }]}>
            <View style={{ width: "48%" }}>
              <Text style={s.heading}>{handover.title.toUpperCase()}</Text>
              {handover.lines.map((line) => <Text key={line}>{line}</Text>)}
            </View>
            <View style={{ width: "48%" }}>
              <Text style={s.heading}>FOR</Text>
              <Text>{invoice.name}</Text>
              {invoice.note ? <Text style={s.muted}>{invoice.note}</Text> : null}
            </View>
          </View>

          <View style={{ marginTop: 14 }}>
            <Text style={s.muted}>{`${brand.legalName}, ${brand.address}`}</Text>
            <Text style={s.muted}>{`Call ${brand.callLocal} or WhatsApp ${brand.whatsappLocal}. ${brand.email}`}</Text>
          </View>
        </View>

        <View fixed style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: FOOT, overflow: "hidden", backgroundColor: sheet }}>
          <Lines width={PAGE} height={FOOT} square={19} />
          <Paper from="top" seed={12} />
        </View>
        <View fixed style={{ position: "absolute", left: 0, right: 0, bottom: FOOT - 1, height: 2, backgroundColor: "#ffffff" }} />
      </Page>
    </Document>,
  );
}
