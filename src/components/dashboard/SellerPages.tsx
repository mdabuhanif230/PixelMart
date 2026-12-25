"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  DollarSign,
  Eye,
  Package,
  PencilLine,
  Plus,
  Star,
  Tag,
  Trash2,
  TrendingUp,
  UploadCloud,
  Wallet,
} from "lucide-react";
import { DashboardHeading, Panel, StatCard, StatusPill, TableWrap } from "@/components/dashboard/parts";
import { DonutChart, TrendChart } from "@/components/dashboard/charts";
import { EmptyState, Spinner } from "@/components/shared/States";
import { Rating } from "@/components/shared/Rating";
import { Pagination } from "@/components/shared/Pagination";
import { Reveal } from "@/components/shared/Reveal";
import {
  useCategories,
  useSellerReviews,
  useSellerSales,
  useSellerStats,
} from "@/lib/queries";
import { api } from "@/lib/api";
import { toast } from "@/lib/toast";
import { usePageParam } from "@/lib/usePageParam";
import { formatDate, formatMoney, mediaUrlSafe, cn } from "@/lib/utils";

/* ============================== overview ============================== */

export function SellerOverview() {
  const { data, isLoading } = useSellerStats();
  const stats = data?.stats;

  if (isLoading) return <Spinner label="Loading seller studio" />;

  return (
    <>
      <DashboardHeading
        eyebrow="Seller studio"
        title="Your store at a glance"
        description="Live product status, sales trend and earnings — aggregated from real orders."
        action={
          <Link href="/dashboard/seller/products/new" className="btn btn-volt btn-sm gap-1.5">
            <Plus size={15} /> Add product
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total products" value={stats?.totalProducts ?? 0} icon={<Package size={19} />} hint={`${stats?.approvedProducts ?? 0} approved · ${stats?.pendingProducts ?? 0} pending`} />
        <StatCard label="Total sales" value={stats?.totalSales ?? 0} icon={<TrendingUp size={19} />} accent="iris" hint="Units sold all-time" />
        <StatCard label="Gross revenue" value={formatMoney(stats?.grossSales ?? 0)} icon={<DollarSign size={19} />} accent="success" hint="Before platform fee" />
        <StatCard label="Your earnings" value={formatMoney(stats?.estimatedEarnings ?? 0)} icon={<Wallet size={19} />} accent="warning" hint={`90% share · ${formatMoney(stats?.commission ?? 0)} fee`} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_360px]">
        <Panel title="Monthly sales" subtitle="Units sold per month over the last 6 months">
          <TrendChart data={data?.monthly ?? []} dataKey="orders" color="#cbff3d" />
        </Panel>

        <Panel title="Product health" subtitle="Approval pipeline status" delay={0.05}>
          <DonutChart
            data={[
              { name: "Approved", value: stats?.approvedProducts ?? 0 },
              { name: "Pending", value: stats?.pendingProducts ?? 0 },
              { name: "Rejected", value: stats?.rejectedProducts ?? 0 },
            ].filter((d) => d.value > 0)}
            nameKey="name"
            valueKey="value"
          />
          <div className="mt-3 rounded-xl border border-line bg-surface-2/50 p-3.5 text-xs leading-relaxed text-mute">
            {(stats?.pendingProducts ?? 0) > 0 ? (
              <span className="flex items-start gap-2 text-warning">
                <Clock size={14} className="mt-0.5 shrink-0" />
                {stats?.pendingProducts} product(s) waiting for admin approval.
              </span>
            ) : (
              <span className="flex items-start gap-2 text-success">
                <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
                Everything you&apos;ve submitted is moderated.
              </span>
            )}
          </div>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Monthly revenue" subtitle="Gross sales value per month">
          <TrendChart data={data?.monthly ?? []} dataKey="gross" color="#8b5cf6" formatter={(v) => `$${v}`} />
        </Panel>

        <Panel title="Best sellers" subtitle="Your top-performing products" delay={0.05}>
          {(data?.bestSellers ?? []).length === 0 ? (
            <EmptyState title="No sales yet" description="Publish your first product and it will rank here." />
          ) : (
            <ul className="space-y-3">
              {data!.bestSellers.map((product, i) => (
                <li key={product._id} className="flex items-center gap-3">
                  <span className="w-5 font-display text-xs font-bold text-faint">{i + 1}</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={mediaUrlSafe(product.thumbnail)} alt="" className="h-10 w-12 shrink-0 rounded-lg border border-line object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{product.name}</p>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-faint">
                      <Rating value={product.ratingAvg} size={11} />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-ink">{formatMoney(product.discountPrice && product.discountPrice > 0 ? product.discountPrice : product.price)}</p>
                    <p className="text-[11px] text-faint">{product.totalSales ?? 0} sales</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}

/* ============================= add product ============================ */

const FILE_TYPES = ["ZIP", "PDF", "FIG", "PSD", "PNG", "SVG", "PPTX", "DOCX", "OTF", "TXT", "JSON", "JS", "AI", "SKETCH"];

export function AddProductForm() {
  const router = useRouter();
  const { data: catData } = useCategories();
  const categories = catData?.categories ?? [];

  const [form, setForm] = useState({
    name: "",
    category: "",
    shortDescription: "",
    description: "",
    price: "",
    discountPrice: "",
    tags: "",
    fileType: "ZIP",
    fileSize: "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [thumbPreview, setThumbPreview] = useState("");
  const [previews, setPreviews] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);

  const set = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const validate = () => {
    if (form.name.trim().length < 3) return "Product name must be at least 3 characters.";
    if (!form.category) return "Pick a category.";
    if (form.shortDescription.trim().length < 10) return "Short description: at least 10 characters.";
    if (form.description.trim().length < 20) return "Full description: at least 20 characters.";
    if (form.price === "" || Number(form.price) < 0) return "Enter a valid price.";
    if (form.discountPrice && Number(form.discountPrice) >= Number(form.price)) return "Discount must be lower than the price.";
    if (!form.fileSize.trim()) return "Add an approximate file size (e.g. 24 MB).";
    if (!file) return "The digital product file is required.";
    if (!thumbnail) return "A thumbnail image is required.";
    return null;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const error = validate();
    if (error) return toast.warning("Check the form", error);

    setBusy(true);
    try {
      const data = new FormData();
      Object.entries(form).forEach(([key, value]) => data.append(key, String(value)));
      data.append("file", file!);
      data.append("thumbnail", thumbnail!);
      previews.slice(0, 8).forEach((p) => data.append("previews", p));

      await api.upload("/products/seller/products", data);
      toast.success("Product submitted", "An admin will review it shortly.");
      router.push("/dashboard/seller/products");
    } catch (err) {
      toast.error("Upload failed", (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const onPreviews = (list: FileList | null) => {
    if (!list) return;
    const picked = Array.from(list).filter((f) => f.type.startsWith("image/"));
    if (picked.length + previews.length > 8) {
      toast.warning("Too many previews", "Maximum 8 preview images.");
      return;
    }
    setPreviews((p) => [...p, ...picked].slice(0, 8));
  };

  return (
    <>
      <DashboardHeading
        eyebrow="Add product"
        title="Publish a new listing"
        description="It goes into the moderation queue — approved listings appear on the marketplace automatically."
        action={
          <Link href="/dashboard/seller/products" className="btn btn-outline-dark btn-sm">
            My products
          </Link>
        }
      />

      <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* main fields */}
        <div className="space-y-6">
          <Panel title="Listing details" subtitle="What buyers see on the product page">
            <div className="space-y-4">
              <div>
                <label htmlFor="pname" className="label-dark mb-1.5 block">Product name *</label>
                <input id="pname" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Aurora — SaaS Landing Kit" className="input-dark h-11 w-full px-4 text-sm" maxLength={160} />
              </div>

              <div>
                <label htmlFor="pcat" className="label-dark mb-1.5 block">Category *</label>
                <select id="pcat" value={form.category} onChange={(e) => set("category", e.target.value)} className="input-dark h-11 w-full px-4 text-sm">
                  <option value="">Select a category…</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="pshort" className="label-dark mb-1.5 block">Short description * <span className="text-faint">(max 300)</span></label>
                <textarea id="pshort" rows={2} maxLength={300} value={form.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} placeholder="One or two sentences shown under the title." className="input-dark w-full px-4 py-3 text-sm" />
                <p className="mt-1 text-right text-[11px] text-faint">{form.shortDescription.length}/300</p>
              </div>

              <div>
                <label htmlFor="pdesc" className="label-dark mb-1.5 block">Full description *</label>
                <textarea id="pdesc" rows={7} value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="What's included, how to use it, license terms, requirements…" className="input-dark w-full px-4 py-3 text-sm" />
                <p className="mt-1 text-right text-[11px] text-faint">{form.description.length} characters (min 20)</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ptags" className="label-dark mb-1.5 block">Tags <span className="text-faint">(comma separated)</span></label>
                  <input id="ptags" value={form.tags} onChange={(e) => set("tags", e.target.value)} placeholder="landing, saas, dark mode" className="input-dark h-11 w-full px-4 text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="ptype" className="label-dark mb-1.5 block">File type *</label>
                    <select id="ptype" value={form.fileType} onChange={(e) => set("fileType", e.target.value)} className="input-dark h-11 w-full px-3 text-sm">
                      {FILE_TYPES.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="psize" className="label-dark mb-1.5 block">Size *</label>
                    <input id="psize" value={form.fileSize} onChange={(e) => set("fileSize", e.target.value)} placeholder="24 MB" className="input-dark h-11 w-full px-3 text-sm" />
                  </div>
                </div>
              </div>
            </div>
          </Panel>

          <Panel title="Pricing" subtitle="USD — discount is optional" delay={0.05}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="pprice" className="label-dark mb-1.5 block">Regular price *</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-faint">$</span>
                  <input id="pprice" type="number" min={0} step="0.01" value={form.price} onChange={(e) => set("price", e.target.value)} placeholder="49.00" className="input-dark h-11 w-full pl-8 pr-4 text-sm" />
                </div>
              </div>
              <div>
                <label htmlFor="pdiscount" className="label-dark mb-1.5 block">Discount price</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-faint">$</span>
                  <input id="pdiscount" type="number" min={0} step="0.01" value={form.discountPrice} onChange={(e) => set("discountPrice", e.target.value)} placeholder="39.00 (optional)" className="input-dark h-11 w-full pl-8 pr-4 text-sm" />
                </div>
              </div>
            </div>
            <p className="mt-3 text-xs text-faint">
              You keep 90% of every sale — a {formatMoney(Number(form.price || 0) * 0.1)} platform fee on this listing.
            </p>
          </Panel>
        </div>

        {/* uploads */}
        <div className="space-y-6">
          <Panel title="Files" subtitle="The product buyers download">
            <div className="space-y-4">
              {/* digital file */}
              <label className={cn("flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-6 text-center transition-colors", file ? "border-volt/50 bg-volt/[0.04]" : "border-line hover:border-volt/40")}>
                <UploadCloud size={22} className={file ? "text-volt" : "text-faint"} />
                <span className="text-xs font-medium text-ink">{file ? file.name : "Choose product file *"}</span>
                <span className="text-[11px] text-faint">{file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : "ZIP, PDF, FIG, PSD…"}</span>
                <input type="file" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
              </label>

              {/* thumbnail */}
              <div>
                <span className="label-dark mb-1.5 block">Thumbnail * (4:3 recommended)</span>
                <label className="flex aspect-[4/3] w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-line transition-colors hover:border-volt/40">
                  {thumbPreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumbPreview} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="flex flex-col items-center gap-2 text-xs text-faint">
                      <Plus size={20} /> Upload thumbnail
                    </span>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      setThumbnail(f);
                      setThumbPreview(URL.createObjectURL(f));
                    }}
                  />
                </label>
              </div>

              {/* previews */}
              <div>
                <span className="label-dark mb-1.5 block">Preview images <span className="text-faint">(up to 8)</span></span>
                <div className="grid grid-cols-3 gap-2">
                  {previews.map((p, i) => (
                    <span key={`${p.name}-${i}`} className="relative aspect-square overflow-hidden rounded-lg border border-line">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={URL.createObjectURL(p)} alt="" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setPreviews((list) => list.filter((_, idx) => idx !== i))}
                        aria-label="Remove preview"
                        className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-obsidian/85 text-danger"
                      >
                        <Trash2 size={11} />
                      </button>
                    </span>
                  ))}
                  {previews.length < 8 && (
                    <label className="flex aspect-square cursor-pointer items-center justify-center rounded-lg border border-dashed border-line text-faint transition-colors hover:border-volt/40 hover:text-volt">
                      <Plus size={18} />
                      <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => onPreviews(e.target.files)} />
                    </label>
                  )}
                </div>
              </div>
            </div>
          </Panel>

          <Panel title="Submit for review" delay={0.08}>
            <p className="text-xs leading-relaxed text-mute">
              Your listing starts as <span className="font-semibold text-warning">pending</span>. An admin
              approves or rejects it with a note — you can edit and resubmit rejected products.
            </p>
            <button type="submit" disabled={busy} className="btn btn-volt btn-md mt-4 w-full gap-2">
              {busy ? <span className="loading loading-spinner loading-xs" /> : <PencilLine size={16} />}
              {busy ? "Uploading…" : "Submit product"}
            </button>
          </Panel>
        </div>
      </form>
    </>
  );
}

/* ============================= my products ============================ */

export function MyProducts() {
  const [page, setPage] = usePageParam();
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const { data, isLoading, refetch } = useSellerProducts(page, status, q);

  const remove = async (id: string, name: string) => {
    const ok = await toast.confirm("Delete this product?", `“${name}” will be removed permanently.`, "Delete");
    if (!ok) return;
    try {
      await api.delete(`/products/seller/products/${id}`);
      toast.success("Product deleted");
      await refetch();
    } catch (err) {
      toast.error("Could not delete", (err as Error).message);
    }
  };

  const products = data?.products ?? [];

  return (
    <>
      <DashboardHeading
        eyebrow="My products"
        title="Manage your listings"
        description="Edit, track moderation status and remove products from your store."
        action={
          <Link href="/dashboard/seller/products/new" className="btn btn-volt btn-sm gap-1.5">
            <Plus size={15} /> Add product
          </Link>
        }
      />

      {/* filters */}
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setPage(1); }}
          placeholder="Search my products…"
          aria-label="Search my products"
          className="input-dark h-9 w-full max-w-xs px-3.5 text-sm"
        />
        <div className="flex flex-wrap gap-1.5">
          {["all", "approved", "pending", "rejected", "archived"].map((s) => (
            <button
              key={s}
              onClick={() => { setStatus(s); setPage(1); }}
              className={cn("btn btn-xs rounded-lg px-2.5 text-xs", status === s ? "btn-volt" : "btn-outline-dark")}
            >
              {s}
            </button>
          ))}
        </div>
        {data?.pagination && (
          <span className="ml-auto text-xs text-faint">{data.pagination.total} total</span>
        )}
      </div>

