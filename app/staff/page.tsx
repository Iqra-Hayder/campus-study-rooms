// SSR: staff-only data, fetched on every request.
import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { BookingItem } from "@/components/BookingItem";
import { StatusButton } from "@/components/StatusButton";
import { apiFetch } from "@/lib/api";
import { getServerToken } from "@/lib/auth";
import { requestLogger } from "@/lib/logger";
import type { Booking, BookingStatus } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Staff desk" };

const NEXT_STEP: Partial<Record<BookingStatus, { next: BookingStatus; label: string }>> = {
  pending: { next: "approved", label: "Approve" },
  approved: { next: "completed", label: "Mark completed" },
};

export default async function StaffPage() {
  // Checked again here: the middleware alone is not trusted to guard staff data.
  const token = await getServerToken();
  if (!token) redirect("/login?callbackUrl=/staff");
  if (token.role !== "staff") redirect("/dashboard");

  const requestHeaders = await headers();
  const res = await apiFetch("/api/v1/bookings", {
    cache: "no-store",
    token: token.accessToken,
    correlationId: requestHeaders.get("x-correlation-id"),
  });
  requestLogger(requestHeaders).info({ status: res.status }, "staff bookings loaded");
  if (!res.ok) throw new Error(`Booking API answered ${res.status}`);
  const { data } = (await res.json()) as { data: Booking[] };

  return (
    <>
      <h1>Staff desk</h1>
      <p className="mt-2 text-muted">A booking moves from pending to approved to completed, never back.</p>
      {data.length === 0 ? (
        <p className="panel mt-6">No bookings yet. They appear here as students make them.</p>
      ) : (
        <ul className="mt-6 grid gap-3 md:grid-cols-2">
          {data.map((booking) => {
            const step = NEXT_STEP[booking.status];
            return (
              <BookingItem key={booking.id} booking={booking}>
                {step && <StatusButton key={step.next} id={booking.id} {...step} />}
              </BookingItem>
            );
          })}
        </ul>
      )}
    </>
  );
}
