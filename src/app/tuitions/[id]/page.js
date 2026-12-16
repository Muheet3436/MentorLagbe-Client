import { Suspense } from "react";
import TuitionDetail from "@/components/TuitionDetail";

export const instant = false;

export default function TuitionDetailsPage({ params }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-5 py-16"><div className="h-80 animate-pulse rounded-2xl bg-slate-200 dark:bg-white/10" /></div>}>
      <TuitionDetail params={params} />
    </Suspense>
  );
}
