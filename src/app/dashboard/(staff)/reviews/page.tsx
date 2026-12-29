import { ReviewEditor } from "@/components/dashboard/review-editor";
import { Band } from "@/components/dashboard/ui";
import type { StaffReview } from "@/lib/reviews";
import { staffPage } from "@/lib/server/staff";

export const instant = false;

export default async function ReviewsPage() {
  const { data: reviews } = await staffPage<StaffReview[]>("staff_reviews", {}, ["owner", "manager"]);
  return (
    <>
      <Band
        tone="yellow"
        title="Reviews"
        art={["/images/cutout/honey.webp"]}
        text="Paste what real customers say. The ones you choose to show appear on the home page straight away."
      />
      <ReviewEditor reviews={reviews} />
    </>
  );
}
