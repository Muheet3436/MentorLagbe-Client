"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultRole = searchParams.get("role") === "tutor" ? "tutor" : "student";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
      toast.success("Account created. Please log in.");
      router.push("/login?registered=true");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally { setLoading(false); }
  }

  const inputCls = "w-full rounded-lg border border-teal-950/15 dark:border-white/15 bg-white dark:bg-white/5 px-4 py-3 text-sm outline-none focus:border-[#0e5941]";

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-2xl border border-teal-950/10 dark:border-white/10 bg-white dark:bg-[#0e2226] p-8 shadow-sm">
        <h1 className="font-serif text-3xl font-bold">Create your account</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Join MentorLagbe as a student or a tutor.</p>
        <form onSubmit={handleRegister} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="name">Full Name</label>
            <input id="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" className={inputCls} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="email">Email</label>
            <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputCls} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="password">Password</label>
            <input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" className={inputCls} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="role">I am a</label>
            <select id="role" value={role} onChange={(e) => setRole(e.target.value)} className={inputCls}>
              <option value="student">Student</option>
              <option value="tutor">Tutor</option>
            </select>
          </div>
          <button disabled={loading} className="w-full rounded-lg bg-[#0e5941] py-3 text-sm font-semibold text-white hover:bg-[#0b4634] disabled:opacity-60">
            {loading ? "Creating account…" : "Register"}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-500">Already have an account? <Link href="/login" className="font-semibold text-[#0e5941] dark:text-[#e8a020] hover:underline">Login</Link></p>
      </div>
    </main>
  );
}

export default function RegisterPage() {
  return <Suspense fallback={<div className="py-24 text-center text-sm text-slate-500">Loading…</div>}><RegisterForm /></Suspense>;
}
