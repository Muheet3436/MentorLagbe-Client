import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";

const strokeProps = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
export function FacebookIcon() {
  return <svg {...strokeProps} aria-label="Facebook"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>;
}
export function InstagramIcon() {
  return <svg {...strokeProps} aria-label="Instagram"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>;
}
export function YoutubeIcon() {
  return <svg {...strokeProps} aria-label="YouTube"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" /><path d="m10 15 5-3-5-3z" /></svg>;
}
import { Logo } from "@/components/Navbar";
import CopyrightYear from "@/components/CopyrightYear";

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
            <a href="#" aria-label="Facebook" className="rounded-full bg-white/10 p-2.5 hover:bg-[#e8a020] hover:text-[#12272a] transition"><FacebookIcon /></a>
            <a href="#" aria-label="X" className="rounded-full bg-white/10 p-2.5 hover:bg-[#e8a020] hover:text-[#12272a] transition"><XIcon size={15} /></a>
            <a href="#" aria-label="Instagram" className="rounded-full bg-white/10 p-2.5 hover:bg-[#e8a020] hover:text-[#12272a] transition"><InstagramIcon /></a>
            <a href="#" aria-label="YouTube" className="rounded-full bg-white/10 p-2.5 hover:bg-[#e8a020] hover:text-[#12272a] transition"><YoutubeIcon /></a>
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
          © <CopyrightYear /> MentorLagbe. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
