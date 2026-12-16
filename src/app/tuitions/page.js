"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import TuitionCard from "@/components/TuitionCard";
import { apiFetch } from "@/lib/api";
import { Search, BookOpen } from "lucide-react";

const inputCls = "w-full rounded-lg border border-teal-950/15 dark:border-white/15 bg-white dark:bg-white/5 px-3.5 py-2.5 text-sm outline-none focus:border-[#0e5941]";

function BrowseTuitions() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [subject, setSubject] = useState(searchParams.get("subject") || "");
  const [classLevel, setClassLevel] = useState("");
  const [mode, setMode] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true); setError("");
    const params = new URLSearchParams({ page: String(page), limit: "9" });
    if (search.trim()) params.set("search", search.trim());
    if (subject) params.set("subject", subject);
    if (classLevel) params.set("classLevel", classLevel);
    if (mode) params.set("mode", mode);
    apiFetch(`/api/tuitions?${params}`)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [search, subject, classLevel, mode, page]);

  const resetPage = (fn) => (v) => { fn(v); setPage(1); };

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
      <h1 className="font-serif text-4xl font-bold">Browse tuitions</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">Approved, active batches only. Use search and filters together.</p>

      <div className="mt-8 grid gap-3 rounded-2xl border border-teal-950/10 dark:border-white/10 bg-white dark:bg-[#0e2226] p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => resetPage(setSearch)(e.target.value)} placeholder="Search title or subject" className={`${inputCls} pl-9`} aria-label="Search tuitions" />
        </label>
        <select value={subject} onChange={(e) => resetPage(setSubject)(e.target.value)} className={inputCls} aria-label="Filter by subject">
          <option value="">All Subjects</option>
          {["Mathematics", "Physics", "Chemistry", "Biology", "Programming", "IELTS", "English", "ICT", "Accounting", "Economics"].map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={classLevel} onChange={(e) => resetPage(setClassLevel)(e.target.value)} className={inputCls} aria-label="Filter by class level">
          <option value="">All Class Levels</option>
          {["Class 1-5", "Class 6-8", "Class 9-10", "Class 11-12", "University", "IELTS / Adults"].map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={mode} onChange={(e) => resetPage(setMode)(e.target.value)} className={inputCls} aria-label="Filter by mode">
          <option value="">Online & Offline</option>
          <option>Online</option>
          <option>Offline</option>
        </select>
      </div>

      {error && <p className="mt-6 rounded-lg bg-red-50 dark:bg-red-950/50 px-4 py-3 text-sm text-red-700 dark:text-red-200">{error}</p>}

      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((i) => <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-200 dark:bg-white/10" />)}</div>
      ) : data?.tuitions?.length ? (
        <>
          <p className="mt-6 text-sm text-slate-500">{data.total} tuition{data.total === 1 ? "" : "s"} found</p>
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.tuitions.map((t) => <TuitionCard key={t._id} tuition={t} />)}
          </div>
          <div className="mt-10 flex items-center justify-center gap-3">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-teal-950/15 dark:border-white/15 px-4 py-2 text-sm font-semibold disabled:opacity-40 hover:bg-teal-950/5 dark:hover:bg-white/10">Previous</button>
            <span className="text-sm text-slate-500">Page {data.page} of {data.totalPages}</span>
            <button disabled={page >= data.totalPages} onClick={() => setPage(page + 1)} className="rounded-lg border border-teal-950/15 dark:border-white/15 px-4 py-2 text-sm font-semibold disabled:opacity-40 hover:bg-teal-950/5 dark:hover:bg-white/10">Next</button>
          </div>
        </>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-teal-950/20 dark:border-white/20 p-12 text-center">
          <BookOpen className="mx-auto text-[#0e5941] dark:text-[#e8a020]" size={32} />
          <p className="mt-3 font-semibold">No tuitions match your filters</p>
          <p className="mt-1 text-sm text-slate-500">Try a different subject or class level.</p>
        </div>
      )}
    </main>
  );
}

export default function TuitionsPage() {
  return <Suspense fallback={<div className="py-24 text-center text-sm text-slate-500">Loading tuitions…</div>}><BrowseTuitions /></Suspense>;
}
