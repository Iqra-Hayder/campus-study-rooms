import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-10">
      <h1>Page not found</h1>
      <p className="mt-3 text-muted">There is nothing at this address.</p>
      <Link href="/" className="btn mt-6">
        Go to the home page
      </Link>
    </div>
  );
}
