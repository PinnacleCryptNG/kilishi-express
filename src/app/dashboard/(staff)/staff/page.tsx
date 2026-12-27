import { PeopleEditor } from "@/components/dashboard/people-editor";
import { Band } from "@/components/dashboard/ui";
import type { Person } from "@/lib/dashboard";
import { staffPage } from "@/lib/server/staff";

export const instant = false;

export default async function StaffListPage() {
  const { data: people } = await staffPage<Person[]>("staff_people", {}, ["owner"]);
  return (
    <>
      <Band tone="orange" title="Staff" art={["/images/cutout/sheet.webp"]} text="Only the staff on this list can open the dashboard. Take someone off and they’re out straight away." />
      <PeopleEditor people={people} />
    </>
  );
}
