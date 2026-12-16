"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { startCheckout } from "@/components/DashboardShell";
import { Check, Crown } from "lucide-react";
import { toast } from "sonner";

const PLANS = [
  {
    audience: "Student", name: "Free", price: "$0", period: "forever",
    features: ["Apply to approved tuitions", "Save up to 5 favourite tuitions", "Track application status", "Review tutors after acceptance"],
    cta: "Start free", role: "student", pro: false,
  },
  {
    audience: "Student", name: "Pro Student", price: "$10", period: "/month",
    features: ["Everything in Free", "Unlimited saved tuitions", "Priority visibility for tutors"], role: "student", pro: true,
  },
  {
    audience: "Tutor", name: "Free", price: "$0", period: "forever",
    features: ["Post up to 2 tuition batches", "Manage applicants", "Edit and close listings"], role: "tutor", pro: false,
  },
  {
    audience: "Tutor", name: "Pro Tutor", price: "$15", period: "/month",
    features: ["Everything in Free", "Unlimited tuition posts", "Grow as many batches as you teach"], role: "tutor", pro: true,
  },
];

export default function PricingPage() {
  const { data: session } = authClient.useSession();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const myRole = session?.user?.role;

  function handleCta(plan) {
    if (!session?.user) { router.push(`/register?role=${plan.role}`); return; }
    if (!plan.pro) { router.push(plan.role === "tutor" ? "/dashboard/tutor" : "/dashboard/student"); return; }
    if (myRole !== plan.role) return toast.error(`This is the ${plan.role} plan. Your account role is ${myRole}.`);
    startCheckout(setBusy);
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
      <h1 className="font-serif text-4xl font-bold">Pricing</h1>
      <p className="mt-3 max-w-2xl text-slate-500 dark:text-slate-400">Pro subscriptions are billed monthly through Stripe. Your plan activates only after Stripe confirms payment on our server.</p>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {PLANS.map((p) => (
          <div key={p.name + p.role} className={`flex flex-col rounded-2xl border p-7 ${p.pro ? "border-[#e8a020]/60 bg-[#0b2c2c] text-white" : "border-teal-950/10 dark:border-white/10 bg-white dark:bg-[#0e2226]"}`}>
            <p className={`text-xs font-semibold ${p.pro ? "text-[#e8a020]" : "text-[#0e5941] dark:text-[#e8a020]"}`}>{p.audience}</p>
            <h2 className="mt-1 flex items-center gap-2 font-serif text-2xl font-semibold">{p.name} {p.pro && <Crown size={18} className="text-[#e8a020]" />}</h2>
            <p className="mt-4"><span className="font-serif text-4xl font-bold">{p.price}</span> <span className={p.pro ? "text-slate-400" : "text-slate-500"}>{p.period}</span></p>
            <ul className="mt-6 flex-1 space-y-3 text-sm">
              {p.features.map((f) => <li key={f} className="flex gap-2"><Check size={16} className={p.pro ? "text-[#e8a020] shrink-0 mt-0.5" : "text-[#0e5941] dark:text-[#e8a020] shrink-0 mt-0.5"} />{f}</li>)}
            </ul>
            <button disabled={busy} onClick={() => handleCta(p)} className={`mt-7 rounded-lg py-2.5 text-sm font-semibold disabled:opacity-60 ${p.pro ? "bg-[#e8a020] text-[#12272a] hover:bg-[#f3b93e]" : "bg-[#0e5941] text-white hover:bg-[#0b4634]"}`}>
              {!session?.user ? p.cta : p.pro ? (myRole === p.role ? "Upgrade to Pro" : `For ${p.role}s`) : "Go to Dashboard"}
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}
