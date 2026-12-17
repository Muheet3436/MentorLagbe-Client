"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { StatusBadge } from "@/components/TuitionCard";
import { Menu, X, Crown } from "lucide-react";
import { toast } from "sonner";

export function useAppUser(expectedRole) {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const [appUser, setAppUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Loading state: never redirect while the session is unresolved, and never
    // treat a stale/null client session store as "logged out". The backend
    // (/api/me with a fresh JWT) is the authority; a direct getSession() check
    // is the fallback before any redirect to /login.
    if (isPending) return;
    let cancelled = false;
    (async () => {
      const applyUser = (user) => {
        setAppUser(user);
        if (expectedRole && user.role !== expectedRole) {
          toast.error("You do not have access to this dashboard.");
          router.replace(user.role === "admin" ? "/dashboard/admin" : user.role === "tutor" ? "/dashboard/tutor" : "/dashboard/student");
        }
      };
      try {
        const data = await apiFetch("/api/me", { auth: true });
        if (!cancelled) applyUser(data.user);
      } catch (e) {
        const session = await authClient.getSession().catch(() => null);
        if (cancelled) return;
        if (session?.data?.user) {
          // Session is genuinely valid — the API call failed transiently
          // (e.g. token fetch). Retry once; do NOT bounce to /login.
          try {
            const data = await apiFetch("/api/me", { auth: true });
            if (!cancelled) applyUser(data.user);
          } catch {
            if (!cancelled) toast.error("Could not verify your session. Please refresh the page.");
          }
        } else {
          router.replace("/login");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [isPending, session?.user, expectedRole, router]);

  return { appUser, loading, sessionUser: session?.user };
}

export async function startCheckout(setBusy) {
  setBusy?.(true);
  try {
    const data = await apiFetch("/api/payments/create-checkout-session", { auth: true, method: "POST", body: {} });
    if (data.url) window.location.href = data.url;
    else throw new Error("Checkout session was not created.");
  } catch (e) {
    toast.error(e.message || "Could not start checkout.");
  } finally { setBusy?.(false); }
}

export function UpgradeCard({ appUser }) {
  const [busy, setBusy] = useState(false);
  if (!appUser || appUser.plan === "pro")
    return appUser?.plan === "pro" ? (
      <div className="rounded-2xl border border-[#D9A441]/40 bg-[#D9A441]/10 p-5">
        <p className="flex items-center gap-2 font-semibold"><Crown size={18} className="text-[#A97B1F]" /> You are on Pro</p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">All Pro limits are lifted for your account.</p>
      </div>
    ) : null;
  const isTutor = appUser.role === "tutor";
  return (
    <div className="rounded-2xl bg-[#073B35] p-5 text-white">
      <p className="flex items-center gap-2 font-semibold"><Crown size={18} className="text-[#D9A441]" /> Upgrade to Pro — {isTutor ? "$15/month" : "$10/month"}</p>
      <p className="mt-1 text-sm text-slate-300">
        {isTutor ? "Unlimited tuition posts instead of the free limit of 2." : "Unlimited saved tuitions instead of the free limit of 5."}
      </p>
      <button disabled={busy} onClick={() => startCheckout(setBusy)} className="mt-4 rounded-lg bg-[#D9A441] px-5 py-2.5 text-sm font-bold text-[#172B28] hover:bg-[#E3B655] disabled:opacity-60">
        {busy ? "Redirecting to Stripe…" : "Upgrade with Stripe"}
      </button>
    </div>
  );
}

const NAV = {
  student: [
    { label: "Overview", href: "/dashboard/student" },
    { label: "My Applications", href: "/dashboard/student/my-applications" },
    { label: "Saved Tuitions", href: "/dashboard/student/saved-tuitions" },
    { label: "Profile", href: "/dashboard/profile" },
  ],
  tutor: [
    { label: "Overview", href: "/dashboard/tutor" },
    { label: "Post Tuition", href: "/dashboard/tutor/post-tuition" },
    { label: "My Tuitions", href: "/dashboard/tutor/my-tuitions" },
    { label: "Applicants", href: "/dashboard/tutor/applicants" },
    { label: "Profile", href: "/dashboard/profile" },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin" },
    { label: "Users", href: "/dashboard/admin/users" },
    { label: "Tuitions", href: "/dashboard/admin/tuitions" },
    { label: "Transactions", href: "/dashboard/admin/transactions" },
    { label: "Profile", href: "/dashboard/profile" },
  ],
};

export default function DashboardShell({ expectedRole, title, children }) {
  const { appUser, loading } = useAppUser(expectedRole);
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const nav = NAV[appUser?.role || expectedRole] || NAV.student;

  const sidebar = (
    <div className="texture-grid flex h-full flex-col gap-1 bg-[#073B35] p-5 text-white">
      <div className="px-1 pb-5 pt-1">
        <p className="truncate font-serif text-lg font-semibold">{appUser?.name || "…"}</p>
        <p className="truncate text-xs text-slate-300/75">{appUser?.email}</p>
        <div className="mt-3 flex gap-2">
          <StatusBadge value={appUser?.role || "student"} />
          <StatusBadge value={appUser?.plan || "free"} />
        </div>
      </div>
      <nav className="space-y-1" aria-label="Dashboard">
        {nav.map((n) => (
          <Link key={n.href} href={n.href} onClick={() => setOpen(false)} aria-current={pathname === n.href ? "page" : undefined}
            className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${pathname === n.href ? "bg-[#D9A441] text-[#172B28] shadow-md" : "text-slate-200/85 hover:bg-white/10 hover:text-white"}`}>
            {n.label}
            {pathname === n.href && <span className="h-1.5 w-1.5 rounded-full bg-[#172B28]" aria-hidden="true" />}
          </Link>
        ))}
      </nav>
      <Link href="/tuitions" onClick={() => setOpen(false)} className="mt-auto rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-200/85 transition hover:bg-white/10 hover:text-white">Browse Tuitions</Link>
      <p className="px-3.5 pt-3 text-[0.68rem] font-semibold text-slate-400/70">MentorLagbe workspace</p>
    </div>
  );

  if (loading) return <div className="mx-auto max-w-7xl px-5 py-16"><div className="h-40 animate-pulse rounded-2xl bg-slate-200 dark:bg-white/10" /></div>;

  return (
    <div className="mx-auto flex max-w-7xl gap-6 px-4 py-8 lg:px-8">
      <aside className="sticky top-28 hidden h-[calc(100vh-9rem)] w-64 shrink-0 overflow-hidden rounded-[1.6rem] shadow-xl shadow-[#073B35]/20 lg:block xl:w-72">{sidebar}</aside>
      <div className="min-w-0 flex-1">
        <div className="mb-6 flex items-center gap-3 lg:hidden">
          <button onClick={() => setOpen(!open)} aria-label="Toggle dashboard menu" className="surface rounded-xl p-2.5 shadow-sm">{open ? <X size={18} /> : <Menu size={18} />}</button>
          <h1 className="font-serif text-2xl font-semibold">{title}</h1>
        </div>
        <h1 className="mb-7 hidden font-serif text-[2.1rem] leading-tight font-semibold lg:block">{title}</h1>
        {open && <div className="mb-6 overflow-hidden rounded-[1.4rem] shadow-lg lg:hidden">{sidebar}</div>}
        {children}
      </div>
    </div>
  );
}

export function StatCards({ stats }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="surface group rounded-[1.3rem] p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-muted">{s.label}</p>
              <p className="mt-2 font-serif text-[2.1rem] leading-none font-bold text-[#073B35] dark:text-white">{s.value}</p>
              {s.hint && <p className="mt-2 text-xs font-medium text-muted">{s.hint}</p>}
            </div>
            {s.icon && (
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#DDE9E2] text-[#073B35] transition group-hover:bg-[#D9A441] group-hover:text-[#172B28] dark:bg-white/10 dark:text-[#D9A441]">
                <s.icon size={20} />
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// Real-data distribution bar (values must come from API responses, never invented).
export function DistributionBar({ segments, total }) {
  if (!total) return <p className="text-sm text-muted">No data yet.</p>;
  return (
    <div>
      <div className="flex h-3.5 overflow-hidden rounded-full bg-[#DDE9E2] dark:bg-white/10" role="img" aria-label={segments.map((s) => `${s.label} ${s.value}`).join(", ")}>
        {segments.filter((s) => s.value > 0).map((s) => (
          <div key={s.label} style={{ width: `${(s.value / total) * 100}%` }} className={s.className} />
        ))}
      </div>
      <div className="mt-3.5 flex flex-wrap gap-x-5 gap-y-1.5">
        {segments.map((s) => (
          <span key={s.label} className="inline-flex items-center gap-1.5 text-xs font-bold text-muted">
            <span className={`h-2.5 w-2.5 rounded-full ${s.dot}`} aria-hidden="true" /> {s.label}: {s.value}
          </span>
        ))}
      </div>
    </div>
  );
}

export const inputCls = "w-full rounded-xl border border-[#073B35]/15 dark:border-white/15 bg-white dark:bg-white/5 px-4 py-3 text-sm font-medium outline-none focus:border-[#0B5146] dark:focus:border-[#D9A441] transition";
export const btnPrimary = "rounded-full bg-[#073B35] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#0B5146] hover:-translate-y-0.5 disabled:opacity-60";
export const btnGhost = "rounded-full surface px-5 py-2.5 text-sm font-bold shadow-sm transition hover:border-[#0B5146]/40 disabled:opacity-60";
