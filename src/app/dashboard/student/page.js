"use client";

import { useEffect, useState } from "react";
import DashboardShell, { StatCards, UpgradeCard, useAppUser } from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";

export default function StudentDashboard() {
  const { appUser } = useAppUser("student");
  const [stats, setStats] = useState(null);

  useEffect(() => {
    apiFetch("/api/student/stats", { auth: true }).then((d) => setStats(d.stats)).catch((e) => toast.error(e.message));
  }, []);

  return (
    <DashboardShell expectedRole="student" title="Student Dashboard">
      <div className="space-y-6">
        <p className="text-slate-500 dark:text-slate-400">Welcome{appUser?.name ? `, ${appUser.name.split(" ")[0]}` : ""}. Here is your learning at a glance.</p>
        <StatCards stats={[
          { label: "Total Applied Tuitions", value: stats?.totalApplied ?? "—" },
          { label: "Accepted Applications", value: stats?.accepted ?? "—" },
          { label: "Pending Applications", value: stats?.pending ?? "—" },
          { label: "Current Plan", value: stats?.plan === "pro" ? "Pro" : "Free" },
        ]} />
        <UpgradeCard appUser={appUser} />
      </div>
    </DashboardShell>
  );
}
