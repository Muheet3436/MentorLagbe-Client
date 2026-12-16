"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import TuitionCard from "@/components/TuitionCard";
import { apiFetch } from "@/lib/api";
import { Search, ArrowRight, Check, BookOpen, UserPlus, CalendarCheck, MessagesSquare } from "lucide-react";
import { authClient } from "@/lib/auth-client";

const SUBJECTS = ["Mathematics", "Physics", "Chemistry", "Programming", "IELTS"];

const STEPS = [
  { icon: Search, title: "Search by subject and class", text: "Filter approved tuition batches by subject, class level and Online or Offline mode." },
  { icon: UserPlus, title: "Apply to a tutor batch", text: "Send your phone number, preferred schedule and a short note about how you learn." },
  { icon: CalendarCheck, title: "Get accepted and start", text: "The tutor reviews your application. Once accepted, your schedule is confirmed." },
  { icon: MessagesSquare, title: "Learn, then review", text: "After learning with your mentor, share a star rating to help the next student." },
];

const TESTIMONIALS = [
  { name: "Demo student — Class 10", quote: "Class 10 mathematics stopped feeling scary once I found a batch that met three days a week.", meta: "Demo testimonial" },
  { name: "Demo tutor — Programming", quote: "Posting a batch took five minutes. Applications arrive with the student's schedule already attached.", meta: "Demo testimonial" },
  { name: "Demo student — IELTS", quote: "The mentor reviewed my writing every week. That consistency is what I was missing.", meta: "Demo testimonial" },
];

export default function HomePage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [tuitions, setTuitions] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const [latest, s] = await Promise.all([
          apiFetch("/api/tuitions/latest?limit=6"),
          apiFetch("/api/public/stats"),
        ]);
        setTuitions(latest.tuitions || []);
        setStats(s.stats);
      } catch { /* empty states below */ }
      finally { setLoading(false); }
    })();
  }, []);

  function submitSearch(e) {
    e.preventDefault();
    router.push(query.trim() ? `/tuitions?search=${encodeURIComponent(query.trim())}` : "/tuitions");
  }

  return (
    <div>
      {/* Hero */}
      <section className="bg-[#0b2c2c] text-white dark:bg-[#050f12]">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
          <div className="max-w-3xl">
            <h1 className="font-serif text-4xl font-bold leading-[1.08] sm:text-5xl lg:text-6xl">
              Learn with a mentor who fits your timetable.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Browse approved tuition batches from tutors near you or online — by subject, class level and schedule — then apply in a few taps.
            </p>
            <form onSubmit={submitSearch} className="mt-8 flex max-w-xl overflow-hidden rounded-xl bg-white p-1.5 text-slate-900 shadow-lg">
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search Mathematics, Physics, IELTS…" className="min-w-0 flex-1 px-4 py-2.5 text-sm outline-none" aria-label="Search tuitions" />
              <button className="flex items-center gap-2 rounded-lg bg-[#0e5941] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0b4634]"><Search size={16} /> Search</button>
            </form>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/tuitions" className="rounded-lg bg-[#e8a020] px-6 py-3 text-sm font-bold text-[#12272a] hover:bg-[#f3b93e]">Browse Tuitions</Link>
              {session?.user ? (
                <Link href={(session.user.role === "tutor" ? "/dashboard/tutor/post-tuition" : "/dashboard/student")} className="rounded-lg border border-white/30 px-6 py-3 text-sm font-semibold hover:bg-white/10">
                  {session.user.role === "tutor" ? "Post a Tuition" : "Go to Dashboard"}
                </Link>
              ) : (
                <>
                  <Link href="/register?role=student" className="rounded-lg border border-white/30 px-6 py-3 text-sm font-semibold hover:bg-white/10">Join as Student</Link>
                  <Link href="/register?role=tutor" className="rounded-lg border border-white/30 px-6 py-3 text-sm font-semibold hover:bg-white/10">Join as Tutor</Link>
                </>
              )}
            </div>
          </div>
          <div className="mt-12 flex flex-wrap gap-x-10 gap-y-4 border-t border-white/10 pt-8">
            {[
              [stats?.tuitions ?? "—", "Approved tuitions"],
              [stats?.tutors ?? "—", "Registered tutors"],
              [stats?.students ?? "—", "Registered students"],
            ].map(([v, l]) => (
              <div key={l}><p className="font-serif text-3xl font-bold text-[#e8a020]">{v}</p><p className="text-sm text-slate-400">{l}</p></div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured tuitions */}
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-3xl font-bold sm:text-4xl">Featured tuitions</h2>
            <p className="mt-2 text-slate-500 dark:text-slate-400">The six newest approved batches on MentorLagbe.</p>
          </div>
          <Link href="/tuitions" className="flex items-center gap-1.5 text-sm font-semibold text-[#0e5941] dark:text-[#e8a020] hover:underline">View all tuitions <ArrowRight size={16} /></Link>
        </div>
        {loading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((i) => <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-200 dark:bg-white/10" />)}</div>
        ) : tuitions.length ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {tuitions.map((t) => <TuitionCard key={t._id} tuition={t} />)}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-teal-950/20 dark:border-white/20 p-10 text-center">
            <BookOpen className="mx-auto text-[#0e5941] dark:text-[#e8a020]" size={32} />
            <p className="mt-3 font-semibold">No tuition batches yet</p>
            <p className="mt-1 text-sm text-slate-500">Approved batches will appear here. Tutors can post the first one today.</p>
            <Link href="/register?role=tutor" className="mt-5 inline-block rounded-lg bg-[#0e5941] px-5 py-2.5 text-sm font-semibold text-white">Become a Tutor</Link>
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="bg-white dark:bg-[#0a1d20]">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl">How MentorLagbe works</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <div key={s.title} className="rounded-2xl border border-teal-950/10 dark:border-white/10 p-6">
                <s.icon size={26} className="text-[#0e5941] dark:text-[#e8a020]" />
                <h3 className="mt-4 font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{s.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap gap-2.5">
            {SUBJECTS.map((s) => (
              <Link key={s} href={`/tuitions?subject=${encodeURIComponent(s)}`} className="rounded-full border border-teal-950/15 dark:border-white/15 px-4 py-2 text-sm font-medium hover:bg-[#0e5941] hover:text-white transition">{s}</Link>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <h2 className="font-serif text-3xl font-bold sm:text-4xl">Simple pricing, both sides</h2>
        <p className="mt-2 max-w-2xl text-slate-500 dark:text-slate-400">Start free. Upgrade only when the free limits start to pinch.</p>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-teal-950/10 dark:border-white/10 bg-white dark:bg-[#0e2226] p-7">
            <h3 className="font-serif text-2xl font-semibold">For Students</h3>
            <ul className="mt-5 space-y-3 text-sm">
              <li className="flex gap-2"><Check size={16} className="text-[#0e5941] dark:text-[#e8a020] shrink-0 mt-0.5" /> Free — apply to tuitions, save up to 5 favourites</li>
              <li className="flex gap-2"><Check size={16} className="text-[#0e5941] dark:text-[#e8a020] shrink-0 mt-0.5" /> Pro $10/month — unlimited saved tuitions</li>
            </ul>
            <Link href="/pricing" className="mt-6 inline-block rounded-lg bg-[#0e5941] px-5 py-2.5 text-sm font-semibold text-white">See student plans</Link>
          </div>
          <div className="rounded-2xl bg-[#0b2c2c] p-7 text-white">
            <h3 className="font-serif text-2xl font-semibold">For Tutors</h3>
            <ul className="mt-5 space-y-3 text-sm text-slate-200">
              <li className="flex gap-2"><Check size={16} className="text-[#e8a020] shrink-0 mt-0.5" /> Free — post up to 2 tuition batches</li>
              <li className="flex gap-2"><Check size={16} className="text-[#e8a020] shrink-0 mt-0.5" /> Pro $15/month — unlimited tuition posts</li>
            </ul>
            <Link href="/pricing" className="mt-6 inline-block rounded-lg bg-[#e8a020] px-5 py-2.5 text-sm font-bold text-[#12272a]">See tutor plans</Link>
          </div>
        </div>
      </section>

      {/* Testimonials (demo content) */}
      <section className="bg-white dark:bg-[#0a1d20]">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
          <h2 className="font-serif text-3xl font-bold">What learners say</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure key={t.name} className="rounded-2xl border border-teal-950/10 dark:border-white/10 p-6">
                <blockquote className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">“{t.quote}”</blockquote>
                <figcaption className="mt-4 text-sm font-semibold">{t.name} <span className="ml-1 rounded-full bg-slate-100 dark:bg-white/10 px-2 py-0.5 text-xs font-medium text-slate-500">{t.meta}</span></figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
