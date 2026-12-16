"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import TuitionCard from "@/components/TuitionCard";
import { apiFetch, formatMoney } from "@/lib/api";
import { Search, ArrowRight, Check, BookOpen, UserPlus, CalendarCheck, MessagesSquare, Star, MapPin, Monitor, Sparkles } from "lucide-react";
import { authClient } from "@/lib/auth-client";

const SUBJECTS = ["Mathematics", "Physics", "Chemistry", "Programming", "IELTS"];

const STEPS = [
  { icon: Search, title: "Search by subject & class", text: "Filter approved batches by subject, class level and Online or Offline mode." },
  { icon: UserPlus, title: "Apply to a tutor batch", text: "Send your phone number, preferred schedule and a short note about how you learn." },
  { icon: CalendarCheck, title: "Get accepted & start", text: "The tutor reviews your application. Once accepted, your schedule is confirmed." },
  { icon: MessagesSquare, title: "Learn, then review", text: "After learning with your mentor, share a star rating to help the next student." },
];

const TESTIMONIALS = [
  { name: "Sample student — Class 10", quote: "Class 10 mathematics stopped feeling scary once I found a batch that met three days a week.", meta: "Sample content" },
  { name: "Sample tutor — Programming", quote: "Posting a batch took five minutes. Applications arrive with the student's schedule attached.", meta: "Sample content" },
  { name: "Sample student — IELTS", quote: "The mentor reviewed my writing every week. That consistency is what I was missing.", meta: "Sample content" },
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
        const [latest, s] = await Promise.all([apiFetch("/api/tuitions/latest?limit=6"), apiFetch("/api/public/stats")]);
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

  const heroTuition = tuitions[0];

  return (
    <div>
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden bg-[#073B35] text-white dark:bg-[#041613]">
        <div className="texture-grid absolute inset-0" aria-hidden="true" />
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#D9A441]/15 blur-3xl" aria-hidden="true" />
        <div className="absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-[#0B5146]/60 blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold tracking-wide text-[#D9A441]">
              <Sparkles size={13} /> TUITION MARKETPLACE FOR BANGLADESH
            </p>
            <h1 className="mt-6 font-serif text-[2.7rem] font-semibold leading-[1.05] sm:text-6xl lg:text-[4.2rem]">
              Find a <em className="text-[#D9A441] not-italic underline decoration-[#D9A441]/50 decoration-[6px] underline-offset-8">mentor</em> who fits your timetable.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-200/85">
              Browse approved tuition batches by subject, class level and schedule — online or near you — then apply in a few taps.
            </p>
            <form onSubmit={submitSearch} className="mt-9 flex max-w-xl items-center gap-1 rounded-2xl bg-white p-1.5 text-[#172B28] shadow-2xl shadow-black/25">
              <Search size={18} className="ml-3 shrink-0 text-muted" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search Mathematics, Physics, IELTS…" className="min-w-0 flex-1 bg-transparent px-2 py-3 text-[0.95rem] font-medium outline-none placeholder:text-muted" aria-label="Search tuitions" />
              <button className="shrink-0 rounded-xl bg-[#073B35] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#0B5146]">Search</button>
            </form>
            <div className="mt-7 flex flex-wrap gap-3.5">
              <Link href="/tuitions" className="inline-flex items-center gap-2 rounded-full bg-[#D9A441] px-7 py-3.5 text-sm font-extrabold text-[#172B28] shadow-lg shadow-black/20 transition hover:bg-[#E3B655] hover:-translate-y-0.5">
                Explore Tuitions <ArrowRight size={16} />
              </Link>
              {session?.user ? (
                <Link href={session.user.role === "tutor" ? "/dashboard/tutor/post-tuition" : session.user.role === "admin" ? "/dashboard/admin" : "/dashboard/student"} className="rounded-full border border-white/30 px-7 py-3.5 text-sm font-bold transition hover:bg-white/10">
                  {session.user.role === "tutor" ? "Post a Tuition" : "Go to Dashboard"}
                </Link>
              ) : (
                <>
                  <Link href="/register?role=student" className="rounded-full border border-white/30 px-7 py-3.5 text-sm font-bold transition hover:bg-white/10">Join as Student</Link>
                  <Link href="/register?role=tutor" className="rounded-full border border-white/30 px-7 py-3.5 text-sm font-bold transition hover:bg-white/10">Become a Tutor</Link>
                </>
              )}
            </div>
            <dl className="mt-12 flex flex-wrap gap-x-12 gap-y-5 border-t border-white/15 pt-8">
              {[
                [stats?.tuitions ?? "—", "Approved tuitions"],
                [stats?.tutors ?? "—", "Registered tutors"],
                [stats?.students ?? "—", "Registered students"],
              ].map(([v, l]) => (
                <div key={l}>
                  <dt className="sr-only">{l}</dt>
                  <dd className="font-serif text-4xl font-bold text-[#D9A441]">{v}</dd>
                  <dd className="mt-1 text-sm font-medium text-slate-300/80">{l}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Right visual composition */}
          <div className="relative mx-auto w-full max-w-lg lg:max-w-none" aria-hidden={heroTuition ? undefined : true}>
            <div className="texture-dots absolute -left-8 -top-8 h-44 w-44 opacity-70" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/15 shadow-2xl shadow-black/40">
              <Image
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=75"
                alt="Students learning together with a laptop"
                width={980} height={760} unoptimized className="h-[420px] w-full object-cover lg:h-[500px]"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#073B35]/55 via-transparent to-transparent" />
            </div>
            {heroTuition ? (
              <Link href={`/tuitions/${heroTuition._id}`} className="float-soft absolute -bottom-6 -left-2 w-72 rounded-2xl bg-white p-4 text-[#172B28] shadow-2xl sm:-left-8">
                <p className="text-[0.68rem] font-extrabold uppercase tracking-wider text-[#0B5146]">Latest approved batch</p>
                <p className="mt-1.5 line-clamp-2 font-serif text-base font-semibold leading-snug">{heroTuition.title}</p>
                <div className="mt-2.5 flex items-center justify-between text-xs font-semibold text-muted">
                  <span className="inline-flex items-center gap-1">
                    {heroTuition.mode === "Online" ? <Monitor size={13} /> : <MapPin size={13} />} {heroTuition.mode} · {heroTuition.classLevel}
                  </span>
                  <span className="font-serif text-base font-bold text-[#073B35]">{formatMoney(heroTuition.monthlyFee)}<span className="text-[0.65rem]">/mo</span></span>
                </div>
              </Link>
            ) : (
              <div className="float-soft absolute -bottom-6 -left-2 w-72 rounded-2xl bg-white p-4 text-[#172B28] shadow-2xl sm:-left-8">
                <p className="text-[0.68rem] font-extrabold uppercase tracking-wider text-[#0B5146]">New batches weekly</p>
                <p className="mt-1.5 font-serif text-base font-semibold leading-snug">Batches appear here as tutors post them.</p>
              </div>
            )}
            <div className="absolute -right-2 top-8 rounded-2xl bg-[#D9A441] px-4 py-3 text-[#172B28] shadow-xl sm:-right-4" style={{ animation: "floatY 7s ease-in-out infinite" }}>
              <p className="flex items-center gap-1.5 text-sm font-extrabold"><Star size={15} fill="currentColor" /> Student reviews</p>
              <p className="text-xs font-semibold opacity-80">only from accepted students</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Featured tuitions ---------- */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#0B5146] dark:text-[#D9A441]">Fresh on the platform</p>
            <h2 className="mt-3 font-serif text-4xl font-semibold sm:text-[2.6rem]">Featured tuitions</h2>
            <p className="mt-3 text-muted">The six newest approved batches — real listings from real tutors.</p>
          </div>
          <Link href="/tuitions" className="group inline-flex items-center gap-2 rounded-full border border-[#073B35]/20 dark:border-white/20 px-5 py-2.5 text-sm font-bold transition hover:bg-[#073B35] hover:text-white dark:hover:bg-[#D9A441] dark:hover:text-[#172B28]">
            View all tuitions <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />
          </Link>
        </div>
        {loading ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((i) => <div key={i} className="h-[380px] animate-pulse rounded-[1.4rem] bg-[#DDE9E2] dark:bg-white/10" />)}</div>
        ) : tuitions.length ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {tuitions.map((t) => <TuitionCard key={t._id} tuition={t} />)}
          </div>
        ) : (
          <div className="mt-10 rounded-[1.4rem] border-2 border-dashed border-[#073B35]/20 dark:border-white/20 p-12 text-center">
            <BookOpen className="mx-auto text-[#0B5146] dark:text-[#D9A441]" size={36} />
            <p className="mt-4 font-serif text-xl font-semibold">No tuition batches yet</p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted">Approved batches will appear here. Tutors can post the first one today.</p>
            <Link href="/register?role=tutor" className="mt-6 inline-block rounded-full bg-[#073B35] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#0B5146]">Become a Tutor</Link>
          </div>
        )}
      </section>

      {/* ---------- How it works ---------- */}
      <section className="surface-2 border-y border-[#073B35]/10 dark:border-white/10">
        <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#0B5146] dark:text-[#D9A441]">The journey</p>
            <h2 className="mt-3 font-serif text-4xl font-semibold sm:text-[2.6rem]">How MentorLagbe works</h2>
            <p className="mt-3 text-muted">Four steps from searching to learning — the same flow whether you are the student or the tutor.</p>
          </div>
          <ol className="relative mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            <div className="absolute left-0 right-0 top-7 hidden border-t-2 border-dashed border-[#0B5146]/25 dark:border-white/15 lg:block" aria-hidden="true" />
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#073B35] text-[#D9A441] shadow-lg shadow-[#073B35]/20">
                  <s.icon size={24} />
                </div>
                <p className="mt-5 font-serif text-sm font-bold text-[#D9A441]">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-1.5 text-lg font-extrabold">{s.title}</h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-14 flex flex-wrap items-center gap-2.5">
            <span className="mr-1 text-sm font-bold text-muted">Popular:</span>
            {SUBJECTS.map((s) => (
              <Link key={s} href={`/tuitions?subject=${encodeURIComponent(s)}`} className="rounded-full surface px-4.5 py-2.5 text-sm font-bold shadow-sm transition hover:bg-[#073B35] hover:text-white dark:hover:bg-[#D9A441] dark:hover:text-[#172B28]">{s}</Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Pricing ---------- */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#0B5146] dark:text-[#D9A441]">Pricing</p>
          <h2 className="mt-3 font-serif text-4xl font-semibold sm:text-[2.6rem]">Simple pricing, both sides</h2>
          <p className="mt-3 text-muted">Start free. Upgrade only when the free limits start to pinch.</p>
        </div>
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <div className="surface rounded-[1.6rem] p-8 shadow-[0_2px_20px_rgba(7,59,53,0.06)] sm:p-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#0B5146] dark:text-[#D9A441]">For Students</p>
            <div className="mt-6 space-y-5">
              <div className="flex items-start justify-between gap-4 rounded-2xl bg-[#EFF4F0] dark:bg-white/5 p-5">
                <div>
                  <p className="font-bold">Free</p>
                  <p className="mt-1 text-sm text-muted">Apply to tuitions, save up to 5 favourites, track status.</p>
                </div>
                <p className="font-serif text-2xl font-bold">$0</p>
              </div>
              <div className="flex items-start justify-between gap-4 rounded-2xl border-2 border-[#D9A441]/60 bg-[#D9A441]/8 p-5">
                <div>
                  <p className="flex items-center gap-2 font-bold">Pro Student <span className="rounded-full bg-[#D9A441] px-2 py-0.5 text-[0.65rem] font-extrabold text-[#172B28]">POPULAR</span></p>
                  <p className="mt-1 text-sm text-muted">Everything in Free, plus unlimited saved tuitions.</p>
                </div>
                <p className="font-serif text-2xl font-bold text-[#073B35] dark:text-[#D9A441]">$10<span className="text-sm text-muted">/mo</span></p>
              </div>
            </div>
            <Link href="/pricing" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#073B35] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#0B5146]">See student plans <ArrowRight size={15} /></Link>
          </div>
          <div className="relative overflow-hidden rounded-[1.6rem] bg-[#073B35] p-8 text-white shadow-xl sm:p-10 dark:bg-[#0C2E29]">
            <div className="texture-dots absolute right-0 top-0 h-40 w-40 opacity-60" aria-hidden="true" />
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D9A441]">For Tutors</p>
            <div className="relative mt-6 space-y-5">
              <div className="flex items-start justify-between gap-4 rounded-2xl bg-white/8 p-5">
                <div>
                  <p className="font-bold">Free</p>
                  <p className="mt-1 text-sm text-slate-300/85">Post up to 2 tuition batches and manage applicants.</p>
                </div>
                <p className="font-serif text-2xl font-bold">$0</p>
              </div>
              <div className="flex items-start justify-between gap-4 rounded-2xl border border-[#D9A441]/50 bg-[#D9A441]/12 p-5">
                <div>
                  <p className="flex items-center gap-2 font-bold">Pro Tutor <span className="rounded-full bg-[#D9A441] px-2 py-0.5 text-[0.65rem] font-extrabold text-[#172B28]">POPULAR</span></p>
                  <p className="mt-1 text-sm text-slate-200/85">Everything in Free, plus unlimited tuition posts.</p>
                </div>
                <p className="font-serif text-2xl font-bold text-[#D9A441]">$15<span className="text-sm text-slate-300/70">/mo</span></p>
              </div>
            </div>
            <Link href="/pricing" className="relative mt-8 inline-flex items-center gap-2 rounded-full bg-[#D9A441] px-6 py-3 text-sm font-extrabold text-[#172B28] transition hover:bg-[#E3B655]">See tutor plans <ArrowRight size={15} /></Link>
          </div>
        </div>
      </section>

      {/* ---------- Testimonials (sample) ---------- */}
      <section className="surface-2 border-t border-[#073B35]/10 dark:border-white/10">
        <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#0B5146] dark:text-[#D9A441]">Voices from the platform</p>
          <h2 className="mt-3 font-serif text-4xl font-semibold">What learners say</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure key={t.name} className="surface flex flex-col rounded-[1.4rem] p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <div className="flex gap-0.5 text-[#D9A441]" aria-label="5 star rating">{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={16} fill="currentColor" />)}</div>
                <blockquote className="mt-4 flex-1 font-serif text-[1.1rem] leading-relaxed">“{t.quote}”</blockquote>
                <figcaption className="mt-5 flex items-center justify-between gap-2 border-t border-[#073B35]/8 dark:border-white/10 pt-4">
                  <span className="text-sm font-bold">{t.name}</span>
                  <span className="rounded-full bg-[#DDE9E2] dark:bg-white/10 px-2.5 py-1 text-[0.65rem] font-extrabold uppercase tracking-wide text-[#0B5146] dark:text-slate-300">{t.meta}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-8 flex items-center gap-2 text-sm text-muted"><Check size={15} className="text-[#0B5146] dark:text-[#D9A441]" /> Reviews on MentorLagbe come only from students whose applications were accepted.</p>
        </div>
      </section>
    </div>
  );
}
