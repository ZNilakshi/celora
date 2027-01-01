import type { Metadata } from "next";
import { ForgotForm } from "@/components/account/auth-forms";
import { FormPage } from "@/components/site/form-page";

export const metadata: Metadata = { title: "Forgot your password?", robots: { index: false } };

export default function Page() {
  return (
    <FormPage title="Forgot your password?" text="We will email you a link to choose a new one." tint="#e9e7de">
      <ForgotForm />
    </FormPage>
  );
}
