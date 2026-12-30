import Link from "next/link";

export default function RoomNotFound() {
  return (
    <div className="py-10">
      <h1>That study room does not exist</h1>
      <p className="mt-3 max-w-prose text-muted">
        The room code in the address does not match any room. It may have been removed or typed wrongly.
      </p>
      <Link href="/resources" className="btn mt-6">
        See all study rooms
      </Link>
    </div>
  );
}
