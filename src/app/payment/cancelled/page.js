import Link from "next/link";

export default function PaymentCancelledPage() {
  return (
    <main className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="font-serif text-3xl font-bold">Checkout cancelled</h1>
      <p className="mt-2 text-sm text-slate-500">No payment was taken and your plan is unchanged. You can upgrade anytime from pricing.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/pricing" className="rounded-lg bg-[#0B5146] px-6 py-2.5 text-sm font-semibold text-white">Back to Pricing</Link>
        <Link href="/" className="rounded-lg border border-teal-950/15 dark:border-white/15 px-6 py-2.5 text-sm font-semibold">Back to Home</Link>
      </div>
    </main>
  );
}
