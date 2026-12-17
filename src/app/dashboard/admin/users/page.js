"use client";

import { useEffect, useState } from "react";
import DashboardShell, { inputCls, btnPrimary, btnGhost } from "@/components/DashboardShell";
import { StatusBadge } from "@/components/TuitionCard";
import { apiFetch, formatDate } from "@/lib/api";
import { Eye, Trash2, X, Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewing, setViewing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    const params = new URLSearchParams({ page: String(page), limit: "10" });
    if (search.trim()) params.set("search", search.trim());
    if (role) params.set("role", role);
    try { const d = await apiFetch(`/api/admin/users?${params}`, { auth: true }); setUsers(d.users || []); setMeta(d); }
    catch (e) { toast.error(e.message); }
    finally { setLoading(false); }
  }
  // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps -- refetch when filters change
  useEffect(() => { load(); }, [search, role, page]);

  async function changeRole(id, newRole) {
    try { await apiFetch(`/api/admin/users/${id}/role`, { auth: true, method: "PATCH", body: { role: newRole } }); toast.success("User role updated."); load(); }
    catch (e) { toast.error(e.message); }
  }

  async function confirmRemoval() {
    if (!removing) return;
    setBusy(true);
    try {
      const d = await apiFetch(`/api/admin/users/${removing._id}`, { auth: true, method: "DELETE" });
      toast.success(d.message || "User removed successfully.");
      setRemoving(null);
      load();
    } catch (e) { toast.error(e.message); }
    finally { setBusy(false); }
  }

  const modalOverlay = "fixed inset-0 z-[70] flex items-end justify-center bg-black/50 p-4 backdrop-blur-sm sm:items-center";

  return (
    <DashboardShell expectedRole="admin" title="User Management">
      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by name or email" className={inputCls} aria-label="Search users" />
        <select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }} className={inputCls} aria-label="Filter by role">
          <option value="">All roles</option><option value="student">Student</option><option value="tutor">Tutor</option><option value="admin">Admin</option>
        </select>
      </div>
      {loading ? <div className="h-32 animate-pulse rounded-2xl bg-slate-200 dark:bg-white/10" /> : (
        <>
          <div className="surface max-w-full overflow-x-auto rounded-[1.4rem] shadow-sm">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead><tr className="border-b border-[#073B35]/10 dark:border-white/10 text-muted">
                <th className="px-4 py-3.5 font-semibold">User</th><th className="px-4 py-3.5 font-semibold">Role</th><th className="px-4 py-3.5 font-semibold">Plan</th><th className="px-4 py-3.5 font-semibold">Status</th><th className="px-4 py-3.5 font-semibold">Set role</th><th className="sticky right-0 z-10 bg-[#EFF4F0] px-4 py-3.5 text-right font-semibold shadow-[-8px_0_16px_rgba(7,59,53,0.08)] dark:bg-[#0C2E29]">Actions</th>
              </tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className={`border-b border-slate-100 dark:border-white/5 last:border-0 ${u.isDisabled ? "opacity-70" : ""}`}>
                    <td className="max-w-[210px] px-4 py-3.5"><span className="block truncate font-bold">{u.name || "—"}</span><p className="truncate text-xs text-muted">{u.email}</p>{u.bio && <p className="mt-0.5 max-w-[190px] truncate text-xs text-muted">{u.bio}</p>}</td>
                    <td className="whitespace-nowrap px-4 py-3.5"><StatusBadge value={u.role} /></td>
                    <td className="whitespace-nowrap px-4 py-3.5"><StatusBadge value={u.plan} /></td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      {u.isDisabled
                        ? <span className="inline-block rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-700 dark:bg-red-950 dark:text-red-300">Removed</span>
                        : <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">Active</span>}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <select value={u.role} onChange={(e) => changeRole(u._id, e.target.value)} disabled={u.isDisabled} className="rounded-lg border border-[#073B35]/15 dark:border-white/15 bg-white dark:bg-white/5 px-2 py-1.5 text-xs font-bold disabled:opacity-50" aria-label={`Set role for ${u.email}`}>
                        <option value="student">Student</option><option value="tutor">Tutor</option><option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="sticky right-0 z-10 whitespace-nowrap bg-white px-4 py-3.5 shadow-[-8px_0_16px_rgba(7,59,53,0.08)] dark:bg-[#0C2E29]">
                      <div className="flex flex-nowrap items-center justify-end gap-1.5">
                        <button onClick={() => setViewing(u)} className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full surface px-2.5 py-1.5 text-xs font-bold shadow-sm transition hover:border-[#0B5146]/40" aria-label={`View profile of ${u.email}`}>
                          <Eye size={14} /> View
                        </button>
                        {!u.isDisabled && u.role !== "admin" ? (
                          <button onClick={() => setRemoving(u)} className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-red-200 dark:border-red-900 px-2.5 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-50 dark:hover:bg-red-950/40" aria-label={`Remove user ${u.email}`}>
                            <Trash2 size={14} /> Remove
                          </button>
                        ) : (
                          <span className="px-1 text-xs font-semibold text-muted">{u.isDisabled ? "Removed" : "Protected"}</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {!users.length && <tr><td colSpan={6} className="px-5 py-10 text-center text-muted">No users match your filters.</td></tr>}
              </tbody>
            </table>
          </div>
          {meta && meta.totalPages > 1 && (
            <div className="mt-5 flex items-center justify-center gap-3">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-full surface px-4 py-2 text-sm font-bold shadow-sm disabled:opacity-40">Previous</button>
              <span className="text-sm text-muted">Page {meta.page} of {meta.totalPages}</span>
              <button disabled={page >= meta.totalPages} onClick={() => setPage(page + 1)} className="rounded-full surface px-4 py-2 text-sm font-bold shadow-sm disabled:opacity-40">Next</button>
            </div>
          )}
        </>
      )}

      {viewing && (
        <div className={modalOverlay} role="dialog" aria-modal="true" aria-label="User profile">
          <div className="surface w-full max-w-md rounded-[1.6rem] p-7 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-serif text-2xl font-semibold">{viewing.name || "—"}</h3>
                <p className="text-sm text-muted">{viewing.email}</p>
              </div>
              <button onClick={() => setViewing(null)} aria-label="Close profile" className="rounded-full p-1.5 hover:bg-slate-100 dark:hover:bg-white/10"><X size={18} /></button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <StatusBadge value={viewing.role} /><StatusBadge value={viewing.plan} />
              {viewing.isDisabled
                ? <span className="inline-block rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-700 dark:bg-red-950 dark:text-red-300">Removed</span>
                : <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">Active</span>}
            </div>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between gap-4"><dt className="font-semibold text-muted">Phone</dt><dd className="font-medium">{viewing.phone || "—"}</dd></div>
              <div className="flex justify-between gap-4"><dt className="font-semibold text-muted">Joined</dt><dd className="font-medium">{formatDate(viewing.createdAt)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="font-semibold text-muted">Saved tuitions</dt><dd className="font-medium">{(viewing.bookmarkedTuitionIds || []).length}</dd></div>
              {viewing.bio && <div><dt className="font-semibold text-muted">Bio</dt><dd className="mt-1 leading-relaxed">{viewing.bio}</dd></div>}
            </dl>
            <button onClick={() => setViewing(null)} className={`${btnGhost} mt-6 w-full`}>Close</button>
          </div>
        </div>
      )}

      {removing && (
        <div className={modalOverlay} role="alertdialog" aria-modal="true" aria-label="Confirm user removal">
          <div className="surface w-full max-w-md rounded-[1.6rem] p-7 shadow-2xl">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-300"><AlertTriangle size={22} /></span>
              <div>
                <h3 className="font-serif text-2xl font-semibold">Remove this user?</h3>
                <p className="mt-1 text-sm text-muted">
                  <strong className="text-[#172B28] dark:text-white">{removing.name || "—"}</strong> · {removing.email} · <span className="capitalize font-bold">{removing.role}</span>
                </p>
              </div>
            </div>
            <ul className="mt-5 list-disc space-y-1.5 rounded-2xl bg-red-50 dark:bg-red-950/30 px-6 py-4 text-sm leading-relaxed text-red-800 dark:text-red-200">
              <li>Account access will be disabled and active sessions revoked.</li>
              {removing.role === "student" ? (
                <>
                  <li>Pending and accepted tuition applications will be withdrawn.</li>
                  <li>The student will be removed from accepted batches.</li>
                </>
              ) : (
                <>
                  <li>All tuition listings will be deactivated and hidden from Browse Tuitions.</li>
                  <li>Pending/accepted applications on those listings will be withdrawn.</li>
                </>
              )}
              <li>Historical payment records are preserved.</li>
              <li>This cannot be undone from the dashboard.</li>
            </ul>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setRemoving(null)} disabled={busy} className={`${btnGhost} flex-1`}>Cancel</button>
              <button onClick={confirmRemoval} disabled={busy} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-red-600 px-5 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-red-700 disabled:opacity-60">
                {busy ? <><Loader2 size={16} className="animate-spin" /> Removing…</> : "Confirm Removal"}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
