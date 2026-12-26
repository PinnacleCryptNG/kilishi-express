// Joins schema.sql with the starting prices from the shop's catalogue.
// Run: npm run setup-sql
import { readFileSync, writeFileSync } from "node:fs";
import { products, lineId } from "../src/lib/catalog.ts";

const text = (value: string) => `'${value.replaceAll("'", "''")}'`;
const productRows: string[] = [];
const priceRows: string[] = [];
const variantRows: string[] = [];

products.forEach((product, sort) => {
  const priced = product.optionGroups.find((group) => group.choices.some((c) => c.price != null));
  productRows.push(`(${text(product.id)}, ${text(product.name)}, '${product.category === "other" ? "kg" : "pack"}', ${sort})`);
  const prices = priced
    ? priced.choices.map((choice) => ({ id: choice.id, label: choice.label, price: choice.price! }))
    : [{ id: "", label: "", price: product.basePrice! }];
  prices.forEach((price, index) =>
    priceRows.push(`(${text(product.id)}, ${text(price.id)}, ${text(price.label)}, ${price.price}, ${index})`));

  let combos: { selections: Record<string, string>; labels: string[] }[] = [{ selections: {}, labels: [] }];
  for (const group of product.optionGroups) {
    combos = combos.flatMap((combo) => group.choices.map((choice) => ({
      selections: { ...combo.selections, [group.id]: choice.id },
      labels: [...combo.labels, choice.label],
    })));
  }
  combos.forEach((combo, index) => variantRows.push(
    `(${text(lineId(product.id, combo.selections))}, ${text(product.id)}, ${text(priced ? combo.selections[priced.id] : "")}, ${text(combo.labels.join(", "))}, ${index})`));
});

const seed = `
-- Starting products and prices ----------------------------------------------------

insert into public.products (id, name, unit, sort) values
  ${productRows.join(",\n  ")}
on conflict (id) do nothing;

insert into public.prices (product_id, choice_id, label, price, sort) values
  ${priceRows.join(",\n  ")}
on conflict do nothing;

insert into public.variants (id, product_id, choice_id, label, sort) values
  ${variantRows.join(",\n  ")}
on conflict (id) do nothing;
`;
const storage = `
-- Product photos -------------------------------------------------------------------

insert into storage.buckets (id, name, public) values ('products', 'products', true)
on conflict (id) do nothing;
`;
const root = new URL("../supabase/", import.meta.url);
const schema = readFileSync(new URL("schema.sql", root), "utf8");
writeFileSync(new URL("seed.sql", root), seed.trimStart());
writeFileSync(new URL("setup.sql", root),
  `-- Made by "npm run setup-sql" from schema.sql and src/lib/catalog.ts.\n-- Paste all of this into the Supabase SQL editor and press Run.\n\n${schema}${seed}${storage}`);
console.log(`${productRows.length} products, ${priceRows.length} prices, ${variantRows.length} variants`);
