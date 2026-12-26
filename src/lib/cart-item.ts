import {
  describeSelections,
  lineId,
  resolvePrice,
  type Product,
} from "@/lib/catalog";
import type { CartItem } from "@/lib/cart-types";

export function toCartItem(
  product: Product,
  selections: Record<string, string>,
): Omit<CartItem, "quantity"> {
  return {
    lineId: lineId(product.id, selections),
    productId: product.id,
    name: product.name,
    imageSrc: product.image.src,
    imageAlt: product.image.alt,
    variantLabel: describeSelections(product, selections),
    unitPrice: resolvePrice(product, selections),
    quantityUnit: product.category === "other" ? "kg" : "pack",
  };
}
