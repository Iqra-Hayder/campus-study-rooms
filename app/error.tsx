"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="py-10">
      <h1>This page could not load</h1>
      <p className="mt-3 text-muted">The booking service did not answer. Wait a moment, then try again.</p>
      <button onClick={reset} className="btn mt-6">
        Try again
      </button>
    </div>
  );
}
