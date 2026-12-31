import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="max-w-6xl mx-auto px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-slate-400">
        This page or listing doesn&apos;t exist, or it has been removed.
      </p>
      <Link href="/search" className="inline-block mt-6 rounded-lg bg-white px-4 py-2 font-medium text-black">
        Browse listings
      </Link>
    </main>
  );
}
