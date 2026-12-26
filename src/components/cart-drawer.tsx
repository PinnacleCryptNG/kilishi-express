"use client";

import Image from "next/image";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Minus, Plus, Trash2, X } from "lucide-react";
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
  getProduct,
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
  const [orderRef, setOrderRef] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState(false);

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

  const summary = useMemo(() => {
    if (!orderRef) return "";
    return buildOrderSummary(orderRef, items, details);
  }, [orderRef, items, details]);

  const validate = (): boolean => {
    const next: FieldErrors = {};
    if (details.fullName.trim().length < 2) {
      next.fullName = "Enter your full name.";
    }
    if (digitsOnly(details.phone).length < 10) {
      next.phone = "Enter a phone number with at least 10 digits.";
    }
    if (details.fulfillment === "delivery") {
      if (details.address.trim().length < 5) {
        next.address = "Enter the delivery address.";
      }
      if (details.cityState.trim().length < 2) {
        next.cityState = "Enter the city and state.";
      }
      if (details.country.trim().length < 2) {
        next.country = "Enter the country.";
      }
    }
    setErrors(next);
    const firstInvalid = (
      ["fullName", "phone", "address", "cityState", "country"] as const
    ).find((key) => next[key]);
    if (firstInvalid) {
      window.requestAnimationFrame(() => {
        const field = document.getElementById(firstInvalid);
        field?.focus();
        field?.scrollIntoView({
          block: "center",
          behavior: reduceMotion ? "auto" : "smooth",
        });
      });
    }
    return Object.keys(next).length === 0;
  };

  const ensureRef = () => {
    const ref = orderRef ?? createOrderRef();
    setOrderRef(ref);
    return ref;
  };

  const sendWhatsApp = () => {
    if (items.length === 0) return;
    if (!validate()) return;
    const ref = ensureRef();
    const text = buildOrderSummary(ref, items, details);
    window.open(whatsappOrderUrl(text), "_blank", "noopener,noreferrer");
    setSent(true);
  };

  const copySummary = async () => {
    if (items.length === 0) return;
    if (!validate()) return;
    const ref = ensureRef();
    const text = buildOrderSummary(ref, items, details);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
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
            aria-label="Close cart"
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
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-bg"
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
              <h2 id={titleId} className="text-2xl text-ink">
                Cart
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={closeDrawer}
                className="inline-flex min-h-11 min-w-11 items-center justify-center"
                aria-label="Close cart"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              {items.length === 0 ? (
                <EmptyBag />
              ) : (
                <ul className="divide-y divide-line">
                  {items.map((item) => {
                    const product = getProduct(item.productId);
                    const imageSrc = product?.image.src ?? item.imageSrc;
                    const imageAlt = product?.image.alt ?? item.imageAlt ?? item.name;
                    return (
                      <li key={item.lineId} className="flex gap-3 py-4">
                        {imageSrc ? (
                          <Image
                            src={imageSrc}
                            alt={imageAlt}
                            width={72}
                            height={90}
                            className="h-[90px] w-[72px] rounded-xl bg-photo object-cover"
                          />
                        ) : null}
                        <div className="min-w-0 flex-1">
                          <p className="text-ink">{item.name}</p>
                          {item.variantLabel ? (
                            <p className="text-sm text-muted">{item.variantLabel}</p>
                          ) : null}
                          <p className="tabular-nums mt-1 text-sm text-ink">
                            {formatNaira(item.unitPrice)}
                            {item.quantityUnit === "kg" ? " / kg" : ""}
                          </p>
                          <div className="mt-2 flex items-center gap-2">
                            <button
                              type="button"
                              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-surface"
                              aria-label={`Decrease quantity of ${item.name}`}
                              onClick={() =>
                                setQuantity(item.lineId, item.quantity - 1)
                              }
                            >
                              <Minus className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <span className="tabular-nums min-w-8 text-center">
                              {item.quantity}
                              {item.quantityUnit === "kg" ? " kg" : ""}
                            </span>
                            <button
                              type="button"
                              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-surface"
                              aria-label={`Increase quantity of ${item.name}`}
                              onClick={() =>
                                setQuantity(item.lineId, item.quantity + 1)
                              }
                            >
                              <Plus className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="ml-auto inline-flex min-h-11 min-w-11 items-center justify-center text-danger"
                              aria-label={`Remove ${item.name}`}
                              onClick={() => removeItem(item.lineId)}
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                          <p className="tabular-nums mt-2 text-ink">
                            {formatNaira(item.unitPrice * item.quantity)}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              {items.length > 0 ? (
                <div className="mt-6 border-t border-line pt-5">
                  <p className="flex items-center justify-between text-ink">
                    <span>Subtotal</span>
                    <span className="tabular-nums text-xl">{formatNaira(subtotal)}</span>
                  </p>

                  <fieldset className="mt-5">
                    <legend className="mb-2 text-sm text-muted">Fulfillment</legend>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          ["pickup", "Pickup"],
                          ["delivery", "Delivery"],
                        ] as [Fulfillment, string][]
                      ).map(([value, label]) => (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={details.fulfillment === value}
                          className={`min-h-11 rounded-xl px-3 font-medium ${
                            details.fulfillment === value
                              ? "bg-accent text-white"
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
                    <div className="mt-4 space-y-3 text-sm text-muted">
                      <p>
                        {brand.shortAddress}. {brand.hours.pickupShort}.
                      </p>
                      <fieldset>
                        <legend className="mb-2 text-sm text-muted">Payment</legend>
                        <div className="space-y-2">
                          {(
                            [
                              ["pay-at-pickup", "Pay at pickup"],
                              ["bank-transfer", "Get account details on WhatsApp"],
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
                              />
                              <span className="text-ink">{label}</span>
                            </label>
                          ))}
                        </div>
                      </fieldset>
                    </div>
                  ) : (
                    <p className="mt-4 text-sm text-muted">
                      Delivery runs {brand.hours.deliveryShort}. WhatsApp confirms
                      the fee and shares bank transfer details.
                    </p>
                  )}

                  <div className="mt-5 space-y-4">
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
                  </div>

                  {sent ? (
                    <div className="mt-5 rounded-2xl bg-surface p-4">
                      <p className="text-ink">
                        WhatsApp should now be open with order {orderRef}. If it
                        did not open, copy the summary into the chat.
                      </p>
                      <div className="mt-3 flex flex-col gap-2">
                        <button
                          type="button"
                          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-bg px-4"
                          onClick={() => {
                            clearCart();
                            setSent(false);
                            setOrderRef(null);
                            setDetails(emptyDetails);
                          }}
                        >
                          Clear bag
                        </button>
                        <button
                          type="button"
                          className="inline-flex min-h-11 items-center justify-center px-4 text-ink"
                          onClick={closeDrawer}
                        >
                          Keep shopping
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            {items.length > 0 ? (
              <div className="border-t border-line p-4">
                <motion.button
                  type="button"
                  whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                  onClick={sendWhatsApp}
                  className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-accent px-4 font-semibold text-white hover:bg-accent-hover"
                >
                  Complete Order on WhatsApp
                </motion.button>
                <button
                  type="button"
                  onClick={copySummary}
                  className="mt-2 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-surface px-4 font-medium text-ink"
                >
                  {copied ? "Order summary copied" : "Copy order summary"}
                </button>
                {summary ? (
                  <p className="sr-only" aria-live="polite">
                    Order summary ready for {orderRef}
                  </p>
                ) : null}
              </div>
            ) : null}
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}

function EmptyBag() {
  const { addItem } = useCart();

  return (
    <div>
      <p className="text-muted">Your cart is empty.</p>
      <ul className="mt-4 divide-y divide-line">
        {emptyBagQuickAdds.map((entry) => {
          const product = getProduct(entry.productId);
          if (!product) return null;
          const selections = { ...defaultSelections(product), size: entry.size };
          const price = resolvePrice(product, selections);
          return (
            <li key={entry.productId} className="flex items-center justify-between gap-3 py-3">
              <div className="flex items-center gap-3">
                <Image
                  src={product.image.src}
                  alt=""
                  width={48}
                  height={60}
                  className="h-14 w-11 rounded-lg bg-photo object-cover"
                />
                <div>
                  <p className="text-ink">{entry.label}</p>
                  <p className="tabular-nums text-sm text-muted">{formatNaira(price)}</p>
                </div>
              </div>
              <button
                type="button"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-accent px-3 text-sm font-semibold text-white"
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
      <label htmlFor={id} className="mb-1 block text-sm text-ink">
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
        className="min-h-12 w-full rounded-xl border border-line bg-bg px-3 text-ink"
      />
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
