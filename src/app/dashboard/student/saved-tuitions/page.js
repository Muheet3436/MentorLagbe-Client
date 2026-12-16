"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell, { btnGhost } from "@/components/DashboardShell";
import TuitionCard from "@/components/TuitionCard";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";

export default function SavedTuitionsPage() {
  const [tuitions, setTuitions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/bookmarks/mine", { auth: true })
      .then((d) => setTuitions(d.tuitions || []))
      .catch((e) => toast.error(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell expectedRole="student" title="Saved Tuitions">
      {loading ? <div className="h-40 animate-pulse rounded-2xl bg-slate-200 dark:bg-white/10" /> : tuitions.length ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{tuitions.map((t) => <TuitionCard key={t._id} tuition={t} />)}</div>
      ) : (
        <div className="rounded-2xl border border-dashed border-teal-950/20 dark:border-white/20 p-10 text-center">
          <p className="font-semibold">No saved tuitions yet</p>
          <p className="mt-1 text-sm text-slate-500">Tap “Save tuition” on any listing to keep it here. Free accounts can save up to 5.</p>
          <Link href="/tuitions" className={`${btnGhost} mt-5 inline-block`}>Browse Tuitions</Link>
        </div>
      )}
    </DashboardShell>
  );
}
