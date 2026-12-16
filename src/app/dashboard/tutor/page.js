"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell, { StatCards, UpgradeCard, DistributionBar, useAppUser } from "@/components/DashboardShell";
import { StatusBadge } from "@/components/TuitionCard";
import { apiFetch, formatDate } from "@/lib/api";
import { BookOpen, BadgeCheck, Users, PlusCircle, ListChecks, UserCheck, Crown } from "lucide-react";
import { toast } from "sonner";

export default function TutorDashboard() {
  const { appUser } = useAppUser("tutor");
  const [stats, setStats] = useState(null);
  const [mine, setMine] = useState([]);
  const [apps, setApps] = useState([]);

  useEffect(() => {
    apiFetch("/api/tutor/stats", { auth: true }).then((d) => setStats(d.stats)).catch((e) => toast.error(e.message));
    apiFetch("/api/tuitions/mine", { auth: true }).then((d) => setMine(d.tuitions || [])).catch(() => {});
    apiFetch("/api/applications/tutor", { auth: true }).then((d) => setApps(d.applications || [])).catch(() => {});
  }, []);

  const approved = mine.filter((t) => t.approvalStatus === "approved").length;
  const pending = mine.filter((t) => t.approvalStatus === "pending").length;
  const rejected = mine.filter((t) => t.approvalStatus === "rejected").length;
  const acceptedApps = apps.filter((a) => a.status === "accepted").length;
  const pendingApps = apps.filter((a) => a.status === "pending").length;

  const actions = [
    { label: "Post New Tuition", desc: "Create a batch and submit it for approval", href: "/dashboard/tutor/post-tuition", Icon: PlusCircle, primary: true },
    { label: "Manage Tuitions", desc: "Edit, close or delete your listings", href: "/dashboard/tutor/my-tuitions", Icon: ListChecks, primary: false },
    { label: "View Applicants", desc: "Accept or reject student applications", href: "/dashboard/tutor/applicants", Icon: UserCheck, primary: false },
  ];

  return (
    <DashboardShell expectedRole="tutor" title="Tutor Dashboard">
      <div className="space-y-6">
        <div className="relative overflow-hidden rounded-[1.6rem] bg-[#073B35] p-7 text-white shadow-lg sm:p-8">
          <div className="texture-dots absolute right-0 top-0 h-36 w-36 opacity-60" aria-hidden="true" />
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D9A441]">Welcome back{appUser?.name ? `, ${appUser.name.split(" ")[0]}` : ""}</p>
          <h2 className="mt-2.5 font-serif text-3xl font-semibold">Your batches, your students.</h2>
          <p className="mt-2 max-w-lg text-sm text-slate-200/85">
            {pendingApps > 0 ? `You have ${pendingApps} application${pendingApps === 1 ? "" : "s"} waiting for review.` : "No applications are waiting right now — new ones will appear here."}
          </p>
          <Link href="/dashboard/tutor/post-tuition" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#D9A441] px-6 py-3 text-sm font-extrabold text-[#172B28] transition hover:bg-[#E3B655]"><PlusCircle size={16} /> Post New Tuition</Link>
        </div>

        <StatCards stats={[
          { label: "Total Tuitions Posted", value: stats?.totalPosted ?? "—", icon: BookOpen },
          { label: "Active & Approved", value: stats?.activeApproved ?? "—", icon: BadgeCheck },
          { label: "Total Applicants", value: stats?.totalApplicants ?? "—", icon: Users },
          { label: "Current Plan", value: stats?.plan === "pro" ? "Pro" : "Free", icon: Crown, hint: stats?.plan === "pro" ? "Unlimited posts" : "Up to 2 posts" },
        ]} />

        <section aria-label="Quick actions">
          <h3 className="font-serif text-xl font-semibold">Quick actions</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {actions.map(({ label, desc, href, Icon, primary }) => (
              <Link key={label} href={href} className={`group rounded-[1.3rem] p-6 transition hover:-translate-y-1 ${primary ? "bg-[#D9A441] text-[#172B28] shadow-lg shadow-[#D9A441]/25 hover:shadow-xl" : "surface shadow-sm hover:shadow-md"}`}>
                <Icon size={24} className={primary ? "" : "text-[#0B5146] dark:text-[#D9A441]"} />
                <p className="mt-3.5 font-extrabold">{label}</p>
                <p className={`mt-1 text-sm ${primary ? "text-[#172B28]/75" : "text-muted"}`}>{desc}</p>
              </Link>
            ))}
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-2">
          <section className="surface rounded-[1.4rem] p-7 shadow-sm" aria-label="Tuition approval distribution">
            <h3 className="font-serif text-xl font-semibold">Tuition approvals</h3>
            <p className="mt-1 text-sm text-muted">Where your listings stand right now.</p>
            <div className="mt-6">
              <DistributionBar total={mine.length} segments={[
                { label: "Approved", value: approved, className: "bg-[#0B5146]", dot: "bg-[#0B5146]" },
                { label: "Pending", value: pending, className: "bg-[#D9A441]", dot: "bg-[#D9A441]" },
                { label: "Rejected", value: rejected, className: "bg-red-400", dot: "bg-red-400" },
              ]} />
            </div>
            <p className="mt-5 text-sm text-muted">
              Applicants: <strong className="text-[#172B28] dark:text-white">{acceptedApps} accepted</strong> · {pendingApps} awaiting review
            </p>
          </section>

          <section className="surface rounded-[1.4rem] p-7 shadow-sm" aria-label="Recent applicant activity">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-semibold">Recent applicants</h3>
              <Link href="/dashboard/tutor/applicants" className="text-sm font-extrabold text-[#0B5146] dark:text-[#D9A441] hover:underline">Manage</Link>
            </div>
            {apps.length ? (
              <ul className="mt-5 divide-y divide-[#073B35]/8 dark:divide-white/10">
                {apps.slice(0, 4).map((a) => (
                  <li key={a._id} className="flex items-center justify-between gap-3 py-3.5">
                    <div className="min-w-0">
                      <p className="truncate font-bold">{a.studentName} <span className="font-medium text-muted">→ {a.tuitionTitle}</span></p>
                      <p className="mt-0.5 text-xs font-medium text-muted">{formatDate(a.appliedAt)} · {a.preferredSchedule}</p>
                    </div>
                    <StatusBadge value={a.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-sm text-muted">No applicants yet. Approved listings will start receiving applications.</p>
            )}
            {mine.length > 0 && (
              <p className="mt-4 border-t border-[#073B35]/8 dark:border-white/10 pt-4 text-sm text-muted">
                Latest post: <Link href={`/tuitions/${mine[0]._id}`} className="font-bold text-[#0B5146] dark:text-[#D9A441] hover:underline">{mine[0].title}</Link>
              </p>
            )}
          </section>
        </div>

        <UpgradeCard appUser={appUser} />
      </div>
    </DashboardShell>
  );
}
