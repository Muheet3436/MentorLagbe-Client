"use client";

import { useEffect, useState } from "react";
import DashboardShell, { StatCards } from "@/components/DashboardShell";
import { StatusBadge } from "@/components/TuitionCard";
import { apiFetch, formatMoney, formatDate } from "@/lib/api";
import { toast } from "sonner";

export default function AdminTransactionsPage() {
  const [txns, setTxns] = useState([]);
  const [revenue, setRevenue] = useState(0);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    apiFetch("/api/admin/transactions", { auth: true })
      .then((d) => { setTxns(d.transactions || []); setRevenue(d.revenue || 0); })
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);
  return (
    <DashboardShell expectedRole="admin" title="Transactions">
      <div className="space-y-6">
        <StatCards stats={[{ label: "Total Stripe Revenue", value: formatMoney(revenue) }, { label: "Paid Transactions", value: txns.length }]} />
        {loading ? <div className="h-32 animate-pulse rounded-2xl bg-slate-200 dark:bg-white/10" /> : txns.length ? (
          <div className="overflow-x-auto rounded-2xl border border-teal-950/10 dark:border-white/10 bg-white dark:bg-[#0C2E29]">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead><tr className="border-b border-teal-950/10 dark:border-white/10 text-slate-500">
                <th className="px-5 py-3.5 font-medium">User</th><th className="px-5 py-3.5 font-medium">Plan</th><th className="px-5 py-3.5 font-medium">Amount</th><th className="px-5 py-3.5 font-medium">Transaction ID</th><th className="px-5 py-3.5 font-medium">Date</th><th className="px-5 py-3.5 font-medium">Status</th>
              </tr></thead>
              <tbody>
                {txns.map((t) => (
                  <tr key={t._id} className="border-b border-slate-100 dark:border-white/5 last:border-0">
                    <td className="px-5 py-3.5"><span className="font-semibold">{t.userName || "—"}</span><p className="text-xs text-slate-500">{t.userEmail} · {t.userRole}</p></td>
                    <td className="px-5 py-3.5">{t.planName}</td>
                    <td className="px-5 py-3.5 font-semibold">{formatMoney(t.amount)} {String(t.currency || "usd").toUpperCase()}</td>
                    <td className="px-5 py-3.5 font-mono text-xs">{t.transactionId}</td>
                    <td className="px-5 py-3.5">{formatDate(t.paidAt)}</td>
                    <td className="px-5 py-3.5"><StatusBadge value={t.paymentStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <div className="rounded-2xl border border-dashed border-teal-950/20 dark:border-white/20 p-10 text-center text-sm text-slate-500">No Stripe payments recorded yet. Verified Pro purchases will appear here.</div>}
      </div>
    </DashboardShell>
  );
}
