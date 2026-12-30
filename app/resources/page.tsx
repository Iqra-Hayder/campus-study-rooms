// SSR: results depend on the ?q= and ?page= of each request, so nothing is cached.
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { ResourceCard } from "@/components/ResourceCard";
import { getResources } from "@/lib/api";
import { requestLogger } from "@/lib/logger";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Study rooms" };

type Props = { searchParams: Promise<{ q?: string; page?: string }> };

export default async function ResourcesPage({ searchParams }: Props) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);

  const requestHeaders = await headers();
  const { data, meta } = await getResources(
    { q, page, limit: 6 },
    { cache: "no-store", correlationId: requestHeaders.get("x-correlation-id") },
  );
  requestLogger(requestHeaders).info({ q, page, total: meta.total }, "study room list rendered");

  const href = (target: number) => `/resources?${new URLSearchParams({ ...(q && { q }), page: String(target) })}`;

  return (
    <>
      <h1>Study rooms</h1>
      <form action="/resources" className="mt-5 flex max-w-xl gap-2" role="search">
        <label htmlFor="q" className="sr-only">
          Search study rooms
        </label>
        <input
          key={q}
          id="q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search by name, building or equipment"
          className="field !mt-0"
        />
        <button type="submit" className="btn">
          Search
        </button>
      </form>

      <p className="mt-4 text-muted">
        {meta.total === 1 ? "1 room" : `${meta.total} rooms`}
        {q && ` matching “${q}”`}
      </p>

      {data.length === 0 ? (
        <p className="panel mt-4">
          No rooms here.{" "}
          <Link href="/resources" className="font-semibold text-pine underline">
            Show all rooms
          </Link>
        </p>
      ) : (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((resource) => (
            <li key={resource.id} className="grid">
              <ResourceCard resource={resource} />
            </li>
          ))}
        </ul>
      )}

      {meta.totalPages > 1 && (
        <nav aria-label="Pages" className="mt-8 flex items-center gap-4">
          {page > 1 && (
            <Link href={href(page - 1)} className="btn-quiet">
              Previous
            </Link>
          )}
          <span>
            Page {meta.page} of {meta.totalPages}
          </span>
          {page < meta.totalPages && (
            <Link href={href(page + 1)} className="btn-quiet">
              Next
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
