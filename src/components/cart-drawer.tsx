"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { placeOrder } from "@/app/(shop)/actions";
import { useCatalogue } from "@/components/catalogue-context";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  BankIcon,
  BikeIcon,
  BinIcon,
  CashIcon,
  CheckIcon,
  CloseIcon,
  MinusIcon,
  OrdersIcon,
  PackIcon,
  PlusIcon,
  ShopIcon,
  WhatsAppIcon,
} from "@/components/icons";
import { PackRow, PackTile } from "@/components/pack-tile";
import { PayCard } from "@/components/pay-card";
import { Tear } from "@/components/tear";
import { brand } from "@/lib/brand";
import { flavours } from "@/lib/flavours";
import { digitsOnly, formatNaira } from "@/lib/format";
import { pictureFor, toneFor, type BankDetails } from "@/lib/invoice";
import {
  buildOrderMessage,
  buildOrderSummary,
  createOrderRef,
  whatsappOrderUrl,
  type CheckoutDetails,
  type DeliveryArea,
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
  Record<"area" | "fullName" | "phone" | "address" | "cityState" | "country", string>
>;

const emptyDetails: CheckoutDetails = {
  fulfillment: "pickup",
  payment: "pay-at-pickup",
  fullName: "",
  phone: "",
  pickupNote: "",
  area: "",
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
  const { getProduct, kadunaFee } = useCatalogue();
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

  const delivery = details.fulfillment === "delivery";
  const inKaduna = delivery && details.area === "kaduna";
  const fee = inKaduna ? kadunaFee : 0;

  const validate = (): boolean => {
    const next: FieldErrors = {};
    if (details.fullName.trim().length < 2) next.fullName = "Enter your full name.";
    if (digitsOnly(details.phone).length < 10) {
      next.phone = "Enter a phone number with at least 10 digits.";
    }
    if (delivery) {
      if (!details.area) next.area = "Choose where it’s going.";
      if (details.address.trim().length < 5) next.address = "Enter the delivery address.";
      if (!inKaduna && details.cityState.trim().length < 2) next.cityState = "Enter the city and state.";
      if (!inKaduna && details.country.trim().length < 2) next.country = "Enter the country.";
    }
    setErrors(next);
    const firstInvalid = (
      ["area", "fullName", "phone", "address", "cityState", "country"] as const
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
      cityState: inKaduna ? "Kaduna State" : details.cityState,
      country: inKaduna ? "Nigeria" : details.country,
      area: delivery ? details.area : "",
      expectedTotal: subtotal,
      expectedFee: fee,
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
      go(whatsappOrderUrl(buildOrderSummary(ref, items, details, kadunaFee)));
      setSent(true);
      return;
    }
    const url = whatsappOrderUrl(
      buildOrderMessage(result.ref, items, details, `${window.location.origin}${result.path}`, kadunaFee),
    );
    go(url);
    setSaved({ ref: result.ref, path: result.path, whatsappUrl: url, total: result.total, bank: result.bank });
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
        (key === "area" && !text) ||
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

  const done = Boolean(saved) && items.length === 0;
  const packs = items.map((item) => ({ productId: item.productId, variantId: item.lineId }));
  const newest = packs[packs.length - 1];
  const tone = done ? "green" : newest ? toneFor(newest) : "yellow";
  const shelf = newest ? packs.map(pictureFor).reverse() : flavours.map((flavour) => flavour.pouch);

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
            className="absolute inset-y-0 right-0 flex h-dvh w-full max-w-lg flex-col bg-bg pb-[env(safe-area-inset-bottom)]"
            initial={reduceMotion ? { opacity: 0 } : { x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { x: "100%" }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 380, damping: 36 }
            }
          >
            <button
              ref={closeRef}
              type="button"
              onClick={closeDrawer}
              className="absolute top-3 right-3 z-20 inline-flex h-12 w-12 items-center justify-center rounded-full bg-ink text-white transition-colors hover:bg-accent"
              aria-label="Close order"
            >
              <CloseIcon className="h-5 w-5" aria-hidden="true" />
            </button>

            {/* A new key opens the saved order from the top, not where the form was left. */}
            <div key={saved ? "saved" : "order"} className="flex-1 overflow-y-auto overscroll-contain">
              <header data-tone={tone} className="order-head printed bg-sheet text-on-sheet">
                <h2 id={titleId} className="order-head-title">
                  {done ? "Now press send" : "Your order"}
                </h2>
                <p className="mt-2 text-lg leading-tight font-extrabold tabular-nums">
                  {done
                    ? saved?.ref
                    : itemCount
                      ? `${itemCount} ${itemCount === 1 ? "item" : "items"}`
                      : "Nothing in it yet"}
                </p>
                <PackRow srcs={shelf} />
                <Tear side="bottom" seed={9} fibre={false} className="text-bg" />
              </header>

              <div className="px-4 pt-3 pb-6 sm:px-6">
                {done && saved ? (
                  <OrderSaved order={saved} onDone={() => { setSaved(null); closeDrawer(); }} />
                ) : items.length === 0 ? (
                  <EmptyBag />
                ) : (
                  <ul className="flex flex-col gap-5">
                    {items.map((item) => {
                      const product = getProduct(item.productId);
                      const kilos = item.quantityUnit === "kg";
                      return (
                        <li key={item.lineId} className="flex gap-3.5 sm:gap-4">
                          <PackTile item={{ productId: item.productId, variantId: item.lineId }} className="h-28 w-22" sizes="88px" />
                          <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-xl leading-tight font-extrabold text-ink">{product?.name ?? item.name}</p>
                                {item.variantLabel ? (
                                  <p className="text-muted">{plainChoice(item.variantLabel)}</p>
                                ) : null}
                              </div>
                              <p className="figure shrink-0 pt-0.5 text-2xl text-ink">
                                {formatNaira(item.unitPrice * item.quantity)}
                              </p>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center rounded-full bg-surface">
                                <button
                                  type="button"
                                  className="inline-flex h-12 w-12 items-center justify-center rounded-full transition-colors hover:bg-ink hover:text-white"
                                  aria-label={`Decrease quantity of ${item.name}`}
                                  onClick={() => setQuantity(item.lineId, item.quantity - 1)}
                                >
                                  <MinusIcon className="h-4 w-4" aria-hidden="true" />
                                </button>
                                <span aria-live="polite" className="min-w-9 text-center text-lg font-extrabold tabular-nums">
                                  {item.quantity}
                                  {kilos ? "kg" : ""}
                                </span>
                                <button
                                  type="button"
                                  className="inline-flex h-12 w-12 items-center justify-center rounded-full transition-colors hover:bg-ink hover:text-white"
                                  aria-label={`Increase quantity of ${item.name}`}
                                  onClick={() => setQuantity(item.lineId, item.quantity + 1)}
                                >
                                  <PlusIcon className="h-4 w-4" aria-hidden="true" />
                                </button>
                              </div>
                              <button
                                type="button"
                                className="inline-flex h-12 w-12 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-danger"
                                aria-label={`Remove ${item.name}`}
                                onClick={() => removeItem(item.lineId)}
                              >
                                <BinIcon className="h-5.5 w-5.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}

                {items.length > 0 ? (
                  <div className="mt-9 grid gap-8">
                    <fieldset>
                      <legend className="order-legend">Pickup or delivery?</legend>
                      <div className="grid grid-cols-2 gap-2.5">
                        {(
                          [
                            ["pickup", "Pickup", ShopIcon, "Our Kaduna shop, every day, 10am to 7pm."],
                            ["delivery", "Delivery", BikeIcon, "Worldwide. We send out Monday to Saturday."],
                          ] as const satisfies readonly (readonly [Fulfillment, string, typeof ShopIcon, string])[]
                        ).map(([value, label, Icon, text]) => (
                          <Choice
                            key={value}
                            name="fulfilment"
                            checked={details.fulfillment === value}
                            onChange={() => update("fulfillment", value)}
                            icon={<Icon className="h-10 w-10" />}
                            label={label}
                            text={text}
                          />
                        ))}
                      </div>
                    </fieldset>

                    {details.fulfillment === "pickup" ? (
                      <fieldset>
                        <legend className="order-legend">How will you pay?</legend>
                        <div className="grid grid-cols-2 gap-2.5">
                          {(
                            [
                              ["pay-at-pickup", "At pickup", CashIcon, "Pay when you collect it."],
                              ["bank-transfer", "Transfer", BankIcon, "We show you the account to pay into."],
                            ] as const satisfies readonly (readonly [PickupPayment, string, typeof CashIcon, string])[]
                          ).map(([value, label, Icon, text]) => (
                            <Choice
                              key={value}
                              name="payment"
                              checked={details.payment === value}
                              onChange={() => update("payment", value)}
                              icon={<Icon className="h-10 w-10" />}
                              label={label}
                              text={text}
                            />
                          ))}
                        </div>
                      </fieldset>
                    ) : (
                      <fieldset aria-describedby={errors.area ? "area-error" : undefined}>
                        <legend className="order-legend">Where to?</legend>
                        <div className="grid grid-cols-2 gap-2.5">
                          {(
                            [
                              ["kaduna", "Kaduna State", BikeIcon, `${formatNaira(kadunaFee)} to any town in the state.`],
                              ["outside", "Elsewhere", PackIcon, "Nigeria or abroad. We agree the fee on WhatsApp first."],
                            ] as const satisfies readonly (readonly [DeliveryArea, string, typeof BikeIcon, string])[]
                          ).map(([value, label, Icon, text], index) => (
                            <Choice
                              key={value}
                              id={index === 0 ? "area" : undefined}
                              name="area"
                              checked={details.area === value}
                              onChange={() => update("area", value)}
                              icon={<Icon className="h-10 w-10" />}
                              label={label}
                              text={text}
                            />
                          ))}
                        </div>
                        {errors.area ? <p id="area-error" className="mt-2 font-extrabold text-danger">{errors.area}</p> : null}
                      </fieldset>
                    )}

                    <section className="grid gap-4">
                      <h3 className="order-legend mb-0!">{details.fulfillment === "pickup" ? "Who’s collecting?" : "Who’s it for?"}</h3>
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
                            label={inKaduna ? "Delivery address and town" : "Delivery address"}
                            value={details.address}
                            error={errors.address}
                            onChange={(value) => update("address", value)}
                            autoComplete="street-address"
                          />
                          {details.area === "outside" ? <div className="grid gap-4 min-[26rem]:grid-cols-2 min-[26rem]:gap-2.5">
                            <Field
                              id="cityState"
                              label="City and state"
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
                          </div> : null}
                        </>
                      )}
                    </section>

                    {sent ? (
                      <div className="rounded-2xl bg-surface p-4">
                        <p className="text-ink">
                          WhatsApp should open with order {orderRef}. If it did not,
                          send the same details in chat.
                        </p>
                        <button
                          type="button"
                          className="mt-3 inline-flex min-h-11 items-center font-extrabold text-ink underline underline-offset-4"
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
            </div>

            {items.length > 0 ? (
              <div className="relative bg-field px-4 pt-3 pb-4 text-ink sm:px-6 sm:pb-6">
                <div className="absolute inset-x-0 bottom-full">
                  <Tear side="bottom" seed={12} fibre={false} className="text-field" />
                </div>
                <p className="flex items-end justify-between gap-4">
                  <span className="text-lg leading-tight font-extrabold">
                    Total
                    {delivery ? (
                      <span className="block text-base font-medium">{inKaduna ? `with ${formatNaira(fee)} delivery` : "before the delivery fee"}</span>
                    ) : null}
                  </span>
                  <span className="figure text-5xl">{formatNaira(subtotal + fee)}</span>
                </p>
                {problem ? (
                  <p role="alert" className="mt-3 rounded-xl bg-bg p-3 font-extrabold text-danger">{problem}</p>
                ) : null}
                <button
                  type="button"
                  onClick={sendWhatsApp}
                  aria-disabled={saving}
                  className={`${bigButton} mt-3 w-full bg-accent text-white hover:bg-ink`}
                >
                  <WhatsAppIcon className="h-6 w-6" aria-hidden="true" />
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

const bigButton =
  "inline-flex min-h-15 items-center justify-center gap-2.5 rounded-xl px-4 text-xl leading-tight font-extrabold transition-colors";

/** "Size: 100g, Heat: Hot" reads better as "100g, Hot" next to the picture. */
const plainChoice = (label: string) =>
  label.split(", ").map((part) => part.split(": ").pop()).join(", ");

function Choice({
  id,
  name,
  checked,
  onChange,
  icon,
  label,
  text,
}: {
  id?: string;
  name: string;
  checked: boolean;
  onChange: () => void;
  icon: ReactNode;
  label: string;
  text: string;
}) {
  return (
    <label className="order-choice">
      <input id={id} type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      <span className="flex items-start justify-between">
        {icon}
        <span className="order-choice-tick">
          <CheckIcon className="h-4 w-4" aria-hidden="true" />
        </span>
      </span>
      <span className="figure mt-3 block text-2xl">{label}</span>
      <span className="mt-1 block text-base leading-snug">{text}</span>
    </label>
  );
}

type SavedOrder = { ref: string; path: string; whatsappUrl: string; total: number; bank: BankDetails | null };

function OrderSaved({ order, onDone }: { order: SavedOrder; onDone: () => void }) {
  return (
    <div role="status">
      <p className="text-xl leading-snug text-ink">
        Your order is saved and written out for you in WhatsApp. Press send there,
        and the shop will reply to confirm it.
      </p>
      {order.bank ? (
        <div className="mt-6">
          <h3 className="order-legend">Then pay by transfer</h3>
          <PayCard bank={order.bank} total={order.total} orderRef={order.ref} path={order.path} />
        </div>
      ) : null}
      <div className="mt-6 grid gap-2.5">
        <a
          href={order.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${bigButton} bg-accent text-white hover:bg-ink`}
        >
          <WhatsAppIcon className="h-6 w-6" aria-hidden="true" />
          Open WhatsApp
        </a>
        <a
          href={order.path}
          target="_blank"
          rel="noopener"
          className={`${bigButton} bg-field text-ink hover:bg-ink hover:text-white`}
        >
          <OrdersIcon className="h-6 w-6" aria-hidden="true" />
          See your invoice
        </a>
        <button type="button" onClick={onDone} className={`${bigButton} bg-surface text-ink hover:bg-line`}>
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
      <p className="text-xl text-ink">Start with a 250g pack:</p>
      <ul className="mt-4 grid gap-3">
        {emptyBagQuickAdds.map((entry) => {
          const product = getProduct(entry.productId);
          if (!product) return null;
          const selections = { ...defaultSelections(product), size: entry.size };
          const price = resolvePrice(product, selections);
          const id = lineId(product.id, selections);
          const soldOut = product.soldOut?.includes(id);
          return (
            <li key={entry.productId}>
              <button
                type="button"
                disabled={soldOut}
                aria-label={`Add ${entry.label}`}
                data-tone={toneFor({ productId: product.id, variantId: id })}
                className="quick-add printed bg-sheet text-on-sheet"
                onClick={() =>
                  addItem({
                    lineId: id,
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
                <PackRow srcs={[pictureFor({ productId: product.id, variantId: id })]} />
                <span className="min-w-0 flex-1">
                  <span className="figure block text-3xl uppercase">{product.name.replace(" Kilishi", "")}</span>
                  <span className="mt-1 block text-lg font-extrabold">{soldOut ? "Sold out" : formatNaira(price)}</span>
                </span>
                <span className="quick-add-plus">
                  <PlusIcon className="h-5 w-5" aria-hidden="true" />
                </span>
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
      <label htmlFor={id} className="mb-1.5 block text-lg leading-tight font-extrabold text-ink">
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
        className={`min-h-14 w-full min-w-0 rounded-xl border-2 bg-bg px-3.5 text-lg text-ink focus:border-ink ${error ? "border-danger" : "border-[#8d7a74]"}`}
      />
      {error ? (
        <p id={`${id}-error`} className="mt-1 font-extrabold text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
