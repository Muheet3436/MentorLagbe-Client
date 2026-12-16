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
    if (isPending) return;
    if (!session?.user) { router.replace("/login"); return; }
    (async () => {
      try {
        const data = await apiFetch("/api/me", { auth: true });
        setAppUser(data.user);
        if (expectedRole && data.user.role !== expectedRole) {
          toast.error("You do not have access to this dashboard.");
          router.replace(data.user.role === "admin" ? "/dashboard/admin" : data.user.role === "tutor" ? "/dashboard/tutor" : "/dashboard/student");
        }
      } catch (e) {
        toast.error(e.message || "Failed to load your profile.");
        if (/token|login/i.test(e.message)) router.replace("/login");
      } finally { setLoading(false); }
    })();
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
      <div className="rounded-2xl border border-[#e8a020]/40 bg-[#e8a020]/10 p-5">
        <p className="flex items-center gap-2 font-semibold"><Crown size={18} className="text-[#b97e0a]" /> You are on Pro</p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">All Pro limits are lifted for your account.</p>
      </div>
    ) : null;
  const isTutor = appUser.role === "tutor";
  return (
    <div className="rounded-2xl bg-[#0b2c2c] p-5 text-white">
      <p className="flex items-center gap-2 font-semibold"><Crown size={18} className="text-[#e8a020]" /> Upgrade to Pro — {isTutor ? "$15/month" : "$10/month"}</p>
      <p className="mt-1 text-sm text-slate-300">
        {isTutor ? "Unlimited tuition posts instead of the free limit of 2." : "Unlimited saved tuitions instead of the free limit of 5."}
      </p>
      <button disabled={busy} onClick={() => startCheckout(setBusy)} className="mt-4 rounded-lg bg-[#e8a020] px-5 py-2.5 text-sm font-bold text-[#12272a] hover:bg-[#f3b93e] disabled:opacity-60">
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
    <div className="flex h-full flex-col gap-1 p-4">
      <div className="px-2 pb-4 pt-1">
        <p className="truncate font-semibold">{appUser?.name || "…"}</p>
        <p className="truncate text-xs text-slate-500">{appUser?.email}</p>
        <div className="mt-2 flex gap-2">
          <StatusBadge value={appUser?.role || "student"} />
          <StatusBadge value={appUser?.plan || "free"} />
        </div>
      </div>
      {nav.map((n) => (
        <Link key={n.href} href={n.href} onClick={() => setOpen(false)}
          className={`rounded-lg px-3 py-2.5 text-sm font-medium ${pathname === n.href ? "bg-[#0e5941] text-white" : "hover:bg-teal-950/5 dark:hover:bg-white/10"}`}>
          {n.label}
        </Link>
      ))}
      <Link href="/tuitions" className="mt-auto rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-teal-950/5 dark:hover:bg-white/10">Browse Tuitions</Link>
    </div>
  );

  if (loading) return <div className="mx-auto max-w-7xl px-5 py-16"><div className="h-40 animate-pulse rounded-2xl bg-slate-200 dark:bg-white/10" /></div>;

  return (
    <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 lg:px-8">
      <aside className="sticky top-24 hidden h-[calc(100vh-8rem)] w-64 shrink-0 rounded-2xl border border-teal-950/10 dark:border-white/10 bg-white dark:bg-[#0e2226] lg:block">{sidebar}</aside>
      <div className="min-w-0 flex-1">
        <div className="mb-5 flex items-center gap-3 lg:hidden">
          <button onClick={() => setOpen(!open)} aria-label="Toggle dashboard menu" className="rounded-lg border border-teal-950/15 dark:border-white/15 p-2">{open ? <X size={18} /> : <Menu size={18} />}</button>
          <h1 className="font-serif text-2xl font-semibold">{title}</h1>
        </div>
        <h1 className="mb-5 hidden font-serif text-3xl font-semibold lg:block">{title}</h1>
        {open && <div className="mb-5 rounded-2xl border border-teal-950/10 dark:border-white/10 bg-white dark:bg-[#0e2226] lg:hidden">{sidebar}</div>}
        {children}
      </div>
    </div>
  );
}

export function StatCards({ stats }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="rounded-2xl border border-teal-950/10 dark:border-white/10 bg-white dark:bg-[#0e2226] p-5">
          <p className="text-sm text-slate-500 dark:text-slate-400">{s.label}</p>
          <p className="mt-1 font-serif text-3xl font-bold">{s.value}</p>
        </div>
      ))}
    </div>
  );
}

export const inputCls = "w-full rounded-lg border border-teal-950/15 dark:border-white/15 bg-white dark:bg-white/5 px-3.5 py-2.5 text-sm outline-none focus:border-[#0e5941] dark:focus:border-[#e8a020]";
export const btnPrimary = "rounded-lg bg-[#0e5941] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0b4634] disabled:opacity-60";
export const btnGhost = "rounded-lg border border-teal-950/15 dark:border-white/15 px-4 py-2 text-sm font-semibold hover:bg-teal-950/5 dark:hover:bg-white/10 disabled:opacity-60";
