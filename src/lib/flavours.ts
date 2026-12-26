export type FlavourId = "spicy" | "honey" | "tigernut";

export type Flavour = {
  id: FlavourId;
  productId: string;
  label: string;
  note: string;
  pouch: string;
  topping: { src: string; width: number; height: number };
};

/** The three label colourways, in the order they appear on the shelf. */
export const flavours: Flavour[] = [
  {
    id: "spicy",
    productId: "spicy-regular",
    label: "Spicy",
    note: "Hot or extra hot",
    pouch: "/images/cutout/spicy.webp",
    topping: { src: "/images/ingredients/chilli.webp", width: 516, height: 439 },
  },
  {
    id: "honey",
    productId: "honey-regular",
    label: "Honey",
    note: "Finished with honey",
    pouch: "/images/cutout/honey.webp",
    topping: { src: "/images/ingredients/honeycomb.webp", width: 780, height: 600 },
  },
  {
    id: "tigernut",
    productId: "tigernut-regular",
    label: "Tiger nut",
    note: "With tiger nut and date palm",
    pouch: "/images/cutout/tigernut.webp",
    topping: { src: "/images/ingredients/tigernut.webp", width: 626, height: 406 },
  },
];

export function flavourFor(productId: string): Flavour | undefined {
  return flavours.find((flavour) => flavour.productId === productId);
}
