import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <h1 className="text-4xl text-ink">This page is not in the shop</h1>
      <p className="measure mt-4 text-muted">
        The link may be old, or the page may have moved. Return to the store to
        order kilishi, floss, and wholesale packs.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex min-h-12 items-center justify-center bg-accent px-6 text-white hover:bg-accent-hover"
      >
        Back to Kilishi Express
      </Link>
    </section>
  );
}
