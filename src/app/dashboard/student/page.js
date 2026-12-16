"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell, { StatCards, UpgradeCard, DistributionBar, useAppUser } from "@/components/DashboardShell";
import { StatusBadge } from "@/components/TuitionCard";
import { apiFetch, formatDate } from "@/lib/api";
import { FileText, Clock, CheckCircle2, Bookmark } from "lucide-react";
import { toast } from "sonner";

export default function StudentDashboard() {
  const { appUser } = useAppUser("student");
  const [stats, setStats] = useState(null);
  const [apps, setApps] = useState([]);

  useEffect(() => {
    apiFetch("/api/student/stats", { auth: true }).then((d) => setStats(d.stats)).catch((e) => toast.error(e.message));
    apiFetch("/api/applications/mine", { auth: true }).then((d) => setApps(d.applications || [])).catch(() => {});
  }, []);

  const accepted = apps.filter((a) => a.status === "accepted").length;
  const pending = apps.filter((a) => a.status === "pending").length;
  const rejected = apps.filter((a) => a.status === "rejected").length;

  return (
    <DashboardShell expectedRole="student" title="Student Dashboard">
      <div className="space-y-6">
        <div className="relative overflow-hidden rounded-[1.6rem] bg-[#073B35] p-7 text-white shadow-lg sm:p-8">
          <div className="texture-dots absolute right-0 top-0 h-36 w-36 opacity-60" aria-hidden="true" />
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D9A441]">Welcome back{appUser?.name ? `, ${appUser.name.split(" ")[0]}` : ""}</p>
          <h2 className="mt-2.5 font-serif text-3xl font-semibold">Keep your learning moving.</h2>
          <p className="mt-2 max-w-lg text-sm text-slate-200/85">Track applications, save the batches you love, and pick up right where you left off.</p>
          <Link href="/tuitions" className="mt-6 inline-block rounded-full bg-[#D9A441] px-6 py-3 text-sm font-extrabold text-[#172B28] transition hover:bg-[#E3B655]">Find your next tuition</Link>
        </div>

        <StatCards stats={[
          { label: "Total Applied Tuitions", value: stats?.totalApplied ?? "—", icon: FileText },
          { label: "Accepted Applications", value: stats?.accepted ?? "—", icon: CheckCircle2 },
          { label: "Pending Applications", value: stats?.pending ?? "—", icon: Clock },
          { label: "Saved Tuitions", value: stats?.bookmarks ?? "—", icon: Bookmark, hint: stats?.plan === "pro" ? "Pro · unlimited" : "Free plan · up to 5" },
        ]} />

        <div className="grid gap-6 xl:grid-cols-2">
          <section className="surface rounded-[1.4rem] p-7 shadow-sm" aria-label="Application status distribution">
            <h3 className="font-serif text-xl font-semibold">Application status</h3>
            <p className="mt-1 text-sm text-muted">Live counts from your applications.</p>
            <div className="mt-6">
              <DistributionBar total={apps.length} segments={[
                { label: "Accepted", value: accepted, className: "bg-[#0B5146]", dot: "bg-[#0B5146]" },
                { label: "Pending", value: pending, className: "bg-[#D9A441]", dot: "bg-[#D9A441]" },
                { label: "Rejected", value: rejected, className: "bg-red-400", dot: "bg-red-400" },
              ]} />
            </div>
            <Link href="/dashboard/student/my-applications" className="mt-6 inline-block text-sm font-extrabold text-[#0B5146] dark:text-[#D9A441] hover:underline">View all applications</Link>
          </section>

          <section className="surface rounded-[1.4rem] p-7 shadow-sm" aria-label="Recent applications">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-semibold">Recent applications</h3>
              <Link href="/dashboard/student/my-applications" className="text-sm font-extrabold text-[#0B5146] dark:text-[#D9A441] hover:underline">See all</Link>
            </div>
            {apps.length ? (
              <ul className="mt-5 divide-y divide-[#073B35]/8 dark:divide-white/10">
                {apps.slice(0, 4).map((a) => (
                  <li key={a._id} className="flex items-center justify-between gap-3 py-3.5">
                    <div className="min-w-0">
                      <Link href={`/tuitions/${a.tuitionId}`} className="block truncate font-bold hover:text-[#0B5146] dark:hover:text-[#D9A441]">{a.tuitionTitle}</Link>
                      <p className="mt-0.5 text-xs font-medium text-muted">{a.subject} · {formatDate(a.appliedAt)}</p>
                    </div>
                    <StatusBadge value={a.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-sm text-muted">No applications yet. <Link href="/tuitions" className="font-bold text-[#0B5146] dark:text-[#D9A441] hover:underline">Browse tuitions</Link> to get started.</p>
            )}
          </section>
        </div>

        <UpgradeCard appUser={appUser} />
      </div>
    </DashboardShell>
  );
}
