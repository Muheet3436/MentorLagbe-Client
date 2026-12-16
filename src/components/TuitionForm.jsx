"use client";

import { useState } from "react";
import ImageUpload from "@/components/ImageUpload";
import { inputCls, btnPrimary } from "@/components/DashboardShell";

const empty = { title: "", subject: "Mathematics", classLevel: "Class 9-10", mode: "Online", location: "", monthlyFee: "", daysPerWeek: 3, description: "", bannerImage: "" };

// Shared create/edit form; onSubmit receives validated values.
export default function TuitionForm({ initial, submitLabel, submitting, onSubmit }) {
  const [form, setForm] = useState({ ...empty, ...(initial || {}) });
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  function handle(e) {
    e.preventDefault();
    onSubmit({
      ...form,
      monthlyFee: Number(form.monthlyFee),
      daysPerWeek: Number(form.daysPerWeek),
    });
  }

  return (
    <form onSubmit={handle} className="space-y-4 rounded-2xl border border-teal-950/10 dark:border-white/10 bg-white dark:bg-[#0e2226] p-6">
      <div>
        <label className="mb-1.5 block text-sm font-medium" htmlFor="title">Title</label>
        <input id="title" required value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. SSC Higher Math Batch — Evening" className={inputCls} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium" htmlFor="subject">Subject</label>
          <select id="subject" value={form.subject} onChange={(e) => set("subject", e.target.value)} className={inputCls}>
            {["Mathematics", "Physics", "Chemistry", "Biology", "Programming", "IELTS", "English", "ICT", "Accounting", "Economics"].map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium" htmlFor="classLevel">Class Level</label>
          <select id="classLevel" value={form.classLevel} onChange={(e) => set("classLevel", e.target.value)} className={inputCls}>
            {["Class 1-5", "Class 6-8", "Class 9-10", "Class 11-12", "University", "IELTS / Adults"].map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium" htmlFor="mode">Mode</label>
          <select id="mode" value={form.mode} onChange={(e) => set("mode", e.target.value)} className={inputCls}>
            <option>Online</option><option>Offline</option>
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium" htmlFor="location">Location</label>
          <input id="location" required value={form.location} onChange={(e) => set("location", e.target.value)} placeholder="e.g. Mirpur, Dhaka or Zoom" className={inputCls} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium" htmlFor="fee">Monthly Fee (USD)</label>
          <input id="fee" type="number" min="1" required value={form.monthlyFee} onChange={(e) => set("monthlyFee", e.target.value)} placeholder="e.g. 40" className={inputCls} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium" htmlFor="days">Days Per Week</label>
          <input id="days" type="number" min="1" max="7" required value={form.daysPerWeek} onChange={(e) => set("daysPerWeek", e.target.value)} className={inputCls} />
        </div>
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium" htmlFor="desc">Description</label>
        <textarea id="desc" required rows={5} value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="What will students learn, what materials are included, and who is this batch for?" className={inputCls} />
      </div>
      <ImageUpload value={form.bannerImage} onChange={(v) => set("bannerImage", v)} label="Banner Image (optional)" />
      <button disabled={submitting} className={btnPrimary}>{submitting ? "Saving…" : submitLabel}</button>
    </form>
  );
}
