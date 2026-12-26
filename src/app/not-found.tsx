import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <h1 className="text-4xl text-ink">This page is not in the shop</h1>
      <p className="mt-4 max-w-xl text-muted">
        Return to the store to order kilishi, floss, and wholesale packs.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex min-h-12 items-center justify-center rounded-xl bg-accent px-6 font-semibold text-white hover:bg-accent-hover"
      >
        Back to the shop
      </Link>
    </section>
  );
}
