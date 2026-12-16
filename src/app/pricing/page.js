"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { startCheckout } from "@/components/DashboardShell";
import { Check, Crown, Sparkles } from "lucide-react";
import { toast } from "sonner";

const PLANS = [
  {
    audience: "Student", name: "Free Student", price: "$0", period: "forever",
    features: ["Apply to approved tuitions", "Save up to 5 favourite tuitions", "Track application status", "Review tutors after acceptance"],
    cta: "Start free", role: "student", pro: false,
  },
  {
    audience: "Student", name: "Pro Student", price: "$10", period: "/month",
    features: ["Everything in Free Student", "Unlimited saved tuitions", "Priority visibility for tutors"],
    role: "student", pro: true,
  },
  {
    audience: "Tutor", name: "Free Tutor", price: "$0", period: "forever",
    features: ["Post up to 2 tuition batches", "Manage applicants", "Edit and close listings"],
    role: "tutor", pro: false,
  },
  {
    audience: "Tutor", name: "Pro Tutor", price: "$15", period: "/month",
    features: ["Everything in Free Tutor", "Unlimited tuition posts", "Grow as many batches as you teach"],
    role: "tutor", pro: true,
  },
];

export default function PricingPage() {
  const { data: session } = authClient.useSession();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [myPlan, setMyPlan] = useState(null);

  useEffect(() => {
    if (!session?.user) return;
    apiFetch("/api/me", { auth: true }).then((d) => setMyPlan(d.user.plan)).catch(() => {});
  }, [session?.user]);

  const myRole = session?.user?.role;

  function handleCta(plan) {
    if (!session?.user) { router.push(`/register?role=${plan.role}`); return; }
    if (!plan.pro) { router.push(plan.role === "tutor" ? "/dashboard/tutor" : "/dashboard/student"); return; }
    if (myRole !== plan.role) return toast.error(`This is the ${plan.role} plan. Your account role is ${myRole}.`);
    startCheckout(setBusy);
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20">
      <header className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#0B5146] dark:text-[#D9A441]">Pricing</p>
        <h1 className="mt-3 font-serif text-4xl font-semibold sm:text-5xl">Start free. Upgrade when it pays off.</h1>
        <p className="mt-4 text-lg text-muted">Pro subscriptions are billed monthly through Stripe and activate only after Stripe confirms payment on our server — never instantly on click.</p>
      </header>

      <div className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {PLANS.map((p) => {
          const isCurrent = session?.user && myRole === p.role && ((p.pro && myPlan === "pro") || (!p.pro && myPlan !== "pro"));
          return (
            <article key={p.name} className={`relative flex flex-col rounded-[1.6rem] p-8 transition hover:-translate-y-1 ${p.pro ? "bg-[#073B35] text-white shadow-2xl shadow-[#073B35]/25 dark:bg-[#0C2E29]" : "surface shadow-sm hover:shadow-lg"}`}>
              {p.pro && (
                <>
                  <div className="texture-dots absolute right-0 top-0 h-28 w-28 opacity-50" aria-hidden="true" />
                  <span className="absolute -top-3 left-7 inline-flex items-center gap-1 rounded-full bg-[#D9A441] px-3 py-1 text-[0.68rem] font-extrabold uppercase tracking-wide text-[#172B28] shadow"><Sparkles size={11} /> Most popular</span>
                </>
              )}
              <p className={`text-xs font-extrabold uppercase tracking-[0.16em] ${p.pro ? "text-[#D9A441]" : "text-[#0B5146] dark:text-[#D9A441]"}`}>{p.audience}</p>
              <h2 className="mt-2 flex items-center gap-2 font-serif text-2xl font-semibold">{p.name} {p.pro && <Crown size={19} className="text-[#D9A441]" />}</h2>
              {isCurrent && <p className={`mt-3 inline-flex w-fit rounded-full px-3 py-1 text-xs font-extrabold ${p.pro ? "bg-[#D9A441] text-[#172B28]" : "bg-[#DDE9E2] text-[#073B35] dark:bg-white/10 dark:text-white"}`}>Current plan{subWhere(p, myPlan)}</p>}
              <p className="mt-5">
                <span className="font-serif text-5xl font-bold">{p.price}</span>
                <span className={p.pro ? "text-slate-300/80" : "text-muted"}> {p.period}</span>
              </p>
              <ul className="mt-7 flex-1 space-y-3.5 text-sm font-medium">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2.5">
                    <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${p.pro ? "bg-[#D9A441]/20 text-[#D9A441]" : "bg-[#DDE9E2] text-[#073B35] dark:bg-white/10 dark:text-[#D9A441]"}`}><Check size={12} /></span>
                    <span className={p.pro ? "text-slate-100" : ""}>{f}</span>
                  </li>
                ))}
              </ul>
              <button disabled={busy} onClick={() => handleCta(p)} className={`mt-9 rounded-full py-3.5 text-sm font-extrabold transition disabled:opacity-60 ${p.pro ? "bg-[#D9A441] text-[#172B28] hover:bg-[#E3B655]" : "bg-[#073B35] text-white hover:bg-[#0B5146]"}`}>
                {!session?.user ? p.cta || "Get started" : isCurrent && p.pro ? "Pro active" : p.pro ? (myRole === p.role ? "Upgrade to Pro" : `For ${p.role}s`) : "Go to Dashboard"}
              </button>
            </article>
          );
        })}
      </div>
      <p className="mx-auto mt-10 max-w-xl text-center text-sm text-muted">Monthly recurring subscriptions via Stripe. Cancel anytime from your subscription settings — plan changes apply after Stripe verification.</p>
    </main>
  );
}

function subWhere(plan, myPlan) {
  return plan.pro && myPlan === "pro" ? " · Pro active" : !plan.pro && myPlan !== "pro" ? " · Free" : "";
}
