"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { ThemeToggle } from "@/components/ThemeProvider";
import { GraduationCap, Menu, X, User, LogOut, LayoutDashboard } from "lucide-react";
import { toast } from "sonner";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0e5941] text-white dark:bg-[#e8a020] dark:text-[#12272a]">
        <GraduationCap size={21} />
      </span>
      <span className="text-xl font-bold tracking-tight">Mentor<span className="text-[#0e5941] dark:text-[#e8a020]">Lagbe</span></span>
    </Link>
  );
}

export default function Navbar() {
  const { data: session, isPending } = authClient.useSession();
  const [dropdown, setDropdown] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const user = session?.user;
  const role = user?.role || "student";
  const dashboardHref = role === "admin" ? "/dashboard/admin" : role === "tutor" ? "/dashboard/tutor" : "/dashboard/student";

  const handleLogout = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          setDropdown(false);
          toast.success("Logged out successfully.");
          router.push("/");
          router.refresh();
        },
      },
    });
  };

  const links = [
    { name: "Home", href: "/" },
    { name: "Browse Tuitions", href: "/tuitions" },
    { name: "Pricing", href: "/pricing" },
  ];

  const linkCls = (href) =>
    `text-sm font-medium transition ${pathname === href ? "text-[#0e5941] dark:text-[#e8a020]" : "text-slate-600 dark:text-slate-300 hover:text-[#0e5941] dark:hover:text-white"}`;

  return (
    <header className="sticky top-0 z-50 border-b border-teal-950/10 dark:border-white/10 bg-[#f6f8f7]/95 dark:bg-[#081519]/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 lg:px-8">
        <Logo />
        <div className="hidden items-center gap-8 lg:flex">
          {links.map((l) => <Link key={l.href} href={l.href} className={linkCls(l.href)}>{l.name}</Link>)}
          {user && <Link href={dashboardHref} className={linkCls(dashboardHref)}>Dashboard</Link>}
        </div>
        <div className="hidden items-center gap-3 lg:flex">
          <ThemeToggle />
          {isPending ? (
            <div className="h-9 w-20 animate-pulse rounded-lg bg-slate-200 dark:bg-white/10" />
          ) : user ? (
            <div className="relative">
              <button onClick={() => setDropdown(!dropdown)} className="flex items-center gap-2 rounded-full border border-teal-950/10 dark:border-white/15 bg-white dark:bg-white/5 py-1.5 pl-1.5 pr-3">
                {user.image ? (
                  <Image src={user.image} alt={user.name || "User"} width={32} height={32} unoptimized className="h-8 w-8 rounded-full object-cover" />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0e5941] text-white"><User size={16} /></span>
                )}
                <span className="max-w-28 truncate text-sm font-semibold">{user.name}</span>
                <span className="rounded-full bg-[#e8a020]/20 text-[#8a6103] dark:text-[#e8a020] px-2 py-0.5 text-xs font-semibold capitalize">{role}</span>
              </button>
              {dropdown && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-teal-950/10 dark:border-white/10 bg-white dark:bg-[#0e2226] p-2 shadow-xl">
                  <div className="border-b border-slate-100 dark:border-white/10 px-3 py-2">
                    <p className="font-semibold text-sm truncate">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                  </div>
                  <Link href={dashboardHref} onClick={() => setDropdown(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-white/10"><LayoutDashboard size={16} /> Dashboard</Link>
                  <Link href="/dashboard/profile" onClick={() => setDropdown(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-white/10"><User size={16} /> My Profile</Link>
                  <button onClick={handleLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"><LogOut size={16} /> Logout</button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/login" className="rounded-lg px-4 py-2 text-sm font-semibold text-[#0e5941] dark:text-white hover:bg-[#0e5941]/5">Login</Link>
              <Link href="/register" className="rounded-lg bg-[#0e5941] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0b4634]">Register</Link>
            </>
          )}
        </div>
        <button onClick={() => setMobileMenu(!mobileMenu)} className="rounded-lg p-2 lg:hidden" aria-label="Toggle menu">
          {mobileMenu ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>
      {mobileMenu && (
        <div className="border-t border-teal-950/10 dark:border-white/10 px-6 py-5 lg:hidden">
          <div className="flex flex-col gap-4">
            {links.map((l) => <Link key={l.href} href={l.href} onClick={() => setMobileMenu(false)} className={linkCls(l.href)}>{l.name}</Link>)}
            {user && <Link href={dashboardHref} onClick={() => setMobileMenu(false)} className={linkCls(dashboardHref)}>Dashboard</Link>}
            <div className="flex items-center gap-3 pt-2">
              <ThemeToggle />
              {user ? (
                <button onClick={handleLogout} className="font-semibold text-red-600 text-sm">Logout</button>
              ) : (
                <>
                  <Link href="/login" onClick={() => setMobileMenu(false)} className="font-semibold text-[#0e5941] text-sm">Login</Link>
                  <Link href="/register" onClick={() => setMobileMenu(false)} className="rounded-lg bg-[#0e5941] px-4 py-2 text-sm font-semibold text-white">Register</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
