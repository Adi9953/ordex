"use client"; // error boundaries must be client components

import { useEffect } from "react";

// Root error boundary. Route groups ((admin), (store), …) should add their
// own error.tsx once their surfaces have a design system.
// NOTE: not named `Error` — that would shadow the global Error constructor
// and break `error instanceof Error` inside this component.
export default function RouteError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    // Server-rendered errors are already logged by instrumentation.ts
    // (onRequestError); the digest shown below matches that log entry.
    console.error(error);
  }, [error]);

  const message = error instanceof Error ? error.message : String(error);
  const digest =
    typeof error === "object" && error !== null && "digest" in error
      ? String(error.digest)
      : null;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="max-w-md text-sm text-neutral-500">{message}</p>
      {digest && (
        <p className="font-mono text-xs text-neutral-400">Error ID: {digest}</p>
      )}
      <button
        type="button"
        onClick={() => retry()}
        className="mt-2 rounded-md border border-neutral-300 px-4 py-2 text-sm hover:bg-neutral-100"
      >
        Try again
      </button>
    </main>
  );
}
