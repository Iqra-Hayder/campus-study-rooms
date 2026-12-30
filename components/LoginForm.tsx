"use client";

import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState, type FormEvent } from "react";

/** Only follow callback URLs that stay on this site. */
function safeTarget(value: string | null) {
  const url = new URL(value ?? "/", window.location.origin);
  return url.origin === window.location.origin ? url.pathname + url.search : "/";
}

export function LoginForm() {
  const params = useSearchParams();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const username = String(form.get("username") ?? "").trim();
    const password = String(form.get("password") ?? "");
    if (!username || !password) return setError("Enter your username and password.");

    setBusy(true);
    setError("");
    const result = await signIn("credentials", { username, password, redirect: false });
    if (result?.ok) {
      const wanted = params.get("callbackUrl");
      // A full page load so the server sees the new session cookie everywhere.
      window.location.assign(wanted ? safeTarget(wanted) : "/dashboard");
      return;
    }
    setBusy(false);
    setError(
      result?.error === "CredentialsSignin"
        ? "Wrong username or password."
        : "The login service did not answer. Try again shortly.",
    );
  }

  return (
    <form onSubmit={submit} noValidate method="post" className="panel mt-6 space-y-4">
      <div>
        <label htmlFor="username">Username</label>
        <input id="username" name="username" autoComplete="username" className="field" />
      </div>
      <div>
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" className="field" />
      </div>
      {error && (
        <p role="alert" className="font-semibold text-brick">
          {error}
        </p>
      )}
      <button type="submit" className="btn w-full" disabled={busy}>
        {busy ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}
