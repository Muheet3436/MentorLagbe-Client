
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function BooksContent() {
  const searchParams = useSearchParams();

  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState(
    searchParams.get("search") || ""
  );
  const [category, setCategory] = useState(
    searchParams.get("category") || ""
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBooks = async (searchValue = search, categoryValue = category) => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();

      if (searchValue.trim()) {
        params.set("search", searchValue.trim());
      }

      if (categoryValue) {
        params.set("category", categoryValue);
      }

      const response = await fetch(
        `${API}/api/books?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error("Unable to load books.");
      }

      const data = await response.json();
      setBooks(data.books || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [category]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchBooks(search, category);
  };

  const handleCategoryChange = (e) => {
    setCategory(e.target.value);
  };

  return (
    <main className="min-h-screen bg-[#fffdf8] px-5 py-14">
      <div className="mx-auto max-w-7xl">

        <div className="mb-12 text-center">
          <p className="text-sm font-bold uppercase tracking-[3px] text-emerald-700">
            Discover Your Next Read
          </p>

          <h1 className="mt-4 text-4xl font-bold text-emerald-950 md:text-5xl">
            Our Book Collection
          </h1>

          <p className="mt-4 text-gray-500">
            Explore our collection and find your next favorite story.
          </p>
        </div>

        <div className="mb-10 flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm md:flex-row">

          <form
            onSubmit={handleSearch}
            className="flex flex-1 gap-2"
          >
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title or author..."
              className="min-w-0 flex-1 rounded-lg border border-stone-300 px-4 py-3 outline-none focus:border-emerald-700"
            />

            <button
              type="submit"
              className="rounded-lg bg-emerald-800 px-6 py-3 font-semibold text-white hover:bg-emerald-900"
            >
              Search
            </button>
          </form>

          <select
            value={category}
            onChange={handleCategoryChange}
            className="rounded-lg border border-stone-300 bg-white px-4 py-3 outline-none focus:border-emerald-700"
          >
            <option value="">All Categories</option>
            <option value="Fiction">Fiction</option>
            <option value="Science">Science</option>
            <option value="History">History</option>
            <option value="Romance">Romance</option>
            <option value="Fantasy">Fantasy</option>
            <option value="Business">Business</option>
            <option value="Classic">Classic</option>
            <option value="Self Development">Self Development</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="mb-7 flex items-center justify-between">
          <h2 className="text-xl font-bold text-emerald-950">
            Available Books
          </h2>

          <span className="text-sm text-gray-500">
            {books.length} books found
          </span>
        </div>

        {loading ? (
          <div className="py-20 text-center text-emerald-800">
            Loading books...
          </div>
        ) : error ? (
          <div className="rounded-xl bg-red-50 p-8 text-center text-red-700">
            {error}

            <button
              onClick={() => fetchBooks()}
              className="ml-3 font-semibold underline"
            >
              Try Again
            </button>
          </div>
        ) : books.length === 0 ? (
          <div className="rounded-xl border border-stone-200 bg-white py-20 text-center">
            <div className="text-5xl">📚</div>

            <h3 className="mt-5 text-xl font-bold text-emerald-950">
              No Books Found
            </h3>

            <p className="mt-2 text-gray-500">
              Try another search or add a new book to the library.
            </p>

            <Link
              href="/add-book"
              className="mt-6 inline-block rounded-lg bg-emerald-800 px-6 py-3 font-semibold text-white"
            >
              Add a Book
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {books.map((book) => (
              <div
                key={book._id}
                className="group overflow-hidden rounded-xl border border-stone-200 bg-white transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="flex h-64 items-center justify-center bg-[#f2eee4] p-4">
                  <img
                    src={book.image}
                    alt={book.title}
                    loading="lazy"
                    className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                  />
                </div>

                <div className="p-4">
                  <span className="text-xs font-semibold text-emerald-700">
                    {book.category}
                  </span>

                  <h3 className="mt-2 line-clamp-2 font-bold text-gray-900">
                    {book.title}
                  </h3>

                  <p className="mt-2 text-sm text-gray-500">
                    By {book.author}
                  </p>

                  <p className="mt-3 text-sm font-medium text-gray-700">
                    Available: {book.available ?? book.quantity}
                  </p>

                  <Link
                    href={`/books/${book._id}`}
                    className="mt-4 block rounded-lg bg-emerald-800 py-2.5 text-center text-sm font-semibold text-white hover:bg-emerald-900"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </main>
  );
}

export default function BooksPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#fffdf8] py-32 text-center text-emerald-800">
          Loading books...
        </div>
      }
    >
      <BooksContent />
    </Suspense>
  );
}
