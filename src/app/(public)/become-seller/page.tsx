"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Store, XCircle, Rocket, Percent, ShieldCheck, BarChart3 } from "lucide-react";
import { RequireAuth } from "@/components/RequireAuth";
import { useSession } from "@/lib/auth-client";
import { useSellerApplication } from "@/lib/queries";
import { api } from "@/lib/api";
import { toast } from "@/lib/toast";
import { Reveal } from "@/components/shared/Reveal";
import { formatDate, cn } from "@/lib/utils";
import { dashboardPath } from "@/components/layout/Navbar";

const perks = [
  { icon: <Percent size={18} />, title: "Keep 90%", text: "Only a flat 10% platform commission per sale — no listing fees." },
  { icon: <BarChart3 size={18} />, title: "Live analytics", text: "Monthly sales and earnings charts computed from real orders." },
  { icon: <ShieldCheck size={18} />, title: "Moderated marketplace", text: "Every listing is reviewed, so buyers trust what they buy." },
  { icon: <Rocket size={18} />, title: "Instant payouts to you", text: "Earnings update the moment a Stripe payment verifies." },
];

function SellerApplicationForm() {
  const { data, isLoading, refetch } = useSellerApplication();
  const application = data?.application ?? null;

  const [form, setForm] = useState({ storeName: "", storeDescription: "", contactPhone: "", website: "" });
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.storeName.trim().length < 3) return toast.warning("Store name", "At least 3 characters.");
    if (form.storeDescription.trim().length < 20)
      return toast.warning("Description", "Tell buyers more — at least 20 characters.");
    setBusy(true);
    try {
      const res = await api.post<{ message: string }>("/applications", {
        storeName: form.storeName.trim(),
        storeDescription: form.storeDescription.trim(),
        contactPhone: form.contactPhone.trim(),
        website: form.website.trim(),
      });
      toast.success("Application submitted", res.message);
      await refetch();
    } catch (err) {
      toast.error("Could not submit", (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (isLoading) {
    return <div className="skeleton h-72 w-full rounded-2xl" />;
  }

  if (application) {
    const statusStyle = {
      pending: { icon: <Clock size={18} />, cls: "text-warning", label: "Pending review" },
      approved: { icon: <CheckCircle2 size={18} />, cls: "text-success", label: "Approved" },
      rejected: { icon: <XCircle size={18} />, cls: "text-danger", label: "Rejected" },
    }[application.status];

    return (
      <div className="card-flat p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="eyebrow">Your application</span>
            <h3 className="mt-2 font-display text-xl font-bold text-ink">{application.storeName}</h3>
          </div>
          <span className={cn("flex items-center gap-2 rounded-lg border border-line px-3 py-1.5 text-sm font-semibold", statusStyle.cls)}>
            {statusStyle.icon} {statusStyle.label}
          </span>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-mute">{application.storeDescription}</p>
        <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
          <div className="card-flat px-4 py-3">
            <dt className="text-[11px] uppercase tracking-wider text-faint">Submitted</dt>
            <dd className="mt-1 text-ink">{formatDate(application.createdAt)}</dd>
          </div>
          {application.contactPhone && (
            <div className="card-flat px-4 py-3">
              <dt className="text-[11px] uppercase tracking-wider text-faint">Phone</dt>
              <dd className="mt-1 text-ink">{application.contactPhone}</dd>
            </div>
          )}
          {application.website && (
            <div className="card-flat px-4 py-3">
              <dt className="text-[11px] uppercase tracking-wider text-faint">Website</dt>
              <dd className="mt-1 truncate text-ink">{application.website}</dd>
            </div>
          )}
        </dl>

        {application.status === "rejected" && application.reviewNote && (
          <div className="mt-5 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
            <strong className="font-semibold">Admin note:</strong> {application.reviewNote}
          </div>
        )}

        {application.status === "pending" && (
          <p className="mt-5 flex items-center gap-2 text-sm text-mute">
            <Clock size={14} className="text-warning" /> Our team usually reviews applications within 48 hours.
          </p>
        )}

        {application.status === "approved" && (
          <Link href={dashboardPath("seller")} className="btn btn-volt btn-md mt-6 gap-2">
            Open Seller Dashboard <Rocket size={16} />
          </Link>
        )}

        {application.status === "rejected" && (
          <p className="mt-5 text-sm text-mute">
            You can update your details and{" "}
            <button
              onClick={() => refetch()}
              className="font-semibold text-volt underline-offset-2 hover:underline"
            >
              reapply
            </button>{" "}
            once you&apos;ve addressed the note.
          </p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card-flat space-y-5 p-6 md:p-8">
      <div>
        <h3 className="font-display text-xl font-bold text-ink">Apply to sell</h3>
        <p className="mt-1.5 text-sm text-mute">Fill in your store details — an admin reviews every application.</p>
      </div>

      <div>
        <label htmlFor="storeName" className="label-dark mb-1.5 block">
          Store name *
        </label>
        <input
          id="storeName"
          value={form.storeName}
          onChange={(e) => set("storeName", e.target.value)}
          placeholder="e.g. Nebula Studio"
          className="input-dark h-11 w-full px-4 text-sm"
          maxLength={120}
        />
      </div>

      <div>
        <label htmlFor="storeDescription" className="label-dark mb-1.5 block">
          Store description *
        </label>
        <textarea
          id="storeDescription"
          value={form.storeDescription}
          onChange={(e) => set("storeDescription", e.target.value)}
          rows={4}
          maxLength={1000}
          placeholder="What do you create, and who is it for?"
          className="input-dark w-full px-4 py-3 text-sm"
        />
        <p className="mt-1 text-right text-[11px] text-faint">{form.storeDescription.length}/1000</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="phone" className="label-dark mb-1.5 block">
            Contact phone
          </label>
          <input
            id="phone"
            value={form.contactPhone}
            onChange={(e) => set("contactPhone", e.target.value)}
            placeholder="+8801…"
            className="input-dark h-11 w-full px-4 text-sm"
          />
        </div>
        <div>
          <label htmlFor="website" className="label-dark mb-1.5 block">
            Portfolio / website
          </label>
          <input
            id="website"
            type="url"
            value={form.website}
            onChange={(e) => set("website", e.target.value)}
            placeholder="https://…"
            className="input-dark h-11 w-full px-4 text-sm"
          />
        </div>
      </div>

