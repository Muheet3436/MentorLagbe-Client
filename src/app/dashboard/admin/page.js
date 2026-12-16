"use client";

import { useEffect, useState } from "react";
import DashboardShell, { StatCards } from "@/components/DashboardShell";
import { apiFetch, formatMoney } from "@/lib/api";
import { toast } from "sonner";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  useEffect(() => { apiFetch("/api/admin/stats", { auth: true }).then((d) => setStats(d.stats)).catch((e) => toast.error(e.message)); }, []);
  return (
    <DashboardShell expectedRole="admin" title="Admin Dashboard">
      <StatCards stats={[
        { label: "Total Users", value: stats?.totalUsers ?? "—" },
        { label: "Tutors", value: stats?.tutors ?? "—" },
        { label: "Students", value: stats?.students ?? "—" },
        { label: "Pending Tuitions", value: stats?.pendingTuitions ?? "—" },
        { label: "Approved Tuitions", value: stats?.approvedTuitions ?? "—" },
        { label: "Stripe Revenue", value: stats ? formatMoney(stats.revenue) : "—" },
      ]} />
    </DashboardShell>
  );
}
