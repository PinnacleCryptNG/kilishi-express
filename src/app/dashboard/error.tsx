"use client";

import { Trouble } from "@/components/dashboard/trouble";

/** Catches the dashboard frame itself, which the inner error page cannot. */
export default function DashboardError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="min-h-dvh bg-surface pb-16">
      <Trouble retry={retry} />
    </main>
  );
}
