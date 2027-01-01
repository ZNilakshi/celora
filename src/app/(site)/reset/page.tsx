import type { Metadata } from "next";
import { ResetForm } from "@/components/account/auth-forms";
import { FormPage } from "@/components/site/form-page";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

export default function Page() {
  return (
    <FormPage title="Choose a new password" text="You will be signed out on your other devices." tint="#e9e7de">
      <ResetForm />
    </FormPage>
  );
}
