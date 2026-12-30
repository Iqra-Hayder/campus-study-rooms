"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";

export function NavBar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();

  const link = (href: string, label: string) => (
    <Link
      href={href}
      aria-current={pathname === href ? "page" : undefined}
      className="border-b-2 border-transparent py-1 hover:border-white/50 aria-[current=page]:border-marker"
    >
      {label}
    </Link>
  );

  return (
    <header className="bg-ink text-white">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4">
        <Link href="/" className="mr-auto font-display text-xl font-bold">
          Campus Study Rooms
        </Link>
        {link("/resources", "Study rooms")}
        {session?.user.role !== "staff" && link("/dashboard", "My bookings")}
        {session?.user.role === "staff" && link("/staff", "Staff desk")}
        {status === "authenticated" ? (
          <button onClick={() => signOut({ callbackUrl: "/" })} className="cursor-pointer py-1 hover:underline">
            Log out {session.user.name}
          </button>
        ) : (
          link("/login", "Log in")
        )}
      </nav>
    </header>
  );
}
