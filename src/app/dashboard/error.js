"use client";

import Link from "next/link";

export default function DashboardError({ error, reset }) {
  return (
    <div className="mx-auto max-w-2xl px-5 py-24 text-center">
      <h1 className="font-serif text-3xl font-bold">Dashboard failed to load</h1>
      <p className="mt-3 text-slate-500 dark:text-slate-400">{error?.message || "Something went wrong while loading this dashboard."}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button onClick={() => reset()} className="rounded-lg bg-[#0e5941] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0b4634]">Try again</button>
        <Link href="/" className="rounded-lg border border-teal-950/15 dark:border-white/15 px-6 py-2.5 text-sm font-semibold hover:bg-teal-950/5 dark:hover:bg-white/10">Back to Home</Link>
      </div>
    </div>
  );
}
