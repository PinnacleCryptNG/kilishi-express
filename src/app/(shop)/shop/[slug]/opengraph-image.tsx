import { flavourFor } from "@/lib/flavours";
import { looks } from "@/lib/looks";
import { pageBySlug, productPages } from "@/lib/product-pages";
import { shareImage, shareSize } from "@/lib/server/share-image";

export const alt = "A pack from Kilishi Express in Kaduna";
export const size = shareSize;
export const contentType = "image/jpeg";

export function generateStaticParams() {
  return productPages.map(({ slug }) => ({ slug }));
}

const red = { background: "#c4121a", color: "#ffffff", titleColor: "#ffc20e" };
const yellow = { background: "#ffc20e", color: "#2a0f0a", titleColor: "#c4121a" };
const green = { background: "#2b7a30", color: "#ffffff", titleColor: "#ffffff" };
const orange = { background: "#f58a07", color: "#2a0f0a", titleColor: "#2a0f0a" };
const palettes: Record<string, typeof red> = { spicy: red, honey: yellow, tigernut: green, red, yellow, green, orange };

export default async function ProductShareImage({ params }: { params: Promise<{ slug: string }> }) {
  const page = pageBySlug((await params).slug);
  if (!page) return new Response("Not found", { status: 404 });
  const flavour = flavourFor(page.productId);
  const look = looks[page.productId];
  return shareImage({
    title: page.heading,
    line: "From Kaduna. Order it online, sent across Nigeria and worldwide.",
    pictures: [flavour?.pouch ?? look.src],
    ...palettes[flavour?.id ?? look.tone],
  });
}
