import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="text-2xl font-semibold">404 — Page not found</h1>
      <p className="text-sm text-neutral-500">
        The page you&apos;re looking for doesn&apos;t exist.
      </p>
      <Link href="/" className="mt-1 text-sm underline">
        Go home
      </Link>
    </main>
  );
}
