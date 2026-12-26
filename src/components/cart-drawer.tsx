"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { placeOrder } from "@/app/(shop)/actions";
import { useCatalogue } from "@/components/catalogue-context";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BinIcon, CloseIcon, MinusIcon, PlusIcon } from "@/components/icons";
import { brand } from "@/lib/brand";
import { digitsOnly, formatNaira } from "@/lib/format";
import {
  buildOrderSummary,
  createOrderRef,
  whatsappOrderUrl,
  type CheckoutDetails,
  type Fulfillment,
  type PickupPayment,
} from "@/lib/order";
import { useCart } from "@/components/cart-context";
import {
  defaultSelections,
  describeSelections,
  emptyBagQuickAdds,
  lineId,
  resolvePrice,
} from "@/lib/catalog";

type FieldErrors = Partial<
  Record<"fullName" | "phone" | "address" | "cityState" | "country", string>
>;

const emptyDetails: CheckoutDetails = {
  fulfillment: "pickup",
  payment: "pay-at-pickup",
  fullName: "",
  phone: "",
  pickupNote: "",
  address: "",
  cityState: "",
  country: "Nigeria",
};

export function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    drawerOpen,
    closeDrawer,
    setQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const reduceMotion = useReducedMotion();
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [details, setDetails] = useState<CheckoutDetails>(emptyDetails);
  const [errors, setErrors] = useState<FieldErrors>({});
  const { getProduct } = useCatalogue();
  const router = useRouter();
  const [orderRef, setOrderRef] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [saved, setSaved] = useState<SavedOrder | null>(null);
  // The same order keeps the same id, so a second tap can't place it twice.
  const request = useRef({ key: "", id: "" });

  useEffect(() => {
    if (!drawerOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen, closeDrawer]);

  const validate = (): boolean => {
    const next: FieldErrors = {};
    if (details.fullName.trim().length < 2) next.fullName = "Enter your full name.";
    if (digitsOnly(details.phone).length < 10) {
      next.phone = "Enter a phone number with at least 10 digits.";
    }
    if (details.fulfillment === "delivery") {
      if (details.address.trim().length < 5) next.address = "Enter the delivery address.";
      if (details.cityState.trim().length < 2) next.cityState = "Enter the city and state.";
      if (details.country.trim().length < 2) next.country = "Enter the country.";
    }
    setErrors(next);
    const firstInvalid = (
      ["fullName", "phone", "address", "cityState", "country"] as const
    ).find((key) => next[key]);
    if (firstInvalid) {
      window.requestAnimationFrame(() => {
        document.getElementById(firstInvalid)?.focus();
      });
    }
    return Object.keys(next).length === 0;
  };

  const sendWhatsApp = async () => {
    if (items.length === 0 || saving) return;
    if (!validate()) return;
    // Opened inside the tap, or phones block it once the order has been saved.
    const chat = window.open("", "_blank");
    chat?.document.write("<title>Kilishi Express</title><p style='font:20px sans-serif;padding:2rem'>Saving your order…</p>");
    setSaving(true);
    setProblem(null);

    const lines = items.map((item) => ({ variantId: item.lineId, quantity: item.quantity }));
    const key = JSON.stringify([lines, details]);
    if (request.current.key !== key) request.current = { key, id: crypto.randomUUID() };

    const result = await placeOrder({
      requestId: request.current.id,
      name: details.fullName,
      phone: details.phone,
      fulfilment: details.fulfillment,
      payment: details.payment,
      note: details.pickupNote,
      address: details.address,
      cityState: details.cityState,
      country: details.country,
      expectedTotal: subtotal,
      items: lines,
    }).catch(() => ({ ok: false, reason: "offline" }) as const);
    setSaving(false);

    if (!result.ok && result.reason !== "offline") {
      chat?.close();
      setProblem(
        result.reason === "sold_out"
          ? result.left > 0
            ? `Only ${result.left} left of ${result.name}. Lower the number and send again.`
            : `${result.name} has just sold out. Remove it and send again.`
          : result.reason === "price_changed"
            ? "A price changed while you were shopping. Check the new total, then send again."
            : result.reason === "too_many"
              ? `That’s a lot of orders in one hour. Call us on ${brand.callLocal} and we’ll sort it out.`
              : "Something in this order isn’t right. Check your details and the number of packs.",
      );
      if (result.reason === "price_changed" || result.reason === "sold_out") router.refresh();
      return;
    }

    const go = (url: string) => {
      if (!chat) return;
      chat.opener = null;
      chat.location.replace(url);
    };
    if (!result.ok) {
      // Never lose an order: if it can't be saved, it still goes to the shop as text.
      const ref = orderRef ?? createOrderRef();
      setOrderRef(ref);
      go(whatsappOrderUrl(buildOrderSummary(ref, items, details)));
      setSent(true);
      return;
    }
    const url = whatsappOrderUrl(
      buildOrderSummary(result.ref, items, details, `${window.location.origin}${result.path}`),
    );
    go(url);
    setSaved({ ref: result.ref, path: result.path, whatsappUrl: url });
    setDetails((current) => ({ ...current, pickupNote: "" }));
    clearCart();
  };

  const update = <K extends keyof CheckoutDetails>(
    key: K,
    value: CheckoutDetails[K],
  ) => {
    setDetails((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!(key in current)) return current;
      const text = String(value).trim();
      const stillInvalid =
        (key === "fullName" && text.length < 2) ||
        (key === "phone" && digitsOnly(text).length < 10) ||
        (key === "address" && text.length < 5) ||
        (key === "cityState" && text.length < 2) ||
        (key === "country" && text.length < 2);
      if (stillInvalid) return current;
      const next = { ...current };
      delete next[key as keyof FieldErrors];
      return next;
    });
    setSent(false);
  };

  return (
    <AnimatePresence>
      {drawerOpen ? (
        <div className="fixed inset-0 z-50">
          <motion.button
            type="button"
            aria-label="Close order"
            className="absolute inset-0 bg-surface-dark/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            onClick={closeDrawer}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="absolute inset-y-0 right-0 flex h-dvh w-full max-w-md flex-col bg-bg pb-[env(safe-area-inset-bottom)]"
            initial={reduceMotion ? { opacity: 0 } : { x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { x: "100%" }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 380, damping: 36 }
            }
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <div>
                <h2 id={titleId} className="font-display text-xl text-ink">
                  Your order
                </h2>
                <p className="tabular-nums text-sm text-muted">
                  {itemCount ? `${itemCount} ${itemCount === 1 ? "item" : "items"}` : null}
                </p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={closeDrawer}
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl"
                aria-label="Close order"
              >
                <CloseIcon className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              {saved && items.length === 0 ? (
                <OrderSaved order={saved} onDone={() => { setSaved(null); closeDrawer(); }} />
              ) : items.length === 0 ? (
                <EmptyBag />
              ) : (
                <ul className="flex flex-col gap-4">
                  {items.map((item) => {
                    const product = getProduct(item.productId);
                    const imageSrc = product?.image.src ?? item.imageSrc;
                    const imageAlt = product?.image.alt ?? item.imageAlt ?? item.name;
                    return (
                      <li key={item.lineId} className="flex gap-3">
                        {imageSrc ? (
                          <Image
                            src={imageSrc}
                            alt={imageAlt}
                            width={64}
                            height={64}
                            className="h-16 w-16 shrink-0 rounded-xl bg-photo object-cover"
                          />
                        ) : null}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="font-semibold text-ink">{item.name}</p>
                              {item.variantLabel ? (
                                <p className="text-sm text-muted">{item.variantLabel}</p>
                              ) : null}
                            </div>
                            <p className="tabular-nums shrink-0 text-sm font-semibold text-ink">
                              {formatNaira(item.unitPrice * item.quantity)}
                            </p>
                          </div>
                          <div className="mt-2 flex items-center gap-2">
                            <button
                              type="button"
                              className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-surface"
                              aria-label={`Decrease quantity of ${item.name}`}
                              onClick={() => setQuantity(item.lineId, item.quantity - 1)}
                            >
                              <MinusIcon className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <span className="tabular-nums min-w-8 text-center">
                              {item.quantity}
                              {item.quantityUnit === "kg" ? " kg" : ""}
                            </span>
                            <button
                              type="button"
                              className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-surface"
                              aria-label={`Increase quantity of ${item.name}`}
                              onClick={() => setQuantity(item.lineId, item.quantity + 1)}
                            >
                              <PlusIcon className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="ml-auto inline-flex h-11 w-11 items-center justify-center text-danger"
                              aria-label={`Remove ${item.name}`}
                              onClick={() => removeItem(item.lineId)}
                            >
                              <BinIcon className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              {items.length > 0 ? (
                <div className="mt-6 space-y-4">
                  <fieldset>
                    <legend className="mb-2 font-semibold text-ink">How would you like to get it?</legend>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          ["delivery", "Delivery"],
                          ["pickup", "Pickup in Kaduna"],
                        ] as [Fulfillment, string][]
                      ).map(([value, label]) => (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={details.fulfillment === value}
                          className={`min-h-11 rounded-xl px-3 text-sm font-medium ${
                            details.fulfillment === value
                              ? "bg-ink text-white"
                              : "bg-surface text-ink"
                          }`}
                          onClick={() => update("fulfillment", value)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  {details.fulfillment === "pickup" ? (
                    <fieldset>
                      <legend className="mb-2 font-semibold text-ink">Payment</legend>
                      <div className="space-y-2">
                        {(
                          [
                            ["pay-at-pickup", "Pay at pickup"],
                            ["bank-transfer", "Bank transfer, details sent on WhatsApp"],
                          ] as [PickupPayment, string][]
                        ).map(([value, label]) => (
                          <label
                            key={value}
                            className="flex min-h-11 items-center gap-3 rounded-xl bg-surface px-3"
                          >
                              <input
                                type="radio"
                                name="payment"
                                checked={details.payment === value}
                                onChange={() => update("payment", value)}
                                className="accent-accent"
                              />
                            <span className="text-ink">{label}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  ) : (
                    <p className="text-sm text-muted">
                      Delivery runs {brand.hours.deliveryShort}. The fee is confirmed
                      in chat.
                    </p>
                  )}

                  <Field
                    id="fullName"
                    label="Full name"
                    value={details.fullName}
                    error={errors.fullName}
                    onChange={(value) => update("fullName", value)}
                    autoComplete="name"
                  />
                  <Field
                    id="phone"
                    label="Phone number"
                    value={details.phone}
                    error={errors.phone}
                    onChange={(value) => update("phone", value)}
                    autoComplete="tel"
                    inputMode="tel"
                  />
                  {details.fulfillment === "pickup" ? (
                    <Field
                      id="pickupNote"
                      label="Pickup note (optional)"
                      value={details.pickupNote}
                      onChange={(value) => update("pickupNote", value)}
                    />
                  ) : (
                    <>
                      <Field
                        id="address"
                        label="Delivery address"
                        value={details.address}
                        error={errors.address}
                        onChange={(value) => update("address", value)}
                        autoComplete="street-address"
                      />
                      <Field
                        id="cityState"
                        label="City / State"
                        value={details.cityState}
                        error={errors.cityState}
                        onChange={(value) => update("cityState", value)}
                      />
                      <Field
                        id="country"
                        label="Country"
                        value={details.country}
                        error={errors.country}
                        onChange={(value) => update("country", value)}
                        autoComplete="country-name"
                      />
                    </>
                  )}

                  {sent ? (
                    <div className="rounded-2xl bg-surface p-4">
                      <p className="text-ink">
                        WhatsApp should open with order {orderRef}. If it did not,
                        send the same details in chat.
                      </p>
                      <button
                        type="button"
                        className="mt-3 inline-flex min-h-11 items-center text-ink"
                        onClick={() => {
                          clearCart();
                          setSent(false);
                          setOrderRef(null);
                          setDetails(emptyDetails);
                        }}
                      >
                        Clear order
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            {items.length > 0 ? (
              <div className="border-t border-line p-4">
                <p className="mb-3 flex items-center justify-between text-ink">
                  <span>Total</span>
                  <span className="tabular-nums text-xl font-semibold">
                    {formatNaira(subtotal)}
                  </span>
                </p>
                {problem ? (
                  <p role="alert" className="mb-3 rounded-xl bg-accent-soft p-3 text-ink">{problem}</p>
                ) : null}
                <button
                  type="button"
                  onClick={sendWhatsApp}
                  aria-disabled={saving}
                  className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-accent px-4 font-semibold text-white hover:bg-accent-hover"
                >
                  {saving ? "Saving your order…" : "Order on WhatsApp"}
                </button>
              </div>
            ) : null}
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}

type SavedOrder = { ref: string; path: string; whatsappUrl: string };

function OrderSaved({ order, onDone }: { order: SavedOrder; onDone: () => void }) {
  return (
    <div role="status">
      <p className="font-display text-4xl text-accent">Send it and you’re done</p>
      <p className="mt-3 text-lg text-ink">
        Order {order.ref} is saved. Press send in WhatsApp so the shop can reply
        and confirm it.
      </p>
      <div className="mt-6 grid gap-2">
        <a
          href={order.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-13 items-center justify-center rounded-xl bg-accent px-4 text-lg font-extrabold text-white hover:bg-accent-hover"
        >
          Open WhatsApp
        </a>
        <a
          href={order.path}
          target="_blank"
          rel="noopener"
          className="inline-flex min-h-13 items-center justify-center rounded-xl bg-field px-4 text-lg font-extrabold text-ink hover:bg-ink hover:text-white"
        >
          See your invoice
        </a>
        <button
          type="button"
          onClick={onDone}
          className="min-h-13 rounded-xl bg-surface px-4 text-lg font-extrabold text-ink hover:bg-line"
        >
          Back to the shop
        </button>
      </div>
    </div>
  );
}

function EmptyBag() {
  const { getProduct } = useCatalogue();
  const { addItem } = useCart();

  return (
    <div>
      <p className="text-lg text-ink">Nothing here yet. Start with a bestseller:</p>
      <ul className="mt-4 flex flex-col gap-3">
        {emptyBagQuickAdds.map((entry) => {
          const product = getProduct(entry.productId);
          if (!product) return null;
          const selections = { ...defaultSelections(product), size: entry.size };
          const price = resolvePrice(product, selections);
          return (
            <li key={entry.productId} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Image
                  src={product.image.src}
                  alt=""
                  width={48}
                  height={48}
                  className="h-12 w-12 rounded-lg bg-photo object-cover"
                />
                <div>
                  <p className="text-ink">{entry.label}</p>
                  <p className="tabular-nums text-sm text-muted">{formatNaira(price)}</p>
                </div>
              </div>
              <button
                type="button"
                disabled={product.soldOut?.includes(lineId(product.id, selections))}
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-accent px-3 text-sm disabled:opacity-40 font-semibold text-white"
                onClick={() =>
                  addItem({
                    lineId: lineId(product.id, selections),
                    productId: product.id,
                    name: product.name,
                    imageSrc: product.image.src,
                    imageAlt: product.image.alt,
                    variantLabel: describeSelections(product, selections),
                    unitPrice: price,
                    quantityUnit: "pack",
                  })
                }
              >
                Add
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Field({
  id,
  label,
  value,
  error,
  onChange,
  autoComplete,
  inputMode,
}: {
  id: string;
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  inputMode?: "tel";
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold text-ink">
        {label}
      </label>
      <input
        id={id}
        value={value}
        autoComplete={autoComplete}
        inputMode={inputMode}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-12 w-full rounded-xl border-2 border-line-strong bg-bg px-3 focus:border-ink text-ink"
      />
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
