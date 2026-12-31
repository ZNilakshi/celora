import type { Metadata } from "next";
import { ForgotForm } from "@/components/account/auth-forms";

export const metadata: Metadata = { title: "Forgot your password?", robots: { index: false } };

export default function Page() {
  return (
    <div className="page-width py-10 md:py-16">
      <div className="max-w-lg">
        <h1 className="text-4xl md:text-5xl">Forgot your password?</h1>
        <p className="mt-3">We will email you a link to choose a new one.</p>
        <ForgotForm />
      </div>
    </div>
  );
}
