"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, ImagePlus, UserPlus } from "lucide-react";
import { AuthCard } from "@/components/auth/AuthCard";
import { resolvePhotoUrl } from "@/lib/image";
import { authClient, useSession } from "@/lib/auth-client";
import { toast } from "@/lib/toast";
import { PASSWORD_RULES, cn, photoUrlError, safeRedirectPath } from "@/lib/utils";
import { ProfileImage } from "@/components/shared/ProfileImage";
import { dashboardPath } from "@/components/layout/Navbar";

const IMGBB_KEY = process.env.NEXT_PUBLIC_IMGBB_KEY ?? process.env.NEXT_PUBLIC_IMGBB_API_KEY ?? "";

function RegisterView() {
  const router = useRouter();
  const params = useSearchParams();
  const redirect = safeRedirectPath(params.get("redirect"));
  const { refetch } = useSession();

  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "", photoUrl: "" });
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  const set = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const validate = () => {
    if (form.name.trim().length < 2) return "Name must be at least 2 characters.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return "Please enter a valid email address.";
    if (!PASSWORD_RULES.test(form.password)) return PASSWORD_RULES.message;
    if (form.password !== form.confirm) return "Passwords do not match.";
    return null;
  };

  const uploadToImgbb = async (file: File): Promise<string | null> => {
    if (!IMGBB_KEY) return null;
    const data = new FormData();
    data.append("image", file);
    const res = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_KEY}`, { method: "POST", body: data });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data?.url ?? null;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const error = validate() ?? photoUrlError(form.photoUrl);
    if (error) {
      toast.warning("Check the form", error);
      return;
    }

    setBusy(true);
    try {
      let image = await resolvePhotoUrl(form.photoUrl.trim());
      if (photo) {
        const uploaded = await uploadToImgbb(photo);
        if (uploaded) image = uploaded;
        else if (!image) {
          throw new Error(
            IMGBB_KEY
              ? "Image upload failed — paste a direct image link instead."
              : "Add an imgbb key (NEXT_PUBLIC_IMGBB_KEY) or paste a direct image link."
          );
        }
      }

      const { error: signUpError } = await authClient.signUp.email({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        ...(image ? { image } : {}),
      });
      if (signUpError) throw new Error(signUpError.message ?? "Registration failed");

      try {
        await refetch();
      } catch (sessionError) {
        toast.error("Account created, but sign-in failed", (sessionError as Error).message);
        router.replace(redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : "/login");
        return;
      }

      await toast.success("Account created!", "Welcome to PixelMart.");
      router.replace(redirect ?? dashboardPath("buyer"));
    } catch (err) {
      toast.error("Registration failed", (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const onFile = (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.warning("Unsupported file", "Please choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.warning("Too large", "Profile photo must be under 5 MB.");
      return;
    }
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  return (
    <AuthCard
      title="Create your account"
      subtitle="Join as a buyer today — you can apply to sell anytime."
      footer={
        <>
          Already have an account?{" "}
          <Link href={redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : "/login"} className="font-semibold text-volt">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        {/* photo */}
        <div>
          <span className="label-dark mb-1.5 block">Profile photo</span>
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-surface-2 text-faint">
              {photoPreview || form.photoUrl ? (
                <ProfileImage src={photoPreview || form.photoUrl} name={form.name} className="h-full w-full" />
              ) : (
                <ImagePlus size={18} />
              )}
            </span>
            <label className="btn btn-outline-dark btn-sm cursor-pointer">
              Upload image
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => onFile(e.target.files?.[0])}
              />
            </label>
            <input
              type="url"
              value={form.photoUrl}
              onChange={(e) => set("photoUrl", e.target.value)}
              placeholder="…or paste imgbb link (share or direct)"
              className="input-dark h-9 min-w-0 flex-1 px-3 text-xs"
              aria-label="Profile photo URL"
            />
          </div>
        </div>

        <div>
          <label htmlFor="name" className="label-dark mb-1.5 block">
            Full name
          </label>
          <input
            id="name"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="Your name"
            className="input-dark h-11 w-full px-4 text-sm"
          />
        </div>

