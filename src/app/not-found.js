import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-24 text-center">
      <p className="font-serif text-7xl font-bold text-[#0e5941] dark:text-[#e8a020]">404</p>
      <h1 className="mt-4 font-serif text-3xl font-semibold">This page could not be found</h1>
      <p className="mt-3 text-slate-500 dark:text-slate-400">The page you are looking for may have moved, or the tuition listing is no longer available.</p>
      <Link href="/" className="mt-8 inline-block rounded-lg bg-[#0e5941] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0b4634]">Back to Home</Link>
    </div>
  );
}
