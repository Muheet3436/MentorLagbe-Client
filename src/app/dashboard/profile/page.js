"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import DashboardShell, { inputCls, btnPrimary, UpgradeCard } from "@/components/DashboardShell";
import ImageUpload from "@/components/ImageUpload";
import { StatusBadge } from "@/components/TuitionCard";
import { apiFetch } from "@/lib/api";
import { User } from "lucide-react";
import { toast } from "sonner";

function ProfileInner() {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", bio: "", image: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch("/api/me", { auth: true })
      .then((d) => { setUser(d.user); setForm({ name: d.user.name || "", phone: d.user.phone || "", bio: d.user.bio || "", image: d.user.image || "" }); })
      .catch((e) => toast.error(e.message));
  }, []);

  async function handle(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const data = await apiFetch("/api/me", { auth: true, method: "PATCH", body: form });
      setUser(data.user);
      toast.success("Profile updated successfully.");
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  }

  const role = user?.role || "student";
  return (
    <DashboardShell expectedRole={null} title="My Profile">
      <div className="space-y-6">
        <div className="surface overflow-hidden rounded-[1.6rem] shadow-sm">
          <div className="texture-grid h-24 bg-[#073B35]" aria-hidden="true" />
          <div className="flex flex-wrap items-center gap-5 px-7 pb-7">
            {user?.image ? (
              <Image src={user.image} alt={user.name} width={96} height={96} unoptimized className="-mt-12 h-24 w-24 rounded-full object-cover ring-4 ring-white dark:ring-[#0C2E29] shadow-lg" />
            ) : (
              <span className="-mt-12 flex h-24 w-24 items-center justify-center rounded-full bg-[#073B35] text-[#D9A441] ring-4 ring-white dark:ring-[#0C2E29] shadow-lg"><User size={38} /></span>
            )}
            <div className="pt-2">
              <p className="font-serif text-3xl font-semibold">{user?.name || "Loading…"}</p>
              <p className="mt-0.5 text-sm font-medium text-muted">{user?.email}</p>
              <div className="mt-2.5 flex gap-2"><StatusBadge value={role} /><StatusBadge value={user?.plan || "free"} /></div>
            </div>
          </div>
        </div>
        <form onSubmit={handle} className="surface space-y-4 rounded-[1.6rem] p-7 shadow-sm">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium" htmlFor="name">Name</label>
              <input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium" htmlFor="phone">Phone</label>
              <input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="e.g. +880 1XXX-XXXXXX" className={inputCls} />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="bio">Bio</label>
            <textarea id="bio" rows={4} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Tell students/tutors a little about yourself." className={inputCls} />
          </div>
          <ImageUpload value={form.image} onChange={(v) => setForm({ ...form, image: v })} label="Profile Picture" />
          <button disabled={saving} className={btnPrimary}>{saving ? "Saving…" : "Save Changes"}</button>
        </form>
        <UpgradeCard appUser={user} />
      </div>
    </DashboardShell>
  );
}

export default function ProfilePage() {
  return <Suspense fallback={<div className="py-16 text-center text-sm text-slate-500">Loading profile…</div>}><ProfileInner /></Suspense>;
}
