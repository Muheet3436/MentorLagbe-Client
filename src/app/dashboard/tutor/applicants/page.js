"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import DashboardShell, { inputCls } from "@/components/DashboardShell";
import { StatusBadge } from "@/components/TuitionCard";
import { apiFetch, formatDate } from "@/lib/api";
import { toast } from "sonner";

function ApplicantsInner() {
  const searchParams = useSearchParams();
  const [apps, setApps] = useState([]);
  const [tuitions, setTuitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tuitionFilter, setTuitionFilter] = useState(searchParams.get("tuitionId") || "");
  const [statusFilter, setStatusFilter] = useState("");

  async function load() {
    const params = new URLSearchParams();
    if (tuitionFilter) params.set("tuitionId", tuitionFilter);
    if (statusFilter) params.set("status", statusFilter);
    try { const d = await apiFetch(`/api/applications/tutor?${params}`, { auth: true }); setApps(d.applications || []); }
    catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps -- refetch when filters change
  useEffect(() => { load(); }, [tuitionFilter, statusFilter]);
  useEffect(() => { apiFetch("/api/tuitions/mine", { auth: true }).then((d) => setTuitions(d.tuitions || [])).catch(() => {}); }, []);

  async function decide(id, status) {
    try {
      await apiFetch(`/api/applications/${id}/status`, { auth: true, method: "PATCH", body: { status } });
      toast.success(`Application ${status}.`);
      load();
    } catch (e) { toast.error(e.message); }
  }

  async function removeFromBatch(app) {
    if (!confirm(`Remove ${app.studentName} from “${app.tuitionTitle}”? Their account stays active; only this batch application is withdrawn.`)) return;
    try {
      const d = await apiFetch(`/api/applications/tutor/${app._id}`, { auth: true, method: "DELETE" });
      toast.success(d.message || "Student removed from this tuition batch.");
      load();
    } catch (e) { toast.error(e.message); }
  }

  return (
    <DashboardShell expectedRole="tutor" title="Applicants">
      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <select value={tuitionFilter} onChange={(e) => setTuitionFilter(e.target.value)} className={inputCls} aria-label="Filter by tuition">
          <option value="">All my tuitions</option>
          {tuitions.map((t) => <option key={t._id} value={t._id}>{t.title}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={inputCls} aria-label="Filter by status">
          <option value="">All statuses</option><option value="pending">Pending</option><option value="accepted">Accepted</option><option value="rejected">Rejected</option>
        </select>
      </div>
      {loading ? <div className="h-32 animate-pulse rounded-2xl bg-slate-200 dark:bg-white/10" /> : apps.length ? (
        <div className="overflow-x-auto rounded-2xl border border-teal-950/10 dark:border-white/10 bg-white dark:bg-[#0C2E29]">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead><tr className="border-b border-teal-950/10 dark:border-white/10 text-slate-500">
              <th className="px-5 py-3.5 font-medium">Student</th><th className="px-5 py-3.5 font-medium">Tuition</th><th className="px-5 py-3.5 font-medium">Schedule / Note</th><th className="px-5 py-3.5 font-medium">Applied</th><th className="px-5 py-3.5 font-medium">Status</th><th className="px-5 py-3.5 font-medium">Action</th>
            </tr></thead>
            <tbody>
              {apps.map((a) => (
                <tr key={a._id} className="border-b border-slate-100 dark:border-white/5 last:border-0 align-top">
                  <td className="px-5 py-3.5"><span className="font-semibold">{a.studentName}</span><p className="text-xs text-slate-500">{a.studentEmail}<br />{a.studentPhone}</p></td>
                  <td className="px-5 py-3.5">{a.tuitionTitle}<p className="text-xs text-slate-500">{a.subject}</p></td>
                  <td className="px-5 py-3.5">{a.preferredSchedule}{a.studentNote && <p className="mt-1 text-xs text-slate-500">“{a.studentNote}”</p>}</td>
                  <td className="px-5 py-3.5">{formatDate(a.appliedAt)}</td>
                  <td className="px-5 py-3.5"><StatusBadge value={a.status} /></td>
                  <td className="px-5 py-3.5">
                    {a.status === "pending" ? (
                      <div className="flex gap-2">
                        <button onClick={() => decide(a._id, "accepted")} className="rounded-lg bg-[#0B5146] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#073B35]">Accept</button>
                        <button onClick={() => decide(a._id, "rejected")} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40">Reject</button>
                      </div>
                    ) : a.status === "accepted" ? (
                      <button onClick={() => removeFromBatch(a)} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40">Remove from Batch</button>
                    ) : <span className="text-xs capitalize text-slate-500">{a.status}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-teal-950/20 dark:border-white/20 p-10 text-center">
          <p className="font-semibold">No applicants yet</p>
          <p className="mt-1 text-sm text-slate-500">Applications for your approved tuitions will appear here.</p>
        </div>
      )}
    </DashboardShell>
  );
}

export default function ApplicantsPage() {
  return <Suspense fallback={<div className="py-16 text-center text-sm text-slate-500">Loading applicants…</div>}><ApplicantsInner /></Suspense>;
}
