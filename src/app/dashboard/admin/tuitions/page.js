"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell, { inputCls, btnPrimary, btnGhost } from "@/components/DashboardShell";
import { StatusBadge } from "@/components/TuitionCard";
import { apiFetch, formatMoney, formatDate } from "@/lib/api";
import { toast } from "sonner";

const btnDanger = "rounded-full border border-red-200 dark:border-red-900 px-5 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-60";

// Actions depend on the listing's ACTUAL status. Closed listings only get
// Reopen; approved listings get Revoke (never Approve/Reject); rejected get
// Reinstate. Every moderation action requires inline confirmation first.
function actionsFor(t) {
  if (!t.isActive) {
    return [{ key: "reopen", label: "Reopen", kind: "primary", confirm: "Reopen this listing? It becomes active again (public visibility still requires approval)." }];
  }
  if (t.approvalStatus === "pending") {
    return [
      { key: "approve", label: "Approve", kind: "primary", confirm: "Approve this listing? It will appear in Browse Tuitions." },
      { key: "reject", label: "Reject", kind: "danger", confirm: "Reject this listing? It will not be visible to students." },
    ];
  }
  if (t.approvalStatus === "approved") {
    return [{ key: "revoke", label: "Revoke", kind: "danger", confirm: "Revoke this approved listing? It will disappear from Browse Tuitions immediately." }];
  }
  if (t.approvalStatus === "rejected") {
    return [{ key: "reinstate", label: "Reinstate", kind: "primary", confirm: "Reinstate this listing? It becomes approved and visible again." }];
  }
  return [];
}

export default function AdminTuitionsPage() {
  const [tuitions, setTuitions] = useState([]);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(null); // { id, action }
  const [busy, setBusy] = useState(false);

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
    setBusy(true);
    try {
      const d = await apiFetch(`/api/admin/tuitions/${id}/${action}`, { auth: true, method: "POST", body: {} });
      toast.success(d.message);
      setConfirming(null);
      load();
    } catch (e) { toast.error(e.message); }
    finally { setBusy(false); }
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
          {tuitions.map((t) => {
            const actions = actionsFor(t);
            const pendingConfirm = confirming?.id === t._id ? actions.find((a) => a.key === confirming.action) : null;
            return (
              <div key={t._id} className="surface rounded-[1.4rem] p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link href={`/tuitions/${t._id}`} className="font-serif text-xl font-semibold hover:text-[#0B5146] dark:hover:text-[#D9A441]">{t.title}</Link>
                    <p className="mt-1 text-sm text-muted">{t.subject} · {t.classLevel} · {t.mode} · {formatMoney(t.monthlyFee)}/month · {t.daysPerWeek} days/week</p>
                    <p className="mt-1 text-sm text-muted">Tutor: {t.tutorName} ({t.tutorEmail}) · Posted {formatDate(t.createdAt)}</p>
                    <p className="mt-2 line-clamp-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">{t.description}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <StatusBadge value={t.approvalStatus} />
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${t.isActive ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"}`}>
                      {t.isActive ? "Active" : "Closed"}
                    </span>
                  </div>
                </div>

                {!pendingConfirm ? (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {actions.map((a) => (
                      <button key={a.key} onClick={() => setConfirming({ id: t._id, action: a.key })} className={a.kind === "danger" ? btnDanger : btnPrimary}>
                        {a.label}
                      </button>
                    ))}
                    <Link href={`/tuitions/${t._id}`} className={btnGhost}>View Details</Link>
                  </div>
                ) : (
                  <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-[#D9A441]/50 bg-[#D9A441]/10 px-5 py-4" role="alertdialog" aria-label={`Confirm ${pendingConfirm.label.toLowerCase()}`}>
                    <p className="min-w-0 flex-1 text-sm font-semibold">{pendingConfirm.confirm}</p>
                    <button disabled={busy} onClick={() => decide(t._id, pendingConfirm.key)} className={pendingConfirm.kind === "danger" ? btnDanger : btnPrimary}>
                      {busy ? "Working…" : `Yes, ${pendingConfirm.label.toLowerCase()}`}
                    </button>
                    <button disabled={busy} onClick={() => setConfirming(null)} className={btnGhost}>Cancel</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : <div className="surface rounded-[1.4rem] border-dashed p-10 text-center text-sm text-muted">No tuitions match these filters.</div>}
    </DashboardShell>
  );
}
