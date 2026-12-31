import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductBulk } from "@/components/product-bulk";
import { ProductIngredients, ProductQuestions } from "@/components/product-sections";
import { ProductOthers } from "@/components/product-others";
import { ProductStage } from "@/components/product-stage";
import { KADUNA_FEE, mergeCatalogue, type Product } from "@/lib/catalog";
import { brand } from "@/lib/brand";
import { pageBySlug, productPages, type ProductPage } from "@/lib/product-pages";
import { runningSale } from "@/lib/sale";
import { getLiveCatalogue } from "@/lib/server/catalogue";
import { jsonLd, siteUrl } from "@/lib/site";

export function generateStaticParams() {
  return productPages.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const page = pageBySlug((await params).slug);
  if (!page) return { title: "Not in the shop" };
  const url = `/shop/${page.slug}`;
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: url },
    openGraph: {
      title: page.title,
      description: page.description,
      url,
      siteName: brand.name,
      locale: "en_NG",
      type: "website",
    },
    twitter: { card: "summary_large_image" },
  };
}

export default function ProductPageRoute({ params }: PageProps<"/shop/[slug]">) {
  return (
    <Suspense fallback={<div className="item-wait" />}>
      <ProductPageContent params={params} />
    </Suspense>
  );
}

async function ProductPageContent({ params }: Pick<PageProps<"/shop/[slug]">, "params">) {
  const page = pageBySlug((await params).slug);
  if (!page) notFound();
  const live = await getLiveCatalogue();
  const product = mergeCatalogue(live).find((entry) => entry.id === page.productId)!;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structured(page, product, runningSale(live.sale)?.endsAt))} />
      <ProductStage page={page} />
      <ProductIngredients page={page} />
      {page.bulk ? <ProductBulk flavour={page.bulk} /> : null}
      <ProductQuestions page={page} kadunaFee={live.kadunaFee ?? KADUNA_FEE} />
      <ProductOthers productId={page.productId} />
    </>
  );
}

/** What Google reads: the product, each size with its live price, and where it sits in the shop. */
function structured(page: ProductPage, product: Product, priceUntil?: string) {
  const url = `${siteUrl}/shop/${page.slug}`;
  const sizes = product.optionGroups.find((group) => group.choices.some((choice) => choice.price != null));
  const soldOut = product.soldOut ?? [];
  const heats = product.optionGroups.find((group) => group.id === "heat")?.choices.length ?? 1;
  const gone = (part: string) => {
    const matching = soldOut.filter((id) => id.split("|").includes(part));
    return matching.length >= heats;
  };
  const offer = (name: string, price: number, out: boolean) => ({
    "@type": "Offer",
    name,
    price,
    priceCurrency: "NGN",
    ...(priceUntil ? { priceValidUntil: priceUntil } : {}),
    availability: `https://schema.org/${out ? "OutOfStock" : "InStock"}`,
    itemCondition: "https://schema.org/NewCondition",
    url,
    seller: { "@id": `${siteUrl}/#shop-front` },
  });
  const image = new URL(product.photo ?? product.image.src, siteUrl).href;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${url}#product`,
        name: page.heading,
        description: page.description,
        image: page.photo ? [image, `${siteUrl}${page.photo.src}`] : [image],
        sku: product.id,
        brand: { "@type": "Brand", name: brand.name },
        offers: sizes
          ? sizes.choices.map((choice) =>
              offer(`${page.heading}, ${choice.label}`, choice.price!, gone(`${sizes.id}=${choice.id}`)),
            )
          : offer(`${page.heading}, ${page.unit ?? "1kg"}`, product.basePrice!, soldOut.length >= heats),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Shop", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: page.heading, item: url },
        ],
      },
    ],
  };
}
