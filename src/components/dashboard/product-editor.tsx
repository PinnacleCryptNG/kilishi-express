"use client";

import Image from "next/image";
import { useId, useRef, useState, useTransition } from "react";
import { setPhoto, setPrice, setStock } from "@/app/dashboard/actions";
import { button, field } from "@/components/dashboard/ui";
import { CameraIcon, ChevronIcon } from "@/components/icons";
import type { Result, StockProduct } from "@/lib/dashboard";
import { formatNaira } from "@/lib/format";
import { looks } from "@/lib/looks";

const offline = { error: "That didn’t save. Check your connection and try again." };

function toneOf(id: string): string {
  return looks[id]?.tone ?? (id.includes("tigernut") ? "green" : id.includes("honey") ? "yellow" : id.includes("unbranded") ? "orange" : "red");
}

export function ProductEditor({ product, picture, canPrice }: { product: StockProduct; picture: string; canPrice: boolean }) {
  const out = product.variants.filter((variant) => variant.stock === 0).length;
  const low = Math.min(...product.prices.map((price) => price.price));
  return (
    <details className="group overflow-hidden rounded-2xl bg-bg">
      <summary className="flex list-none items-stretch gap-4 pr-4 [&::-webkit-details-marker]:hidden">
        <span data-tone={toneOf(product.id)} className="flex w-22 shrink-0 items-center justify-center bg-sheet p-2 sm:w-28">
          <Image src={picture} alt="" width={176} height={176} sizes="96px" className="h-18 w-18 object-contain sm:h-20 sm:w-20" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col justify-center py-3">
          <span className="text-xl leading-tight font-extrabold sm:text-2xl">{product.name}</span>
          <span className="mt-0.5 text-lg text-muted tabular-nums">
            {product.prices.length > 1 ? "From " : ""}{formatNaira(low)}{product.unit === "kg" ? " a kilo" : ""}
          </span>
          {out ? (
            <span className="font-extrabold text-accent">{out === product.variants.length ? "Sold out" : `${out} of ${product.variants.length} sold out`}</span>
          ) : null}
        </span>
        <ChevronIcon className="h-5 w-5 shrink-0 self-center transition-transform group-open:rotate-180" />
      </summary>
      <div className={`grid gap-x-10 gap-y-8 p-4 pt-6 sm:p-6 ${canPrice ? "xl:grid-cols-2" : ""}`}>
        <section className="min-w-0">
          <h2 className="text-2xl">Stock</h2>
          <div className="mt-3 grid gap-4">
            {product.variants.map((variant) => (
              <NumberRow
                key={`${variant.id}-${variant.stock}`}
                label={variant.label || (product.unit === "kg" ? "Kilos" : "Packs")}
                value={variant.stock}
                placeholder="Not counted"
                save={(value) => setStock(variant.id, value)}
                extra={(run) => (
                  <button
                    type="button"
                    onClick={() => run(() => setStock(variant.id, variant.stock === 0 ? null : 0))}
                    className={variant.stock === 0 ? button.main : button.quiet}
                  >
                    {variant.stock === 0 ? "Back in" : "Sold out"}
                  </button>
                )}
              />
            ))}
          </div>
        </section>
        {canPrice ? (
          <section className="min-w-0">
            <h2 className="text-2xl">Prices in naira</h2>
            <div className="mt-3 grid gap-4">
              {product.prices.map((price) => (
                <NumberRow
                  key={`${price.choiceId}-${price.price}`}
                  label={price.label || (product.unit === "kg" ? "One kilo" : "Price")}
                  value={price.price}
                  save={(value) => setPrice(product.id, price.choiceId, value)}
                />
              ))}
            </div>
            <Photo product={product} />
          </section>
        ) : null}
      </div>
    </details>
  );
}

/** The label sits above the box on a phone and beside it when there's room. */
function NumberRow({
  label,
  value,
  placeholder,
  save,
  extra,
}: {
  label: string;
  value: number | null;
  placeholder?: string;
  save: (value: number | null) => Promise<Result>;
  extra?: (run: (work: () => Promise<Result>) => void) => React.ReactNode;
}) {
  const id = useId();
  const [text, setText] = useState(value?.toString() ?? "");
  const [error, setError] = useState<string>();
  const [busy, start] = useTransition();
  const dirty = text.trim() !== (value?.toString() ?? "");
  const run = (work: () => Promise<Result>) =>
    start(async () => setError((await work().catch(() => offline)).error));

  return (
    <form
      className="@container"
      onSubmit={(event) => {
        event.preventDefault();
        run(() => save(text.trim() === "" ? null : Number(text.replaceAll(",", ""))));
      }}
    >
      <div className="grid grid-cols-2 items-center gap-x-2 gap-y-1 @md:grid-cols-[minmax(0,1fr)_9rem_8.5rem]">
        <label htmlFor={id} className="col-span-2 min-w-0 text-lg leading-tight font-extrabold @md:col-span-1">{label}</label>
        <input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          value={text}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          onChange={(event) => setText(event.target.value)}
          className={`${field} tabular-nums`}
        />
        {dirty || busy || !extra ? (
          <button type="submit" disabled={busy || !dirty} className={dirty || busy ? button.dark : button.quiet}>
            {busy ? "Saving…" : dirty ? "Save" : "Saved"}
          </button>
        ) : (
          extra(run)
        )}
      </div>
      {error ? <p role="alert" className="mt-1 font-extrabold text-danger">{error}</p> : null}
    </form>
  );
}

/** Phone photos are often 5MB or more, so they're shrunk before sending. */
async function shrink(file: File): Promise<Blob> {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const pen = canvas.getContext("2d")!;
  pen.drawImage(picture, 0, 0, canvas.width, canvas.height);
  const save = (type: string) =>
    new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("empty"))), type, 0.88),
    );
  const small = await save("image/webp");
  // Safari can't write WebP and hands back a PNG, which can be too big to send.
  if (small.type === "image/webp" || small.size < 2_500_000) return small;
  pen.globalCompositeOperation = "destination-over";
  pen.fillStyle = "#fff";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  return save("image/jpeg");
}

function Photo({ product }: { product: StockProduct }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>();
  const [busy, start] = useTransition();

  const upload = (file: File | undefined) => {
    if (!file) return;
    start(async () => {
      const small = await shrink(file).catch(() => null);
      if (!small) return setError("That file isn’t a photo we can read. Try a JPG or PNG.");
      const form = new FormData();
      form.set("photo", new File([small], "photo", { type: small.type }));
      setError((await setPhoto(product.id, form).catch(() => offline)).error);
    });
  };

  return (
    <div className="mt-8">
      <h2 className="text-2xl">Photo</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <input
          ref={input}
          type="file"
          accept="image/*"
          className="sr-only"
          tabIndex={-1}
          aria-label={`New photo for ${product.name}`}
          onChange={(event) => {
            upload(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <button type="button" disabled={busy} onClick={() => input.current?.click()} className={button.yellow}>
          <CameraIcon className="h-6 w-6 shrink-0" />
          {busy ? "Saving the photo…" : "Change photo"}
        </button>
        {product.photo ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => start(async () => setError((await setPhoto(product.id, null).catch(() => offline)).error))}
            className={button.quiet}
          >
            Go back to the first photo
          </button>
        ) : null}
      </div>
      {error ? <p role="alert" className="mt-2 font-extrabold text-danger">{error}</p> : null}
    </div>
  );
}
