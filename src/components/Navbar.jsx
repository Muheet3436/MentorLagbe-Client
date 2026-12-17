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
    <Link href="/" className="flex items-center gap-2.5" aria-label="MentorLagbe home">
      <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#073B35] text-white dark:bg-[#D9A441] dark:text-[#172B28] shadow-sm">
        <GraduationCap size={22} />
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[#D9A441] ring-2 ring-[#F8F6F0] dark:bg-[#0B5146] dark:ring-[#06231F]" />
      </span>
      <span className="text-[1.35rem] font-extrabold tracking-tight">
        Mentor<span className="text-[#0B5146] dark:text-[#D9A441]">Lagbe</span>
      </span>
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
          // Hard navigation: a full reload destroys the SPA session, the
          // Next.js router cache, and every component's in-memory state
          // (including any previously typed login credentials), so nothing
          // from the last user can resurface on the Login page.
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- intentional hard navigation after logout
          window.location.href = "/login";
        },
      },
    });
  };

  const links = [
    { name: "Home", href: "/" },
    { name: "Browse Tuitions", href: "/tuitions" },
    { name: "Pricing", href: "/pricing" },
  ];
  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  const linkCls = (href) =>
    `relative px-1 py-2 text-[0.95rem] font-semibold transition ${isActive(href) ? "text-[#073B35] dark:text-[#D9A441]" : "text-[#4b5c57] dark:text-slate-300 hover:text-[#073B35] dark:hover:text-white"} after:absolute after:left-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-[#D9A441] after:transition-all ${isActive(href) ? "after:w-full" : "after:w-0 hover:after:w-full"}`;

  return (
    <header className="sticky top-0 z-50 border-b border-[#073B35]/10 dark:border-white/10 bg-[#F8F6F0]/85 dark:bg-[#06231F]/85 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 lg:px-8" aria-label="Main navigation">
        <Logo />
        <div className="hidden items-center gap-8 lg:flex">
          {links.map((l) => <Link key={l.href} href={l.href} className={linkCls(l.href)} aria-current={isActive(l.href) ? "page" : undefined}>{l.name}</Link>)}
          {user && <Link href={dashboardHref} className={linkCls(dashboardHref)}>Dashboard</Link>}
        </div>
        <div className="hidden items-center gap-3 lg:flex">
          <ThemeToggle />
          {isPending ? (
            <div className="h-10 w-24 animate-pulse rounded-full bg-slate-200 dark:bg-white/10" />
          ) : user ? (
            <div className="relative">
              <button onClick={() => setDropdown(!dropdown)} className="flex items-center gap-2.5 rounded-full border border-[#073B35]/15 dark:border-white/15 bg-white dark:bg-white/5 py-1.5 pl-1.5 pr-3 shadow-sm hover:shadow transition" aria-haspopup="menu" aria-expanded={dropdown}>
                {user.image ? (
                  <Image src={user.image} alt={user.name || "User"} width={34} height={34} unoptimized className="h-8.5 w-8.5 rounded-full object-cover ring-2 ring-[#D9A441]/50" />
                ) : (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#073B35] text-white"><User size={17} /></span>
                )}
                <span className="max-w-28 truncate text-sm font-bold">{user.name}</span>
                <span className="rounded-full bg-[#D9A441]/20 px-2.5 py-0.5 text-xs font-bold capitalize text-[#8C6414] dark:text-[#D9A441]">{role}</span>
              </button>
              {dropdown && (
                <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-[#073B35]/10 dark:border-white/10 bg-white dark:bg-[#0C2E29] p-2 shadow-2xl" role="menu">
                  <div className="border-b border-slate-100 dark:border-white/10 px-3 py-2.5">
                    <p className="font-bold text-sm truncate">{user.name}</p>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                  </div>
                  <Link href={dashboardHref} onClick={() => setDropdown(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-[#EFF4F0] dark:hover:bg-white/10 transition"><LayoutDashboard size={16} /> Dashboard</Link>
                  <Link href="/dashboard/profile" onClick={() => setDropdown(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-[#EFF4F0] dark:hover:bg-white/10 transition"><User size={16} /> My Profile</Link>
                  <button onClick={handleLogout} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition"><LogOut size={16} /> Logout</button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/login" className="rounded-full px-5 py-2.5 text-sm font-bold text-[#073B35] dark:text-white hover:bg-[#073B35]/5 dark:hover:bg-white/10 transition">Login</Link>
              <Link href="/register" className="rounded-full bg-[#073B35] px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#0B5146] hover:shadow transition">Register</Link>
            </>
          )}
        </div>
        <button onClick={() => setMobileMenu(!mobileMenu)} className="rounded-xl border border-[#073B35]/15 dark:border-white/15 p-2.5 lg:hidden" aria-label="Toggle navigation menu" aria-expanded={mobileMenu}>
          {mobileMenu ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>
      {mobileMenu && (
        <div className="border-t border-[#073B35]/10 dark:border-white/10 px-6 py-5 lg:hidden bg-[#F8F6F0] dark:bg-[#06231F]">
          <div className="flex flex-col gap-4">
            {links.map((l) => <Link key={l.href} href={l.href} onClick={() => setMobileMenu(false)} className={linkCls(l.href)}>{l.name}</Link>)}
            {user && <Link href={dashboardHref} onClick={() => setMobileMenu(false)} className={linkCls(dashboardHref)}>Dashboard</Link>}
            <div className="flex items-center gap-3 pt-2">
              <ThemeToggle />
              {user ? (
                <button onClick={handleLogout} className="font-bold text-red-600 text-sm">Logout</button>
              ) : (
                <>
                  <Link href="/login" onClick={() => setMobileMenu(false)} className="font-bold text-[#073B35] dark:text-white text-sm">Login</Link>
                  <Link href="/register" onClick={() => setMobileMenu(false)} className="rounded-full bg-[#073B35] px-5 py-2.5 text-sm font-bold text-white">Register</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
