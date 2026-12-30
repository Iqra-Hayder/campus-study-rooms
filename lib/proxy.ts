// Shared by the route handlers: check the session role, then call the booking API.
import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { apiFetch } from "@/lib/api";
import { requestLogger } from "@/lib/logger";
import type { Role } from "@/lib/types";

export async function proxyAs(req: NextRequest, role: Role, path: string, init: RequestInit = {}) {
  const log = requestLogger(req.headers);
  const token = await getToken({ req });

  if (!token) {
    log.warn({ path }, "rejected: not logged in");
    return NextResponse.json({ message: "Log in to continue." }, { status: 401 });
  }
  if (token.role !== role) {
    log.warn({ path, role: token.role }, "rejected: wrong role");
    return NextResponse.json({ message: `Only ${role} accounts can do this.` }, { status: 403 });
  }

  try {
    const res = await apiFetch(path, {
      ...init,
      cache: "no-store",
      token: token.accessToken,
      correlationId: req.headers.get("x-correlation-id"),
    });
    const body = await res.json();
    log.info({ path, method: init.method ?? "GET", status: res.status }, "booking api responded");
    return NextResponse.json(body, { status: res.status });
  } catch (error) {
    log.error({ path, err: error }, "booking api unreachable");
    return NextResponse.json({ message: "The booking service is not reachable. Try again shortly." }, { status: 502 });
  }
}
