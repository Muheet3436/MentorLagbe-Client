
"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import {
  BookOpen,
  Menu,
  X,
  User,
  LogOut,
  ChevronDown,
} from "lucide-react";

function NavbarContent() {
  const { data: session, isPending } = authClient.useSession();
  const [dropdown, setDropdown] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const pathname = usePathname();
  const router = useRouter();
  const user = session?.user;

  const links = [
    { name: "Home", href: "/" },
    { name: "All Books", href: "/books" },
  ];

  const privateLinks = [
    { name: "Add Book", href: "/add-book" },
    { name: "My Books", href: "/my-books" },
    { name: "My Borrows", href: "/my-borrows" },
  ];

  const handleLogout = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          setDropdown(false);
          router.push("/");
          router.refresh();
        },
      },
    });
  };

  const navLink = (link) => (
    <Link
      key={link.href}
      href={link.href}
      onClick={() => setMobileMenu(false)}
      className={`text-sm font-medium transition hover:text-emerald-700 ${
        pathname === link.href
          ? "text-emerald-800"
          : "text-gray-600"
      }`}
    >
      {link.name}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-[#fffdf8]/95 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-800 text-white">
            <BookOpen size={23} />
          </span>
          <span className="text-2xl font-bold tracking-tight text-emerald-950">
            BookNook
          </span>
        </Link>

        <div className="hidden items-center gap-8 lg:flex">
          {links.map(navLink)}
          {user && privateLinks.map(navLink)}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          {isPending ? (
            <div className="h-9 w-20 animate-pulse rounded-lg bg-stone-200" />
          ) : user ? (
            <div className="relative">
              <button
                onClick={() => setDropdown(!dropdown)}
                className="flex items-center gap-2 rounded-full border border-stone-200 bg-white py-1.5 pl-1.5 pr-3"
              >
                {user.image ? (
                  <Image
                    src={user.image}
                    alt={user.name || "User"}
                    width={34}
                    height={34}
                    unoptimized
                    className="h-9 w-9 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                    <User size={19} />
                  </span>
                )}

                <span className="max-w-28 truncate text-sm font-semibold text-gray-800">
                  {user.name}
                </span>

                <ChevronDown size={16} />
              </button>

              {dropdown && (
                <div className="absolute right-0 mt-3 w-52 rounded-xl border border-stone-200 bg-white p-2 shadow-xl">
                  <div className="border-b border-stone-100 px-3 py-3">
                    <p className="font-semibold text-gray-800">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-gray-500">
                      {user.email}
                    </p>
                  </div>

                  <Link
                    href="/profile"
                    onClick={() => setDropdown(false)}
                    className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-stone-100"
                  >
                    <User size={17} /> My Profile
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut size={17} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="rounded-lg bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setMobileMenu(!mobileMenu)}
          className="rounded-lg p-2 text-emerald-900 lg:hidden"
          aria-label="Toggle navigation"
        >
          {mobileMenu ? <X size={25} /> : <Menu size={25} />}
        </button>
      </nav>

      {mobileMenu && (
        <div className="border-t border-stone-200 bg-white px-6 py-5 lg:hidden">
          <div className="flex flex-col gap-5">
            {links.map(navLink)}
            {user && privateLinks.map(navLink)}

            {user ? (
              <>
                <Link
                  href="/profile"
                  onClick={() => setMobileMenu(false)}
                >
                  My Profile
                </Link>

                <button
                  onClick={handleLogout}
                  className="text-left font-semibold text-red-600"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="flex gap-3">
                <Link
                  href="/login"
                  className="font-semibold text-emerald-800"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  className="font-semibold text-emerald-800"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-50 border-b border-stone-200 bg-[#fffdf8]">
          <nav className="mx-auto flex max-w-7xl items-center px-5 py-4 lg:px-8">
            <span className="flex items-center gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-800 text-white">
                <BookOpen size={23} />
              </span>
              <span className="text-2xl font-bold text-emerald-950">
                BookNook
              </span>
            </span>
          </nav>
        </header>
      }
    >
      <NavbarContent />
    </Suspense>
  );
}
