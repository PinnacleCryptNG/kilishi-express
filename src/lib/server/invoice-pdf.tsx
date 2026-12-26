import "server-only";
import { Document, Font, Image, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { brand } from "@/lib/brand";
import { formatNaira } from "@/lib/format";
import { awaitingFee, handoverText, paymentText, pictureFor, quantityText, shopDate, type Invoice } from "@/lib/invoice";
import { fontPath, pngPicture } from "@/lib/server/invoice";

Font.register({ family: "Sansita", src: fontPath("sansita") });
for (const [family, file] of [["Body", "alegreya"], ["BodyExt", "alegreya-ext"]]) {
  Font.register({
    family,
    fonts: [
      { src: fontPath(`${file}-500`), fontWeight: 400 },
      { src: fontPath(`${file}-800`), fontWeight: 700 },
    ],
  });
}
Font.registerHyphenationCallback((word) => [word]);

const s = StyleSheet.create({
  // BodyExt carries the naira sign and Hausa letters.
  page: { padding: 44, fontFamily: ["Body", "BodyExt"], fontSize: 12, color: "#2a0f0a", lineHeight: 1.35 },
  row: { flexDirection: "row", justifyContent: "space-between" },
  title: { fontFamily: "Sansita", fontSize: 28, lineHeight: 1.1 },
  heading: { fontFamily: "Sansita", fontSize: 17, lineHeight: 1.2, marginBottom: 3 },
  muted: { color: "#6a504a" },
  bold: { fontWeight: 700 },
  band: { borderRadius: 8, padding: 16, marginTop: 24, marginBottom: 20 },
  item: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  picture: { width: 44, height: 56, objectFit: "contain", marginRight: 14 },
  rule: { borderTopWidth: 1.5, borderTopColor: "#2a0f0a", paddingTop: 12, marginTop: 6 },
});

export async function renderInvoicePdf(invoice: Invoice): Promise<Buffer> {
  const payment = paymentText(invoice);
  const handover = handoverText(invoice);
  const settled = Boolean(invoice.paidAt) && invoice.status !== "cancelled";
  const pictures = await Promise.all(invoice.items.map((item) => pngPicture(pictureFor(item), 220)));
  const logo = await pngPicture("/images/studio/logo-clean.png", 420);

  return renderToBuffer(
    <Document title={`Kilishi Express invoice ${invoice.ref}`} author={brand.name}>
      <Page size="A4" style={s.page}>
        <View style={s.row}>
          <Image src={logo} style={{ width: 124, height: 64, objectFit: "contain" }} />
          <View style={{ alignItems: "flex-end" }}>
            <Text style={s.title}>Invoice</Text>
            <Text style={[s.bold, { fontSize: 13 }]}>{invoice.ref}</Text>
            <Text style={s.muted}>{shopDate(invoice.createdAt)}</Text>
          </View>
        </View>

        <View style={[s.band, settled ? { backgroundColor: "#2b7a30", color: "#ffffff" } : { backgroundColor: "#ffc20e" }]}>
          <Text style={s.title}>{payment.title}</Text>
          <Text style={{ marginTop: 4 }}>{payment.detail}</Text>
        </View>

        {invoice.items.map((item, index) => (
          <View key={item.variantId} style={s.item} wrap={false}>
            <Image src={pictures[index]} style={s.picture} />
            <View style={{ flex: 1 }}>
              <Text style={[s.bold, { fontSize: 13 }]}>{item.name}</Text>
              {item.label ? <Text style={s.muted}>{item.label}</Text> : null}
              <Text style={s.muted}>{`${quantityText(item)} × ${formatNaira(item.unitPrice)}`}</Text>
            </View>
            <Text style={[s.bold, { fontSize: 13 }]}>{formatNaira(item.unitPrice * item.quantity)}</Text>
          </View>
        ))}

        <View style={s.rule} wrap={false}>
          {invoice.fulfilment === "delivery" ? (
            <>
              <View style={s.row}>
                <Text>Packs</Text>
                <Text>{formatNaira(invoice.subtotal)}</Text>
              </View>
              <View style={[s.row, { marginBottom: 6 }]}>
                <Text>Delivery</Text>
                <Text>
                  {invoice.deliveryFee === null ? "To be confirmed" : invoice.deliveryFee === 0 ? "Free" : formatNaira(invoice.deliveryFee)}
                </Text>
              </View>
            </>
          ) : null}
          <View style={s.row}>
            <Text style={{ fontFamily: "Sansita", fontSize: 20 }}>
              {awaitingFee(invoice) ? "Total before delivery" : "Total"}
            </Text>
            <Text style={[s.bold, { fontSize: 20 }]}>{formatNaira(invoice.total)}</Text>
          </View>
        </View>

        <View style={[s.row, { marginTop: 28 }]} wrap={false}>
          <View style={{ width: "48%" }}>
            <Text style={s.heading}>{handover.title}</Text>
            {handover.lines.map((line) => <Text key={line}>{line}</Text>)}
          </View>
          <View style={{ width: "48%" }}>
            <Text style={s.heading}>For</Text>
            <Text>{invoice.name}</Text>
            {invoice.note ? <Text style={s.muted}>{invoice.note}</Text> : null}
          </View>
        </View>

        <View style={{ marginTop: 28 }} wrap={false}>
          <Text style={s.muted}>{`${brand.legalName}, ${brand.address}`}</Text>
          <Text style={s.muted}>{`Call ${brand.callLocal} or WhatsApp ${brand.whatsappLocal}. ${brand.email}`}</Text>
        </View>
      </Page>
    </Document>,
  );
}
