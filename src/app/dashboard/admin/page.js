"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell, { StatCards, DistributionBar } from "@/components/DashboardShell";
import { apiFetch, formatMoney } from "@/lib/api";
import { Users, GraduationCap, BookOpen, Clock, BadgeCheck, Banknote, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  useEffect(() => { apiFetch("/api/admin/stats", { auth: true }).then((d) => setStats(d.stats)).catch((e) => toast.error(e.message)); }, []);

  const admins = stats ? Math.max(0, stats.totalUsers - stats.students - stats.tutors) : 0;

  return (
    <DashboardShell expectedRole="admin" title="Admin Dashboard">
      <div className="space-y-6">
        <div className="relative overflow-hidden rounded-[1.6rem] bg-[#073B35] p-7 text-white shadow-lg sm:p-8">
          <div className="texture-dots absolute right-0 top-0 h-36 w-36 opacity-60" aria-hidden="true" />
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D9A441]">Platform control</p>
          <h2 className="mt-2.5 font-serif text-3xl font-semibold">MentorLagbe at a glance.</h2>
          <p className="mt-2 max-w-lg text-sm text-slate-200/85">
            {stats?.pendingTuitions > 0
              ? `${stats.pendingTuitions} tuition${stats.pendingTuitions === 1 ? " is" : "s are"} waiting for your review.`
              : "The approval queue is clear. Everything submitted has been reviewed."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/dashboard/admin/tuitions" className="inline-flex items-center gap-2 rounded-full bg-[#D9A441] px-6 py-3 text-sm font-extrabold text-[#172B28] transition hover:bg-[#E3B655]">Review queue <ArrowRight size={15} /></Link>
            <Link href="/dashboard/admin/users" className="rounded-full border border-white/30 px-6 py-3 text-sm font-bold transition hover:bg-white/10">Manage users</Link>
          </div>
        </div>

        <StatCards stats={[
          { label: "Total Users", value: stats?.totalUsers ?? "—", icon: Users },
          { label: "Students", value: stats?.students ?? "—", icon: GraduationCap },
          { label: "Tutors", value: stats?.tutors ?? "—", icon: BookOpen },
          { label: "Pending Tuitions", value: stats?.pendingTuitions ?? "—", icon: Clock },
          { label: "Approved Tuitions", value: stats?.approvedTuitions ?? "—", icon: BadgeCheck },
          { label: "Verified Stripe Revenue", value: stats ? formatMoney(stats.revenue) : "—", icon: Banknote, hint: "From paid payment records" },
        ]} />

        <div className="grid gap-6 xl:grid-cols-2">
          <section className="surface rounded-[1.4rem] p-7 shadow-sm" aria-label="User distribution">
            <h3 className="font-serif text-xl font-semibold">Users by role</h3>
            <p className="mt-1 text-sm text-muted">Registered accounts per role.</p>
            <div className="mt-6">
              <DistributionBar total={stats?.totalUsers || 0} segments={[
                { label: "Students", value: stats?.students || 0, className: "bg-[#0B5146]", dot: "bg-[#0B5146]" },
                { label: "Tutors", value: stats?.tutors || 0, className: "bg-[#D9A441]", dot: "bg-[#D9A441]" },
                { label: "Admins", value: admins, className: "bg-[#172B28] dark:bg-slate-300", dot: "bg-[#172B28] dark:bg-slate-300" },
              ]} />
            </div>
          </section>
          <section className="surface rounded-[1.4rem] p-7 shadow-sm" aria-label="Tuition approval status">
            <h3 className="font-serif text-xl font-semibold">Tuition approvals</h3>
            <p className="mt-1 text-sm text-muted">Approved versus awaiting review.</p>
            <div className="mt-6">
              <DistributionBar total={(stats?.approvedTuitions || 0) + (stats?.pendingTuitions || 0)} segments={[
                { label: "Approved", value: stats?.approvedTuitions || 0, className: "bg-[#0B5146]", dot: "bg-[#0B5146]" },
                { label: "Pending", value: stats?.pendingTuitions || 0, className: "bg-[#D9A441]", dot: "bg-[#D9A441]" },
              ]} />
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/dashboard/admin/tuitions" className="text-sm font-extrabold text-[#0B5146] dark:text-[#D9A441] hover:underline">Open tuition review</Link>
              <span className="text-muted" aria-hidden="true">·</span>
              <Link href="/dashboard/admin/transactions" className="text-sm font-extrabold text-[#0B5146] dark:text-[#D9A441] hover:underline">View transactions</Link>
            </div>
          </section>
        </div>
      </div>
    </DashboardShell>
  );
}
