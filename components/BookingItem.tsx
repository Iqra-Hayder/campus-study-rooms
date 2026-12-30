import type { ReactNode } from "react";
import { SlotBar } from "@/components/SlotBar";
import { formatDate } from "@/lib/format";
import type { Booking, BookingStatus } from "@/lib/types";

const STATUS_STYLE: Record<BookingStatus, string> = {
  pending: "bg-marker/30",
  approved: "bg-pine text-white",
  completed: "bg-ink text-white",
};

export function BookingItem({ booking, saving, children }: { booking: Booking; saving?: boolean; children?: ReactNode }) {
  return (
    <li className={`panel space-y-2 ${saving ? "border-dashed opacity-70" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg">{booking.resourceName}</h3>
        <span className={`rounded-full px-3 py-0.5 text-sm font-semibold capitalize ${STATUS_STYLE[booking.status]}`}>
          {saving ? "Saving…" : booking.status}
        </span>
      </div>
      <p>
        {formatDate(booking.date)}, {booking.startTime} to {booking.endTime}
      </p>
      {booking.userName && <p className="text-muted">Booked by {booking.userName}</p>}
      {booking.purpose && <p className="break-words text-muted">{booking.purpose}</p>}
      <SlotBar slots={[booking]} />
      {children}
    </li>
  );
}
