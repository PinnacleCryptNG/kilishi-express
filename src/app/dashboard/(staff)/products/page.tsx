import { ProductEditor } from "@/components/dashboard/product-editor";
import { SaleEditor } from "@/components/dashboard/sale-editor";
import { Band } from "@/components/dashboard/ui";
import type { SaleSettings, StockProduct } from "@/lib/dashboard";
import { pictureFor } from "@/lib/invoice";
import { staffCall } from "@/lib/server/db";
import { staffPage } from "@/lib/server/staff";

export const instant = false;

export default async function ProductsPage() {
  const { me, data } = await staffPage<StockProduct[]>("staff_products");
  const sale = me.role === "staff" ? null : await staffCall<SaleSettings>("staff_sale");
  // Food that has sizes now keeps its old by-the-kilo row for past orders. It isn't sold, so it isn't shown.
  const products = data.map((product) =>
    product.prices.length > 1
      ? {
          ...product,
          prices: product.prices.filter((price) => price.choiceId !== ""),
          variants: product.variants.filter((variant) => variant.id !== product.id),
        }
      : product,
  );
  return (
    <>
      <Band
        tone="green"
        title="Products"
        art={["/images/cutout/spicy.webp", "/images/cutout/honey.webp", "/images/cutout/tigernut.webp"]}
        text={
          me.role === "staff"
            ? "Count what’s on the shelf. Leave a box empty if you don’t want to count it."
            : "Changes show in the shop straight away. Leave a stock box empty if you don’t want to count it."
        }
      />
      {sale ? (
        <div className="dash-wrap pb-3">
          <SaleEditor key={JSON.stringify(sale)} sale={sale} />
        </div>
      ) : null}
      <ul className="dash-wrap grid gap-3">
        {products.map((product) => (
          <li key={product.id}>
            <ProductEditor
              product={product}
              picture={product.photo ?? pictureFor({ productId: product.id, variantId: product.id })}
              canPrice={me.role !== "staff"}
            />
          </li>
        ))}
      </ul>
    </>
  );
}
