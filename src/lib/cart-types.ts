export type CartItem = {
  lineId: string;
  productId: string;
  name: string;
  imageSrc?: string;
  imageAlt?: string;
  variantLabel: string;
  unitPrice: number;
  /** The usual price, while a discount is running. */
  wasPrice?: number;
  quantity: number;
  quantityUnit: "pack" | "kg";
};
