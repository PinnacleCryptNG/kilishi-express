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
  objectPosition?: string;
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

export type ProductTag = "Bestseller" | "Halal" | "Bulk";

export type Product = {
  id: string;
  category: CategoryId;
  name: string;
  summary: string;
  ingredients?: string;
  unitNote?: string;
  image: ProductImage;
  basePrice?: number;
  optionGroups: OptionGroup[];
  tags: ProductTag[];
  featuredRank: number;
};

export type FilterId =
  | "all"
  | "regular"
  | "wholesale"
  | "bundles"
  | "ram"
  | "floss"
  | "pantry";

export const shopFilters: { id: FilterId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "regular", label: "Regular Kilishi" },
  { id: "wholesale", label: "Wholesale" },
  { id: "bundles", label: "10-in-1 & Unbranded" },
  { id: "ram", label: "Ram & Mutton" },
  { id: "floss", label: "Meat Floss" },
  { id: "pantry", label: "Kuli Kuli & Spice" },
];

export const categoryCards: {
  id: FilterId;
  title: string;
  subtitle: string;
}[] = [
  { id: "regular", title: "Regular Kilishi", subtitle: "100g, 250g & 500g" },
  { id: "wholesale", title: "Wholesale (1–5kg)", subtitle: "Bulk flavour packs" },
  { id: "bundles", title: "10-in-1 & Unbranded", subtitle: "Reseller bundles" },
  { id: "ram", title: "Ram & Mutton", subtitle: "500g, 1kg & 2kg" },
  { id: "floss", title: "Meat Floss", subtitle: "Beef & Chicken" },
  { id: "pantry", title: "Kuli Kuli & Spice", subtitle: "Pantry essentials" },
];

const studio = {
  spicy: {
    src: "/images/studio/product-spicy.jpg",
    alt: "Kilishi Express Spicy Beef Jerky pouch",
    width: 1024,
    height: 1024,
  },
  tigernut: {
    src: "/images/studio/product-tigernut.jpg",
    alt: "Kilishi Express Tiger-nut Beef Jerky pouch",
    width: 1024,
    height: 1024,
  },
  honey: {
    src: "/images/studio/product-honey.jpg",
    alt: "Kilishi Express Honey Beef Jerky pouch",
    width: 1024,
    height: 1024,
  },
  wholesale: {
    src: "/images/studio/product-wholesale.jpg",
    alt: "1kg Honey Beef Jerky box beside a pile of kilishi",
    width: 1024,
    height: 1024,
  },
  tenInOne: {
    src: "/images/studio/product-10in1.jpg",
    alt: "Stack of Kilishi Express spicy beef jerky pouches",
    width: 1024,
    height: 1024,
  },
  beefFloss: {
    src: "/images/studio/product-beef-floss.jpg",
    alt: "Kilishi Express beef floss in a clear tub",
    width: 1024,
    height: 1024,
  },
  chickenFloss: {
    src: "/images/studio/product-chicken-floss.jpg",
    alt: "Kilishi Express chicken floss in a clear tub",
    width: 1024,
    height: 1024,
  },
  ramMutton: {
    src: "/images/studio/product-ram-mutton.jpg",
    alt: "Plate of ram and mutton kilishi",
    width: 1024,
    height: 1024,
  },
  kulikuliSpice: {
    src: "/images/studio/product-kulikuli-spice.jpg",
    alt: "Kuli kuli and suya spice with dried peppers",
    width: 1024,
    height: 1024,
  },
} as const satisfies Record<string, ProductImage>;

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
    name: "Spicy Flavor Kilishi",
    summary: "House spicy kilishi. Choose Hot or Extra Hot.",
    ingredients: spicyIngredients,
    image: studio.spicy,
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
    tags: ["Bestseller", "Halal"],
    featuredRank: 1,
  },
  {
    id: "honey-regular",
    category: "regular",
    name: "Honey Flavor Kilishi",
    summary: "Kilishi finished with honey.",
    ingredients: honeyIngredients,
    image: studio.honey,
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
    tags: ["Bestseller", "Halal"],
    featuredRank: 2,
  },
  {
    id: "tigernut-regular",
    category: "regular",
    name: "Tiger-nut Flavor Kilishi",
    summary: "Kilishi with date palm and tiger nut.",
    ingredients: tigernutIngredients,
    image: studio.tigernut,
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
    tags: ["Halal"],
    featuredRank: 3,
  },
  {
    id: "spicy-wholesale",
    category: "wholesale",
    name: "Spicy Wholesale Kilishi",
    summary: "Bulk spicy kilishi from 1kg to 5kg.",
    ingredients: spicyIngredients,
    image: studio.spicy,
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
    tags: ["Bulk", "Halal"],
    featuredRank: 4,
  },
  {
    id: "honey-wholesale",
    category: "wholesale",
    name: "Honey Wholesale Kilishi",
    summary: "Bulk honey kilishi from 1kg to 5kg.",
    ingredients: honeyIngredients,
    image: studio.wholesale,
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
    tags: ["Bulk", "Halal"],
    featuredRank: 5,
  },
  {
    id: "tigernut-wholesale",
    category: "wholesale",
    name: "Tiger-nut Wholesale Kilishi",
    summary: "Bulk tiger-nut kilishi from 1kg to 5kg.",
    ingredients: tigernutIngredients,
    image: studio.tigernut,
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
    tags: ["Bulk", "Halal"],
    featuredRank: 6,
  },
  {
    id: "bundle-spicy-10",
    category: "bundles",
    name: "Wholesale 10-in-1 Spicy",
    summary: "Ten spicy packs in one bundle.",
    image: studio.tenInOne,
    basePrice: 16000,
    optionGroups: [heatGroup],
    tags: ["Bulk", "Halal"],
    featuredRank: 7,
  },
  {
    id: "bundle-other-10",
    category: "bundles",
    name: "Wholesale 10-in-1 Other Flavours",
    summary: "Ten-pack bundle. Choose Honey or Tiger-nut.",
    image: studio.tenInOne,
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
    tags: ["Bulk", "Halal"],
    featuredRank: 8,
  },
  {
    id: "unbranded-dozen",
    category: "bundles",
    name: "100g Unbranded Dozen",
    summary: "Twelve 100g unbranded packs.",
    unitNote: "Price is for one dozen.",
    image: studio.tenInOne,
    basePrice: 27500,
    optionGroups: [],
    tags: ["Bulk"],
    featuredRank: 9,
  },
  {
    id: "ram-mutton",
    category: "ram",
    name: "Ram / Mutton Kilishi",
    summary: "Ram and mutton kilishi, packed by weight.",
    image: studio.ramMutton,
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
    id: "beef-floss",
    category: "other",
    name: "Beef Floss",
    summary: "Sold per kilogram.",
    unitNote: "Cart quantity is in kilograms.",
    image: studio.beefFloss,
    basePrice: 40000,
    optionGroups: [],
    tags: ["Bestseller", "Halal"],
    featuredRank: 11,
  },
  {
    id: "chicken-floss",
    category: "other",
    name: "Chicken Floss",
    summary: "Sold per kilogram.",
    unitNote: "Cart quantity is in kilograms.",
    image: studio.chickenFloss,
    basePrice: 50000,
    optionGroups: [],
    tags: ["Halal"],
    featuredRank: 12,
  },
  {
    id: "kuli-kuli",
    category: "other",
    name: "Kuli Kuli",
    summary: "Sold per kilogram.",
    unitNote: "Cart quantity is in kilograms.",
    image: studio.kulikuliSpice,
    basePrice: 6000,
    optionGroups: [],
    tags: ["Halal"],
    featuredRank: 13,
  },
  {
    id: "suya-spice",
    category: "other",
    name: "Suya Spice",
    summary: "Sold per kilogram.",
    unitNote: "Cart quantity is in kilograms.",
    image: studio.kulikuliSpice,
    basePrice: 20000,
    optionGroups: [],
    tags: ["Halal"],
    featuredRank: 14,
  },
];

export function getProduct(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}

export function productInFilter(product: Product, filter: FilterId): boolean {
  if (filter === "all") return true;
  if (filter === "floss") {
    return product.id === "beef-floss" || product.id === "chicken-floss";
  }
  if (filter === "pantry") {
    return product.id === "kuli-kuli" || product.id === "suya-spice";
  }
  return product.category === filter;
}

export function productBadge(product: Product): ProductTag {
  if (product.tags.includes("Bestseller")) return "Bestseller";
  if (product.tags.includes("Bulk")) return "Bulk";
  return "Halal";
}

export function filterHeading(filter: FilterId): string {
  if (filter === "all") return "Shop kilishi";
  return shopFilters.find((item) => item.id === filter)?.label ?? "Shop kilishi";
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

export function hasPackChoices(product: Product): boolean {
  return product.optionGroups.length > 0;
}

export function cardPriceLabel(
  product: Product,
  format: (amount: number) => string,
): string {
  const start = startingPrice(product);
  const multiSize = product.optionGroups.some(
    (group) => group.id === "size" || group.id === "weight",
  );
  if (multiSize) return `From ${format(start)}`;
  if (product.category === "other") return `${format(start)} / kg`;
  if (product.id === "unbranded-dozen") return `${format(start)} / dozen`;
  return format(start);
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
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(query.trim().toLowerCase());
}

export const emptyBagQuickAdds = [
  { productId: "spicy-regular", size: "250g", label: "Spicy Beef Kilishi 250g" },
  { productId: "honey-regular", size: "250g", label: "Honey Beef Kilishi 250g" },
] as const;
