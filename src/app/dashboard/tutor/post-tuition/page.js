"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import DashboardShell, { UpgradeCard, useAppUser } from "@/components/DashboardShell";
import TuitionForm from "@/components/TuitionForm";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";

export default function PostTuitionPage() {
  const router = useRouter();
  const { appUser } = useAppUser("tutor");
  const [busy, setBusy] = useState(false);

  async function handle(values) {
    setBusy(true);
    try {
      const data = await apiFetch("/api/tuitions", { auth: true, method: "POST", body: values });
      toast.success(data.message || "Tuition submitted for approval.");
      router.push("/dashboard/tutor/my-tuitions");
    } catch (e) { toast.error(e.message); }
    finally { setBusy(false); }
  }

  return (
    <DashboardShell expectedRole="tutor" title="Post Tuition">
      <div className="space-y-6">
        <p className="text-sm text-slate-500 dark:text-slate-400">New listings start as <strong>pending</strong> and appear publicly once an admin approves them. Free tutors may post up to 2 tuitions.</p>
        <TuitionForm submitLabel="Submit for Approval" submitting={busy} onSubmit={handle} />
        <UpgradeCard appUser={appUser} />
      </div>
    </DashboardShell>
  );
}
