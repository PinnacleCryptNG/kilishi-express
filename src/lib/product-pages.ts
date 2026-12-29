import type { FlavourId } from "@/lib/flavours";

export type ProductPage = {
  slug: string;
  productId: string;
  heading: string;
  /** Set huge behind the pack. */
  word: string;
  /** Percent of the screen width per line of type, so any word fills the width. */
  wordSize: number;
  intro: string;
  /** What one is, for things sold in a single size. A kilo if left out. */
  unit?: string;
  /** What Google shows. */
  title: string;
  description: string;
  /** Large type under the pack: the printed ingredients, or how to eat it. */
  big: { title: string; text: string; note: string };
  photo?: { src: string; alt: string; width: number; height: number };
  questions: { ask: string; answer: string }[];
  bulk?: FlavourId;
};

const store = {
  ask: "How should I store it?",
  answer: "Keep it in a cool, dry place out of direct sunlight.",
};
const hasNut = {
  ask: "Does it contain nuts?",
  answer: "Yes, nut is one of the ingredients. If you have an allergy, please don’t order this one.",
};
const askUs = {
  ask: "What if I have an allergy?",
  answer:
    "Message us on WhatsApp before you order and we’ll go through the ingredients with you. Some of what we make contains nuts.",
};
const onTheLabel = "That’s everything in it, as printed on the pack.";

/** One page per thing on the shelf. Kilo sizes live on their flavour's page. */
export const productPages: ProductPage[] = [
  {
    slug: "spicy-kilishi",
    productId: "spicy-regular",
    heading: "Spicy kilishi",
    word: "Spicy",
    wordSize: 34,
    intro: "Thin beef, red with pepper and roasted. Hot will warm you up. Extra hot will test you.",
    title: "Spicy kilishi from Kaduna, hot or extra hot",
    description:
      "Order spicy beef kilishi from Kaduna in 100g, 250g and 500g packs, or by the kilo. Hot or extra hot, halal-certified, delivered across Nigeria and worldwide.",
    big: { title: "What goes in", text: "Beef, water, sugar, nut, salt and all spices.", note: onTheLabel },
    photo: {
      src: "/images/spicy-pouches-sunlight.jpg",
      alt: "Hands holding up four packs of Kilishi Express spicy beef jerky against the sky",
      width: 1080,
      height: 808,
    },
    questions: [hasNut, store],
    bulk: "spicy",
  },
  {
    slug: "honey-kilishi",
    productId: "honey-regular",
    heading: "Honey kilishi",
    word: "Honey",
    wordSize: 30,
    intro: "Sweet at the first bite, then the pepper catches up. Thin roasted beef, finished with honey.",
    title: "Honey kilishi from Kaduna",
    description:
      "Order honey beef kilishi from Kaduna in 100g, 250g and 500g packs, or by the kilo. Halal-certified, delivered across Nigeria and worldwide.",
    big: { title: "What goes in", text: "Beef, water, sugar, nut, honey, salt and all spices.", note: onTheLabel },
    photo: {
      src: "/images/honey-box-and-kilishi-closeup.jpg",
      alt: "Sheets of honey kilishi piled beside two Kilishi Express honey beef jerky boxes",
      width: 810,
      height: 1080,
    },
    questions: [hasNut, store],
    bulk: "honey",
  },
  {
    slug: "tiger-nut-kilishi",
    productId: "tigernut-regular",
    heading: "Tiger nut kilishi",
    word: "Tiger nut",
    wordSize: 22,
    intro: "Tiger nut and date palm, the two things in a good cup of kunun aya, on thin roasted beef.",
    title: "Tiger nut kilishi from Kaduna",
    description:
      "Order tiger nut beef kilishi from Kaduna, made with date palm, in 100g, 250g and 500g packs or by the kilo. Halal-certified, delivered across Nigeria and worldwide.",
    big: {
      title: "What goes in",
      text: "Beef, water, sugar, date palm, tiger nut, salt and all spices.",
      note: onTheLabel,
    },
    photo: {
      src: "/images/hero-kilishi-strip.jpg",
      alt: "A hand holding up a sheet of kilishi with light showing through the gaps",
      width: 810,
      height: 1080,
    },
    questions: [
      {
        ask: "Is a tiger nut a nut?",
        answer:
          "No, it’s a small root vegetable. Our spicy and honey kilishi do contain nut though, so message us before you order if you have an allergy.",
      },
      store,
    ],
    bulk: "tigernut",
  },
  {
    slug: "10-in-1-kilishi",
    productId: "bundle-spicy-10",
    heading: "10-in-1 spicy kilishi",
    word: "10-in-1",
    wordSize: 27,
    intro: "Ten thin packs of spicy kilishi, each wrapped on its own, in one bag. Share them out or sell them on.",
    unit: "10 packs",
    title: "10-in-1 spicy kilishi, ten wrapped packs from Kaduna",
    description:
      "Order ten wrapped packs of spicy beef kilishi in one bag from Kilishi Express in Kaduna. Hot or extra hot, halal-certified, delivered across Nigeria and worldwide.",
    big: { title: "What goes in", text: "Beef, water, sugar, nut, salt and all spices.", note: "The same spicy kilishi we sell in our labelled packs." },
    photo: {
      src: "/images/ten-in-one-packs.jpg",
      alt: "A hand holding up clear bags filled with thin wrapped packs of kilishi",
      width: 600,
      height: 800,
    },
    questions: [
      {
        ask: "Can I get ten in honey or tiger nut?",
        answer: "Yes. That’s our 10-in-1 honey or tiger nut kilishi. You’ll find it in the shop, next to this one.",
      },
      hasNut,
      store,
    ],
  },
  {
    slug: "10-in-1-honey-or-tiger-nut-kilishi",
    productId: "bundle-other-10",
    heading: "10-in-1 honey or tiger nut kilishi",
    word: "10-in-1",
    wordSize: 27,
    intro: "Ten thin packs, each wrapped on its own, in one bag. Choose honey or tiger nut.",
    unit: "10 packs",
    title: "10-in-1 honey or tiger nut kilishi, ten wrapped packs",
    description:
      "Order ten wrapped packs of honey or tiger nut beef kilishi in one bag from Kilishi Express in Kaduna. Halal-certified, delivered across Nigeria and worldwide.",
    big: {
      title: "Two flavours",
      text: "Finished with honey, or made with tiger nut and date palm.",
      note: "The same kilishi we sell in our labelled honey and tiger nut packs.",
    },
    photo: {
      src: "/images/ten-in-one-packs.jpg",
      alt: "A hand holding up clear bags filled with thin wrapped packs of kilishi",
      width: 600,
      height: 800,
    },
    questions: [
      askUs,
      store,
    ],
  },
  {
    slug: "unbranded-kilishi",
    productId: "unbranded-dozen",
    heading: "Unbranded kilishi",
    word: "Dozen",
    wordSize: 31,
    intro: "Twelve 100g packs in plain gold pouches with no label on them. Made for people who resell.",
    unit: "12 packs of 100g",
    title: "Unbranded kilishi, twelve 100g packs",
    description:
      "Order a dozen 100g packs of kilishi in plain gold pouches with no label, from Kilishi Express in Kaduna. Halal-certified, delivered across Nigeria and worldwide.",
    big: {
      title: "No name on it",
      text: "Twelve gold pouches, sealed and ready for your shelf.",
      note: "Each pouch holds 100g. The price is for all twelve.",
    },
    photo: {
      src: "/images/unbranded-packs.jpg",
      alt: "Clear bags of gold kilishi pouches with no label, on top of sheets of kilishi",
      width: 600,
      height: 800,
    },
    questions: [askUs, store],
  },
  {
    slug: "ram-and-mutton-kilishi",
    productId: "ram-mutton",
    heading: "Ram and mutton kilishi",
    word: "Ram",
    wordSize: 38,
    intro: "Same spice, different meat. Packed by weight, from half a kilo.",
    title: "Ram and mutton kilishi from Kaduna",
    description:
      "Order ram and mutton kilishi from Kaduna in 500g, 1kg and 2kg packs. Halal-certified, delivered across Nigeria and worldwide.",
    big: {
      title: "Not beef this time",
      text: "Ram and mutton, for the ones who always ask what else you have.",
      note: "Half a kilo is the smallest pack, so there’s enough to pass round.",
    },
    questions: [askUs],
  },
  {
    slug: "beef-floss",
    productId: "beef-floss",
    heading: "Beef floss",
    word: "Floss",
    wordSize: 34,
    intro: "Beef pulled into fine, dry threads you can put on nearly anything. Get a small pack, 500g or 1kg.",
    title: "Beef floss, from small packs to 1kg",
    description:
      "Order beef floss (dambun nama) from Kilishi Express in Kaduna in a small pack, 500g or 1kg. Halal-certified, delivered across Nigeria and worldwide.",
    big: {
      title: "Put it on",
      text: "Rice, bread, noodles, yam or a clean spoon.",
      note: "You may know it as dambun nama.",
    },
    photo: {
      src: "/images/beef-floss-stack-store.jpg",
      alt: "Eight clear tubs of beef floss stacked in the Kilishi Express shop",
      width: 810,
      height: 1080,
    },
    questions: [askUs],
  },
  {
    slug: "chicken-floss",
    productId: "chicken-floss",
    heading: "Chicken floss",
    word: "Chicken",
    wordSize: 24,
    intro: "Chicken pulled into light, fluffy threads. Get a small pack, 500g or 1kg.",
    title: "Chicken floss, from small packs to 1kg",
    description:
      "Order chicken floss (dambun kaza) from Kilishi Express in Kaduna in a small pack, 500g or 1kg. Halal-certified, delivered across Nigeria and worldwide.",
    big: {
      title: "Put it in",
      text: "Sandwiches, fried rice, lunch boxes and midnight.",
      note: "You may know it as dambun kaza.",
    },
    photo: {
      src: "/images/chicken-floss-stack.jpg",
      alt: "A hand holding a tall stack of chicken floss tubs in the Kilishi Express shop",
      width: 810,
      height: 1080,
    },
    questions: [askUs],
  },
  {
    slug: "kuli-kuli",
    productId: "kuli-kuli",
    heading: "Kuli kuli",
    word: "Kuli kuli",
    wordSize: 23,
    intro: "Crunchy groundnut sticks and rings. Sold by the kilo.",
    title: "Kuli kuli by the kilo",
    description:
      "Order crunchy kuli kuli by the kilo from Kilishi Express in Kaduna. Halal-certified, delivered across Nigeria and worldwide.",
    big: {
      title: "Good with",
      text: "Garri, cold water and nowhere to be.",
      note: "Or straight from the bowl.",
    },
    questions: [
      {
        ask: "Does it contain nuts?",
        answer: "Yes, kuli kuli is made from groundnuts. If you have an allergy, please don’t order this one.",
      },
    ],
  },
  {
    slug: "suya-spice",
    productId: "suya-spice",
    heading: "Suya spice",
    word: "Suya",
    wordSize: 36,
    intro: "The pepper that makes suya taste like suya, ground and ready for your own grill. Get a small pack or a full kilo.",
    title: "Suya spice, small pack or 1kg",
    description:
      "Order ground suya spice from Kilishi Express in Kaduna in a small pack or by the kilo. Halal-certified, delivered across Nigeria and worldwide.",
    big: {
      title: "Shake it on",
      text: "Beef, chicken, fish, chips or a boiled egg.",
      note: "Rub it on before the fire, then add a little more after.",
    },
    questions: [askUs],
  },
];

export const pageBySlug = (slug: string) => productPages.find((page) => page.slug === slug);

export const hasOwnPage = (productId: string) => productPages.some((page) => page.productId === productId);

/** Where a product can be read about and ordered. */
export function productHref(productId: string): string {
  const own = productPages.find((page) => page.productId === productId);
  if (own) return `/shop/${own.slug}`;
  const flavour = /^(spicy|honey|tigernut)-wholesale$/.exec(productId)?.[1];
  const page = productPages.find((entry) => entry.bulk && entry.bulk === flavour);
  return page ? `/shop/${page.slug}#bulk` : "/#wholesale";
}
