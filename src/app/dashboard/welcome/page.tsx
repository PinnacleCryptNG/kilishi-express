import { Gate } from "@/components/dashboard/gate";
import { PasswordForm } from "@/components/dashboard/sign-in-form";

export const instant = false;

// The link is only used up when the form is sent, so a WhatsApp preview can't spend it.
export default async function WelcomePage({ searchParams }: PageProps<"/dashboard/welcome">) {
  const { token } = await searchParams;
  return (
    <Gate title="Choose your password">
      <PasswordForm token={typeof token === "string" ? token : ""} />
    </Gate>
  );
}
