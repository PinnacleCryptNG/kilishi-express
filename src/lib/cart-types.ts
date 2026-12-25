export type CartItem = {
  lineId: string;
  productId: string;
  name: string;
  imageSrc?: string;
  imageAlt?: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  quantityUnit: "pack" | "kg";
};
