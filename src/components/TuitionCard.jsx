import Link from "next/link";
import Image from "next/image";
import { MapPin, Monitor, BookOpen, CalendarDays } from "lucide-react";
import { formatMoney } from "@/lib/api";

export default function TuitionCard({ tuition }) {
  const reviews = tuition.reviews || [];
  const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : null;
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-teal-950/10 dark:border-white/10 bg-white dark:bg-[#0e2226] shadow-sm hover:shadow-md transition">
      <div className="relative h-44 bg-[#0e5941]/10">
        {tuition.bannerImage ? (
          <Image src={tuition.bannerImage} alt={tuition.title} fill unoptimized className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
        ) : (
          <div className="flex h-full items-center justify-center text-[#0e5941] dark:text-[#e8a020]"><BookOpen size={40} /></div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-[#0b2c2c]/85 px-3 py-1 text-xs font-semibold text-white">
          {tuition.mode === "Online" ? <Monitor size={12} className="mr-1 inline" /> : <MapPin size={12} className="mr-1 inline" />}
          {tuition.mode}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-serif text-xl font-semibold leading-snug">{tuition.title}</h3>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          {tuition.subject} · {tuition.classLevel}
          {tuition.daysPerWeek ? <> · <CalendarDays size={13} className="inline" /> {tuition.daysPerWeek} days/week</> : null}
        </p>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">by <span className="font-semibold text-slate-700 dark:text-slate-200">{tuition.tutorName}</span>
          {avg && <span className="ml-2 text-[#b97e0a] dark:text-[#e8a020] font-semibold">★ {avg} ({reviews.length})</span>}
        </p>
        <div className="mt-auto flex items-end justify-between pt-4">
          <p className="text-lg font-bold text-[#0e5941] dark:text-[#e8a020]">{formatMoney(tuition.monthlyFee)}<span className="text-xs font-normal text-slate-500">/month</span></p>
          <Link href={`/tuitions/${tuition._id}`} className="rounded-lg bg-[#0e5941] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0b4634]">View Details</Link>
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
    pro: "bg-[#e8a020]/20 text-[#8a6103] dark:text-[#e8a020]",
    free: "bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-200",
  };
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${styles[value] || styles.free}`}>{value}</span>;
}
