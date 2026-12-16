"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell, { inputCls, btnPrimary, btnGhost } from "@/components/DashboardShell";
import { StatusBadge } from "@/components/TuitionCard";
import { apiFetch, formatMoney, formatDate } from "@/lib/api";
import { toast } from "sonner";

export default function AdminTuitionsPage() {
  const [tuitions, setTuitions] = useState([]);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (search.trim()) params.set("search", search.trim());
    try { const d = await apiFetch(`/api/admin/tuitions?${params}`, { auth: true }); setTuitions(d.tuitions || []); }
    catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps -- refetch when filters change
  useEffect(() => { load(); }, [status, search]);

  async function decide(id, action) {
    try { const d = await apiFetch(`/api/admin/tuitions/${id}/${action}`, { auth: true, method: "POST", body: {} }); toast.success(d.message); load(); }
    catch (e) { toast.error(e.message); }
  }

  return (
    <DashboardShell expectedRole="admin" title="Tuition Review">
      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title or subject" className={inputCls} aria-label="Search tuitions" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputCls} aria-label="Filter by approval status">
          <option value="">All statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option>
        </select>
      </div>
      {loading ? <div className="h-32 animate-pulse rounded-2xl bg-slate-200 dark:bg-white/10" /> : tuitions.length ? (
        <div className="space-y-4">
          {tuitions.map((t) => (
            <div key={t._id} className="rounded-2xl border border-teal-950/10 dark:border-white/10 bg-white dark:bg-[#0C2E29] p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link href={`/tuitions/${t._id}`} className="font-serif text-xl font-semibold hover:text-[#0B5146] dark:hover:text-[#D9A441]">{t.title}</Link>
                  <p className="mt-1 text-sm text-slate-500">{t.subject} · {t.classLevel} · {t.mode} · {formatMoney(t.monthlyFee)}/month · {t.daysPerWeek} days/week</p>
                  <p className="mt-1 text-sm text-slate-500">Tutor: {t.tutorName} ({t.tutorEmail}) · Posted {formatDate(t.createdAt)} · {t.isActive ? "Active" : "Closed"}</p>
                  <p className="mt-2 line-clamp-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">{t.description}</p>
                </div>
                <StatusBadge value={t.approvalStatus} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={() => decide(t._id, "approve")} className={btnPrimary}>Approve</button>
                <button onClick={() => decide(t._id, "reject")} className="rounded-lg border border-red-200 dark:border-red-900 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40">Reject</button>
                <Link href={`/tuitions/${t._id}`} className={btnGhost}>View details</Link>
              </div>
            </div>
          ))}
        </div>
      ) : <div className="rounded-2xl border border-dashed border-teal-950/20 dark:border-white/20 p-10 text-center text-sm text-slate-500">No tuitions match these filters.</div>}
    </DashboardShell>
  );
}
