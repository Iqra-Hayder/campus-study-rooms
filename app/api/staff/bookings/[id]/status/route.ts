import { NextResponse, type NextRequest } from "next/server";
import { proxyAs } from "@/lib/proxy";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[\w-]+$/.test(id)) return NextResponse.json({ message: "Booking not found." }, { status: 404 });
  // proxyAs checks the staff role again here, independently of the middleware.
  return proxyAs(req, "staff", `/api/v1/bookings/${id}/status`, { method: "PATCH", body: await req.text() });
}
