'use client';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="max-w-6xl mx-auto px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="mt-2 text-slate-400">Please try again in a moment.</p>
      <button onClick={reset} className="mt-6 rounded-lg bg-white px-4 py-2 font-medium text-black">
        Try again
      </button>
    </main>
  );
}
