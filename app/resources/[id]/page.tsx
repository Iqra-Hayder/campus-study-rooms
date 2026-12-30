// ISR: room details change rarely, so pages are cached and rebuilt at most once a minute.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Availability, DoorPlate } from "@/components/ResourceCard";
import { getResource, getResources } from "@/lib/api";

export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  try {
    const { data } = await getResources({ limit: 50 }, { next: { revalidate } });
    return data.map(({ id }) => ({ id }));
  } catch {
    return []; // API not reachable during the build: render each page on first visit.
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const room = await getResource((await params).id, { next: { revalidate } });
  return { title: room?.name ?? "Room not found" };
}

export default async function RoomPage({ params }: Props) {
  const room = await getResource((await params).id, { next: { revalidate } });
  if (!room) notFound();

  return (
    <article className="max-w-2xl">
      <Link href="/resources" className="font-semibold text-pine underline">
        All study rooms
      </Link>
      <div className="mt-6">
        <DoorPlate id={room.id} />
      </div>
      <h1 className="mt-3">{room.name}</h1>
      <div className="mt-2">
        <Availability available={room.available} />
      </div>
      <p className="mt-4">{room.description}</p>
      <dl className="panel mt-6 grid grid-cols-[auto_1fr] gap-x-8 gap-y-2">
        <dt className="text-muted">Building</dt>
        <dd>{room.building}</dd>
        <dt className="text-muted">Floor</dt>
        <dd>{room.floor}</dd>
        <dt className="text-muted">Seats</dt>
        <dd>{room.capacity}</dd>
        <dt className="text-muted">Equipment</dt>
        <dd>{room.features.join(", ")}</dd>
      </dl>
      {room.available && (
        <Link href={`/dashboard?room=${room.id}`} className="btn mt-6">
          Book this room
        </Link>
      )}
    </article>
  );
}
