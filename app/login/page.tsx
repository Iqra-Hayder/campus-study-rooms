// SSG: a static shell; the form is a Client Component.
import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-sm">
      <h1>Log in</h1>
      <Suspense fallback={<p className="mt-6">Loading the form…</p>}>
        <LoginForm />
      </Suspense>
      <p className="mt-4 text-sm text-muted">
        Test accounts: student1 (student) and staff1 (staff), both with password pass1234.
      </p>
    </div>
  );
}
