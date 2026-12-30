import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { logger } from "@/lib/logger";

export async function middleware(req: NextRequest) {
  // Reuse the caller's correlation id if it is sane, otherwise make one.
  const incoming = req.headers.get("x-correlation-id");
  const correlationId = incoming && /^[\w.:-]{1,100}$/.test(incoming) ? incoming : crypto.randomUUID();

  const { pathname, search } = req.nextUrl;
  const log = logger.child({ correlationId });
  log.info({ method: req.method, path: pathname }, "request received");

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-correlation-id", correlationId);
  let response = NextResponse.next({ request: { headers: requestHeaders } });

  const isStaffArea = pathname === "/staff" || pathname.startsWith("/staff/");
  if (isStaffArea || pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    const token = await getToken({ req });
    if (!token) {
      const login = new URL("/login", req.url);
      login.searchParams.set("callbackUrl", pathname + search);
      log.info({ path: pathname }, "redirected to login");
      response = NextResponse.redirect(login);
    } else if (isStaffArea && token.role !== "staff") {
      log.warn({ path: pathname, role: token.role }, "redirected: staff only");
      response = NextResponse.redirect(new URL("/dashboard", req.url));
    }
  }

  response.headers.set("x-correlation-id", correlationId);
  return response;
}

export const config = {
  // pino needs Node, not the Edge runtime.
  runtime: "nodejs",
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
