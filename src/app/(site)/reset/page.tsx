import type { Metadata } from "next";
import { ResetForm } from "@/components/account/auth-forms";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

export default function Page() {
  return (
    <div className="page-width py-10 md:py-16">
      <div className="max-w-lg">
        <h1 className="text-4xl md:text-5xl">Choose a new password</h1>
        <p className="mt-3">You will be signed out on your other devices.</p>
        <ResetForm />
      </div>
    </div>
  );
}
