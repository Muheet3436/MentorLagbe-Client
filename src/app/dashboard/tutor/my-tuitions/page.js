"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell, { btnGhost, btnPrimary } from "@/components/DashboardShell";
import TuitionForm from "@/components/TuitionForm";
import { StatusBadge } from "@/components/TuitionCard";
import { apiFetch, formatMoney } from "@/lib/api";
import { toast } from "sonner";

export default function MyTuitionsPage() {
  const [tuitions, setTuitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    try { const d = await apiFetch("/api/tuitions/mine", { auth: true }); setTuitions(d.tuitions || []); }
    catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data load on mount
  useEffect(() => { load(); }, []);

  async function remove(id) {
    if (!confirm("Delete this tuition listing permanently?")) return;
    try { await apiFetch(`/api/tuitions/${id}`, { auth: true, method: "DELETE" }); toast.success("Tuition deleted."); load(); }
    catch (e) { toast.error(e.message); }
  }

  async function toggleActive(t) {
    try {
      await apiFetch(`/api/tuitions/${t._id}`, { auth: true, method: "PATCH", body: { isActive: !t.isActive } });
      toast.success(t.isActive ? "Tuition closed." : "Tuition activated."); load();
    } catch (e) { toast.error(e.message); }
  }

  async function saveEdit(values) {
    setBusy(true);
    try {
      const data = await apiFetch(`/api/tuitions/${editing._id}`, { auth: true, method: "PUT", body: values });
      toast.success(data.message || "Tuition updated.");
      setEditing(null); load();
    } catch (e) { toast.error(e.message); }
    finally { setBusy(false); }
  }

  if (editing) return (
    <DashboardShell expectedRole="tutor" title="Edit Tuition">
      <p className="mb-4 text-sm text-slate-500">Editing listing details sends an approved tuition back to pending approval.</p>
      <TuitionForm initial={editing} submitLabel="Save Changes" submitting={busy} onSubmit={saveEdit} />
      <button onClick={() => setEditing(null)} className={`${btnGhost} mt-4`}>Cancel editing</button>
    </DashboardShell>
  );

  return (
    <DashboardShell expectedRole="tutor" title="My Tuitions">
      {loading ? <div className="h-32 animate-pulse rounded-2xl bg-slate-200 dark:bg-white/10" /> : tuitions.length ? (
        <div className="space-y-4">
          {tuitions.map((t) => (
            <div key={t._id} className="rounded-2xl border border-teal-950/10 dark:border-white/10 bg-white dark:bg-[#0C2E29] p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link href={`/tuitions/${t._id}`} className="font-serif text-xl font-semibold hover:text-[#0B5146] dark:hover:text-[#D9A441]">{t.title}</Link>
                  <p className="mt-1 text-sm text-slate-500">{t.subject} · {t.classLevel} · {t.mode} · {formatMoney(t.monthlyFee)}/month</p>
                </div>
                <div className="flex gap-2">
                  <StatusBadge value={t.approvalStatus} />
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${t.isActive ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"}`}>{t.isActive ? "Active" : "Closed"}</span>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={() => setEditing(t)} className={btnPrimary}>Edit</button>
                <button onClick={() => toggleActive(t)} className={btnGhost}>{t.isActive ? "Close" : "Activate"}</button>
                <Link href={`/dashboard/tutor/applicants?tuitionId=${t._id}`} className={btnGhost}>Applicants</Link>
                <button onClick={() => remove(t._id)} className="rounded-lg border border-red-200 dark:border-red-900 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40">Delete</button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-teal-950/20 dark:border-white/20 p-10 text-center">
          <p className="font-semibold">No tuition posts yet</p>
          <p className="mt-1 text-sm text-slate-500">Post your first batch — it will appear here while admin reviews it.</p>
          <Link href="/dashboard/tutor/post-tuition" className={`${btnPrimary} mt-5 inline-block`}>Post Tuition</Link>
        </div>
      )}
    </DashboardShell>
  );
}
