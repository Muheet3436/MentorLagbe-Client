"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import TuitionCard from "@/components/TuitionCard";
import { apiFetch } from "@/lib/api";
import { Search, BookOpen, SlidersHorizontal, X, ChevronLeft, ChevronRight } from "lucide-react";

const inputCls = "w-full rounded-xl border border-[#073B35]/15 dark:border-white/15 bg-white dark:bg-white/5 px-4 py-3 text-sm font-medium outline-none focus:border-[#0B5146] dark:focus:border-[#D9A441] transition";
const SUBJECTS = ["Mathematics", "Physics", "Chemistry", "Biology", "Programming", "IELTS", "English", "ICT", "Accounting", "Economics"];
const LEVELS = ["Class 1-5", "Class 6-8", "Class 9-10", "Class 11-12", "University", "IELTS / Adults"];

function BrowseTuitions() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [subject, setSubject] = useState(searchParams.get("subject") || "");
  const searchTimerRef = useRef(null);

  // URL is the source of truth for search/subject: whenever the query string
  // changes (e.g. a footer Popular Subjects link while already on /tuitions,
  // which soft-navigates without remounting this component), re-sync state
  // and reset pagination. Without this, useState initializers keep the
  // previous subject forever.
  const urlSearch = searchParams.get("search") || "";
  const urlSubject = searchParams.get("subject") || "";
  useEffect(() => {
    setSearch(urlSearch);
    setSubject(urlSubject);
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sync only when URL params change
  }, [urlSearch, urlSubject]);

  // Write filter changes back to the URL (replace, no scroll, no history spam).
  const syncUrl = (next) => {
    const params = new URLSearchParams();
    const s = next.search !== undefined ? next.search : search;
    const sub = next.subject !== undefined ? next.subject : subject;
    if (s.trim()) params.set("search", s.trim());
    if (sub) params.set("subject", sub);
    const qs = params.toString();
    router.replace(qs ? `/tuitions?${qs}` : "/tuitions", { scroll: false });
  };
  const handleSubject = (v) => { setSubject(v); setPage(1); syncUrl({ subject: v }); };
  const handleSearch = (v) => {
    setSearch(v);
    setPage(1);
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => syncUrl({ search: v }), 300);
  };
  const clearAll = () => {
    setSearch(""); setSubject(""); setClassLevel(""); setMode(""); setPage(1);
    router.replace("/tuitions", { scroll: false });
  };
  const [classLevel, setClassLevel] = useState("");
  const [mode, setMode] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileFilters, setMobileFilters] = useState(false);

  useEffect(() => () => { if (searchTimerRef.current) clearTimeout(searchTimerRef.current); }, []);

  useEffect(() => {
    const params = new URLSearchParams({ page: String(page), limit: "9" });
    if (search.trim()) params.set("search", search.trim());
    if (subject) params.set("subject", subject);
    if (classLevel) params.set("classLevel", classLevel);
    if (mode) params.set("mode", mode);
    apiFetch(`/api/tuitions?${params}`)
      .then((d) => { setError(""); setData(d); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [search, subject, classLevel, mode, page]);

  const resetPage = (fn) => (v) => { fn(v); setPage(1); };
  const chips = [
    subject && { label: subject, clear: () => handleSubject("") },
    classLevel && { label: classLevel, clear: () => resetPage(setClassLevel)("") },
    mode && { label: mode, clear: () => resetPage(setMode)("") },
    search.trim() && { label: `“${search.trim()}”`, clear: () => handleSearch("") },
  ].filter(Boolean);

  const renderFilters = (sfx) => (
    <div className="space-y-6">
      <div>
        <label htmlFor={`browse-search${sfx}`} className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-muted">Search</label>
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input id={`browse-search${sfx}`} value={search} onChange={(e) => handleSearch(e.target.value)} placeholder="Title or subject…" className={`${inputCls} pl-10`} />
        </div>
      </div>
      <div>
        <label htmlFor={`browse-subject${sfx}`} className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-muted">Subject</label>
        <select id={`browse-subject${sfx}`} value={subject} onChange={(e) => handleSubject(e.target.value)} className={inputCls}>
          <option value="">All Subjects</option>
          {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="browse-level" className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-muted">Class Level</label>
        <div className="flex flex-wrap gap-2">
          {["", ...LEVELS].map((l) => (
            <button key={l || "all"} onClick={() => resetPage(setClassLevel)(l)} className={`rounded-full px-3.5 py-2 text-xs font-bold transition ${classLevel === l ? "bg-[#073B35] text-white dark:bg-[#D9A441] dark:text-[#172B28]" : "surface hover:border-[#0B5146]/40"}`} aria-pressed={classLevel === l}>
              {l || "All levels"}
            </button>
          ))}
        </div>
      </div>
      <div>
        <span className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-muted" id="mode-label">Mode</span>
        <div className="grid grid-cols-3 gap-2" role="group" aria-labelledby="mode-label">
          {["", "Online", "Offline"].map((m) => (
            <button key={m || "all"} onClick={() => resetPage(setMode)(m)} className={`rounded-xl px-2 py-2.5 text-xs font-bold transition ${mode === m ? "bg-[#073B35] text-white dark:bg-[#D9A441] dark:text-[#172B28]" : "surface hover:border-[#0B5146]/40"}`} aria-pressed={mode === m}>
              {m || "All"}
            </button>
          ))}
        </div>
      </div>
      {chips.length > 0 && (
        <button onClick={clearAll} className="text-sm font-bold text-[#0B5146] dark:text-[#D9A441] hover:underline">
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 lg:px-8 lg:py-16">
      <header className="max-w-2xl">
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#0B5146] dark:text-[#D9A441]">Marketplace</p>
        <h1 className="mt-3 font-serif text-4xl font-semibold sm:text-5xl">Browse tuitions</h1>
        <p className="mt-3 text-lg text-muted">Approved, active batches from verified tutors. Search and filter — results update instantly.</p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:block">
          <div className="surface sticky top-28 rounded-[1.4rem] p-6 shadow-sm">
            <h2 className="flex items-center gap-2 font-serif text-lg font-semibold"><SlidersHorizontal size={18} className="text-[#0B5146] dark:text-[#D9A441]" /> Filters</h2>
            <div className="mt-6">{renderFilters("")}</div>
          </div>
        </aside>

        <section aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-muted">
              {data ? <><span className="font-serif text-xl font-bold text-[#073B35] dark:text-white">{data.total}</span> tuition{data.total === 1 ? "" : "s"} found</> : "Loading tuitions…"}
            </p>
            <button onClick={() => setMobileFilters(!mobileFilters)} className="inline-flex items-center gap-2 rounded-full surface px-4 py-2.5 text-sm font-bold shadow-sm lg:hidden" aria-expanded={mobileFilters}>
              <SlidersHorizontal size={15} /> Filters {chips.length > 0 && <span className="rounded-full bg-[#D9A441] px-2 py-0.5 text-[0.65rem] font-extrabold text-[#172B28]">{chips.length}</span>}
            </button>
          </div>

          {mobileFilters && (
            <div className="surface mt-4 rounded-[1.4rem] p-6 shadow-sm lg:hidden">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-serif text-lg font-semibold">Filters</h2>
                <button onClick={() => setMobileFilters(false)} aria-label="Close filters" className="rounded-full p-1.5 hover:bg-slate-100 dark:hover:bg-white/10"><X size={18} /></button>
              </div>
              {renderFilters("-mobile")}
            </div>
          )}

          {chips.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {chips.map((c) => (
                <button key={c.label} onClick={c.clear} className="inline-flex items-center gap-1.5 rounded-full bg-[#073B35] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#0B5146] dark:bg-[#D9A441] dark:text-[#172B28]" aria-label={`Remove filter ${c.label}`}>
                  {c.label} <X size={13} />
                </button>
              ))}
            </div>
          )}

          {error && <p className="mt-6 rounded-2xl bg-red-50 dark:bg-red-950/50 px-5 py-4 text-sm font-semibold text-red-700 dark:text-red-200">{error}</p>}

          {loading ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="h-[380px] animate-pulse rounded-[1.4rem] bg-[#DDE9E2] dark:bg-white/10" />)}</div>
          ) : data?.tuitions?.length ? (
            <>
              <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {data.tuitions.map((t) => <TuitionCard key={t._id} tuition={t} />)}
              </div>
              <nav className="mt-12 flex items-center justify-center gap-3" aria-label="Pagination">
                <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="inline-flex items-center gap-1 rounded-full surface px-5 py-2.5 text-sm font-bold shadow-sm disabled:opacity-40 hover:border-[#0B5146]/40 transition"><ChevronLeft size={15} /> Previous</button>
                <span className="text-sm font-semibold text-muted">Page {data.page} of {data.totalPages}</span>
                <button disabled={page >= data.totalPages} onClick={() => setPage(page + 1)} className="inline-flex items-center gap-1 rounded-full surface px-5 py-2.5 text-sm font-bold shadow-sm disabled:opacity-40 hover:border-[#0B5146]/40 transition">Next <ChevronRight size={15} /></button>
              </nav>
            </>
          ) : (
            <div className="surface mt-8 rounded-[1.4rem] border-dashed p-14 text-center">
              <BookOpen className="mx-auto text-[#0B5146] dark:text-[#D9A441]" size={38} />
              <p className="mt-4 font-serif text-2xl font-semibold">No tuitions match your filters</p>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted">Try a different subject or class level — new approved batches are added regularly.</p>
              <button onClick={clearAll} className="mt-6 rounded-full bg-[#073B35] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#0B5146]">Clear all filters</button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default function TuitionsPage() {
  return <Suspense fallback={<div className="py-24 text-center text-sm font-semibold text-muted">Loading tuitions…</div>}><BrowseTuitions /></Suspense>;
}
