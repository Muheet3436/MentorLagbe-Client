"use client";

import { useState, useRef, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { Eye, EyeOff, GraduationCap, Star } from "lucide-react";
import GoogleIcon from "@/components/GoogleIcon";
import { toast } from "sonner";

const inputCls = "w-full rounded-xl border border-[#073B35]/15 dark:border-white/15 bg-white dark:bg-white/5 px-4 py-3.5 text-[0.95rem] font-medium outline-none focus:border-[#0B5146] dark:focus:border-[#D9A441] transition";

function AuthPanel() {
  return (
    <div className="relative hidden overflow-hidden bg-[#073B35] text-white lg:flex lg:flex-col">
      <div className="texture-grid absolute inset-0" aria-hidden="true" />
      <div className="relative p-10">
        <span className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D9A441] text-[#172B28]"><GraduationCap size={22} /></span>
          <span className="text-xl font-extrabold tracking-tight">Mentor<span className="text-[#D9A441]">Lagbe</span></span>
        </span>
      </div>
      <div className="relative flex-1 px-10 pb-10">
        <h2 className="font-serif text-4xl font-semibold leading-tight">Your next mentor is already teaching.</h2>
        <p className="mt-4 max-w-md text-slate-200/85">Join thousands of small batches across Bangladesh — or start yours as a tutor.</p>
        <div className="relative mt-10 overflow-hidden rounded-[1.6rem] border border-white/15 shadow-2xl">
          <Image src="https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=75" alt="A tutor teaching students in a bright classroom" width={900} height={560} unoptimized className="h-64 w-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#073B35]/85 to-transparent p-5 pt-14">
            <p className="flex items-center gap-1 text-[#D9A441]">{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={14} fill="currentColor" />)}</p>
            <p className="mt-1.5 text-sm font-semibold">“The mentor reviewed my writing every week.”</p>
          </div>
        </div>
      </div>
      <p className="relative px-10 pb-8 text-xs font-semibold text-slate-300/60">Students · Tutors · Mentors — one account each.</p>
    </div>
  );
}

function LoginForm() {
  const searchParams = useSearchParams();
  // After registration we arrive with ?email=<new account>. That value is
  // the only app-supplied prefill (email only, never password) and takes
  // precedence as this form's initial state — no stored credentials are read.
  const [email, setEmail] = useState(() => {
    const q = searchParams.get("email") || "";
    return q.includes("@") ? q.trim() : "";
  });
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const submittingRef = useRef(false);

  async function handleLogin(e) {
    e.preventDefault();
    // Ref guard: state alone cannot stop rapid double-clicks fired before re-render.
    if (submittingRef.current) return;
    submittingRef.current = true;
    setLoading(true);
    try {
      const { error } = await authClient.signIn.email({ email, password });
      if (error) {
        toast.error(error.message || "Login failed. Check your email and password.");
        return;
      }
      // Verify the session is actually established (and refresh the client
      // session store) BEFORE navigating — otherwise the dashboard guard can
      // read the stale logged-out state and bounce back to /login, which is
      // what forced a second click.
      const session = await authClient.getSession().catch(() => null);
      const sessionEmail = session?.data?.user?.email;
      if (!sessionEmail || sessionEmail.toLowerCase() !== email.trim().toLowerCase()) {
        toast.error("Login could not be verified. Please try again.");
        return;
      }
      setPassword(""); // never retain submitted passwords in component state
      toast.success("Logged in successfully.");
      let target = "/dashboard/student";
      try {
        const data = await apiFetch("/api/me", { auth: true });
        target = data.user.role === "admin" ? "/dashboard/admin" : data.user.role === "tutor" ? "/dashboard/tutor" : "/dashboard/student";
      } catch { /* dashboard guard resolves the trusted role */ }
      // Hard navigation: guarantees the dashboard loads with a fresh session
      // fetch instead of a stale client-side auth store.
      window.location.href = target;
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto grid min-h-[calc(100vh-4.5rem)] w-full max-w-6xl lg:grid-cols-2">
      <div className="px-5 py-14 sm:px-10 lg:py-20">
        <div className="mx-auto w-full max-w-md">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#0B5146] dark:text-[#D9A441]">Welcome back</p>
          <h1 className="mt-3 font-serif text-4xl font-semibold">Log in to MentorLagbe</h1>
          <p className="mt-3 text-muted">One login for students, tutors and admins — we take you to the right dashboard.</p>
          {searchParams.get("registered") && <p className="mt-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950 px-4 py-3.5 text-sm font-semibold text-emerald-800 dark:text-emerald-200">Account created. Please log in.</p>}
          <form onSubmit={handleLogin} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-bold" htmlFor="email">Email</label>
              <input id="email" name="username" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputCls} autoComplete="username" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-bold" htmlFor="password">Password</label>
              <div className="relative">
                <input id="password" name="password" type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" className={`${inputCls} pr-12`} autoComplete="current-password" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-muted hover:text-[#073B35] dark:hover:text-white transition">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} aria-busy={loading} className="w-full rounded-full bg-[#073B35] py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-[#0B5146] hover:-translate-y-0.5 disabled:opacity-60">
              {loading ? "Logging in…" : "Login"}
            </button>
          </form>
          <div className="my-6 flex items-center gap-4" aria-hidden="true">
            <span className="h-px flex-1 bg-[#073B35]/12 dark:bg-white/15" />
            <span className="text-xs font-bold uppercase tracking-wider text-muted">or</span>
            <span className="h-px flex-1 bg-[#073B35]/12 dark:bg-white/15" />
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={async () => {
              setLoading(true);
              try {
                await authClient.signIn.social({ provider: "google", callbackURL: "/dashboard/onboarding" });
              } catch {
                toast.error("Google sign-in could not be started. Please try again or use email login.");
                setLoading(false);
              }
            }}
            className="surface flex w-full items-center justify-center gap-3 rounded-full py-3.5 text-sm font-extrabold shadow-sm transition hover:-translate-y-0.5 hover:shadow disabled:opacity-60"
          >
            <GoogleIcon size={19} />
            Continue with Google
          </button>
          <p className="mt-3.5 text-center text-xs text-muted">New here? You will choose Student or Tutor right after Google sign-in.</p>
          <p className="mt-7 text-center text-sm text-muted">New to MentorLagbe? <Link href="/register" className="font-extrabold text-[#0B5146] dark:text-[#D9A441] hover:underline">Create an account</Link></p>
        </div>
      </div>
      <AuthPanel />
    </main>
  );
}

function LoginFormKeyed() {
  const searchParams = useSearchParams();
  // Remount (fresh state) whenever the arrival parameters change, so a
  // previously visited login form can never restore stale credentials.
  // The registration handoff (?email=...) is the only app-supplied prefill.
  const navKey = `${searchParams.get("registered") || ""}|${searchParams.get("email") || ""}`;
  return <LoginForm key={navKey} />;
}

export default function LoginPage() {
  return <Suspense fallback={<div className="py-24 text-center text-sm font-semibold text-muted">Loading…</div>}><LoginFormKeyed /></Suspense>;
}
