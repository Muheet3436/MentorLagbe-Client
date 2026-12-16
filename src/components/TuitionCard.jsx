import Link from "next/link";
import Image from "next/image";
import { MapPin, Monitor, BookOpen, CalendarDays, ArrowRight, Star } from "lucide-react";
import { formatMoney } from "@/lib/api";

export default function TuitionCard({ tuition }) {
  const reviews = tuition.reviews || [];
  const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : null;
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.4rem] surface shadow-[0_2px_16px_rgba(7,59,53,0.06)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_44px_rgba(7,59,53,0.16)]">
      <div className="relative h-48 shrink-0 overflow-hidden bg-[#DDE9E2] dark:bg-white/5">
        {tuition.bannerImage ? (
          <Image src={tuition.bannerImage} alt={tuition.title} fill unoptimized sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.06]" />
        ) : (
          <div className="texture-grid flex h-full items-center justify-center bg-[#073B35] text-[#D9A441]"><BookOpen size={44} /></div>
        )}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3.5">
          <span className="rounded-full bg-[#073B35]/90 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-sm shadow">
            {tuition.mode === "Online" ? <Monitor size={12} className="mr-1.5 inline -mt-0.5" /> : <MapPin size={12} className="mr-1.5 inline -mt-0.5" />}
            {tuition.mode}
          </span>
          <span className="rounded-full bg-white/95 dark:bg-[#06231F]/90 px-3 py-1.5 text-xs font-bold text-[#073B35] dark:text-[#D9A441] shadow-sm">{tuition.subject}</span>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-serif text-[1.35rem] font-semibold leading-snug text-[#172B28] dark:text-white">
          <Link href={`/tuitions/${tuition._id}`} className="transition group-hover:text-[#0B5146] dark:group-hover:text-[#D9A441]">{tuition.title}</Link>
        </h3>
        <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-muted">
          <span>{tuition.classLevel}</span>
          {tuition.daysPerWeek ? <span className="inline-flex items-center gap-1"><CalendarDays size={14} /> {tuition.daysPerWeek} days/week</span> : null}
          {avg && (
            <span className="inline-flex items-center gap-1 font-bold text-[#A97B1F] dark:text-[#D9A441]">
              <Star size={14} fill="currentColor" /> {avg} <span className="font-medium text-muted">({reviews.length})</span>
            </span>
          )}
        </p>
        <p className="mt-3 text-sm text-muted">
          with <span className="font-bold text-[#172B28] dark:text-slate-100">{tuition.tutorName}</span>
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#073B35]/8 dark:border-white/10 pt-5">
          <p>
            <span className="font-serif text-2xl font-bold text-[#073B35] dark:text-[#D9A441]">{formatMoney(tuition.monthlyFee)}</span>
            <span className="text-xs font-semibold text-muted"> /month</span>
          </p>
          <Link href={`/tuitions/${tuition._id}`} className="inline-flex items-center gap-1.5 rounded-full bg-[#073B35] px-4.5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0B5146] group-hover:gap-2.5" aria-label={`View details for ${tuition.title}`}>
            View Details <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function StatusBadge({ value }) {
  const styles = {
    approved: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    pending: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    rejected: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
    accepted: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    paid: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    pro: "bg-[#D9A441]/20 text-[#8C6414] dark:text-[#D9A441]",
    free: "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200",
    student: "bg-[#DDE9E2] text-[#073B35] dark:bg-white/10 dark:text-slate-100",
    tutor: "bg-[#073B35]/10 text-[#073B35] dark:bg-[#D9A441]/15 dark:text-[#D9A441]",
    admin: "bg-[#073B35] text-white dark:bg-[#D9A441] dark:text-[#172B28]",
  };
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${styles[value] || styles.free}`}>{value}</span>;
}
