
"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation } from "swiper/modules";

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";

const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const slides = [
  {
    tag: "WELCOME TO BOOKNOOK",
    title: "Every Book Opens a New World.",
    description:
      "Discover stories, explore new ideas, and find your next favorite book in our growing library.",
    button: "Explore Books",
    image:
      "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1400",
  },
  {
    tag: "YOUR NEXT ADVENTURE",
    title: "Find the Story That Speaks to You.",
    description:
      "From timeless classics to modern masterpieces, your next reading adventure starts here.",
    button: "Discover Books",
    image:
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=1400",
  },
  {
    tag: "READ. BORROW. REPEAT.",
    title: "Make Every Day a Reading Day.",
    description:
      "Browse our collection, borrow your favorites, and make reading part of your everyday life.",
    button: "Start Reading",
    image:
      "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=1400",
  },
];

const categories = [
  { name: "Fiction", icon: "📖", count: "Stories & Novels" },
  { name: "Science", icon: "🔬", count: "Explore Knowledge" },
  { name: "History", icon: "🏛️", count: "Explore the Past" },
  { name: "Romance", icon: "❤️", count: "Love & Emotions" },
  { name: "Fantasy", icon: "🪄", count: "Magical Worlds" },
  { name: "Business", icon: "💼", count: "Grow Your Career" },
];

export default function HomePage() {
  const [search, setSearch] = useState("");
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    const fetchBooks = async () => {
      try {
        const response = await fetch(`${API}/api/books/latest`);

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load books.");
        }

        setBooks(data.books || []);
      } catch (error) {
        console.error("Failed to fetch books:", error);
        setBooks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  return (
    <div className="bg-[#fffdf8]">

      {/* HERO SLIDER */}
      <section className="relative">
        {mounted ? (
          <Swiper
            modules={[Autoplay, Pagination, Navigation]}
            autoplay={{
              delay: 4500,
              disableOnInteraction: false,
            }}
            pagination={{ clickable: true }}
            navigation
            loop
            className="h-[520px] md:h-[610px]"
          >
            {slides.map((slide, index) => (
              <SwiperSlide key={index}>
                <div
                  className="relative flex h-full items-center bg-cover bg-center"
                  style={{
                    backgroundImage: `linear-gradient(90deg, rgba(9,35,27,0.94), rgba(9,35,27,0.65), rgba(9,35,27,0.15)), url('${slide.image}')`,
                  }}
                >
                  <div className="mx-auto w-full max-w-7xl px-8 lg:px-12">
                    <div className="max-w-2xl text-white">
                      <span className="inline-block rounded-full border border-white/30 px-4 py-2 text-xs font-semibold tracking-[3px]">
                        {slide.tag}
                      </span>

                      <h1 className="mt-7 text-4xl font-bold leading-tight md:text-6xl">
                        {slide.title}
                      </h1>

                      <p className="mt-6 max-w-xl text-base leading-8 text-white/80 md:text-lg">
                        {slide.description}
                      </p>

                      <Link
                        href="/books"
                        className="mt-9 inline-block rounded-lg bg-[#d6b77a] px-8 py-4 font-semibold text-emerald-950 transition hover:bg-white"
                      >
                        {slide.button} →
                      </Link>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        ) : (
          <div className="h-[520px] bg-emerald-950 md:h-[610px]" />
        )}
      </section>

      {/* SEARCH SECTION */}
      <section className="relative z-10 mx-auto -mt-10 max-w-5xl px-5">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xl md:p-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-emerald-950">
              Find Your Next Favorite Book
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Search through a world of knowledge and imagination.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              window.location.href = `/books?search=${encodeURIComponent(search)}`;
            }}
            className="mt-6 flex flex-col gap-3 sm:flex-row"
          >
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by book title or author..."
              className="flex-1 rounded-lg border border-stone-300 px-5 py-4 outline-none focus:border-emerald-700"
            />

            <button
              type="submit"
              className="rounded-lg bg-emerald-800 px-8 py-4 font-semibold text-white hover:bg-emerald-900"
            >
              Search Books
            </button>
          </form>
        </div>
      </section>

      {/* NEW ARRIVALS */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[3px] text-emerald-700">
              Fresh From Our Shelves
            </p>

            <h2 className="mt-3 text-3xl font-bold text-emerald-950 md:text-4xl">
              New Arrivals
            </h2>

            <p className="mt-3 text-gray-500">
              Explore some wonderful books to add to your reading list.
            </p>
          </div>

          <Link
            href="/books"
            className="font-semibold text-emerald-800 hover:underline"
          >
            View All Books →
          </Link>
        </div>

        {loading ? (
          <div className="py-16 text-center text-emerald-800">
            Loading new arrivals...
          </div>
        ) : books.length === 0 ? (
          <div className="rounded-xl border border-stone-200 bg-white py-16 text-center">
            <div className="text-5xl">📚</div>

            <h3 className="mt-4 text-xl font-bold text-emerald-950">
              No Books Available Yet
            </h3>

            <p className="mt-2 text-gray-500">
              New books will appear here when added to the library.
            </p>

            <Link
              href="/add-book"
              className="mt-5 inline-block rounded-lg bg-emerald-800 px-6 py-3 font-semibold text-white"
            >
              Add a Book
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-6">
            {books.map((book) => (
              <div
                key={book._id}
                className="group overflow-hidden rounded-xl border border-stone-200 bg-white transition hover:-translate-y-2 hover:shadow-xl"
              >
                <Link
                  href={`/books/${book._id}`}
                  className="block"
                  aria-label={`View details of ${book.title}`}
                >
                  <div className="flex h-56 items-center justify-center overflow-hidden bg-[#f2eee4] p-3">
                    <img
                      src={book.image}
                      alt={book.title}
                      loading="lazy"
                      className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
                    />
                  </div>
                </Link>

                <div className="p-4">
                  <span className="text-xs font-medium text-emerald-700">
                    {book.category}
                  </span>

                  <Link href={`/books/${book._id}`}>
                    <h3 className="mt-2 line-clamp-2 font-bold text-gray-900 hover:text-emerald-800">
                      {book.title}
                    </h3>
                  </Link>

                  <p className="mt-2 text-xs text-gray-500">
                    {book.author}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-gray-500">
                      Available: {book.available ?? 0}
                    </span>

                    <Link
                      href={`/books/${book._id}`}
                      className="text-xs font-semibold text-emerald-800 hover:underline"
                    >
                      Details →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* CATEGORIES */}
      <section className="bg-[#f3f0e7] py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mb-12 text-center">
            <p className="text-sm font-bold uppercase tracking-[3px] text-emerald-700">
              Explore Your Interests
            </p>

            <h2 className="mt-3 text-3xl font-bold text-emerald-950 md:text-4xl">
              Browse by Category
            </h2>

            <p className="mt-3 text-gray-500">
              There is something special for every kind of reader.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-6">
            {categories.map((category) => (
              <Link
                key={category.name}
                href={`/books?category=${encodeURIComponent(category.name)}`}
                className="rounded-xl border border-stone-200 bg-white p-7 text-center transition hover:-translate-y-2 hover:border-emerald-700 hover:shadow-lg"
              >
                <div className="text-4xl">{category.icon}</div>

                <h3 className="mt-4 font-bold text-emerald-950">
                  {category.name}
                </h3>

                <p className="mt-2 text-xs text-gray-500">
                  {category.count}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* WHY BOOKNOOK */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            <p className="text-sm font-bold uppercase tracking-[3px] text-emerald-700">
              More Than Just Books
            </p>

            <h2 className="mt-4 text-3xl font-bold leading-tight text-emerald-950 md:text-5xl">
              A Little Space for Your Biggest Imagination.
            </h2>

            <p className="mt-6 leading-8 text-gray-600">
              BookNook brings readers and wonderful books together.
              Explore our collection, discover new authors, and keep
              your reading journey moving forward.
            </p>

            <Link
              href="/books"
              className="mt-8 inline-block rounded-lg bg-emerald-800 px-7 py-3.5 font-semibold text-white hover:bg-emerald-900"
            >
              Explore Our Library →
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl bg-emerald-900 p-7 text-white">
              <div className="text-4xl">📚</div>
              <h3 className="mt-5 text-xl font-bold">Explore Books</h3>
              <p className="mt-3 text-sm leading-6 text-emerald-100/75">
                Discover books across different genres and interests.
              </p>
            </div>

            <div className="mt-10 rounded-2xl bg-[#e9dfc9] p-7 text-emerald-950">
              <div className="text-4xl">🔖</div>
              <h3 className="mt-5 text-xl font-bold">Easy Borrowing</h3>
              <p className="mt-3 text-sm leading-6 text-gray-600">
                Keep track of your borrowed books in one place.
              </p>
            </div>

            <div className="rounded-2xl bg-[#e9dfc9] p-7 text-emerald-950">
              <div className="text-4xl">🌱</div>
              <h3 className="mt-5 text-xl font-bold">Keep Growing</h3>
              <p className="mt-3 text-sm leading-6 text-gray-600">
                Learn something new with every book you read.
              </p>
            </div>

            <div className="mt-10 rounded-2xl bg-emerald-900 p-7 text-white">
              <div className="text-4xl">❤️</div>
              <h3 className="mt-5 text-xl font-bold">Reader Community</h3>
              <p className="mt-3 text-sm leading-6 text-emerald-100/75">
                Make reading a part of your everyday life.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="bg-emerald-950 px-6 py-20 text-center text-white">
        <p className="text-sm font-semibold uppercase tracking-[3px] text-emerald-300">
          Your Reading Journey Starts Here
        </p>

        <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-bold md:text-5xl">
          Ready to Discover Your Next Favorite Book?
        </h2>

        <p className="mx-auto mt-5 max-w-xl leading-7 text-emerald-100/70">
          Join BookNook today and explore a world of wonderful stories.
        </p>

        <Link
          href="/register"
          className="mt-8 inline-block rounded-lg bg-[#d6b77a] px-8 py-4 font-bold text-emerald-950 transition hover:bg-white"
        >
          Join BookNook Today →
        </Link>
      </section>

    </div>
  );
}
