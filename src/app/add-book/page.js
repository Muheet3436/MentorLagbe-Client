
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const initialForm = {
  title: "",
  author: "",
  image: "",
  category: "",
  description: "",
  quantity: "",
};

export default function AddBookPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!session?.user) {
      router.push("/login");
      return;
    }

    setLoading(true);
    setMessage("");
    setError(false);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/books`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...form,
            quantity: Number(form.quantity),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add book");
      }

      setMessage("Book added successfully!");
      setForm(initialForm);

      setTimeout(() => {
        router.push("/my-books");
      }, 1000);
    } catch (err) {
      setError(true);
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (isPending) {
    return (
      <div className="py-32 text-center">
        Loading...
      </div>
    );
  }

  if (!session?.user) {
    return (
      <main className="min-h-screen bg-[#fffdf8] px-5 py-32 text-center">
        <h1 className="text-3xl font-bold text-emerald-950">
          Please Login First
        </h1>

        <p className="mt-3 text-gray-500">
          Login to add books to the library.
        </p>

        <Link
          href="/login"
          className="mt-6 inline-block rounded-lg bg-emerald-800 px-7 py-3 font-semibold text-white"
        >
          Login
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fffdf8] px-5 py-14">
      <div className="mx-auto max-w-3xl">

        <Link
          href="/"
          className="font-semibold text-emerald-800 hover:underline"
        >
          ← Back to Home
        </Link>

        <div className="mb-8 mt-7">
          <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">
            Book Management
          </p>

          <h1 className="mt-3 text-4xl font-bold text-emerald-950">
            Add a New Book
          </h1>

          <p className="mt-3 text-gray-500">
            Add a new book to the BookNook library collection.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm md:p-9"
        >
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Book Title *
            </label>

            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              placeholder="Enter book title"
              className="w-full rounded-lg border border-stone-300 px-4 py-3 outline-none focus:border-emerald-700"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Author Name *
            </label>

            <input
              type="text"
              name="author"
              value={form.author}
              onChange={handleChange}
              required
              placeholder="Enter author name"
              className="w-full rounded-lg border border-stone-300 px-4 py-3 outline-none focus:border-emerald-700"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Book Cover Image URL *
            </label>

            <input
              type="url"
              name="image"
              value={form.image}
              onChange={handleChange}
              required
              placeholder="https://example.com/book-cover.jpg"
              className="w-full rounded-lg border border-stone-300 px-4 py-3 outline-none focus:border-emerald-700"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Category *
            </label>

            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-stone-300 bg-white px-4 py-3 outline-none focus:border-emerald-700"
            >
              <option value="">Select a category</option>
              {[
                "Fiction",
                "Science",
                "History",
                "Romance",
                "Fantasy",
                "Business",
                "Classic",
                "Self Development",
                "Other",
              ].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Description *
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              rows={5}
              placeholder="Write a short description..."
              className="w-full resize-none rounded-lg border border-stone-300 px-4 py-3 outline-none focus:border-emerald-700"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Quantity *
            </label>

            <input
              type="number"
              name="quantity"
              value={form.quantity}
              onChange={handleChange}
              required
              min="0"
              step="1"
              placeholder="Enter quantity"
              className="w-full rounded-lg border border-stone-300 px-4 py-3 outline-none focus:border-emerald-700"
            />
          </div>

          {message && (
            <div
              className={`rounded-lg p-4 text-sm ${
                error
                  ? "bg-red-50 text-red-700"
                  : "bg-green-50 text-green-700"
              }`}
            >
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-emerald-800 py-4 font-bold text-white transition hover:bg-emerald-900 disabled:opacity-60"
          >
            {loading ? "Adding Book..." : "Add Book to Library"}
          </button>
        </form>
      </div>
    </main>
  );
}
