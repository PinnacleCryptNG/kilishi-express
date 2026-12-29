import Image from "next/image";
import Link from "next/link";
import { Tear } from "@/components/tear";
import { WholeWords } from "@/components/whole-words";
import { products } from "@/lib/catalog";
import { pictureFor, toneFor } from "@/lib/invoice";
import { hasOwnPage, productHref } from "@/lib/product-pages";
import type { Review } from "@/lib/reviews";

/** Each review is a piece torn off the label of the pack they bought. */
export function Reviews({ reviews }: { reviews: Review[] }) {
  return (
    <section id="reviews" className="relative overflow-x-clip bg-bg text-ink">
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-24 sm:px-6 lg:pt-20 lg:pb-32">
        <h2 className="text-5xl text-accent sm:text-6xl lg:text-7xl">Word gets around</h2>
        <p className="mt-3 max-w-xl text-xl">What people told us after they opened the pack, in their own words.</p>
        <ul className="reviews" data-count={Math.min(reviews.length, 3)}>
          {reviews.map((review, index) => (
            <li key={review.id}>
              <ReviewPiece review={review} seed={11 + index * 6} />
            </li>
          ))}
        </ul>
      </div>
      <Tear side="bottom" seed={17} fibre={false} className="text-accent" />
    </section>
  );
}

function ReviewPiece({ review, seed }: { review: Review; seed: number }) {
  const product = products.find((entry) => entry.id === review.productId && hasOwnPage(entry.id));
  const item = { productId: product?.id ?? "", variantId: product?.id ?? "" };
  const tone = product ? toneFor(item) : "orange";
  const who = [review.name, review.place].filter(Boolean).join(", ");
  return (
    <figure data-tone={tone} className="review printed">
      {review.photo ? (
        <Image
          src={review.photo}
          alt="Photo from the customer"
          width={700}
          height={700}
          sizes="(max-width: 767px) 84vw, 400px"
          className="review-photo"
        />
      ) : null}
      <div className="review-body">
        <blockquote className={review.words.length <= 90 ? "review-short" : "review-long"}>“{review.words}”</blockquote>
        <figcaption className="review-foot">
          <div className="min-w-0 pb-12 text-lg leading-snug">
            {who ? <span className="block text-xl font-extrabold">{who}</span> : null}
            {product ? (
              <Link href={productHref(product.id)} className="flex min-h-11 items-center font-extrabold underline underline-offset-4 hover:no-underline">
                <span>See the <WholeWords>{product.name.replace("Kilishi", "kilishi")}</WholeWords></span>
              </Link>
            ) : null}
          </div>
          {product ? (
            <Image src={pictureFor(item)} alt="" width={400} height={600} sizes="190px" className="review-pack" />
          ) : (
            <Image src="/images/studio/logo-ink.png" alt="" width={400} height={250} sizes="150px" className="review-logo" />
          )}
        </figcaption>
      </div>
      <Tear side="bottom" seed={seed} fibre={false} className="text-bg" />
    </figure>
  );
}
