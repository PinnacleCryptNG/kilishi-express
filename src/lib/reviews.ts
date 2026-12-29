export type ReviewSource = "whatsapp" | "instagram" | "tiktok" | "google" | "shop";

export type Review = {
  id: string;
  name: string;
  place: string;
  words: string;
  source: ReviewSource;
  productId: string | null;
  photo: string | null;
};
export type StaffReview = Review & { shown: boolean };

export const sourceText: Record<ReviewSource, string> = {
  whatsapp: "Sent on WhatsApp",
  instagram: "Said on Instagram",
  tiktok: "Said on TikTok",
  google: "Written on Google",
  shop: "Said in the shop",
};
