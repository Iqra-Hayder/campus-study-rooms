import type { NextRequest } from "next/server";
import { proxyAs } from "@/lib/proxy";

export const GET = (req: NextRequest) => proxyAs(req, "student", "/api/v1/bookings/mine");

export async function POST(req: NextRequest) {
  return proxyAs(req, "student", "/api/v1/bookings", { method: "POST", body: await req.text() });
}
