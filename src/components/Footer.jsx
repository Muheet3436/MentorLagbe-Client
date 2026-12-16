import Link from "next/link";
import { Mail, MessageCircle, MessageSquare, MapPin } from "lucide-react";
import { Logo } from "@/components/Navbar";
import CopyrightYear from "@/components/CopyrightYear";

const strokeProps = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
export function FacebookIcon() {
  return <svg {...strokeProps} aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>;
}
export function InstagramIcon() {
  return <svg {...strokeProps} aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>;
}
export function XIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const CONTACT_ME = [
  { label: "Email", value: "muheet3436@gmail.com", href: "mailto:muheet3436@gmail.com", external: false, Icon: Mail },
  { label: "WhatsApp", value: "01629994843", href: "https://wa.me/8801629994843", external: true, Icon: MessageCircle },
  { label: "Discord", value: "Abdul Al Muheet", href: "https://discord.com/users/1544770275147645109", external: true, Icon: MessageSquare },
  { label: "Facebook", value: "@abdulal.muheet", href: "https://www.facebook.com/abdulal.muheet", external: true, Icon: FacebookIcon },
  { label: "Instagram", value: "@al_muheet_", href: "https://www.instagram.com/al_muheet_/", external: true, Icon: InstagramIcon },
];

const SOCIALS = [
  { label: "Facebook", href: "https://www.facebook.com/abdulal.muheet", Icon: FacebookIcon },
  { label: "Instagram", href: "https://www.instagram.com/al_muheet_/", Icon: InstagramIcon },
  { label: "WhatsApp", href: "https://wa.me/8801629994843", Icon: MessageCircle },
  { label: "Discord", href: "https://discord.com/users/1544770275147645109", Icon: MessageSquare },
];

export default function Footer() {
  return (
    <footer className="bg-[#073B35] text-slate-200 dark:bg-[#041613]">
      <div className="texture-grid">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr] lg:px-8">
          <div>
            <div className="text-white [&_span]:text-white"><Logo /></div>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-slate-300/80">
              Find a tutor. Build a batch. Learn with a mentor who actually shows up.
            </p>
            <div className="mt-6 flex gap-3">
              {SOCIALS.map(({ label, href, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="rounded-full bg-white/10 p-2.5 text-white transition hover:bg-[#D9A441] hover:text-[#172B28] hover:-translate-y-0.5">
                  <Icon />
                </a>
              ))}
              <a href="https://x.com" target="_blank" rel="noopener noreferrer" aria-label="X (Twitter)" className="rounded-full bg-white/10 p-2.5 text-white transition hover:bg-[#D9A441] hover:text-[#172B28] hover:-translate-y-0.5">
                <XIcon />
              </a>
            </div>
            <p className="mt-6 flex items-center gap-2 text-sm text-slate-300/70"><MapPin size={15} className="text-[#D9A441]" /> Dhaka, Bangladesh</p>
          </div>

          <nav aria-label="Explore">
            <h3 className="font-serif text-lg font-semibold text-white">Explore</h3>
            <ul className="mt-5 space-y-3 text-sm text-slate-300/80">
              <li><Link href="/tuitions" className="transition hover:text-[#D9A441]">Browse Tuitions</Link></li>
              <li><Link href="/pricing" className="transition hover:text-[#D9A441]">Pricing</Link></li>
              <li><Link href="/register?role=tutor" className="transition hover:text-[#D9A441]">Become a Tutor</Link></li>
              <li><Link href="/register?role=student" className="transition hover:text-[#D9A441]">Join as Student</Link></li>
              <li><Link href="/login" className="transition hover:text-[#D9A441]">Login</Link></li>
            </ul>
          </nav>

          <nav aria-label="Popular subjects">
            <h3 className="font-serif text-lg font-semibold text-white">Popular Subjects</h3>
            <ul className="mt-5 space-y-3 text-sm text-slate-300/80">
              {["Mathematics", "Physics", "Chemistry", "Programming", "IELTS"].map((s) => (
                <li key={s}><Link href={`/tuitions?subject=${encodeURIComponent(s)}`} className="transition hover:text-[#D9A441]">{s}</Link></li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="font-serif text-lg font-semibold text-white">Contact Me</h3>
            <p className="mt-2 text-sm text-slate-300/70">Questions about MentorLagbe? Reach me directly:</p>
            <ul className="mt-5 space-y-1.5">
              {CONTACT_ME.map(({ label, value, href, external, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition hover:bg-white/10"
                    aria-label={`${label}: ${value}`}
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#D9A441] transition group-hover:bg-[#D9A441] group-hover:text-[#172B28]">
                      <Icon size={16} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[0.7rem] font-bold uppercase tracking-wider text-slate-400">{label}</span>
                      <span className="block truncate text-sm font-semibold text-white group-hover:text-[#D9A441] transition">{value}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-5 py-5 text-center text-xs text-slate-400 sm:flex-row sm:text-left lg:px-8">
          <p>© <CopyrightYear /> MentorLagbe. All rights reserved.</p>
          <p>Designed &amp; built by <a href="mailto:muheet3436@gmail.com" className="font-semibold text-slate-200 hover:text-[#D9A441] transition">Abdul Al Muheet</a></p>
        </div>
      </div>
    </footer>
  );
}
