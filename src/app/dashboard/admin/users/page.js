"use client";

import { useEffect, useState } from "react";
import DashboardShell, { inputCls } from "@/components/DashboardShell";
import { StatusBadge } from "@/components/TuitionCard";
import { apiFetch, formatDate } from "@/lib/api";
import { toast } from "sonner";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);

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
          <div className="overflow-x-auto rounded-2xl border border-teal-950/10 dark:border-white/10 bg-white dark:bg-[#0C2E29]">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead><tr className="border-b border-teal-950/10 dark:border-white/10 text-slate-500">
                <th className="px-5 py-3.5 font-medium">User</th><th className="px-5 py-3.5 font-medium">Role</th><th className="px-5 py-3.5 font-medium">Plan</th><th className="px-5 py-3.5 font-medium">Phone</th><th className="px-5 py-3.5 font-medium">Joined</th><th className="px-5 py-3.5 font-medium">Set role</th>
              </tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-b border-slate-100 dark:border-white/5 last:border-0">
                    <td className="px-5 py-3.5"><span className="font-semibold">{u.name || "—"}</span><p className="text-xs text-slate-500">{u.email}</p>{u.bio && <p className="mt-0.5 max-w-xs truncate text-xs text-slate-400">{u.bio}</p>}</td>
                    <td className="px-5 py-3.5"><StatusBadge value={u.role} /></td>
                    <td className="px-5 py-3.5"><StatusBadge value={u.plan} /></td>
                    <td className="px-5 py-3.5">{u.phone || "—"}</td>
                    <td className="px-5 py-3.5">{formatDate(u.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      <select value={u.role} onChange={(e) => changeRole(u._id, e.target.value)} className="rounded-lg border border-teal-950/15 dark:border-white/15 bg-white dark:bg-white/5 px-2 py-1.5 text-xs font-semibold" aria-label={`Set role for ${u.email}`}>
                        <option value="student">Student</option><option value="tutor">Tutor</option><option value="admin">Admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
                {!users.length && <tr><td colSpan={6} className="px-5 py-10 text-center text-slate-500">No users match your filters.</td></tr>}
              </tbody>
            </table>
          </div>
          {meta && meta.totalPages > 1 && (
            <div className="mt-5 flex items-center justify-center gap-3">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-teal-950/15 dark:border-white/15 px-4 py-2 text-sm font-semibold disabled:opacity-40">Previous</button>
              <span className="text-sm text-slate-500">Page {meta.page} of {meta.totalPages}</span>
              <button disabled={page >= meta.totalPages} onClick={() => setPage(page + 1)} className="rounded-lg border border-teal-950/15 dark:border-white/15 px-4 py-2 text-sm font-semibold disabled:opacity-40">Next</button>
            </div>
          )}
        </>
      )}
    </DashboardShell>
  );
}
