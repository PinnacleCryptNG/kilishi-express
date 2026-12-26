import { connection } from "next/server";
import { SignInForm } from "@/components/dashboard/sign-in-form";
import { Gate } from "@/components/dashboard/gate";
import { button } from "@/components/dashboard/ui";
import { databaseReady, localMode } from "@/lib/server/db";

export const instant = false;

export default async function SignInPage() {
  await connection();
  return (
    <Gate title="Dashboard">
      {localMode ? (
        <>
          <p className="mt-3 text-lg">Practice mode. The orders are made up, so try anything.</p>
          <form action="/dashboard/practice" method="post" className="mt-6 grid gap-2.5">
            <button name="who" value="owner" className={button.main}>Open as the owner</button>
            <button name="who" value="staff" className={button.quiet}>Open as staff</button>
          </form>
        </>
      ) : databaseReady ? (
        <SignInForm />
      ) : (
        <p className="mt-3 text-lg">The dashboard isn’t connected yet.</p>
      )}
    </Gate>
  );
}
