"use client";

import { useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  Download,
  Eye,
  FileArchive,
  Heart,
  Layers,
  Pencil,
  ShoppingCart,
  Tag,
  Trash2,
  Zap,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useProduct, useProductReviews, useToggleWishlist } from "@/lib/queries";
import { useSession } from "@/lib/auth-client";
import { useCart } from "@/store/cart";
import { toast } from "@/lib/toast";
import { Rating } from "@/components/shared/Rating";
import { Reveal } from "@/components/shared/Reveal";
import { EmptyState, Spinner } from "@/components/shared/States";
import { api } from "@/lib/api";
import { cn, discountPercent, formatDate, formatMoney, mediaUrlSafe } from "@/lib/utils";
import type { Review } from "@/lib/types";
import { LivePreviewRoom } from "@/components/product/LivePreviewRoom";

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isAuthenticated, user, loading: authLoading } = useSession();
  const { data, isLoading, isError, error } = useProduct(id);
  const product = data?.product;

  const [active, setActive] = useState(0);
  const [qty] = useState(1);
  const addToCart = useCart((s) => s.add);
  const toggleWishlist = useToggleWishlist();
  const [buying] = useState(false);

  const gallery = useMemo(() => {
    if (!product) return [];
    return [product.thumbnail, ...(product.previews ?? [])].filter(Boolean);
  }, [product]);

  if (isLoading) return <Spinner label="Loading product" />;
  if (isError || !product) {
    return (
      <div className="container-x py-24">
        <EmptyState
          title="Product not available"
          description={(error as Error)?.message ?? "This product doesn't exist or was removed."}
          action={{ href: "/explore", label: "Back to Explore" }}
        />
      </div>
    );
  }

  const percent = discountPercent(product);
  const effective = product.discountPrice && product.discountPrice > 0 ? product.discountPrice : product.price;
  const discountAmount = Math.round((product.price - effective) * 100) / 100;

  const requireLogin = (action: string) => {
    if (!isAuthenticated) {
      toast.info("Login required", `${action} needs an account — we'll bring you right back.`);
      router.push(`/login?redirect=${encodeURIComponent(`/products/${id}`)}`);
      return false;
    }
    if (user && user.role !== "buyer") {
      toast.warning("Buyer account needed", "Purchases are available to buyer accounts. Apply for a store to sell instead.");
      return false;
    }
    return true;
  };

  const handleAddToCart = () => {
    if (!requireLogin("Adding to cart")) return;
    addToCart(product, qty);
    toast.success("Added to cart", product.name);
  };

  const handleBuyNow = () => {
    if (!requireLogin("Purchasing")) return;
    addToCart(product, qty);
    router.push("/checkout");
  };

  const handleWishlist = async () => {
    if (!requireLogin("Wishlist")) return;
    try {
      await toggleWishlist.mutateAsync({ productId: product._id, add: !product.isWishlisted });
      toast.success(product.isWishlisted ? "Removed from wishlist" : "Saved to wishlist");
    } catch (err) {
      toast.error("Could not update wishlist", (err as Error).message);
    }
  };

  return (
    <div className="container-x py-8 md:py-12">
      <Link href="/explore" className="btn btn-ghost btn-sm -ml-3 gap-1.5 text-mute">
        <ArrowLeft size={15} /> Back to Explore
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px] lg:gap-10">
        {/* ---------------- main column ---------------- */}
        <div>
          {/* gallery */}
          <Reveal>
            <div className="overflow-hidden rounded-2xl border border-line bg-surface">
              <div className="relative aspect-[16/10] bg-surface-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={mediaUrlSafe(gallery[active])}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-4 top-4 flex gap-2">
                  <span className="rounded-md bg-obsidian/85 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-volt backdrop-blur">
                    {product.categoryName}
                  </span>
                  {percent > 0 && (
                    <span className="rounded-md bg-volt px-2.5 py-1 text-[11px] font-bold text-obsidian">
                      −{percent}%
                    </span>
                  )}
                </div>
              </div>
              {gallery.length > 1 && (
                <div className="flex gap-2 overflow-x-auto p-3">
                  {gallery.map((src, i) => (
                    <button
                      key={src + i}
                      onClick={() => setActive(i)}
                      aria-label={`Preview image ${i + 1}`}
                      className={cn(
                        "h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-all",
                        i === active ? "border-volt" : "border-transparent opacity-60 hover:opacity-100"
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={mediaUrlSafe(src)} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Reveal>

          {/* title block */}
          <Reveal delay={0.05} className="mt-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="font-display text-[clamp(1.6rem,3.4vw,2.4rem)] font-bold leading-tight text-ink">
                  {product.name}
                </h1>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-mute">
                  <Rating value={product.ratingAvg} count={product.ratingCount} size={15} />
                  <span className="flex items-center gap-1.5">
                    <Download size={14} className="text-volt" /> {product.totalSales} sales
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar size={14} /> Updated {formatDate(product.updatedAt ?? product.createdAt)}
                  </span>
                </div>
              </div>
              <button
                onClick={handleWishlist}
                className={cn(
                  "btn btn-outline-dark btn-sm gap-1.5",
                  product.isWishlisted && "border-danger/50 text-danger"
                )}
                aria-pressed={Boolean(product.isWishlisted)}
              >
                <Heart size={14} className={product.isWishlisted ? "fill-current" : ""} />
                {product.isWishlisted ? "Saved" : "Wishlist"}
              </button>
            </div>
          </Reveal>

          {/* meta grid */}
          <Reveal delay={0.08} className="mt-6">
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { icon: <FileArchive size={15} />, label: "File type", value: product.fileType },
                { icon: <Layers size={15} />, label: "File size", value: product.fileSize || "—" },
                { icon: <Tag size={15} />, label: "Category", value: product.categoryName },
                { icon: <Eye size={15} />, label: "Previews", value: `${gallery.length} images` },
              ].map((item) => (
                <div key={item.label} className="card-flat flex items-center gap-3 px-4 py-3">
                  <span className="text-volt">{item.icon}</span>
                  <div className="min-w-0">
                    <dt className="text-[11px] uppercase tracking-wider text-faint">{item.label}</dt>
                    <dd className="truncate text-sm font-medium text-ink">{item.value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </Reveal>

          <LivePreviewRoom productName={product.name} />

          {/* seller */}
          <Reveal delay={0.1} className="mt-6">
            <Link
              href={`/creators/${product.sellerInfo?._id ?? product.seller}`}
              className="card-quiet flex items-center gap-4 p-4"
            >
              <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-line bg-iris/20 font-display text-sm font-bold text-ink">
                {product.sellerInfo?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={mediaUrlSafe(product.sellerInfo.image)} alt="" className="h-full w-full object-cover" />
                ) : (
                  (product.sellerName ?? "S")[0]?.toUpperCase()
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                  {product.sellerName ?? product.sellerInfo?.name ?? "PixelMart creator"}
                  <BadgeCheck size={14} className="text-volt" />
                </p>
                <p className="text-xs text-mute">View public profile &amp; all listings</p>
              </div>
              <span className="text-sm text-volt">→</span>
            </Link>
          </Reveal>

          {/* description */}
          <Reveal delay={0.12} className="mt-8">
            <h2 className="font-display text-lg font-semibold text-ink">About this product</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-mute">{product.shortDescription}</p>
            <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-mute">
              {product.description}
            </p>
            {product.tags?.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {product.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/explore?q=${encodeURIComponent(tag)}`}
                    className="rounded-lg border border-line px-3 py-1.5 text-xs text-mute transition-colors hover:border-volt/40 hover:text-volt"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}
          </Reveal>

          {/* reviews */}
          <div className="mt-10">
            <ReviewsBlock productId={product._id} sellerId={String(product.seller)} />
          </div>
        </div>

        {/* ---------------- purchase card ---------------- */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card-flat overflow-hidden">
            <div className="border-b border-line bg-surface-2/60 p-5">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-faint">Price</p>
                  <div className="mt-1 flex items-baseline gap-2.5">
                    <span className="font-display text-3xl font-bold text-ink">{formatMoney(effective)}</span>
                    {percent > 0 && (
                      <span className="text-sm text-faint line-through">{formatMoney(product.price)}</span>
                    )}
                  </div>
                </div>
                {percent > 0 && (
                  <span className="rounded-lg bg-volt/15 px-2.5 py-1 text-xs font-bold text-volt">
                    Save {formatMoney(discountAmount)}
                  </span>
                )}
              </div>

              {/* order summary */}
              <div className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm">
                <div className="flex justify-between text-mute">
                  <span>Subtotal</span>
                  <span>{formatMoney(product.price * qty)}</span>
                </div>
                <div className="flex justify-between text-mute">
                  <span>Discount</span>
                  <span className={discountAmount > 0 ? "text-success" : ""}>
                    {discountAmount > 0 ? `−${formatMoney(discountAmount)}` : formatMoney(0)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-line pt-2 font-semibold text-ink">
                  <span>Final amount</span>
                  <span className="font-display text-lg">{formatMoney(effective * qty)}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 p-5">
              <button
                onClick={handleBuyNow}
                disabled={authLoading || buying}
                className="btn btn-volt btn-md w-full gap-2"
              >
                <Zap size={16} /> Buy Now
              </button>
              <button onClick={handleAddToCart} className="btn btn-outline-dark btn-md w-full gap-2">
                <ShoppingCart size={16} /> Add to Cart
              </button>
              {!isAuthenticated && !authLoading && (
                <p className="pt-1 text-center text-xs text-faint">
                  Guests can browse —{" "}
                  <Link href={`/login?redirect=${encodeURIComponent(`/products/${id}`)}`} className="text-volt">
                    log in to purchase
                  </Link>
                  .
                </p>
              )}
            </div>

            <ul className="space-y-2.5 border-t border-line p-5 text-xs text-mute">
              {[
                "Instant download after payment",
                "Private, verified file delivery",
                "One review per verified purchase",
                "10% goes to the platform, 90% to the creator",
              ].map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <BadgeCheck size={13} className="mt-0.5 shrink-0 text-volt" /> {line}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Reviews                                                             */
/* ------------------------------------------------------------------ */

