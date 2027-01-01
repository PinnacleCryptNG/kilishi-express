# Kilishi Express

The online shop and staff dashboard for Kilishi Express (KXPFOODS.NG®) in Kaduna, Nigeria.

Live at **https://www.kilishiexpress.ng**

![The Kilishi Express shop](.github/shop.jpg)

## What it does

**For customers**

- Browse kilishi, floss, suya spice and wholesale packs, and switch flavours and sizes.
- Order for pickup, delivery in Kaduna State at a set fee, or delivery elsewhere with the fee agreed on WhatsApp.
- Go straight from checkout to an invoice with its own private link, a PDF, and the bank details to pay into.
- Send the receipt or the order to the shop on WhatsApp. If saving an order fails, WhatsApp takes over.

**For the shop**

- An email for every new order.
- A dashboard at `/dashboard` for orders, products, prices, stock, sales, visitors and customer reviews.
- Three kinds of access: staff, managers and owners. Only owners see the **Payment** and **Staff** pages, or can delete a cancelled order that was never paid.

There is no online card payment yet. Customers pay by bank transfer or at pickup.

## Built with

Next.js (App Router), React, TypeScript, Tailwind CSS, Motion, and Supabase for the database and sign-in.
New order emails go through Resend. The site runs on Vercel.

## Run it on your computer

```bash
npm install
npm run dev
```

With no settings filled in, the shop runs in practice mode: a small local database with made-up
orders, and a one-tap practice sign-in at `/dashboard`. Nothing you do there touches the live shop.

## Check a change

```bash
npm test
npm run lint
npm run build
```

`npm test` checks access rules, prices, stock, totals and the order email against a real Postgres
running on your computer. No emails are sent.

## Settings

Copy `.env.example` to `.env.local`, or add the same names in Vercel. Never commit the values.

| Name | What it is for |
|---|---|
| `SUPABASE_URL` | The database address |
| `SUPABASE_PUBLISHABLE_KEY` | Dashboard sign-in |
| `SUPABASE_SECRET_KEY` | Saving orders. Full access, so keep it private |
| `NEXT_PUBLIC_SITE_URL` | The shop's own address, used in links |
| `RESEND_API_KEY` | Optional. Sends the new order email |
| `ORDER_ALERT_EMAIL` | Optional. Who gets the new order email |
| `ORDER_ALERT_FROM` | Optional. The sender, once a domain is verified in Resend |

Filling in the Supabase values on your computer connects you to the **live** shop.

## Publish

Vercel publishes every push to `main`. If a change needs a database update, run its file from
`supabase/updates` in the Supabase SQL editor first, then push.

Setting up the database from scratch is covered in [supabase/README.md](supabase/README.md).

## Where things are

| Folder | What is in it |
|---|---|
| `src/app/(shop)` | The shop, product pages and checkout |
| `src/app/invoice` | Invoices and their PDFs |
| `src/app/dashboard` | The staff dashboard |
| `src/lib/catalog.ts` | Products, sizes and starting prices |
| `src/lib/brand.ts` | Contact details, address and hours |
| `supabase` | The database, its setup file and later updates |
| `tests` | The automatic checks |
