"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BadgeCheck, CalendarDays, Camera, Check, Circle, Eye, KeyRound, LogOut, Save, ShieldCheck, Sparkles } from "lucide-react";
import { DashboardHeading, Panel } from "@/components/dashboard/parts";
import { authClient, useSession } from "@/lib/auth-client";
import { api, clearToken } from "@/lib/api";
import { profilePhotoToDataUrl, resolvePhotoUrl } from "@/lib/image";
import { toast } from "@/lib/toast";
import { PASSWORD_RULES, formatDate, formatMoney, mediaUrlSafe, photoUrlError } from "@/lib/utils";
import { ProfileImage } from "@/components/shared/ProfileImage";
import { dashboardPath } from "@/components/layout/Navbar";
import type { SessionUser, UserRole } from "@/lib/types";

/**
 * Profile settings shared by all three dashboards (spec: buyer/seller/admin profile).
 * Fields mirror the server's mass-assignment-safe /users/me update endpoint.
 */
export function ProfileView({ role }: { role: UserRole }) {
  const { user, refetch, signOut } = useSession();

  if (!user) {
    return (
      <div role="status" className="rounded-2xl border border-line bg-surface p-6 text-sm text-mute">
        Loading your profile…
      </div>
    );
  }

  return (
    <ProfileContent
      key={user.id}
      role={role}
      user={user}
      refetch={refetch}
      signOut={signOut}
    />
  );
}

function ProfileContent({
  role,
  user,
  refetch,
  signOut,
}: {
  role: UserRole;
  user: SessionUser;
  refetch: ReturnType<typeof useSession>["refetch"];
  signOut: ReturnType<typeof useSession>["signOut"];
}) {
  const router = useRouter();

  const [form, setForm] = useState({
    name: user?.name ?? "",
    bio: user?.bio ?? "",
    phone: user?.phone ?? "",
    image: user?.image ?? "",
  });
  const [photo, setPhoto] = useState<{ file: File; dataUrl: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwBusy, setPwBusy] = useState(false);

  const set = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));
  const completionItems = [
    { label: "Display name", complete: Boolean(form.name.trim()) },
    { label: "Profile photo", complete: Boolean(photo || form.image.trim()) },
    { label: "Short bio", complete: Boolean(form.bio.trim()) },
    { label: "Phone number", complete: Boolean(form.phone.trim()) },
  ];
  const profileCompletion = Math.round(
    (completionItems.filter((item) => item.complete).length / completionItems.length) * 100
  );

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return toast.warning("Name", "At least 2 characters.");
    const urlError = photoUrlError(photo?.dataUrl ?? form.image);
    if (urlError) return toast.warning("Check the image URL", urlError);
    setSaving(true);
    try {
      const image = await resolvePhotoUrl(photo?.dataUrl ?? form.image.trim());
      await api.put("/me", {
        name: form.name.trim(),
        bio: form.bio.trim(),
        phone: form.phone.trim(),
        image,
      });
      clearToken();
      await refetch();
      toast.success("Profile updated", "Your changes are live.");
      set("image", image);
      setPhoto(null);
    } catch (err) {
      toast.error("Could not save", (err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!PASSWORD_RULES.test(pw.next)) return toast.warning("Weak password", PASSWORD_RULES.message);
    if (pw.next !== pw.confirm) return toast.warning("Mismatch", "New passwords don't match.");
    setPwBusy(true);
    try {
      const { error } = await authClient.changePassword({
        newPassword: pw.next,
        currentPassword: pw.current,
        revokeOtherSessions: true,
      });
      if (error) throw new Error(error.message ?? "Password change failed");
      toast.success("Password changed", "Other sessions were signed out.");
      setPw({ current: "", next: "", confirm: "" });
    } catch (err) {
      toast.error("Could not change password", (err as Error).message);
    } finally {
      setPwBusy(false);
    }
  };

  const logoutEverywhere = async () => {
    const ok = await toast.confirm("Sign out everywhere?", "You'll need to log in again on this device.", "Sign out");
    if (!ok) return;
    await signOut();
    router.push("/");
  };

  return (
    <>
      <DashboardHeading
        eyebrow="Your account"
        title="Profile & security"
        description="Make your space yours. Keep your public profile polished and your account protected."
      />

      <section className="relative isolate mb-6 overflow-hidden rounded-[28px] border border-line bg-surface shadow-card">
        <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-iris/15 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-[28%] h-48 w-48 rounded-full bg-volt/10 blur-3xl" />
        <div className="pointer-events-none absolute inset-y-0 right-[31%] hidden w-px bg-gradient-to-b from-transparent via-line to-transparent xl:block" />

        <div className="relative grid gap-7 p-5 sm:p-7 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-center">
          <div className="flex min-w-0 items-center gap-5 sm:gap-7">
            <span className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-[1.7rem] border-2 border-volt/45 p-1 shadow-glow-volt sm:h-28 sm:w-28">
              <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-[1.35rem] bg-surface-2 font-display text-3xl font-bold text-ink">
                <ProfileImage src={user.image} name={user.name} className="h-full w-full text-3xl" />
              </span>
              <span className="absolute -bottom-2 -right-2 grid h-8 w-8 place-items-center rounded-xl border-4 border-surface bg-volt text-obsidian">
                <BadgeCheck size={15} />
              </span>
            </span>

            <div className="min-w-0">
              <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-volt">
                <Sparkles size={13} /> PixelMart identity
              </p>
              <h2 className="mt-2 truncate font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {form.name || user?.name || "Your profile"}
              </h2>
              <p className="mt-1 truncate text-sm text-mute">{user?.email}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-iris/25 bg-iris/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-iris">
                  <ShieldCheck size={12} /> {role} account
                </span>
                {user?.createdAt && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-obsidian/50 px-3 py-1.5 text-[11px] text-faint">
                    <CalendarDays size={12} /> Member since {formatDate(user.createdAt)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-obsidian/50 p-4 sm:p-5">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-faint">Profile checklist</p>
                <p className="mt-1 font-display text-sm font-semibold text-ink">Make your profile stand out</p>
              </div>
              <span className="font-display text-3xl font-bold leading-none text-volt">{profileCompletion}<span className="text-base">%</span></span>
            </div>
            <div
              className="mt-4 h-1.5 overflow-hidden rounded-full bg-surface-2"
              role="progressbar"
              aria-label="Profile completion"
              aria-valuenow={profileCompletion}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-iris to-volt transition-[width] duration-500"
                style={{ width: `${profileCompletion}%` }}
              />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2.5">
              {completionItems.map((item) => (
                <span key={item.label} className="flex min-w-0 items-center gap-2 text-[11px] text-mute">
                  {item.complete ? (
                    <Check size={13} className="shrink-0 text-volt" />
                  ) : (
                    <Circle size={13} className="shrink-0 text-faint" />
                  )}
                  <span className="truncate">{item.label}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.75fr)]">
        <Panel
          title="Profile details"
          subtitle="The public information people see across PixelMart"
          action={
            <span className="inline-flex items-center gap-1.5 rounded-full border border-success/20 bg-success/10 px-2.5 py-1 text-[10px] font-semibold text-success">
              <Eye size={12} /> Public profile
            </span>
          }
        >
          <form onSubmit={save} className="space-y-5">
            <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface-2/45 p-4 sm:flex-row sm:items-center sm:p-5">
              <span className="flex h-[84px] w-[84px] shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-line bg-iris/15 font-display text-2xl font-bold text-ink shadow-inner">
                  <ProfileImage
                    src={photo?.dataUrl || form.image}
                    name={user.name}
                    className="h-full w-full text-2xl"
                  />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-ink">Profile photo</p>
                  {photo && (
                    <span className="rounded-full bg-volt/10 px-2 py-0.5 text-[10px] font-semibold text-volt">New photo selected</span>
                  )}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-mute">
                  Use a clear square image so people can recognize you across the marketplace.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <label htmlFor="profile-photo" className="btn btn-outline-dark btn-xs w-fit cursor-pointer gap-1.5">
                    <Camera size={13} /> {photo ? "Choose another" : "Upload from device"}
                  </label>
                  <span className="text-[10px] text-faint">
                    {photo ? photo.file.name : "JPG, PNG, WebP, GIF or SVG · Max 5 MB"}
                  </span>
                </div>
                <input
                  id="profile-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                  className="sr-only"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (file.size > 5 * 1024 * 1024) {
                      e.currentTarget.value = "";
                      return toast.warning("Too large", "Max 5 MB.");
                    }
                    if (!["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"].includes(file.type)) {
                      e.currentTarget.value = "";
                      return toast.warning("Unsupported image", "Choose a JPG, PNG, WebP, GIF, or SVG image.");
                    }
                    try {
                      const dataUrl = await profilePhotoToDataUrl(file);
                      setPhoto({ file, dataUrl });
                    } catch (err) {
                      e.currentTarget.value = "";
                      toast.error("Could not read image", (err as Error).message);
                    }
                  }}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="pname" className="label-dark mb-1.5 block">Full name</label>
                <input id="pname" value={form.name} onChange={(e) => set("name", e.target.value)} className="input-dark h-11 w-full px-4 text-sm" maxLength={80} />
              </div>
              <div>
                <label htmlFor="pphone" className="label-dark mb-1.5 block">Phone</label>
                <input id="pphone" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+8801…" className="input-dark h-11 w-full px-4 text-sm" />
              </div>
            </div>

            <div>
              <label htmlFor="pbio" className="label-dark mb-1.5 block">Bio</label>
              <textarea id="pbio" rows={3} maxLength={500} value={form.bio} onChange={(e) => set("bio", e.target.value)} placeholder="A line or two about you…" className="input-dark w-full px-4 py-3 text-sm" />
              <p className="mt-1 text-right text-[11px] text-faint">{form.bio.length}/500</p>
            </div>

            <details className="group rounded-xl border border-line bg-surface-2/30 px-4 py-3">
              <summary className="cursor-pointer list-none text-xs font-medium text-mute marker:hidden">
                Prefer a hosted photo? Add an image URL
              </summary>
              <div className="pt-3">
                <label htmlFor="pimage" className="label-dark mb-1.5 block">Photo URL</label>
                <input
                  id="pimage"
                  type="url"
                  value={form.image}
                  onChange={(e) => {
                    set("image", e.target.value);
                    setPhoto(null);
                  }}
                  placeholder="https://ibb.co/… or https://i.ibb.co/…"
                  className="input-dark h-11 w-full px-4 text-sm"
                />
                <p className="mt-1.5 text-[11px] text-faint">
                  imgbb share links are automatically converted to the direct image URL.
                </p>
              </div>
            </details>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <p className="text-[11px] text-faint">Your changes update your public PixelMart profile.</p>
              <button type="submit" disabled={saving} className="btn btn-volt btn-md gap-2">
                {saving ? <span className="loading loading-spinner loading-xs" /> : <Save size={15} />}
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </form>
        </Panel>

        <div className="space-y-6">
          <Panel
            title="Change password"
            subtitle="Keep your account access secure"
            delay={0.05}
            action={<ShieldCheck size={17} className="text-volt" />}
          >
            <p className="mb-4 rounded-xl border border-iris/15 bg-iris/5 px-3.5 py-3 text-xs leading-relaxed text-mute">
              Use at least 6 characters, including uppercase and lowercase letters.
            </p>
            <form onSubmit={changePassword} className="space-y-3">
              {[
                { key: "current" as const, label: "Current password", ph: "Enter current password", autoComplete: "current-password" },
                { key: "next" as const, label: "New password", ph: "At least 6 characters", autoComplete: "new-password" },
                { key: "confirm" as const, label: "Confirm new password", ph: "Re-enter new password", autoComplete: "new-password" },
              ].map((field) => (
                <div key={field.key}>
                  <label htmlFor={`pw-${field.key}`} className="label-dark mb-1.5 block">{field.label}</label>
                  <input
                    id={`pw-${field.key}`}
                    type="password"
                    autoComplete={field.autoComplete}
                    value={pw[field.key]}
                    onChange={(e) => setPw((p) => ({ ...p, [field.key]: e.target.value }))}
                    placeholder={field.ph}
                    className="input-dark h-10 w-full px-3.5 text-sm"
                  />
                </div>
              ))}
              <button type="submit" disabled={pwBusy} className="btn btn-outline-dark btn-sm mt-1 w-full gap-1.5">
                {pwBusy ? <span className="loading loading-spinner loading-xs" /> : <KeyRound size={14} />}
                Update password
              </button>
            </form>
          </Panel>

          <Panel title="Account session" subtitle="Manage access to this device" delay={0.08}>
            <div className="rounded-xl border border-line bg-surface-2/40 p-3.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-faint">Signed in as</p>
              <p className="mt-1 truncate text-sm font-medium text-ink">{user?.email}</p>
              <p className="mt-3 flex items-center gap-1.5 text-[11px] text-success">
                <span className="h-1.5 w-1.5 rounded-full bg-success" /> Active session
              </p>
            </div>
            <div className="mt-3 space-y-2">
              <button onClick={logoutEverywhere} className="btn btn-outline-dark btn-sm w-full gap-1.5 text-danger">
                <LogOut size={14} /> Sign out everywhere
              </button>
              <Link href={dashboardPath(role)} className="btn btn-ghost btn-sm w-full">
                ← Back to overview
              </Link>
            </div>
          </Panel>
        </div>
      </div>

      {role === "seller" && <SellerPublicProfile userId={user.id} />}
    </>
  );
}

/** Seller profile requirement: show the public creator page and approved listings. */
function SellerPublicProfile({ userId }: { userId: string }) {
  const { data, isLoading } = useQuery({
    queryKey: ["creator-profile", userId],
    queryFn: () =>
      api.get<{
        creator: { name: string; bio?: string; stats: { productCount: number } };
        products: Array<{ _id: string; name: string; price: number; thumbnail: string }>;
      }>(`/creators/${userId}`, { anonymous: true }),
    enabled: Boolean(userId),
    staleTime: 60_000,
    retry: false,
  });

  const listings = data?.products ?? [];
  return (
    <Panel
      title="Your public seller profile"
      subtitle="What buyers see when they visit your creator page"
      action={
        <Link href={`/creators/${userId}`} className="btn btn-outline-dark btn-xs gap-1.5">
          View public profile <Sparkles size={12} />
        </Link>
      }
    >
      {isLoading ? (
        <p className="text-xs text-faint">Loading your public listings…</p>
      ) : listings.length === 0 ? (
        <p className="text-xs text-mute">
          No approved listings yet. Once an admin approves a product, it appears here and on your public profile.
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-3">
          {listings.slice(0, 3).map((product) => (
            <Link
              key={product._id}
              href={`/products/${product._id}`}
              className="flex items-center gap-3 rounded-xl border border-line bg-surface-2/40 p-2.5 transition-colors hover:border-volt/50"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={mediaUrlSafe(product.thumbnail)} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
              <span className="min-w-0">
                <span className="block truncate text-xs font-semibold text-ink">{product.name}</span>
                <span className="text-[11px] text-volt">{formatMoney(product.price)}</span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </Panel>
  );
}
