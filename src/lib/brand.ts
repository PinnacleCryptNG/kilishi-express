export const brand = {
  name: "Kilishi Express",
  legalName: "kXPFOODS.NG®",
  motto: "Fresh and Delightful",
  attributes: ["100% Natural", "Halal Certified"] as const,
  ceo: "Muhammad Kabir Adam",
  address: "S4, by Jos Road, Ahmadu Bello Way, Kakuri, Kaduna 800283, Kaduna State, Nigeria",
  shortAddress: "S4, by Jos Road, Ahmadu Bello Way, Kakuri, Kaduna",
  /** The shop's own Google Maps listing, so directions never land on a similar address. */
  mapUrl: "https://www.google.com/maps?cid=160452147896736573",
  hours: {
    online: "Open 24/7",
    pickup: "Monday to Sunday, 10:00 AM to 7:00 PM",
    pickupShort: "Monday to Sunday, 10am to 7pm",
    delivery: "Monday to Saturday, 10:00 AM to 7:00 PM",
    deliveryShort: "Monday to Saturday, 10am to 7pm",
  },
  coverage:
    "Nationwide across Nigeria and worldwide delivery. Shipping fee is confirmed on WhatsApp based on destination.",
  whatsappDisplay: "+234 701 619 7738",
  whatsappLocal: "0701 619 7738",
  whatsappUrl: "https://wa.me/2347016197738",
  callDisplay: "+234 704 517 3333",
  callLocal: "0704 517 3333",
  callUrl: "tel:+2347045173333",
  email: "kxpfoodsnigeria@gmail.com",
  instagramHandle: "@kilishixpress.kd",
  instagramUrl: "https://instagram.com/kilishixpress.kd",
  tiktokHandle: "@kilishixpress.kd",
  tiktokUrl: "https://tiktok.com/@kilishixpress.kd",
} as const;

export const CART_STORAGE_KEY = "kxp-cart-v1";
