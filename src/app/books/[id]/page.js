
"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { authClient, getJWTToken } from "@/lib/auth-client";

const API =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function BookDetailsContent() {
  const { id } = useParams();
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [book, setBook] = useState(null);
  const [returnDate, setReturnDate] = useState("");
  const [minDate, setMinDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [borrowing, setBorrowing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  // MINIMUM RETURN DATE

  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    setMinDate(tomorrow.toISOString().split("T")[0]);
  }, []);

  // FETCH BOOK DETAILS

  useEffect(() => {
    if (!id) return;

    const fetchBook = async () => {
      setLoading(true);
      setError(false);

      try {
        const response = await fetch(`${API}/api/books/${id}`);

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Book not found.");
        }

        setBook(data.book);

      } catch (err) {
        setError(true);
        setMessage(err.message || "Failed to load book.");

      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [id]);

  // BORROW BOOK WITH JWT AUTHENTICATION

  const handleBorrow = async () => {
    setMessage("");
    setError(false);

    if (!session?.user) {
      router.push("/login");
      return;
    }

    if (!returnDate) {
      setError(true);
      setMessage("Please select a return date.");
      return;
    }

    if (returnDate < minDate) {
      setError(true);
      setMessage("Please select a valid future return date.");
      return;
    }

    if (!book || book.available <= 0) {
      setError(true);
      setMessage("This book is currently unavailable.");
      return;
    }

    setBorrowing(true);

    try {
      // GET JWT TOKEN

      const token = await getJWTToken();

      // SEND BORROW REQUEST

      const response = await fetch(`${API}/api/borrows`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bookId: id,
          returnDate,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Borrow failed.");
      }

      // UPDATE AVAILABLE COPIES

      setBook((previous) => ({
        ...previous,
        available: Math.max(0, previous.available - 1),
      }));

      setMessage("Book borrowed successfully!");
      setError(false);
      setReturnDate("");

    } catch (err) {
      setError(true);
      setMessage(err.message || "Something went wrong.");

    } finally {
      setBorrowing(false);
    }
  };

  // LOADING

  if (loading || isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fffdf8]">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-800"></div>

          <p className="mt-4 font-medium text-emerald-800">
            Loading book details...
          </p>
        </div>
      </div>
    );
  }

  // BOOK NOT FOUND

  if (!book) {
    return (
      <div className="min-h-screen bg-[#fffdf8] py-32 text-center">
        <h2 className="text-2xl font-bold text-red-700">
          {message || "Book not found"}
        </h2>

        <Link
          href="/books"
          className="mt-5 inline-block text-emerald-800 underline"
        >
          Back to Books
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#fffdf8] px-5 py-16">
      <div className="mx-auto max-w-6xl">

        <Link
          href="/books"
          className="font-semibold text-emerald-800 hover:underline"
        >
          ← Back to All Books
        </Link>

        <div className="mt-10 grid gap-12 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm md:grid-cols-2 md:p-10">

          {/* BOOK IMAGE */}

          <div className="flex min-h-[400px] items-center justify-center rounded-xl bg-[#f2eee4] p-8">
            <img
              src={book.image}
              alt={book.title}
              className="max-h-[450px] w-full object-contain"
            />
          </div>

          {/* BOOK INFORMATION */}

          <div className="flex flex-col justify-center">

            <span className="w-fit rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800">
              {book.category}
            </span>

            <h1 className="mt-5 text-3xl font-bold text-emerald-950 md:text-4xl">
              {book.title}
            </h1>

            <p className="mt-3 text-lg text-gray-500">
              By {book.author}
            </p>

            {/* BOOK QUANTITY */}

            <div className="mt-8 grid grid-cols-2 gap-4">

              <div className="rounded-xl bg-stone-50 p-5">
                <p className="text-sm text-gray-500">
                  Total Quantity
                </p>

                <p className="mt-2 text-2xl font-bold text-emerald-900">
                  {book.quantity}
                </p>
              </div>

              <div className="rounded-xl bg-stone-50 p-5">
                <p className="text-sm text-gray-500">
                  Available
                </p>

                <p className="mt-2 text-2xl font-bold text-emerald-900">
                  {book.available}
                </p>
              </div>

            </div>

            {/* DESCRIPTION */}

            <h2 className="mt-8 text-xl font-bold text-emerald-950">
              About This Book
            </h2>

            <p className="mt-3 leading-8 text-gray-600">
              {book.description}
            </p>

            {/* RETURN DATE */}

            <div className="mt-8">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Select Return Date
              </label>

              <input
                type="date"
                value={returnDate}
                min={minDate}
                onChange={(e) => setReturnDate(e.target.value)}
                className="w-full rounded-lg border border-stone-300 px-4 py-3 outline-none focus:border-emerald-700"
              />
            </div>

            {/* SUCCESS / ERROR MESSAGE */}

            {message && (
              <div
                role="alert"
                className={`mt-5 rounded-lg p-4 text-sm ${
                  error
                    ? "bg-red-50 text-red-700"
                    : "bg-green-50 text-green-700"
                }`}
              >
                {message}
              </div>
            )}

            {/* BORROW BUTTON */}

            <button
              onClick={handleBorrow}
              disabled={borrowing || book.available <= 0}
              className="mt-6 w-full rounded-lg bg-emerald-800 py-4 font-bold text-white transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {borrowing
                ? "Processing..."
                : book.available <= 0
                  ? "Not Available"
                  : "Borrow This Book"}
            </button>

            {!session?.user && (
              <p className="mt-3 text-center text-xs text-gray-500">
                Please login to borrow a book.
              </p>
            )}

          </div>
        </div>
      </div>
    </main>
  );
}

export default function BookDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#fffdf8] text-emerald-800">
          Loading book details...
        </div>
      }
    >
      <BookDetailsContent />
    </Suspense>
  );
}
