import {
  describeSelections,
  lineId,
  resolvePrice,
  resolveWas,
  soldBy,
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
    wasPrice: resolveWas(product, selections),
    quantityUnit: soldBy(product),
  };
}
