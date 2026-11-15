
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#102f27] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-3 lg:px-8">

        {/* BRAND */}
        <div>
          <Link href="/" className="flex items-center gap-2">
            <span className="text-3xl">📚</span>
            <span className="text-2xl font-bold">BookNook</span>
          </Link>

          <p className="mt-4 max-w-sm text-sm leading-7 text-emerald-100/75">
            A little corner for curious minds. Discover wonderful stories,
            borrow your next favorite book, and make reading a daily habit.
          </p>
        </div>

        {/* QUICK LINKS */}
        <div>
          <h3 className="mb-5 text-lg font-semibold">Quick Links</h3>

          <div className="flex flex-col gap-3 text-sm text-emerald-100/75">
            <Link href="/">Home</Link>
            <Link href="/books">All Books</Link>
            <Link href="/add-book">Add Book</Link>
            <Link href="/my-books">My Books</Link>
            <Link href="/my-borrows">My Borrows</Link>
          </div>
        </div>

        {/* CONTACT */}
        <div>
          <h3 className="mb-5 text-lg font-semibold">Get in Touch</h3>

          <div className="space-y-4 text-sm text-emerald-100/75">

            <a
              href="mailto:muheet3436@gmail.com"
              className="block transition hover:text-white"
            >
              ✉ muheet3436@gmail.com
            </a>

            <p>📍 Bangladesh</p>

            <a
              href="https://wa.me/8801629994844"
              target="_blank"
              rel="noopener noreferrer"
              className="block transition hover:text-white"
            >
              ☎ WhatsApp: +8801629994844
            </a>

            <div className="flex flex-wrap gap-5 pt-2">

              <a
                href="https://www.facebook.com/abdulal.muheet"
                target="_blank"
                rel="noopener noreferrer"
                className="transition hover:text-white hover:underline"
              >
                Facebook
              </a>

              <a
                href="https://www.instagram.com/al_muheet_?rpxt=NzRsYXZhYXF6cDJs"
                target="_blank"
                rel="noopener noreferrer"
                className="transition hover:text-white hover:underline"
              >
                Instagram
              </a>

              <a
                href="https://wa.me/8801629994844"
                target="_blank"
                rel="noopener noreferrer"
                className="transition hover:text-white hover:underline"
              >
                WhatsApp
              </a>

            </div>
          </div>
        </div>

      </div>

      {/* COPYRIGHT */}
      <div className="border-t border-white/10 px-6 py-5 text-center text-xs text-emerald-100/60">
        © 2026 BookNook. All rights reserved.
      </div>
    </footer>
  );
}
