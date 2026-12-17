"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Eye, EyeOff, GraduationCap, BookOpen, Users, Star } from "lucide-react";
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
        <h2 className="font-serif text-4xl font-semibold leading-tight">Teach it. Learn it. MentorLagbe it.</h2>
        <p className="mt-4 max-w-md text-slate-200/85">Students find approved batches. Tutors post theirs and manage applications in one place.</p>
        <div className="relative mt-10 overflow-hidden rounded-[1.6rem] border border-white/15 shadow-2xl">
          <Image src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=75" alt="Education materials on a study desk" width={900} height={560} unoptimized className="h-64 w-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#073B35]/85 to-transparent p-5 pt-14">
            <p className="flex items-center gap-1 text-[#D9A441]">{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={14} fill="currentColor" />)}</p>
            <p className="mt-1.5 text-sm font-semibold">“Applications arrive with the schedule attached.”</p>
          </div>
        </div>
      </div>
      <p className="relative px-10 pb-8 text-xs font-semibold text-slate-300/60">Free to start. Pro only when you outgrow the limits.</p>
    </div>
  );
}

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultRole = searchParams.get("role") === "tutor" ? "tutor" : "student";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState(defaultRole);
  const [loading, setLoading] = useState(false);

  async function handleRegister(e) {
    e.preventDefault();
    if (password.length < 6) return toast.error("Password must be at least 6 characters long.");
    if (!/[A-Z]/.test(password)) return toast.error("Password must contain an uppercase letter.");
    if (!/[a-z]/.test(password)) return toast.error("Password must contain a lowercase letter.");
    setLoading(true);
    try {
      const { error } = await authClient.signUp.email({
        name, email, password, role,
        callbackURL: role === "tutor" ? "/dashboard/tutor" : "/dashboard/student",
      });
      if (error) return toast.error(error.message || "Registration failed.");
      // Clear sensitive form state so nothing from this registration can
      // leak into a later login attempt in the same session. Only the newly
      // registered email (never the password) is handed to the Login page.
      const registeredEmail = email.trim();
      setName(""); setEmail(""); setPassword("");
      toast.success("Account created. Please log in.");
      router.push(`/login?registered=true&email=${encodeURIComponent(registeredEmail)}`);
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally { setLoading(false); }
  }

  const roleOptions = [
    { value: "student", label: "Student", desc: "Find and apply to tuition batches", Icon: BookOpen },
    { value: "tutor", label: "Tutor", desc: "Post batches and mentor students", Icon: Users },
  ];

  return (
    <main className="mx-auto grid min-h-[calc(100vh-4.5rem)] w-full max-w-6xl lg:grid-cols-2">
      <div className="px-5 py-14 sm:px-10 lg:py-20">
        <div className="mx-auto w-full max-w-md">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#0B5146] dark:text-[#D9A441]">Create your account</p>
          <h1 className="mt-3 font-serif text-4xl font-semibold">Join MentorLagbe</h1>
          <p className="mt-3 text-muted">Choose how you will use the platform.</p>
          <form onSubmit={handleRegister} className="mt-8 space-y-5">
            <div>
              <span className="mb-2.5 block text-sm font-bold" id="role-label">I am a</span>
              <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-labelledby="role-label">
                {roleOptions.map(({ value, label, desc, Icon }) => (
                  <button
                    key={value} type="button" role="radio" aria-checked={role === value}
                    onClick={() => setRole(value)}
                    className={`rounded-2xl border-2 p-4 text-left transition ${role === value ? "border-[#073B35] bg-[#073B35] text-white shadow-lg dark:border-[#D9A441] dark:bg-[#0C2E29]" : "surface hover:border-[#0B5146]/50"}`}
                  >
                    <Icon size={22} className={role === value ? "text-[#D9A441]" : "text-[#0B5146] dark:text-[#D9A441]"} />
                    <span className="mt-2.5 block font-extrabold">{label}</span>
                    <span className={`mt-0.5 block text-xs leading-snug ${role === value ? "text-slate-300" : "text-muted"}`}>{desc}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-bold" htmlFor="name">Full Name</label>
              <input id="name" name="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" className={inputCls} autoComplete="name" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-bold" htmlFor="email">Email</label>
              <input id="email" name="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputCls} autoComplete="email" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-bold" htmlFor="password">Password</label>
              <div className="relative">
                <input id="password" name="password" type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters, with upper & lower case" className={`${inputCls} pr-12`} autoComplete="new-password" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-muted hover:text-[#073B35] dark:hover:text-white transition">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} aria-busy={loading} className="w-full rounded-full bg-[#073B35] py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-[#0B5146] hover:-translate-y-0.5 disabled:opacity-60">
              {loading ? "Creating account…" : "Create Account"}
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
            aria-busy={loading}
            onClick={async () => {
              if (loading) return;
              setLoading(true);
              try {
                // Role hint travels in the OAuth callback URL only as a UI
                // preselection. The server-verified onboarding endpoint makes
                // the one-time, Student/Tutor-only assignment after sign-in.
                await authClient.signIn.social({ provider: "google", callbackURL: `/dashboard/onboarding?role=${role}` });
              } catch {
                toast.error("Google sign-up could not be started. Please try again or use email registration.");
                setLoading(false);
              }
            }}
            className="surface flex w-full items-center justify-center gap-3 rounded-full py-3.5 text-sm font-extrabold shadow-sm transition hover:-translate-y-0.5 hover:shadow disabled:opacity-60"
          >
            <GoogleIcon size={19} />
            {loading ? "Redirecting to Google…" : "Continue with Google"}
          </button>
          <p className="mt-3.5 text-center text-xs text-muted">New Google accounts confirm Student or Tutor right after sign-in.</p>
          <p className="mt-7 text-center text-sm text-muted">Already have an account? <Link href="/login" className="font-extrabold text-[#0B5146] dark:text-[#D9A441] hover:underline">Login</Link></p>
        </div>
      </div>
      <AuthPanel />
    </main>
  );
}

export default function RegisterPage() {
  return <Suspense fallback={<div className="py-24 text-center text-sm font-semibold text-muted">Loading…</div>}><RegisterForm /></Suspense>;
}
