
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import {
  User,
  Mail,
  ArrowLeft,
  LogOut,
  BookOpen,
  Camera,
  Save,
  X,
  Pencil,
} from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();
  const fileInputRef = useRef(null);

  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [preview, setPreview] = useState("");
  const [selectedImage, setSelectedImage] = useState("");
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!isPending && !user) {
      router.replace("/login");
    }
  }, [isPending, user, router]);

  useEffect(() => {
    if (user?.image) {
      setPreview(user.image);
    }
  }, [user?.image]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError(true);
      setMessage("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError(true);
      setMessage("Image size must be less than 5 MB.");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const image = new window.Image();

    image.onload = () => {
      const canvas = document.createElement("canvas");

      const maxSize = 512;
      const scale = Math.min(
        maxSize / image.width,
        maxSize / image.height,
        1
      );

      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);

      const context = canvas.getContext("2d");

      context.drawImage(
        image,
        0,
        0,
        canvas.width,
        canvas.height
      );

      const compressedImage = canvas.toDataURL(
        "image/webp",
        0.8
      );

      setSelectedImage(compressedImage);
      setPreview(compressedImage);
      setEditing(true);
      setMessage("");
      setError(false);

      URL.revokeObjectURL(objectUrl);
    };

    image.onerror = () => {
      setError(true);
      setMessage("Unable to load this image.");
      URL.revokeObjectURL(objectUrl);
    };

    image.src = objectUrl;
    e.target.value = "";
  };

  const handleSave = async () => {
    if (!selectedImage) return;

    setSaving(true);
    setMessage("");
    setError(false);

    try {
      const result = await authClient.updateUser({
        image: selectedImage,
      });

      if (result.error) {
        throw new Error(
          result.error.message || "Failed to update profile photo."
        );
      }

      setSelectedImage("");
      setEditing(false);
      setMessage("Profile photo updated successfully!");
    } catch (err) {
      setError(true);
      setMessage(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setSelectedImage("");
    setPreview(user?.image || "");
    setEditing(false);
    setMessage("");
    setError(false);
  };

  const handleLogout = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/");
          router.refresh();
        },
      },
    });
  };

  if (isPending || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fffdf8]">
        <p className="text-emerald-800">Loading profile...</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#fffdf8] px-5 py-12">
      <div className="mx-auto max-w-3xl">

        <Link
          href="/"
          className="inline-flex items-center gap-2 font-medium text-emerald-800 hover:underline"
        >
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <div className="mt-8 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">

          {/* PROFILE HEADER */}

          <div className="bg-emerald-950 px-8 py-12 text-center text-white">

            <div className="relative mx-auto h-32 w-32">

              <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-emerald-700 text-4xl font-bold">

                {preview ? (
                  <img
                    src={preview}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  (user.name || "U").charAt(0).toUpperCase()
                )}

              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-emerald-600 text-white shadow-lg hover:bg-emerald-700"
                aria-label="Upload profile photo"
              >
                <Camera size={19} />
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />

            </div>

            <h1 className="mt-5 text-3xl font-bold">
              {user.name || "BookNook User"}
            </h1>

            <p className="mt-2 text-emerald-100">
              BookNook Member
            </p>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="mt-5 inline-flex items-center gap-2 rounded-lg border border-emerald-400 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              <Pencil size={16} />
              Change Profile Photo
            </button>

          </div>

          {/* PROFILE DETAILS */}

          <div className="p-8">

            <h2 className="mb-6 text-xl font-bold text-emerald-950">
              Personal Information
            </h2>

            <div className="space-y-5">

              <div className="flex items-center gap-4 rounded-xl bg-stone-50 p-5">
                <div className="rounded-lg bg-emerald-100 p-3 text-emerald-800">
                  <User size={22} />
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    Full Name
                  </p>
                  <p className="font-semibold text-gray-900">
                    {user.name || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-xl bg-stone-50 p-5">
                <div className="rounded-lg bg-emerald-100 p-3 text-emerald-800">
                  <Mail size={22} />
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    Email Address
                  </p>
                  <p className="font-semibold text-gray-900">
                    {user.email || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-xl bg-stone-50 p-5">
                <div className="rounded-lg bg-emerald-100 p-3 text-emerald-800">
                  <BookOpen size={22} />
                </div>

                <div>
                  <p className="text-sm text-gray-500">
                    Account Type
                  </p>
                  <p className="font-semibold text-gray-900">
                    Registered Member
                  </p>
                </div>
              </div>

            </div>

            {/* MESSAGE */}

            {message && (
              <div
                className={`mt-5 rounded-lg p-4 text-sm ${
                  error
                    ? "bg-red-50 text-red-700"
                    : "bg-green-50 text-green-700"
                }`}
              >
                {message}
              </div>
            )}

            {/* SAVE / CANCEL */}

            {editing && (
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">

                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-800 px-5 py-3 font-semibold text-white hover:bg-emerald-900 disabled:opacity-50"
                >
                  <Save size={18} />
                  {saving ? "Saving..." : "Save Photo"}
                </button>

                <button
                  onClick={handleCancel}
                  disabled={saving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-stone-300 px-5 py-3 font-semibold text-gray-700 hover:bg-stone-100"
                >
                  <X size={18} />
                  Cancel
                </button>

              </div>
            )}

            {/* ACTIONS */}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">

              <Link
                href="/my-books"
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-800 px-5 py-3 font-semibold text-white hover:bg-emerald-900"
              >
                <BookOpen size={18} />
                My Books
              </Link>

              <button
                onClick={handleLogout}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 px-5 py-3 font-semibold text-red-600 hover:bg-red-50"
              >
                <LogOut size={18} />
                Logout
              </button>

            </div>

          </div>
        </div>
      </div>
    </main>
  );
}
