"use client";

// First-time Google sign-in onboarding: pick Student or Tutor exactly once.
// Existing/confirmed users are sent straight to their role dashboard.
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { BookOpen, Users, GraduationCap, Loader2 } from "lucide-react";
import { toast } from "sonner";

function OnboardingInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending } = authClient.useSession();
  const [checking, setChecking] = useState(true);
  const [needsChoice, setNeedsChoice] = useState(false);
  // Preselection hint from the registration page's role cards. This is only a
  // UI default: the server onboarding endpoint validates and assigns the role.
  const roleHint = searchParams.get("role") === "tutor" ? "tutor" : "student";
  const [role, setRole] = useState(roleHint);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isPending) return; // session still loading — never redirect yet
    if (!session?.user) { router.replace("/login"); return; }
    (async () => {
      try {
        const data = await apiFetch("/api/me", { auth: true });
        const u = data.user;
        if (u.roleConfirmed !== false) {
          const target = u.role === "admin" ? "/dashboard/admin" : u.role === "tutor" ? "/dashboard/tutor" : "/dashboard/student";
          window.location.href = target;
          return;
        }
        setNeedsChoice(true);
      } catch {
        router.replace("/login");
      } finally { setChecking(false); }
    })();
  }, [isPending, session?.user, router]);

  async function confirmRole(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const data = await apiFetch("/api/me/onboarding", { auth: true, method: "POST", body: { role } });
      toast.success("Welcome to MentorLagbe.");
      window.location.href = data.user.role === "tutor" ? "/dashboard/tutor" : "/dashboard/student";
    } catch (err) {
      toast.error(err.message || "Could not save your role. Please try again.");
      setSaving(false);
    }
  }

  if (!needsChoice) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center px-5 py-20">
        <p className="flex items-center gap-2.5 text-sm font-bold text-muted"><Loader2 className="animate-spin" size={18} /> Checking your account…</p>
      </main>
    );
  }

  const options = [
    { value: "student", label: "Student", desc: "Find tuition batches, apply and save favourites", Icon: BookOpen },
    { value: "tutor", label: "Tutor", desc: "Post batches and mentor students", Icon: Users },
  ];

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-xl items-center px-5 py-16">
      <div className="surface w-full rounded-[1.8rem] p-8 shadow-xl sm:p-10">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#073B35] text-[#D9A441]"><GraduationCap size={24} /></span>
        <h1 className="mt-5 font-serif text-3xl font-semibold">How will you use MentorLagbe?</h1>
        <p className="mt-2 text-muted">One quick choice sets up your dashboard. Pick the role that fits — you cannot pick Admin here.</p>
        <form onSubmit={confirmRole} className="mt-7">
          <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Account type">
            {options.map(({ value, label, desc, Icon }) => (
              <button
                key={value} type="button" role="radio" aria-checked={role === value} onClick={() => setRole(value)}
                className={`rounded-2xl border-2 p-5 text-left transition ${role === value ? "border-[#073B35] bg-[#073B35] text-white shadow-lg dark:border-[#D9A441] dark:bg-[#0C2E29]" : "surface hover:border-[#0B5146]/50"}`}
              >
                <Icon size={24} className={role === value ? "text-[#D9A441]" : "text-[#0B5146] dark:text-[#D9A441]"} />
                <span className="mt-3 block font-extrabold">{label}</span>
                <span className={`mt-1 block text-xs leading-snug ${role === value ? "text-slate-300" : "text-muted"}`}>{desc}</span>
              </button>
            ))}
          </div>
          <button disabled={saving} className="mt-7 w-full rounded-full bg-[#073B35] py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-[#0B5146] disabled:opacity-60">
            {saving ? "Setting up…" : `Continue as ${role === "tutor" ? "Tutor" : "Student"}`}
          </button>
        </form>
        <p className="mt-4 text-center text-xs text-muted">Signed in as {session?.user?.email}</p>
        {checking && <span className="sr-only">Checking account status</span>}
      </div>
    </main>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={<main className="flex min-h-[60vh] items-center justify-center px-5 py-20"><p className="flex items-center gap-2.5 text-sm font-bold text-muted"><Loader2 className="animate-spin" size={18} /> Checking your account…</p></main>}>
      <OnboardingInner />
    </Suspense>
  );
}
