import Link from "next/link";
import { Mail, Phone, MapPin, Facebook, Youtube, Instagram } from "lucide-react";
import { Logo } from "@/components/Navbar";

export function XIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-label="X">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="bg-[#0b2c2c] text-slate-200 dark:bg-[#050f12]">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4 lg:px-8">
        <div>
          <div className="text-white [&_span]:text-white"><Logo /></div>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">Find a tutor. Build a batch. Learn with a mentor who actually shows up.</p>
          <div className="mt-5 flex gap-3">
            <a href="#" aria-label="Facebook" className="rounded-full bg-white/10 p-2.5 hover:bg-[#e8a020] hover:text-[#12272a] transition"><Facebook size={16} /></a>
            <a href="#" aria-label="X" className="rounded-full bg-white/10 p-2.5 hover:bg-[#e8a020] hover:text-[#12272a] transition"><XIcon size={15} /></a>
            <a href="#" aria-label="Instagram" className="rounded-full bg-white/10 p-2.5 hover:bg-[#e8a020] hover:text-[#12272a] transition"><Instagram size={16} /></a>
            <a href="#" aria-label="YouTube" className="rounded-full bg-white/10 p-2.5 hover:bg-[#e8a020] hover:text-[#12272a] transition"><Youtube size={16} /></a>
          </div>
        </div>
        <div>
          <h3 className="font-semibold text-white">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
            <li><Link href="/tuitions" className="hover:text-white">Browse Tuitions</Link></li>
            <li><Link href="/pricing" className="hover:text-white">Pricing</Link></li>
            <li><Link href="/register" className="hover:text-white">Become a Tutor</Link></li>
            <li><Link href="/login" className="hover:text-white">Login</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-semibold text-white">Popular Subjects</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
            {["Mathematics", "Physics", "Chemistry", "Programming", "IELTS"].map((s) => (
              <li key={s}><Link href={`/tuitions?subject=${encodeURIComponent(s)}`} className="hover:text-white">{s}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-semibold text-white">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-400">
            <li className="flex items-center gap-2"><Mail size={15} /> hello@mentorlagbe.com</li>
            <li className="flex items-center gap-2"><Phone size={15} /> +880 1700-000000</li>
            <li className="flex items-center gap-2"><MapPin size={15} /> Dhaka, Bangladesh</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-5 py-5 text-center text-xs text-slate-500 lg:px-8">
          © {new Date().getFullYear()} MentorLagbe. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
