"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { BookingStatus } from "@/lib/types";

export function StatusButton({ id, next, label }: { id: string; next: BookingStatus; label: string }) {
  const router = useRouter();
  const [sending, setSending] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const [error, setError] = useState("");

  async function update() {
    setSending(true);
    setError("");
    try {
      const res = await fetch(`/api/staff/bookings/${id}/status`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) setError((await res.json()).message);
      startRefresh(() => router.refresh());
    } catch {
      setError("Could not reach the server.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <button onClick={update} disabled={sending || refreshing} className="btn-quiet">
        {label}
      </button>
      {error && (
        <p role="alert" className="mt-1 text-sm font-semibold text-brick">
          {error}
        </p>
      )}
    </div>
  );
}
