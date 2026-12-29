"use client";

import { useState, useTransition } from "react";
import { deleteReview, saveReview } from "@/app/dashboard/actions";
import { button, card, field } from "@/components/dashboard/ui";
import { BinIcon, ChevronIcon, ReviewIcon } from "@/components/icons";
import { products } from "@/lib/catalog";
import type { Result } from "@/lib/dashboard";
import { hasOwnPage } from "@/lib/product-pages";
import { sourceText, type ReviewSource, type StaffReview } from "@/lib/reviews";
import { shrinkPhoto } from "@/lib/shrink-photo";

const input = `${field} mt-1.5 font-medium`;
const label = "text-lg font-extrabold";
const tick = "flex min-h-13 cursor-pointer items-center gap-3.5 rounded-xl bg-surface px-3.5 py-2 text-lg leading-tight font-extrabold has-checked:bg-accent-soft";
const box = "h-5.5 w-5.5 shrink-0 accent-accent";
const offline = { error: "That didn’t save. Check your connection and try again." };

export function ReviewEditor({ reviews }: { reviews: StaffReview[] }) {
  const [round, setRound] = useState(0);
  return (
    <div className="dash-wrap grid items-start gap-4 lg:gap-5 xl:grid-cols-[minmax(0,1fr)_27rem]">
      <section className={`${card} min-w-0 xl:order-2`}>
        <h2 className="flex items-center gap-3 text-3xl"><ReviewIcon className="h-8 w-8 shrink-0 text-accent" />Add a review</h2>
        {/* A new key empties the form once a review is saved. */}
        <ReviewForm key={round} saved={() => setRound((now) => now + 1)} />
        {round ? <p role="status" className="mt-3 font-extrabold">Saved. Add another when you’re ready.</p> : null}
      </section>
      {reviews.length ? (
        <ul className="grid min-w-0 gap-3">
          {reviews.map((review) => <ReviewRow key={review.id} review={review} />)}
        </ul>
      ) : (
        <p className={`${card} text-xl`}>No reviews yet. The section stays off the home page until you show the first one.</p>
      )}
    </div>
  );
}

const reviewTitle = (review: StaffReview) =>
  [review.name, review.place].filter(Boolean).join(", ") ||
  products.find((product) => product.id === review.productId)?.name ||
  sourceText[review.source];

function ReviewRow({ review }: { review: StaffReview }) {
  const [open, setOpen] = useState(false);
  return (
    <li>
      <details className="group overflow-hidden rounded-2xl bg-bg" open={open} onToggle={(event) => setOpen(event.currentTarget.open)}>
        <summary className="flex min-h-20 list-none items-center gap-4 p-4 sm:px-6 [&::-webkit-details-marker]:hidden">
          <span className="min-w-0 flex-1">
            <span className="block text-xl leading-tight font-extrabold break-words">{reviewTitle(review)}</span>
            <span className="mt-1 line-clamp-2 text-lg leading-snug [overflow-wrap:anywhere]">{review.words}</span>
            <span className={`mt-1 block font-extrabold ${review.shown ? "text-brand" : "text-muted"}`}>{review.shown ? "On the home page" : "Hidden"}</span>
          </span>
          <ChevronIcon className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" />
        </summary>
        <div className="px-4 pb-4 sm:px-6 sm:pb-6">
          <ReviewForm key={JSON.stringify(review)} review={review} saved={() => setOpen(false)} />
          <DeleteReview review={review} />
        </div>
      </details>
    </li>
  );
}

function ReviewForm({ review, saved }: { review?: StaffReview; saved: () => void }) {
  const [busy, start] = useTransition();
  const [error, setError] = useState<string>();

  const save = (form: FormData) =>
    start(async () => {
      const file = form.get("photo");
      form.delete("photo");
      if (file instanceof File && file.size > 0) {
        const small = await shrinkPhoto(file).catch(() => null);
        if (!small) return setError("That file isn’t a photo we can read. Try a JPG or PNG.");
        form.set("photo", new File([small], "photo", { type: small.type }));
      }
      const result: Result = await saveReview(form).catch(() => offline);
      setError(result.error);
      if (!result.error) saved();
    });

  return (
    <form
      className="mt-4 grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        save(new FormData(event.currentTarget));
      }}
    >
      <input type="hidden" name="id" value={review?.id ?? ""} />
      <label className={label}>What they said
        <textarea name="words" required maxLength={600} rows={4} defaultValue={review?.words} className={`${input} py-3`} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label}>Name (optional)<input name="name" maxLength={60} autoComplete="off" defaultValue={review?.name} className={input} /></label>
        <label className={label}>City (optional)<input name="place" maxLength={60} autoComplete="off" defaultValue={review?.place} className={input} /></label>
        <label className={label}>Where they said it
          <select name="source" defaultValue={review?.source ?? "whatsapp"} className={input}>
            {(Object.keys(sourceText) as ReviewSource[]).map((id) => <option key={id} value={id}>{sourceText[id]}</option>)}
          </select>
        </label>
        <label className={label}>What they bought
          <select name="productId" defaultValue={review?.productId ?? ""} className={input}>
            <option value="">Not sure</option>
            {products.filter((product) => hasOwnPage(product.id)).map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
          </select>
        </label>
      </div>
      <label className={label}>{review?.photo ? "Change the photo" : "Photo, if you have one"}
        <input name="photo" type="file" accept="image/*" className="mt-1.5 block w-full min-w-0 rounded-xl bg-surface p-2.5 text-lg font-medium file:mr-3 file:min-h-11 file:rounded-xl file:border-0 file:bg-field file:px-4 file:font-extrabold" />
        <span className="mt-1.5 block leading-snug font-medium text-muted">Crop out phone numbers and full names first.</span>
      </label>
      {review?.photo ? <label className={tick}><input type="checkbox" name="removePhoto" className={box} />Take the photo off</label> : null}
      <label className={tick}><input type="checkbox" required defaultChecked={Boolean(review)} className={box} />They said it’s fine to show this</label>
      <label className={tick}><input type="checkbox" name="shown" defaultChecked={review?.shown ?? true} className={box} />Show it on the home page</label>
      {error ? <p role="alert" className="font-extrabold text-danger">{error}</p> : null}
      <button type="submit" disabled={busy} className={button.main}>{busy ? "Saving…" : "Save review"}</button>
    </form>
  );
}

function DeleteReview({ review }: { review: StaffReview }) {
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string>();
  const [busy, start] = useTransition();
  if (!asking) {
    return (
      <button type="button" onClick={() => setAsking(true)} className="mx-auto mt-3 block min-h-11 px-3 font-extrabold text-danger underline underline-offset-4">
        Delete this review
      </button>
    );
  }
  return (
    <div className="mt-4 rounded-xl bg-accent-soft p-4">
      <p className="text-lg font-extrabold">Delete this review for good?</p>
      <div className="mt-3 grid gap-2 min-[26rem]:grid-cols-2">
        <button type="button" disabled={busy} onClick={() => start(async () => setError((await deleteReview(review.id).catch(() => offline)).error))} className={button.main}>
          <BinIcon className="h-6 w-6 shrink-0" />{busy ? "Deleting…" : "Delete review"}
        </button>
        <button type="button" disabled={busy} onClick={() => setAsking(false)} className={button.dark}>Keep it</button>
      </div>
      {error ? <p role="alert" className="mt-2 font-extrabold text-danger">{error}</p> : null}
    </div>
  );
}
