import Link from "next/link";
import type { Resource } from "@/lib/types";

export function Availability({ available }: { available: boolean }) {
  return (
    <p className={`flex items-center gap-2 font-semibold ${available ? "text-pine" : "text-brick"}`}>
      <span aria-hidden="true" className={`size-2.5 rounded-full ${available ? "bg-pine" : "bg-brick"}`} />
      {available ? "Available to book" : "Closed for booking"}
    </p>
  );
}

export function DoorPlate({ id }: { id: string }) {
  return (
    <span className="inline-block rounded-sm bg-ink px-2.5 py-1 font-display text-sm font-bold text-white">
      {id.toUpperCase()}
    </span>
  );
}

export function ResourceCard({ resource }: { resource: Resource }) {
  return (
    <article className="panel relative flex flex-col gap-2 hover:border-ink">
      <div>
        <DoorPlate id={resource.id} />
      </div>
      <h2 className="text-xl">
        {/* The stretched link makes the whole card clickable. */}
        <Link href={`/resources/${resource.id}`} className="after:absolute after:inset-0">
          {resource.name}
        </Link>
      </h2>
      <p className="text-muted">
        {resource.building}, floor {resource.floor}. Seats {resource.capacity}.
      </p>
      <Availability available={resource.available} />
    </article>
  );
}
