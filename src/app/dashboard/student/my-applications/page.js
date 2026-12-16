"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell, { btnGhost } from "@/components/DashboardShell";
import { StatusBadge } from "@/components/TuitionCard";
import { apiFetch, formatMoney, formatDate } from "@/lib/api";
import { toast } from "sonner";

export default function MyApplicationsPage() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    try { const d = await apiFetch("/api/applications/mine", { auth: true }); setApps(d.applications || []); }
    catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data load on mount
  useEffect(() => { load(); }, []);

  async function cancel(id) {
    if (!confirm("Cancel this pending application?")) return;
    try {
      await apiFetch(`/api/applications/${id}`, { auth: true, method: "DELETE" });
      toast.success("Application cancelled.");
      load();
    } catch (e) { toast.error(e.message); }
  }

  return (
    <DashboardShell expectedRole="student" title="My Applications">
      {loading ? <div className="h-32 animate-pulse rounded-2xl bg-slate-200 dark:bg-white/10" /> : apps.length ? (
        <div className="overflow-x-auto rounded-2xl border border-teal-950/10 dark:border-white/10 bg-white dark:bg-[#0e2226]">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead><tr className="border-b border-teal-950/10 dark:border-white/10 text-slate-500">
              <th className="px-5 py-3.5 font-medium">Tuition</th><th className="px-5 py-3.5 font-medium">Tutor</th><th className="px-5 py-3.5 font-medium">Fee</th><th className="px-5 py-3.5 font-medium">Applied</th><th className="px-5 py-3.5 font-medium">Status</th><th className="px-5 py-3.5 font-medium" />
            </tr></thead>
            <tbody>
              {apps.map((a) => (
                <tr key={a._id} className="border-b border-slate-100 dark:border-white/5 last:border-0">
                  <td className="px-5 py-3.5"><Link href={`/tuitions/${a.tuitionId}`} className="font-semibold hover:text-[#0e5941] dark:hover:text-[#e8a020]">{a.tuitionTitle}</Link><p className="text-xs text-slate-500">{a.subject}</p></td>
                  <td className="px-5 py-3.5">{a.tutorName || "—"}<p className="text-xs text-slate-500">{a.tutorEmail}</p></td>
                  <td className="px-5 py-3.5">{formatMoney(a.monthlyFee)}/mo</td>
                  <td className="px-5 py-3.5">{formatDate(a.appliedAt)}</td>
                  <td className="px-5 py-3.5"><StatusBadge value={a.status} /></td>
                  <td className="px-5 py-3.5">{a.status === "pending" && <button onClick={() => cancel(a._id)} className="text-sm font-semibold text-red-600 hover:underline">Cancel</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-teal-950/20 dark:border-white/20 p-10 text-center">
          <p className="font-semibold">No applications yet</p>
          <p className="mt-1 text-sm text-slate-500">Find a tuition batch and apply in a few taps.</p>
          <Link href="/tuitions" className={`${btnGhost} mt-5 inline-block`}>Browse Tuitions</Link>
        </div>
      )}
    </DashboardShell>
  );
}
