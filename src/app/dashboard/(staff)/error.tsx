"use client";

import { Trouble } from "@/components/dashboard/trouble";

export default function StaffError({ retry }: { error: unknown; retry: () => void }) {
  return <Trouble retry={retry} />;
}
