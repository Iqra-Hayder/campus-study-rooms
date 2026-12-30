import type { NextAuthOptions } from "next-auth";
import { getToken } from "next-auth/jwt";
import CredentialsProvider from "next-auth/providers/credentials";
import { cookies, headers } from "next/headers";
import { apiFetch } from "@/lib/api";
import { logger } from "@/lib/logger";
import type { Role } from "@/lib/types";

export const authOptions: NextAuthOptions = {
  // Same lifetime as the API's access token.
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      credentials: { username: {}, password: { type: "password" } },
      async authorize(credentials, req) {
        const correlationId = req.headers?.["x-correlation-id"];
        const log = logger.child({ correlationId });
        const res = await apiFetch("/api/v1/auth/login", {
          method: "POST",
          correlationId,
          body: JSON.stringify({ username: credentials?.username, password: credentials?.password }),
        });
        log.info({ username: credentials?.username, status: res.status }, "login attempt");
        if (!res.ok) return null;
        const { accessToken, user } = await res.json();
        return {
          id: String(user.id ?? user.username ?? credentials?.username),
          name: user.name ?? user.username ?? credentials?.username,
          role: user.role as Role,
          accessToken,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.accessToken = user.accessToken;
      }
      return token;
    },
    // The access token stays in the encrypted cookie; the browser only learns the role.
    session({ session, token }) {
      session.user.role = token.role;
      return session;
    },
  },
};

/** The decoded session token, including the API access token. Server only. */
export async function getServerToken() {
  const [headerList, cookieStore] = await Promise.all([headers(), cookies()]);
  const req = {
    headers: Object.fromEntries(headerList),
    cookies: Object.fromEntries(cookieStore.getAll().map((c) => [c.name, c.value])),
  };
  return getToken({ req: req as unknown as Parameters<typeof getToken>[0]["req"] });
}
