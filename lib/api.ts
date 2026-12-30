// Server-side helpers for the booking API. API_BASE_URL never reaches the browser.
import type { PageMeta, Resource } from "@/lib/types";

const baseUrl = () => (process.env.API_BASE_URL ?? "http://localhost:4000").replace(/\/+$/, "");

type ApiInit = RequestInit & { token?: string; correlationId?: string | null };

export function apiFetch(path: string, { token, correlationId, headers, ...init }: ApiInit = {}) {
  return fetch(`${baseUrl()}${path}`, {
    signal: AbortSignal.timeout(8000),
    ...init,
    headers: {
      "content-type": "application/json",
      ...(token && { authorization: `Bearer ${token}` }),
      ...(correlationId && { "x-correlation-id": correlationId }),
      ...headers,
    },
  });
}

export async function getResources(
  { page = 1, limit = 6, q = "" }: { page?: number; limit?: number; q?: string },
  init?: ApiInit,
): Promise<{ data: Resource[]; meta: PageMeta }> {
  const query = new URLSearchParams({ page: String(page), limit: String(limit), q });
  const res = await apiFetch(`/api/v1/resources?${query}`, init);
  if (!res.ok) throw new Error(`Booking API answered ${res.status}`);
  return res.json();
}

/** Returns null only when the room does not exist. Other failures throw. */
export async function getResource(id: string, init?: ApiInit): Promise<Resource | null> {
  if (!/^[\w-]+$/.test(id)) return null;
  const res = await apiFetch(`/api/v1/resources/${id}`, init);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Booking API answered ${res.status}`);
  const body = await res.json();
  return body.data ?? body;
}
