"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Star } from "lucide-react";
import type { Product } from "@/lib/types";
import { discountPercent, formatMoney, mediaUrlSafe } from "@/lib/utils";
import { Avatar } from "@/components/shared/Avatar";
import { useSession } from "@/lib/auth-client";
import { useToggleWishlist } from "@/lib/queries";
import { useHydrated } from "@/lib/useHydrated";
import { toast } from "@/lib/toast";

/** Compact product card used by the storefront's Trending & Featured rows. */
export function MarketProductCard({ product, badge }: { product: Product; badge?: string }) {
  const router = useRouter();
  const { user, isAuthenticated, loading: authLoading } = useSession();
  const hydrated = useHydrated();
  const toggleWishlist = useToggleWishlist();
  const saved = hydrated && Boolean(product.isWishlisted ?? user?.wishlist?.includes(product._id));
  const percent = discountPercent(product);
  const creator = product.sellerInfo?.name ?? product.sellerName ?? "Creator";
  const creatorImage = mediaUrlSafe(product.sellerInfo?.image);

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      toast.info("Login required", "Sign in to save products to your wishlist.");
      router.push(`/login?redirect=${encodeURIComponent("/")}`);
      return;
    }
    if (user?.role !== "buyer") {
      toast.warning("Buyer account needed", "Only buyer accounts can save products.");
      return;
    }

    try {
      await toggleWishlist.mutateAsync({ productId: product._id, add: !saved });
      toast.success(saved ? "Removed from wishlist" : "Saved to wishlist");
    } catch (error) {
      toast.error("Could not update wishlist", (error as Error).message);
    }
  };

  const badgeStyle =
    badge === "Hot ↑"
      ? "bg-rose-500 text-white"
      : badge === "Best Seller"
        ? "bg-violet-600 text-white"
        : "bg-[#077a3e] text-white";

  return (
    <article className="market-card group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white">
      <Link href={`/products/${product._id}`} className="relative block overflow-hidden bg-[#f4f7f2]" aria-label={`View ${product.name}`}>
        <div className="aspect-[4/3] w-full overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={mediaUrlSafe(product.thumbnail)}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </div>
        {(badge || percent > 0) && (
          <span className="absolute left-2 top-2 flex flex-wrap gap-1">
            {badge && (
              <span className={`inline-flex items-center gap-0.5 rounded-full px-2.5 py-1 text-[10px] font-bold shadow-sm ${badgeStyle}`}>
                {badge}
              </span>
            )}
            {percent > 0 && (
              <span className="rounded-full bg-lime-300 px-2.5 py-1 text-[10px] font-bold text-emerald-950 shadow-sm">
                -{percent}%
              </span>
            )}
          </span>
        )}
      </Link>

      <button
        type="button"
        onClick={() => void handleWishlist()}
        disabled={!hydrated || authLoading || toggleWishlist.isPending}
        aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        aria-pressed={saved}
        className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full border border-black/5 bg-white/95 text-[#14251d] shadow-sm backdrop-blur transition-colors hover:text-rose-500 disabled:opacity-60"
      >
        <Heart size={14} className={saved ? "fill-rose-500 text-rose-500" : ""} />
      </button>

      <div className="flex flex-1 flex-col p-3">
        <p className="truncate text-[9px] font-semibold uppercase tracking-[0.08em] text-[#8b9a90]">
          {product.categoryName}
        </p>
        <Link
          href={`/products/${product._id}`}
          className="mt-0.5 line-clamp-2 min-h-[2.2rem] font-display text-[12.5px] font-bold leading-tight text-[#14251d] transition-colors group-hover:text-[#087a3e]"
        >
          {product.name}
        </Link>

        <div className="mt-1.5 flex items-center gap-1.5">
          <Avatar name={creator} src={creatorImage} size={20} />
          <span className="truncate text-[10.5px] font-medium text-[#66776d]">{creator}</span>
        </div>

