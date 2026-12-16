"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";

export default function DashboardIndex() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) { router.replace("/login"); return; }
    (async () => {
      try {
        const data = await apiFetch("/api/me", { auth: true });
        const role = data.user.role;
        router.replace(role === "admin" ? "/dashboard/admin" : role === "tutor" ? "/dashboard/tutor" : "/dashboard/student");
      } catch (e) { toast.error(e.message || "Could not load your dashboard."); router.replace("/login"); }
    })();
  }, [isPending, session?.user, router]);

  return <div className="py-24 text-center text-sm text-slate-500">Redirecting to your dashboard…</div>;
}
