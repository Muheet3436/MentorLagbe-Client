"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await authClient.signIn.email({ email, password });
      if (error) return toast.error(error.message || "Login failed. Check your email and password.");
      toast.success("Logged in successfully.");
      // Resolve trusted role from the backend to land on the right dashboard.
      let target = "/dashboard/student";
      try {
        const data = await apiFetch("/api/me", { auth: true });
        target = data.user.role === "admin" ? "/dashboard/admin" : data.user.role === "tutor" ? "/dashboard/tutor" : "/dashboard/student";
      } catch { /* keep default; dashboard guard resolves the trusted role */ }
      router.push(target);
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally { setLoading(false); }
  }

  const inputCls = "w-full rounded-lg border border-teal-950/15 dark:border-white/15 bg-white dark:bg-white/5 px-4 py-3 text-sm outline-none focus:border-[#0e5941]";

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-2xl border border-teal-950/10 dark:border-white/10 bg-white dark:bg-[#0e2226] p-8 shadow-sm">
        <h1 className="font-serif text-3xl font-bold">Welcome back</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Log in to your MentorLagbe account.</p>
        {searchParams.get("registered") && <p className="mt-4 rounded-lg bg-emerald-50 dark:bg-emerald-950 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200">Account created. Please log in.</p>}
        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="email">Email</label>
            <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputCls} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="password">Password</label>
            <input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" className={inputCls} />
          </div>
          <button disabled={loading} className="w-full rounded-lg bg-[#0e5941] py-3 text-sm font-semibold text-white hover:bg-[#0b4634] disabled:opacity-60">
            {loading ? "Logging in…" : "Login"}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-500">New to MentorLagbe? <Link href="/register" className="font-semibold text-[#0e5941] dark:text-[#e8a020] hover:underline">Register</Link></p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return <Suspense fallback={<div className="py-24 text-center text-sm text-slate-500">Loading…</div>}><LoginForm /></Suspense>;
}
