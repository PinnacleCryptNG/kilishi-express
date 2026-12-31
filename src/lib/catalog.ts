import { runningSale, salePrice, type LiveSale } from "./sale.ts";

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
  /** The usual price, while a discount is running. */
  was?: number;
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
  baseWas?: number;
  optionGroups: OptionGroup[];
  tags: ProductTag[];
  featuredRank: number;
  /** Line ids the shop has run out of. */
  soldOut?: string[];
  /** A photo uploaded from the dashboard, used instead of the built-in one. */
  photo?: string;
};

/** What the shop can change from the dashboard. */
export type LiveCatalogue = {
  prices: { productId: string; choiceId: string; price: number }[];
  soldOut: string[];
  photos: Record<string, string>;
  /** What delivery costs anywhere inside Kaduna. */
  kadunaFee?: number;
  /** The website discount, running or about to. */
  sale?: LiveSale | null;
};

export const KADUNA_FEE = 2500;

export const emptyLive: LiveCatalogue = { prices: [], soldOut: [], photos: {} };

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
  { id: "regular", label: "Beef Kilishi" },
  { id: "bundles", label: "Tens & Dozens" },
  { id: "ram", label: "Ram & Mutton" },
  { id: "floss", label: "Meat Floss" },
  { id: "pantry", label: "Kuli Kuli & Spice" },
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
    src: "/images/ten-in-one-packs.jpg",
    alt: "Clear bag of thin wrapped kilishi packs",
    width: 600,
    height: 800,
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
  kuliKuli: {
    src: "/images/studio/product-kuli-kuli.jpg",
    alt: "Glass bowl of kuli kuli",
    width: 600,
    height: 600,
  },
  suyaSpice: {
    src: "/images/studio/product-suya-spice.jpg",
    alt: "Bowl of ground suya spice with dried peppers",
    width: 500,
    height: 500,
  },
  unbranded: {
    src: "/images/unbranded-packs.jpg",
    alt: "Clear bag of gold kilishi packs with no label",
    width: 600,
    height: 800,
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
    name: "Spicy Kilishi",
    summary: "Red with pepper. Hot warms you up, extra hot tests you.",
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
    name: "Honey Kilishi",
    summary: "Sweet at the first bite. The pepper comes after.",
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
    name: "Tiger Nut Kilishi",
    summary: "Date palm and tiger nut. Like kunun aya you can chew.",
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
    featuredRank: 15,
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
    featuredRank: 16,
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
    featuredRank: 17,
  },
  {
    id: "bundle-spicy-10",
    category: "bundles",
    name: "10-in-1 Spicy Kilishi",
    summary: "Ten wrapped packs of spicy kilishi in one bag.",
    ingredients: spicyIngredients,
    image: studio.tenInOne,
    basePrice: 16000,
    optionGroups: [heatGroup],
    tags: ["Bulk", "Halal"],
    featuredRank: 4,
  },
  {
    id: "bundle-other-10",
    category: "bundles",
    name: "10-in-1 Honey or Tiger Nut Kilishi",
    summary: "Ten wrapped packs in one bag. Choose honey or tiger nut.",
    image: studio.tenInOne,
    basePrice: 18000,
    optionGroups: [
      {
        id: "flavor",
        label: "Flavour",
        choices: [
          { id: "honey", label: "Honey" },
          { id: "tigernut", label: "Tiger nut" },
        ],
      },
    ],
    tags: ["Bulk", "Halal"],
    featuredRank: 5,
  },
  {
    id: "unbranded-dozen",
    category: "bundles",
    name: "Unbranded Kilishi",
    summary: "Twelve 100g packs with no label. Good for reselling.",
    unitNote: "Price is for one dozen.",
    image: studio.unbranded,
    basePrice: 27500,
    optionGroups: [],
    tags: ["Bulk"],
    featuredRank: 6,
  },
  {
    id: "ram-mutton",
    category: "ram",
    name: "Ram and Mutton Kilishi",
    summary: "For people who always ask what else you have.",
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
    summary: "Fluffy beef threads for rice, bread or a clean spoon.",
    image: studio.beefFloss,
    optionGroups: [
      {
        id: "size",
        label: "Size",
        choices: [
          { id: "small", label: "Small", price: 2500 },
          { id: "500g", label: "500g", price: 20000 },
          { id: "1kg", label: "1kg", price: 40000 },
        ],
      },
    ],
    tags: ["Bestseller", "Halal"],
    featuredRank: 11,
  },
  {
    id: "chicken-floss",
    category: "other",
    name: "Chicken Floss",
    summary: "Light chicken threads for sandwiches and lunch boxes.",
    image: studio.chickenFloss,
    optionGroups: [
      {
        id: "size",
        label: "Size",
        choices: [
          { id: "small", label: "Small", price: 3000 },
          { id: "500g", label: "500g", price: 25000 },
          { id: "1kg", label: "1kg", price: 50000 },
        ],
      },
    ],
    tags: ["Halal"],
    featuredRank: 12,
  },
  {
    id: "kuli-kuli",
    category: "other",
    name: "Kuli Kuli",
    summary: "Crunchy groundnut sticks. Bring your own garri.",
    unitNote: "Cart quantity is in kilograms.",
    image: studio.kuliKuli,
    basePrice: 6000,
    optionGroups: [],
    tags: ["Halal"],
    featuredRank: 13,
  },
  {
    id: "suya-spice",
    category: "other",
    name: "Suya Spice",
    summary: "The suya man’s pepper, for your own grill.",
    image: studio.suyaSpice,
    optionGroups: [
      {
        id: "size",
        label: "Size",
        choices: [
          { id: "small", label: "Small", price: 2000 },
          { id: "1kg", label: "1kg", price: 20000 },
        ],
      },
    ],
    tags: ["Halal"],
    featuredRank: 14,
  },
];

export function mergeCatalogue(live: LiveCatalogue, percent = runningSale(live.sale)?.percent ?? 0): Product[] {
  const priceOf = new Map(live.prices.map((row) => [`${row.productId}|${row.choiceId}`, row.price]));
  const cut = (price: number) => (percent ? { now: salePrice(price, percent), was: price } : { now: price, was: undefined });
  return products.map((product) => {
    const base =
      product.basePrice == null ? undefined : cut(priceOf.get(`${product.id}|`) ?? product.basePrice);
    const photo = live.photos[product.id];
    return {
      ...product,
      photo,
      image: photo ? { ...product.image, src: photo } : product.image,
      basePrice: base?.now,
      baseWas: base?.was,
      optionGroups: product.optionGroups.map((group) => ({
        ...group,
        choices: group.choices.map((choice) => {
          if (choice.price == null) return choice;
          const { now, was } = cut(priceOf.get(`${product.id}|${choice.id}`) ?? choice.price);
          return { ...choice, price: now, was };
        }),
      })),
      soldOut: live.soldOut.filter((id) => id === product.id || id.startsWith(`${product.id}|`)),
    };
  });
}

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
  if (filter === "all") return "What are you having?";
  return shopFilters.find((item) => item.id === filter)?.label ?? "What are you having?";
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

/** The usual price of the same choice, while a discount is running. */
export function resolveWas(product: Product, selections: Record<string, string>): number | undefined {
  for (const group of product.optionGroups) {
    const choice = group.choices.find((item) => item.id === selections[group.id]);
    if (choice?.price != null) return choice.was;
  }
  return product.baseWas;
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

/** Loose food is counted in kilos. Anything with sizes is counted in packs. */
export function soldBy(product: Product): "pack" | "kg" {
  return product.category === "other" && product.optionGroups.length === 0 ? "kg" : "pack";
}

/** Floss and suya spice were sold only by the kilo before they had sizes. */
const onceByTheKilo = ["beef-floss", "chicken-floss", "suya-spice"];

/** Keeps an order saved on a phone before the sizes existed. */
export function currentLineId(id: string): string {
  return onceByTheKilo.includes(id) ? lineId(id, { size: "1kg" }) : id;
}

/** The reverse of lineId. */
export function selectionsFrom(id: string): Record<string, string> {
  return Object.fromEntries(id.split("|").slice(1).map((part) => part.split("=")));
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
  if (soldBy(product) === "kg") return `${format(start)} / kg`;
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

export function startingWas(product: Product): number | undefined {
  const start = startingPrice(product);
  const choice = product.optionGroups.flatMap((group) => group.choices).find((entry) => entry.price === start);
  return choice ? choice.was : product.baseWas;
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
  { productId: "tigernut-regular", size: "250g", label: "Tiger Nut Kilishi 250g" },
] as const;
