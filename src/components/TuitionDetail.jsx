"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiFetch, formatMoney, formatDate } from "@/lib/api";
import { inputCls, btnPrimary, btnGhost } from "@/components/DashboardShell";
import { MapPin, Monitor, CalendarDays, Bookmark, Star, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export default function TuitionDetail({ params }) {
  const { id } = use(params); // Next 16 async params (client)
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const role = user?.role;

  const [tuition, setTuition] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [phone, setPhone] = useState("");
  const [schedule, setSchedule] = useState("");
  const [note, setNote] = useState("");
  const [applying, setApplying] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [myAppStatus, setMyAppStatus] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewing, setReviewing] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await apiFetch(`/api/tuitions/${id}`);
        setTuition(data.tuition);
      } catch (e) { setError(e.message); }
      finally { setLoading(false); }
    })();
  }, [id]);

  useEffect(() => {
    if (!user || !tuition) return;
    (async () => {
      try {
        if (role === "student") {
          const [me, mine] = await Promise.all([
            apiFetch("/api/me", { auth: true }),
            apiFetch("/api/applications/mine", { auth: true }).catch(() => ({ applications: [] })),
          ]);
          setBookmarked((me.user.bookmarkedTuitionIds || []).includes(tuition._id));
          const found = (mine.applications || []).find((a) => String(a.tuitionId) === String(tuition._id));
          if (found) setMyAppStatus(found.status);
        }
      } catch { /* apply/bookmark will surface errors on use */ }
    })();
  }, [user, tuition, role]);

  async function handleApply(e) {
    e.preventDefault();
    setApplying(true);
    try {
      await apiFetch("/api/applications", { auth: true, method: "POST", body: { tuitionId: id, studentPhone: phone, preferredSchedule: schedule, studentNote: note } });
      toast.success("Application submitted successfully.");
      setMyAppStatus("pending");
    } catch (err) { toast.error(err.message); }
    finally { setApplying(false); }
  }

  async function handleBookmark() {
    try {
      if (bookmarked) {
        await apiFetch(`/api/bookmarks/${id}`, { auth: true, method: "DELETE" });
        setBookmarked(false); toast.success("Bookmark removed.");
      } else {
        await apiFetch("/api/bookmarks", { auth: true, method: "POST", body: { tuitionId: id } });
        setBookmarked(true); toast.success("Tuition bookmarked.");
      }
    } catch (err) { toast.error(err.message); }
  }

  async function handleReview(e) {
    e.preventDefault();
    setReviewing(true);
    try {
      const data = await apiFetch(`/api/tuitions/${id}/reviews`, { auth: true, method: "POST", body: { rating, comment } });
      setTuition((t) => ({ ...t, reviews: [...(t.reviews || []), data.review] }));
      setComment(""); toast.success("Review submitted.");
    } catch (err) { toast.error(err.message); }
    finally { setReviewing(false); }
  }

  if (loading) return <div className="mx-auto max-w-5xl px-5 py-16"><div className="h-80 animate-pulse rounded-2xl bg-slate-200 dark:bg-white/10" /></div>;
  if (error || !tuition) return (
    <div className="mx-auto max-w-2xl px-5 py-24 text-center">
      <h1 className="font-serif text-3xl font-bold">Tuition not found</h1>
      <p className="mt-2 text-slate-500">{error || "This listing may not be approved or available."}</p>
      <Link href="/tuitions" className="mt-6 inline-block rounded-lg bg-[#0B5146] px-6 py-2.5 text-sm font-semibold text-white">Browse Tuitions</Link>
    </div>
  );

  const reviews = tuition.reviews || [];
  const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : null;
  const isStudent = role === "student";

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
      <Link href="/tuitions" className="flex items-center gap-1.5 text-sm font-semibold text-[#0B5146] dark:text-[#D9A441] hover:underline"><ArrowLeft size={16} /> All tuitions</Link>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <div className="relative h-72 overflow-hidden rounded-[2rem] bg-[#0B5146]/10 shadow-lg shadow-[#073B35]/10 sm:h-96">
            {tuition.bannerImage ? <Image src={tuition.bannerImage} alt={tuition.title} fill unoptimized className="object-cover" /> : null}
          </div>
          <h1 className="mt-7 font-serif text-3xl font-semibold leading-tight sm:text-[2.7rem]">{tuition.title}</h1>
          <p className="mt-3 text-slate-500 dark:text-slate-400">
            {tuition.subject} · {tuition.classLevel} · <CalendarDays size={14} className="inline" /> {tuition.daysPerWeek} days/week
            {avg && <> · <span className="font-semibold text-[#A97B1F] dark:text-[#D9A441]">★ {avg}</span> ({reviews.length} reviews)</>}
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <span className="rounded-full bg-[#0B5146]/10 dark:bg-white/10 px-3.5 py-1.5 text-sm font-medium">{tuition.mode === "Online" ? <Monitor size={14} className="mr-1 inline" /> : <MapPin size={14} className="mr-1 inline" />} {tuition.mode}{tuition.location ? ` — ${tuition.location}` : ""}</span>
            <span className="rounded-full bg-[#0B5146]/10 dark:bg-white/10 px-3.5 py-1.5 text-sm font-medium">{formatMoney(tuition.monthlyFee)}/month</span>
          </div>
          <section className="mt-8">
            <h2 className="font-serif text-xl font-semibold">About this tuition</h2>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-slate-600 dark:text-slate-300">{tuition.description}</p>
          </section>
          <section className="mt-10 rounded-2xl border border-teal-950/10 dark:border-white/10 bg-white dark:bg-[#0C2E29] p-6">
            <h2 className="font-serif text-xl font-semibold">Your tutor</h2>
            <p className="mt-2 font-semibold">{tuition.tutorName}</p>
            <p className="text-sm text-slate-500">{tuition.tutorEmail}</p>
          </section>

          <section className="mt-10">
            <h2 className="font-serif text-xl font-semibold">Reviews</h2>
            {reviews.length ? (
              <div className="mt-4 space-y-4">
                {reviews.map((r, i) => (
                  <div key={i} className="rounded-xl border border-teal-950/10 dark:border-white/10 bg-white dark:bg-[#0C2E29] p-4">
                    <p className="text-sm font-semibold">{r.studentName} <span className="ml-1 text-[#A97B1F] dark:text-[#D9A441]">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span></p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{r.comment}</p>
                    <p className="mt-1 text-xs text-slate-400">{formatDate(r.createdAt)}</p>
                  </div>
                ))}
              </div>
            ) : <p className="mt-3 text-sm text-slate-500">No reviews yet. Students with an accepted application can leave the first review.</p>}
          </section>
        </div>

        <aside className="surface h-fit rounded-[1.6rem] p-7 shadow-xl shadow-[#073B35]/8 lg:sticky lg:top-28">
          <p className="font-serif text-3xl font-bold text-[#0B5146] dark:text-[#D9A441]">{formatMoney(tuition.monthlyFee)}<span className="text-sm font-normal text-slate-500">/month</span></p>
          {isStudent && (
            <button onClick={handleBookmark} className={`mt-4 flex w-full items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-semibold ${bookmarked ? "border-[#D9A441] bg-[#D9A441]/15 text-[#8C6414] dark:text-[#D9A441]" : "border-teal-950/15 dark:border-white/15 hover:bg-teal-950/5 dark:hover:bg-white/10"}`}>
              <Bookmark size={16} fill={bookmarked ? "currentColor" : "none"} /> {bookmarked ? "Saved" : "Save tuition"}
            </button>
          )}
          {!user ? (
            <div className="mt-4">
              <p className="text-sm text-slate-600 dark:text-slate-300">Log in as a student to apply for this tuition.</p>
              <button onClick={() => router.push("/login")} className={`${btnPrimary} mt-3 w-full`}>Login to Apply</button>
            </div>
          ) : !isStudent ? (
            <p className="mt-4 rounded-lg bg-amber-50 dark:bg-amber-950/50 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">Only students can apply for tuition. Your account role is {role}.</p>
          ) : myAppStatus ? (
            <div className="mt-4">
              <p className="rounded-lg bg-emerald-50 dark:bg-emerald-950/50 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200">You already applied — status: <strong className="capitalize">{myAppStatus}</strong>. Track it in <Link className="underline font-semibold" href="/dashboard/student/my-applications">My Applications</Link>.</p>
              {myAppStatus === "accepted" && !reviews.some((r) => r.studentEmail === user.email) && (
                <form onSubmit={handleReview} className="mt-5 space-y-3 border-t border-teal-950/10 dark:border-white/10 pt-5">
                  <p className="flex items-center gap-1.5 text-sm font-semibold"><Star size={15} /> Rate this tuition</p>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n} stars`} className={n <= rating ? "text-[#D9A441]" : "text-slate-300"}><Star size={22} fill="currentColor" /></button>
                    ))}
                  </div>
                  <textarea required value={comment} onChange={(e) => setComment(e.target.value)} rows={3} placeholder="How was learning with this tutor?" className={inputCls} />
                  <button disabled={reviewing} className={`${btnPrimary} w-full`}>{reviewing ? "Submitting…" : "Submit Review"}</button>
                </form>
              )}
            </div>
          ) : (
            <form onSubmit={handleApply} className="mt-5 space-y-3">
              <h2 className="font-semibold">Apply for this tuition</h2>
              <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone number" className={inputCls} />
              <input required value={schedule} onChange={(e) => setSchedule(e.target.value)} placeholder="Preferred schedule (e.g. Sat/Mon/Wed 5pm)" className={inputCls} />
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder="A short note about how you learn (optional)" className={inputCls} />
              <button disabled={applying} className="w-full rounded-full bg-[#D9A441] py-3.5 text-sm font-extrabold text-[#172B28] shadow-md transition hover:bg-[#E3B655] hover:-translate-y-0.5 disabled:opacity-60">{applying ? "Submitting…" : "Apply Now"}</button>
            </form>
          )}
          {user && !isStudent && <Link href="/tuitions" className={`${btnGhost} mt-4 block text-center`}>Browse Tuitions</Link>}
        </aside>
      </div>
    </main>
  );
}
