// SSG: nothing here depends on the request or on the API.
import Link from "next/link";
import { SlotBar } from "@/components/SlotBar";

const example = [
  { startTime: "09:00", endTime: "10:30" },
  { startTime: "14:00", endTime: "16:00" },
];

export default function Home() {
  return (
    <div className="grid items-center gap-10 py-6 md:grid-cols-[1.1fr_1fr]">
      <section>
        <h1 className="text-5xl leading-[1.05]">Book a study room before someone else does.</h1>
        <p className="mt-5 max-w-prose text-muted">
          Browse rooms in the library and department blocks, pick a date and time, and get a clear answer straight away.
          Two bookings can never overlap in the same room.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/resources" className="btn">
            Browse study rooms
          </Link>
          <Link href="/dashboard" className="btn-quiet">
            See my bookings
          </Link>
        </div>
      </section>
      <section className="panel space-y-4" aria-label="Example of a room's day">
        <p className="font-display text-xl font-bold">How a room&apos;s day looks</p>
        <SlotBar slots={example} />
        <p className="text-muted">
          Yellow hours are taken: 9:00 to 10:30 and 2:00 to 4:00. Any time left grey is yours to book.
        </p>
      </section>
    </div>
  );
}
