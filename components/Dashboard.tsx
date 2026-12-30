"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookingForm } from "@/components/BookingForm";
import { BookingItem } from "@/components/BookingItem";
import type { Booking, NewBooking, Resource } from "@/lib/types";

const KEY = ["bookings", "mine"];

class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function request<T>(init?: RequestInit): Promise<T> {
  const res = await fetch("/api/bookings", init);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(body.message ?? "The request failed.", res.status);
  return body.data;
}

type Props = { rooms: Pick<Resource, "id" | "name" | "available">[]; defaultRoomId?: string };

export function Dashboard({ rooms, defaultRoomId }: Props) {
  const queryClient = useQueryClient();
  const bookings = useQuery({ queryKey: KEY, queryFn: () => request<Booking[]>() });

  const create = useMutation({
    mutationFn: (input: NewBooking) =>
      request<Booking>({ method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(input) }),
    // Optimistic update: show the booking now, undo it if the API says no.
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: KEY });
      const previous = queryClient.getQueryData<Booking[]>(KEY);
      const optimistic: Booking = {
        ...input,
        id: `temp-${Date.now()}`,
        userId: "",
        resourceName: rooms.find((r) => r.id === input.resourceId)?.name ?? input.resourceId,
        status: "pending",
      };
      queryClient.setQueryData<Booking[]>(KEY, [optimistic, ...(previous ?? [])]);
      return { previous };
    },
    onError: (_error, _input, context) => {
      queryClient.setQueryData(KEY, context?.previous ?? []);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });

  return (
    <div className="mt-6 grid gap-8 md:grid-cols-[20rem_1fr]">
      <section className="panel h-fit" aria-labelledby="new-booking">
        <h2 id="new-booking" className="mb-4 text-xl">
          New booking
        </h2>
        <BookingForm rooms={rooms} defaultRoomId={defaultRoomId} onSubmit={create.mutate} pending={create.isPending} />
        {create.error && (
          <div role="alert" className="mt-4 rounded-md border-l-4 border-brick bg-brick/10 p-3">
            <p className="font-semibold text-brick">
              {(create.error as ApiError).status === 409 ? "That time is already taken" : "Booking not saved"}
            </p>
            <p>{create.error.message}</p>
          </div>
        )}
        {create.isSuccess && (
          <p role="status" className="mt-4 font-semibold text-pine">
            Room booked.
          </p>
        )}
      </section>

      <section aria-labelledby="booking-list">
        <h2 id="booking-list" className="sr-only">
          Your bookings
        </h2>
        {bookings.isPending && <p>Loading your bookings…</p>}
        {bookings.isError && (
          <div role="alert" className="panel border-brick">
            <p>Your bookings could not be loaded. {bookings.error.message}</p>
            <button onClick={() => bookings.refetch()} className="btn-quiet mt-3">
              Try again
            </button>
          </div>
        )}
        {bookings.data?.length === 0 && <p className="panel">No bookings yet. Use the form to book your first room.</p>}
        <ul className="space-y-3" data-testid="booking-list">
          {bookings.data?.map((booking) => (
            <BookingItem key={booking.id} booking={booking} saving={booking.id.startsWith("temp-")} />
          ))}
        </ul>
      </section>
    </div>
  );
}
