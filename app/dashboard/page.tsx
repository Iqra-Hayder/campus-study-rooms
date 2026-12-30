// SSR: private per-user page. The booking list itself is a Client Component.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { Dashboard } from "@/components/Dashboard";
import { getResources } from "@/lib/api";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "My bookings" };

type Props = { searchParams: Promise<{ room?: string }> };

export default async function DashboardPage({ searchParams }: Props) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login?callbackUrl=/dashboard");

  if (session.user.role !== "student") {
    return (
      <>
        <h1>My bookings</h1>
        <p className="mt-3 text-muted">Only students book rooms. Staff manage bookings from the staff desk.</p>
        <Link href="/staff" className="btn mt-6">
          Open the staff desk
        </Link>
      </>
    );
  }

  const { room } = await searchParams;
  const rooms = await getResources({ limit: 50 }, { cache: "no-store" }).then(
    (result) => result.data.map(({ id, name, available }) => ({ id, name, available })),
    () => [],
  );

  return (
    <>
      <h1>My bookings</h1>
      <Dashboard rooms={rooms} defaultRoomId={room} />
    </>
  );
}
