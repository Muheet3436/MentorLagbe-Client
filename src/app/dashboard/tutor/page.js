"use client";

import { useEffect, useState } from "react";
import DashboardShell, { StatCards, UpgradeCard, useAppUser } from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";

export default function TutorDashboard() {
  const { appUser } = useAppUser("tutor");
  const [stats, setStats] = useState(null);
  useEffect(() => {
    apiFetch("/api/tutor/stats", { auth: true }).then((d) => setStats(d.stats)).catch((e) => toast.error(e.message));
  }, []);
  return (
    <DashboardShell expectedRole="tutor" title="Tutor Dashboard">
      <div className="space-y-6">
        <p className="text-slate-500 dark:text-slate-400">Welcome{appUser?.name ? `, ${appUser.name.split(" ")[0]}` : ""}. Your batches and applicants at a glance.</p>
        <StatCards stats={[
          { label: "Total Tuitions Posted", value: stats?.totalPosted ?? "—" },
          { label: "Active & Approved", value: stats?.activeApproved ?? "—" },
          { label: "Total Applicants", value: stats?.totalApplicants ?? "—" },
          { label: "Current Plan", value: stats?.plan === "pro" ? "Pro" : "Free" },
        ]} />
        <UpgradeCard appUser={appUser} />
      </div>
    </DashboardShell>
  );
}
