
"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { authClient, getJWTToken } from "@/lib/auth-client";

const API = process.env.NEXT_PUBLIC_API_URL;

export default function MyBorrowsPage() {
  const { data: session, isPending } = authClient.useSession();

  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [returningId, setReturningId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  const fetchBorrows = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);

      const token = await getJWTToken();

      const response = await fetch(`${API}/api/borrows`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load borrow records.");
      }

      setBorrows(data.borrows || []);

    } catch (err) {
      setError(true);
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (session?.user) {
      fetchBorrows();
    } else {
      setBorrows([]);
      setLoading(false);
    }
  }, [isPending, session?.user, fetchBorrows]);

  const handleReturn = async (id) => {
    if (!window.confirm("Are you sure you want to return this book?")) {
      return;
    }

    setReturningId(id);
    setMessage("");
    setError(false);

    try {
      const token = await getJWTToken();

      const response = await fetch(`${API}/api/borrows/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Book return failed.");
      }

      setMessage("Book returned successfully!");

      await fetchBorrows();

    } catch (err) {
      setError(true);
      setMessage(err.message);
    } finally {
      setReturningId("");
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Invalid date";
    }

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (isPending || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#fffdf8]">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-800"></div>
          <p className="mt-5 font-medium text-emerald-800">
            Loading your borrowed books...
          </p>
        </div>
      </main>
    );
  }

  if (!session?.user) {
    return (
      <main className="min-h-screen bg-[#fffdf8] px-5 py-32 text-center">
        <h1 className="text-3xl font-bold text-emerald-950">
          Please Login First
        </h1>

        <p className="mt-3 text-gray-500">
          Login to see your borrowed books.
        </p>

        <Link
          href="/login"
          className="mt-6 inline-block rounded-lg bg-emerald-800 px-7 py-3 font-semibold text-white hover:bg-emerald-900"
        >
          Login
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fffdf8] px-5 py-14">
      <div className="mx-auto max-w-7xl">

        <div className="mb-10">
          <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">
            Your Reading Journey
          </p>

          <h1 className="mt-3 text-4xl font-bold text-emerald-950">
            My Borrowed Books
          </h1>

          <p className="mt-3 text-gray-500">
            Manage your borrowed books and keep track of return dates.
          </p>
        </div>

        {message && (
          <div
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
              Total Borrow Records
            </p>

            <p className="mt-2 text-3xl font-bold text-emerald-900">
              {borrows.length}
            </p>
          </div>

          <div className="rounded-xl border border-stone-200 bg-white p-6">
            <p className="text-sm text-gray-500">
              Currently Borrowed
            </p>

            <p className="mt-2 text-3xl font-bold text-emerald-900">
              {borrows.filter(
                (item) => item.status === "borrowed"
              ).length}
            </p>
          </div>
        </div>

        {borrows.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white py-20 text-center">
            <div className="text-5xl">📚</div>

            <h2 className="mt-5 text-xl font-bold text-emerald-950">
              No Borrowed Books Yet
            </h2>

            <p className="mt-3 text-gray-500">
              Explore our collection and borrow your first book.
            </p>

            <Link
              href="/books"
              className="mt-6 inline-block rounded-lg bg-emerald-800 px-7 py-3 font-semibold text-white hover:bg-emerald-900"
            >
              Explore Books
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-emerald-950 text-white">
                <tr>
                  <th className="px-5 py-4">Book Title</th>
                  <th className="px-5 py-4">Borrow Date</th>
                  <th className="px-5 py-4">Return Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {borrows.map((item) => (
                  <tr
                    key={item._id}
                    className="border-b border-stone-100"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {item.bookImage ? (
                          <img
                            src={item.bookImage}
                            alt={item.bookTitle}
                            className="h-16 w-12 rounded object-cover"
                          />
                        ) : (
                          <div className="flex h-16 w-12 items-center justify-center rounded bg-stone-100 text-2xl">
                            📚
                          </div>
                        )}

                        <span className="font-semibold text-gray-800">
                          {item.bookTitle}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {formatDate(item.borrowDate)}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {formatDate(item.returnDate)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          item.status === "returned"
                            ? "bg-green-100 text-green-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      {item.status === "borrowed" ? (
                        <button
                          onClick={() => handleReturn(item._id)}
                          disabled={returningId === item._id}
                          className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {returningId === item._id
                            ? "Returning..."
                            : "Return Book"}
                        </button>
                      ) : (
                        <span className="text-sm text-gray-400">
                          Completed
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
