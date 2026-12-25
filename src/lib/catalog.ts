export type CategoryId =
  | "regular"
  | "wholesale"
  | "bundles"
  | "ram"
  | "other";

export type ProductImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type Choice = {
  id: string;
  label: string;
  price?: number;
};

export type OptionGroup = {
  id: string;
  label: string;
  choices: Choice[];
};

export type ProductTag = "Best Seller" | "Halal" | "Wholesale";

export type Product = {
  id: string;
  category: CategoryId;
  name: string;
  summary: string;
  ingredients?: string;
  unitNote?: string;
  image?: ProductImage;
  labelImage?: ProductImage;
  basePrice?: number;
  optionGroups: OptionGroup[];
  tags: ProductTag[];
  featuredRank: number;
};

export type FilterId = "all" | CategoryId;

export const categories: { id: CategoryId; label: string }[] = [
  { id: "regular", label: "Regular Packs" },
  { id: "wholesale", label: "Wholesale" },
  { id: "bundles", label: "10-in-1 & Unbranded" },
  { id: "ram", label: "Ram / Mutton" },
  { id: "other", label: "Floss & Spices" },
];

export const collections: {
  id: CategoryId;
  title: string;
  image: ProductImage;
}[] = [
  {
    id: "regular",
    title: "Regular Packs",
    image: {
      src: "/images/spicy-pouches-trio-warm.jpg",
      alt: "Gold pouches of regular Kilishi Express packs",
      width: 810,
      height: 1080,
    },
  },
  {
    id: "wholesale",
    title: "Wholesale 1kg–5kg",
    image: {
      src: "/images/honey-box-and-kilishi-closeup.jpg",
      alt: "1kg Honey Beef Jerky boxes for wholesale orders",
      width: 810,
      height: 1080,
    },
  },
  {
    id: "bundles",
    title: "10-in-1 & Unbranded",
    image: {
      src: "/images/wholesale-unbranded-spicy-6pack.jpg",
      alt: "Unbranded wholesale kilishi pouches",
      width: 810,
      height: 1080,
    },
  },
  {
    id: "ram",
    title: "Ram / Mutton",
    image: {
      src: "/images/hero-kilishi-strip.jpg",
      alt: "Spiced kilishi strip from Kilishi Express",
      width: 810,
      height: 1080,
    },
  },
  {
    id: "other",
    title: "Floss & Spices",
    image: {
      src: "/images/beef-floss-stack-store.jpg",
      alt: "Beef floss tubs from the Kaduna store",
      width: 810,
      height: 1080,
    },
  },
];

const spicyIngredients = "Beef, Water, Sugar, Nut, Salt and All spices.";
const tigernutIngredients =
  "Beef, Water, Sugar, Date Palm, Tiger Nut, Salt and All spices.";
const honeyIngredients = "Beef, Water, Sugar, Nut, Honey, Salt and All spices.";

const heatGroup: OptionGroup = {
  id: "heat",
  label: "Heat",
  choices: [
    { id: "hot", label: "Hot" },
    { id: "extra-hot", label: "Extra Hot" },
  ],
};

export const products: Product[] = [
  {
    id: "spicy-regular",
    category: "regular",
    name: "Spicy Beef Jerky (Kilishi)",
    summary:
      "The house spicy kilishi, packed in gold pouches. Choose Hot or Extra Hot.",
    ingredients: spicyIngredients,
    image: {
      src: "/images/spicy-pouches-trio-warm.jpg",
      alt: "Three standing gold pouches of Kilishi Express Spicy Beef Jerky",
      width: 810,
      height: 1080,
    },
    labelImage: {
      src: "/images/label-spicy-beef-jerky.jpg",
      alt: "Official Spicy Beef Jerky label with ingredients and Halal mark",
      width: 772,
      height: 1080,
    },
    optionGroups: [
      {
        id: "size",
        label: "Size",
        choices: [
          { id: "100g", label: "100g", price: 2500 },
          { id: "250g", label: "250g", price: 5000 },
          { id: "500g", label: "500g", price: 10000 },
        ],
      },
      heatGroup,
    ],
    tags: ["Best Seller", "Halal"],
    featuredRank: 1,
  },
  {
    id: "tigernut-regular",
    category: "regular",
    name: "Tiger-nut Beef Jerky (Kilishi)",
    summary: "Kilishi seasoned with date palm and tiger nut.",
    ingredients: tigernutIngredients,
    image: {
      src: "/images/label-tigernut-beef-jerky.jpg",
      alt: "Official Tiger-nut Beef Jerky artwork from Kilishi Express",
      width: 772,
      height: 1080,
    },
    optionGroups: [
      {
        id: "size",
        label: "Size",
        choices: [
          { id: "100g", label: "100g", price: 3000 },
          { id: "250g", label: "250g", price: 6000 },
          { id: "500g", label: "500g", price: 12000 },
        ],
      },
    ],
    tags: ["Best Seller", "Halal"],
    featuredRank: 3,
  },
  {
    id: "honey-regular",
    category: "regular",
    name: "Honey Beef Jerky (Kilishi)",
    summary: "Kilishi finished with honey, packed in gold pouches.",
    ingredients: honeyIngredients,
    image: {
      src: "/images/honey-pouches-shelf.jpg",
      alt: "Six gold Honey Beef Jerky pouches on a shop shelf",
      width: 810,
      height: 1080,
    },
    labelImage: {
      src: "/images/label-honey-beef-jerky.jpg",
      alt: "Official Honey Beef Jerky label with ingredients and Halal mark",
      width: 772,
      height: 1080,
    },
    optionGroups: [
      {
        id: "size",
        label: "Size",
        choices: [
          { id: "100g", label: "100g", price: 3000 },
          { id: "250g", label: "250g", price: 6000 },
          { id: "500g", label: "500g", price: 12000 },
        ],
      },
    ],
    tags: ["Best Seller", "Halal"],
    featuredRank: 2,
  },
  {
    id: "spicy-wholesale",
    category: "wholesale",
    name: "Spicy Flavor Wholesale",
    summary: "Bulk spicy kilishi from 1kg to 5kg. Choose Hot or Extra Hot.",
    ingredients: spicyIngredients,
    image: {
      src: "/images/spicy-pouches-sunlight.jpg",
      alt: "Spicy Beef Jerky pouches held up in sunlight",
      width: 1080,
      height: 808,
    },
    optionGroups: [
      {
        id: "weight",
        label: "Weight",
        choices: [
          { id: "1kg", label: "1kg", price: 21000 },
          { id: "2kg", label: "2kg", price: 42000 },
          { id: "3kg", label: "3kg", price: 63000 },
          { id: "4kg", label: "4kg", price: 84000 },
          { id: "5kg", label: "5kg", price: 105000 },
        ],
      },
      heatGroup,
    ],
    tags: ["Wholesale", "Halal"],
    featuredRank: 4,
  },
  {
    id: "tigernut-wholesale",
    category: "wholesale",
    name: "Tiger-nut Flavor Wholesale",
    summary: "Bulk tiger-nut kilishi from 1kg to 5kg.",
    ingredients: tigernutIngredients,
    image: {
      src: "/images/label-tigernut-beef-jerky.jpg",
      alt: "Official Tiger-nut Beef Jerky artwork used for wholesale packs",
      width: 772,
      height: 1080,
    },
    optionGroups: [
      {
        id: "weight",
        label: "Weight",
        choices: [
          { id: "1kg", label: "1kg", price: 24000 },
          { id: "2kg", label: "2kg", price: 48000 },
          { id: "3kg", label: "3kg", price: 72000 },
          { id: "4kg", label: "4kg", price: 96000 },
          { id: "5kg", label: "5kg", price: 120000 },
        ],
      },
    ],
    tags: ["Wholesale", "Halal"],
    featuredRank: 6,
  },
  {
    id: "honey-wholesale",
    category: "wholesale",
    name: "Honey Flavor Wholesale",
    summary: "Bulk honey kilishi from 1kg to 5kg, packed in branded boxes.",
    ingredients: honeyIngredients,
    image: {
      src: "/images/honey-box-and-kilishi-closeup.jpg",
      alt: "Glossy kilishi stack beside 1kg Honey Beef Jerky boxes",
      width: 810,
      height: 1080,
    },
    optionGroups: [
      {
        id: "weight",
        label: "Weight",
        choices: [
          { id: "1kg", label: "1kg", price: 24000 },
          { id: "2kg", label: "2kg", price: 48000 },
          { id: "3kg", label: "3kg", price: 72000 },
          { id: "4kg", label: "4kg", price: 96000 },
          { id: "5kg", label: "5kg", price: 120000 },
        ],
      },
    ],
    tags: ["Wholesale", "Halal"],
    featuredRank: 5,
  },
  {
    id: "bundle-spicy-10",
    category: "bundles",
    name: "Wholesale 10-in-1 (Spicy Flavour)",
    summary: "Ten spicy packs in one wholesale bundle. Choose Hot or Extra Hot.",
    image: {
      src: "/images/wholesale-unbranded-spicy-6pack.jpg",
      alt: "Hand holding a wholesale pack of unbranded spicy kilishi pouches",
      width: 810,
      height: 1080,
    },
    basePrice: 16000,
    optionGroups: [heatGroup],
    tags: ["Wholesale", "Halal"],
    featuredRank: 7,
  },
  {
    id: "bundle-other-10",
    category: "bundles",
    name: "Wholesale 10-in-1 (Other Flavours)",
    summary: "Ten-pack wholesale bundle. Choose Honey or Tiger-nut.",
    image: {
      src: "/images/wholesale-unbranded-dark-6pack.jpg",
      alt: "Wholesale pack of unbranded dark kilishi pouches",
      width: 810,
      height: 1080,
    },
    basePrice: 18000,
    optionGroups: [
      {
        id: "flavor",
        label: "Flavour",
        choices: [
          { id: "honey", label: "Honey" },
          { id: "tigernut", label: "Tiger-nut" },
        ],
      },
    ],
    tags: ["Wholesale", "Halal"],
    featuredRank: 8,
  },
  {
    id: "unbranded-dozen",
    category: "bundles",
    name: "100g Unbranded Package (Per Dozen)",
    summary:
      "Twelve 100g unbranded packs. Suited to resellers, events, and bulk gifting.",
    unitNote: "Price is for one dozen, 12 packs.",
    image: {
      src: "/images/wholesale-unbranded-dark-6pack.jpg",
      alt: "Unbranded kilishi pouches packed for wholesale and resale",
      width: 810,
      height: 1080,
    },
    basePrice: 27500,
    optionGroups: [],
    tags: ["Wholesale"],
    featuredRank: 9,
  },
  {
    id: "ram-mutton",
    category: "ram",
    name: "Ram / Mutton Kilishi",
    summary: "Ram and mutton kilishi, packed by weight.",
    optionGroups: [
      {
        id: "size",
        label: "Size",
        choices: [
          { id: "500g", label: "500g", price: 16000 },
          { id: "1kg", label: "1kg", price: 32000 },
          { id: "2kg", label: "2kg", price: 64000 },
        ],
      },
    ],
    tags: ["Halal"],
    featuredRank: 10,
  },
  {
    id: "kuli-kuli",
    category: "other",
    name: "Kuli Kuli",
    summary: "Sold per kilogram from the Kaduna store.",
    unitNote: "Cart quantity is in kilograms.",
    basePrice: 6000,
    optionGroups: [],
    tags: ["Halal"],
    featuredRank: 13,
  },
  {
    id: "suya-spice",
    category: "other",
    name: "Suya Spice",
    summary: "Suya spice blend, sold per kilogram.",
    unitNote: "Cart quantity is in kilograms.",
    basePrice: 20000,
    optionGroups: [],
    tags: ["Halal"],
    featuredRank: 14,
  },
  {
    id: "beef-floss",
    category: "other",
    name: "Beef Floss",
    summary: "Beef floss packed in clear tubs at the Kaduna store.",
    unitNote: "Cart quantity is in kilograms.",
    image: {
      src: "/images/beef-floss-stack-store.jpg",
      alt: "Stack of Beef Floss containers in the Kilishi Express Kaduna store",
      width: 810,
      height: 1080,
    },
    basePrice: 40000,
    optionGroups: [],
    tags: ["Best Seller", "Halal"],
    featuredRank: 11,
  },
  {
    id: "chicken-floss",
    category: "other",
    name: "Chicken Floss",
    summary: "Chicken floss packed in clear tubs, sold per kilogram.",
    unitNote: "Cart quantity is in kilograms.",
    image: {
      src: "/images/chicken-floss-stack.jpg",
      alt: "Stack of Chicken Floss containers held in the store",
      width: 810,
      height: 1080,
    },
    basePrice: 50000,
    optionGroups: [],
    tags: ["Halal"],
    featuredRank: 12,
  },
];

export function getProduct(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}

export function defaultSelections(product: Product): Record<string, string> {
  return Object.fromEntries(
    product.optionGroups.map((group) => [group.id, group.choices[0]?.id ?? ""]),
  );
}

export function resolvePrice(
  product: Product,
  selections: Record<string, string>,
): number {
  for (const group of product.optionGroups) {
    const choice = group.choices.find((item) => item.id === selections[group.id]);
    if (choice?.price != null) return choice.price;
  }
  return product.basePrice ?? 0;
}

export function describeSelections(
  product: Product,
  selections: Record<string, string>,
): string {
  return product.optionGroups
    .map((group) => {
      const choice = group.choices.find((item) => item.id === selections[group.id]);
      return choice ? `${group.label}: ${choice.label}` : null;
    })
    .filter(Boolean)
    .join(", ");
}

export function lineId(
  productId: string,
  selections: Record<string, string>,
): string {
  const parts = Object.keys(selections)
    .sort()
    .map((key) => `${key}=${selections[key]}`);
  return [productId, ...parts].join("|");
}

export function startingPrice(product: Product): number {
  const priced = product.optionGroups
    .flatMap((group) => group.choices)
    .map((choice) => choice.price)
    .filter((price): price is number => price != null);
  if (priced.length > 0) return Math.min(...priced);
  return product.basePrice ?? 0;
}

export function productMatchesQuery(product: Product, query: string): boolean {
  const haystack = [
    product.name,
    product.summary,
    product.ingredients ?? "",
    product.category,
    ...product.tags,
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(query.trim().toLowerCase());
}

export const bestSellerIds = [
  "spicy-regular",
  "honey-regular",
  "tigernut-regular",
] as const;
