# Connecting Supabase

Until this is done, the live shop still takes orders on WhatsApp, but without
saved orders, invoices or the dashboard. On your own computer (`npm run dev`)
everything runs in practice mode with made-up orders.

1. Make a project at supabase.com, in an account the client owns or can take over.
   Pick a region close to Nigeria, such as London, Paris or Frankfurt.
2. Open **SQL Editor**, paste all of `supabase/setup.sql`, and press **Run**.
3. Open **Authentication, Sign In / Providers** and turn off **Allow new users to sign up**.
4. Open **Authentication, Users, Add user**. Enter the owner's email and have them type
   the password themselves. Tick **Auto Confirm User**.
5. Back in **SQL Editor**, run this with their real email and name:

   ```sql
   select private.make_owner('owner@example.com', 'Their name');
   ```

6. Copy the values named in `.env.example` from **Project Settings, API Keys** into
   Vercel under **Settings, Environment Variables**, then redeploy.
7. Open `/dashboard` on the live site and sign in.

8. Open **Payment** in the dashboard and enter the bank account customers should pay into.
   Only owners can see or change it. Until it is filled in, invoices say the account
   number will come on WhatsApp. Check the Kaduna delivery fee there too, as a new
   setup starts at ₦2,000.

The owner adds staff and managers on the **Staff** page. It gives them a one-time
link to send on WhatsApp, so signing in needs no email service. To add another owner,
run step 5 again with that person's email. Everyone who is already an owner stays one.

## Good to know

- Running `setup.sql` again is safe. It keeps existing prices, stock, orders and people.
- After changing products in `src/lib/catalog.ts`, run `npm run setup-sql` and then run
  the new `setup.sql`. New products are added. Existing prices only change in the dashboard.
- When a product that is already on sale gets new sizes, run its file in `supabase/updates`
  instead. `setup.sql` never changes a product that exists.
- An owner can delete a cancelled order that was never paid. Paid orders always stay.
- `npm test` checks the access rules, prices, stock and totals in a real Postgres.
- Supabase pauses free projects after a quiet week. Check the plan before launch.
