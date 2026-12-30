import { NextResponse, type NextRequest } from "next/server";
import { apiFetch } from "@/lib/api";
import { requestLogger } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const log = requestLogger(req.headers);
  let api: "up" | "down" = "down";
  try {
    const res = await apiFetch("/api/v1/resources?limit=1", {
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
      correlationId: req.headers.get("x-correlation-id"),
    });
    if (res.ok) api = "up";
  } catch (error) {
    log.error({ err: error }, "booking api check failed");
  }

  const healthy = api === "up";
  log.info({ api }, "health check completed");
  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      dependencies: { api },
    },
    { status: healthy ? 200 : 503, headers: { "cache-control": "no-store" } },
  );
}
