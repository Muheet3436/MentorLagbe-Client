"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";

function SuccessInner() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [state, setState] = useState("verifying");
  const [role, setRole] = useState(null);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    (async () => {
      if (!sessionId) { setState("failed"); return; }
      try {
        const data = await apiFetch("/api/payments/verify-session", { auth: true, method: "POST", body: { sessionId } });
        setRole(data.payment?.userRole);
        setState("done");
        toast.success("Pro plan activated.");
      } catch (e) {
        setState("failed");
        toast.error(e.message || "Payment verification failed.");
      }
    })();
  }, [sessionId]);

  const dash = role === "tutor" ? "/dashboard/tutor" : "/dashboard/student";
  return (
    <main className="mx-auto max-w-xl px-5 py-24 text-center">
      {state === "verifying" ? (
        <>
          <Loader2 className="mx-auto animate-spin text-[#0e5941] dark:text-[#e8a020]" size={40} />
          <h1 className="mt-4 font-serif text-3xl font-bold">Verifying your payment…</h1>
          <p className="mt-2 text-sm text-slate-500">Confirming with Stripe before activating Pro on your account.</p>
        </>
      ) : state === "done" ? (
        <>
          <CheckCircle2 className="mx-auto text-emerald-600" size={48} />
          <h1 className="mt-4 font-serif text-3xl font-bold">Pro activated</h1>
          <p className="mt-2 text-sm text-slate-500">Your unlimited limits are now active. The payment is recorded in your account history.</p>
          <Link href={dash} className="mt-7 inline-block rounded-lg bg-[#0e5941] px-6 py-2.5 text-sm font-semibold text-white">Go to Dashboard</Link>
        </>
      ) : (
        <>
          <h1 className="font-serif text-3xl font-bold">Payment could not be verified</h1>
          <p className="mt-2 text-sm text-slate-500">If Stripe charged you, your Pro plan will still activate from the payment webhook. Otherwise, please try upgrading again.</p>
          <Link href="/pricing" className="mt-7 inline-block rounded-lg bg-[#0e5941] px-6 py-2.5 text-sm font-semibold text-white">Back to Pricing</Link>
        </>
      )}
    </main>
  );
}

export default function PaymentSuccessPage() {
  return <Suspense fallback={<div className="py-24 text-center text-sm text-slate-500">Loading…</div>}><SuccessInner /></Suspense>;
}
