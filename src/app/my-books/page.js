
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const emptyForm = {
  title: "",
  author: "",
  image: "",
  category: "",
  description: "",
  quantity: "",
};

export default function MyBooksPage() {
  const { data: session, isPending } = authClient.useSession();

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingBook, setEditingBook] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  const fetchMyBooks = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);

      const response = await fetch(`${API}/api/my-books`, {
        method: "GET",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load your books.");
      }

      setBooks(data.books || []);
    } catch (err) {
      setError(true);
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isPending && session?.user) {
      fetchMyBooks();
    } else if (!isPending) {
      setLoading(false);
    }
  }, [isPending, session?.user, fetchMyBooks]);

  const startEdit = (book) => {
    setEditingBook(book);

    setForm({
      title: book.title || "",
      author: book.author || "",
      image: book.image || "",
      category: book.category || "",
      description: book.description || "",
      quantity: String(book.quantity ?? ""),
    });

    setMessage("");
    setError(false);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!editingBook) return;

    setSaving(true);
    setMessage("");
    setError(false);

    try {
      const response = await fetch(
        `${API}/api/books/${editingBook._id}`,
        {
          method: "PATCH",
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
        throw new Error(data.message || "Update failed.");
      }

      setEditingBook(null);
      setForm(emptyForm);
      setMessage("Book updated successfully!");

      await fetchMyBooks();
    } catch (err) {
      setError(true);
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    const book = deleteTarget;

    setDeletingId(book._id);
    setMessage("");
    setError(false);

    try {
      const response = await fetch(
        `${API}/api/books/${book._id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed.");
      }

      setDeleteTarget(null);
      setMessage("Book deleted successfully!");

      await fetchMyBooks();
    } catch (err) {
      setError(true);
      setMessage(err.message);
      setDeleteTarget(null);
    } finally {
      setDeletingId("");
    }
  };

  if (isPending || loading) {
    return (
      <div className="min-h-screen bg-[#fffdf8] py-32 text-center text-emerald-800">
        Loading your books...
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
          Login to manage your books.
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
      <div className="mx-auto max-w-7xl">

        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">
              Personal Library
            </p>

            <h1 className="mt-3 text-4xl font-bold text-emerald-950">
              My Books
            </h1>

            <p className="mt-3 text-gray-500">
              Manage the books you have added to BookNook.
            </p>
          </div>

          <Link
            href="/add-book"
            className="rounded-lg bg-emerald-800 px-6 py-3 font-semibold text-white hover:bg-emerald-900"
          >
            + Add New Book
          </Link>
        </div>

        {message && (
          <div
            role="alert"
            className={`mb-6 rounded-lg p-4 text-sm ${
              error
                ? "bg-red-50 text-red-700"
                : "bg-green-50 text-green-700"
            }`}
          >
            {message}
          </div>
        )}

        <div className="mb-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-stone-200 bg-white p-6">
            <p className="text-sm text-gray-500">
              Books Added By You
            </p>

            <p className="mt-2 text-3xl font-bold text-emerald-900">
              {books.length}
            </p>
          </div>

          <div className="rounded-xl border border-stone-200 bg-white p-6">
            <p className="text-sm text-gray-500">
              Available Copies
            </p>

            <p className="mt-2 text-3xl font-bold text-emerald-900">
              {books.reduce(
                (total, book) => total + (book.available || 0),
                0
              )}
            </p>
          </div>
        </div>

        {books.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white py-20 text-center">
            <div className="text-5xl">📚</div>

            <h2 className="mt-5 text-xl font-bold text-emerald-950">
              You Haven't Added Any Books
            </h2>

            <p className="mt-3 text-gray-500">
              Start building your personal library.
            </p>

            <Link
              href="/add-book"
              className="mt-6 inline-block rounded-lg bg-emerald-800 px-7 py-3 font-semibold text-white"
            >
              Add Your First Book
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((book) => (
              <div
                key={book._id}
                className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm"
              >
                <div className="flex h-64 items-center justify-center bg-[#f2eee4] p-5">
                  <img
                    src={book.image}
                    alt={book.title}
                    className="h-full w-full object-contain"
                  />
                </div>

                <div className="p-5">
                  <span className="text-xs font-semibold text-emerald-700">
                    {book.category}
                  </span>

                  <h2 className="mt-2 text-xl font-bold text-emerald-950">
                    {book.title}
                  </h2>

                  <p className="mt-2 text-sm text-gray-500">
                    By {book.author}
                  </p>

                  <p className="mt-3 text-sm text-gray-600">
                    Total: {book.quantity} | Available: {book.available}
                  </p>

                  <div className="mt-5 flex gap-3">
                    <button
                      onClick={() => startEdit(book)}
                      className="flex-1 rounded-lg bg-emerald-800 py-2.5 font-semibold text-white hover:bg-emerald-900"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => setDeleteTarget(book)}
                      disabled={!!deletingId}
                      className="flex-1 rounded-lg border border-red-200 py-2.5 font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* EDIT BOOK MODAL */}
        {editingBook && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-4">
            <form
              onSubmit={handleUpdate}
              className="my-8 w-full max-w-2xl space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-emerald-950">
                  Edit Book
                </h2>

                <button
                  type="button"
                  onClick={() => setEditingBook(null)}
                  className="text-2xl text-gray-500"
                >
                  ×
                </button>
              </div>

              {[
                { name: "title", label: "Book Title", type: "text" },
                { name: "author", label: "Author", type: "text" },
                { name: "image", label: "Image URL", type: "url" },
                { name: "quantity", label: "Quantity", type: "number" },
              ].map((field) => (
                <div key={field.name}>
                  <label className="mb-1 block text-sm font-semibold text-gray-700">
                    {field.label}
                  </label>

                  <input
                    type={field.type}
                    required
                    min={field.type === "number" ? "0" : undefined}
                    step={field.type === "number" ? "1" : undefined}
                    value={form[field.name]}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        [field.name]: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-stone-300 px-4 py-3 outline-none focus:border-emerald-700"
                  />
                </div>
              ))}

              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">
                  Category
                </label>

                <select
                  value={form.category}
                  required
                  onChange={(e) =>
                    setForm({
                      ...form,
                      category: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-stone-300 bg-white px-4 py-3"
                >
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
                <label className="mb-1 block text-sm font-semibold text-gray-700">
                  Description
                </label>

                <textarea
                  rows={4}
                  required
                  value={form.description}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      description: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-stone-300 px-4 py-3"
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingBook(null)}
                  className="flex-1 rounded-lg border border-stone-300 py-3 font-semibold text-gray-700"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-lg bg-emerald-800 py-3 font-semibold text-white disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* DELETE CONFIRMATION MODAL */}
        {deleteTarget && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-5">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-title"
              className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl">
                🗑️
              </div>

              <h2
                id="delete-title"
                className="mt-5 text-center text-2xl font-bold text-emerald-950"
              >
                Delete This Book?
              </h2>

              <p className="mt-3 text-center leading-7 text-gray-500">
                Are you sure you want to delete{" "}
                <strong className="text-gray-800">
                  {deleteTarget.title}
                </strong>
                ? This action cannot be undone.
              </p>

              <div className="mt-7 flex gap-3">
                <button
                  onClick={() => setDeleteTarget(null)}
                  disabled={!!deletingId}
                  className="flex-1 rounded-lg border border-stone-300 py-3 font-semibold text-gray-700 hover:bg-stone-50"
                >
                  Cancel
                </button>

                <button
                  onClick={handleDelete}
                  disabled={!!deletingId}
                  className="flex-1 rounded-lg bg-red-600 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {deletingId ? "Deleting..." : "Yes, Delete"}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
