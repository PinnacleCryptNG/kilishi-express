import { flavours } from "@/lib/flavours";
import { shareImage, shareSize } from "@/lib/server/share-image";

export const alt = "Kilishi Express spicy, honey and tiger nut packs";
export const size = shareSize;
export const contentType = "image/jpeg";

export default function ShopShareImage() {
  return shareImage({
    title: "Kaduna’s kilishi, packed fresh",
    line: "Spicy, honey and tiger nut. Sent across Nigeria and worldwide.",
    pictures: flavours.map((flavour) => flavour.pouch),
    background: "#ffc20e",
    color: "#2a0f0a",
    titleColor: "#c4121a",
  });
}
