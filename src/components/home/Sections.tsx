"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  Flame,
  Gift,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/shared/Avatar";
import { Reveal } from "@/components/shared/Reveal";
import { EmptyState } from "@/components/shared/States";
import { useCreators, useFeaturedReviews, useHomeList } from "@/lib/queries";
import { useHydrated } from "@/lib/useHydrated";
import type { Product } from "@/lib/types";
import { MarketProductCard } from "./MarketCards";

/* ------------------------------ shared bits ----------------------------- */

function SectionHeading({
  title,
  icon,
  href,
  linkLabel,
}: {
  title: string;
  icon?: React.ReactNode;
  href: string;
  linkLabel: string;
}) {
  return (
    <Reveal className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <h2 className="market-title flex items-center gap-2">
        {icon}
        {title}
      </h2>
      <Link href={href} className="market-link">
        {linkLabel} <ArrowRight size={14} />
      </Link>
    </Reveal>
  );
}

function ProductSkeleton() {
  return (
    <div className="market-card overflow-hidden rounded-2xl bg-white">
      <div className="skeleton aspect-[4/3] w-full rounded-none" />
      <div className="space-y-2 p-3">
        <div className="skeleton h-2.5 w-16" />
        <div className="skeleton h-3.5 w-full" />
        <div className="skeleton h-3 w-20" />
      </div>
    </div>
  );
}

/* --------------------------- featured products -------------------------- */

export function FeaturedSection() {
  const hydrated = useHydrated();
  const { data, isLoading, isError } = useHomeList("featured");
  const products: Product[] = hydrated ? data?.products ?? [] : [];
  const loading = !hydrated || isLoading;
  const error = hydrated && isError;

  return (
    <section className="market-section container-x">
      <SectionHeading
        title="Featured Products"
        icon={<Sparkles size={20} className="text-[#0abf4d]" />}
        href="/explore?sort=rating"
        linkLabel="View all products"
      />
      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 site:grid-cols-5">
          {Array.from({ length: 6 }).map((_, i) => <ProductSkeleton key={i} />)}
        </div>
      ) : error ? (
        <EmptyState
          title="Featured products are unavailable"
          description="We could not load the catalogue right now. Please try again or browse all products."
          action={{ href: "/explore", label: "Browse marketplace" }}
        />
      ) : products.length === 0 ? (
        <EmptyState
          title="Nothing featured yet"
          description="Approved products will show up here as soon as sellers publish them."
          action={{ href: "/explore", label: "Browse marketplace" }}
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 site:grid-cols-6">
          {products.slice(0, 6).map((product, i) => (
            <Reveal key={product._id} delay={Math.min(i * 0.05, 0.3)}>
              <MarketProductCard product={product} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}

/* --------------------------- trending products -------------------------- */

const trendingBadge = (index: number): string | undefined => {
  if (index === 0) return "Hot ↑";
  if (index === 2) return "Best Seller";
  return undefined;
};

export function TrendingSection() {
  const hydrated = useHydrated();
  const { data, isLoading, isError } = useHomeList("trending");
  const products: Product[] = hydrated ? data?.products ?? [] : [];
  const loading = !hydrated || isLoading;
  const error = hydrated && isError;

  return (
    <section className="market-section container-x pt-2">
      <SectionHeading
        title="Trending Products"
        icon={<Flame size={21} className="fill-orange-500 text-orange-500" />}
        href="/explore?sort=popular"
        linkLabel="View all products"
      />
      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 site:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => <ProductSkeleton key={i} />)}
        </div>
      ) : error ? (
        <EmptyState
          title="Trending products are unavailable"
          description="We could not load popular products right now."
          action={{ href: "/explore", label: "Browse marketplace" }}
        />
      ) : products.length === 0 ? (
        <EmptyState title="No trending assets yet" description="Popular products will appear here automatically." />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 site:grid-cols-5">
          {products.slice(0, 5).map((product, i) => (
            <Reveal key={product._id} delay={Math.min(i * 0.05, 0.3)}>
              <MarketProductCard product={product} badge={trendingBadge(i)} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}

/* ----------------------------- featured creators ------------------------- */

export function CreatorsSection({ compact = false }: { compact?: boolean } = {}) {
  const hydrated = useHydrated();
  const { data, isLoading, isError } = useCreators();
  const creators = hydrated ? data?.creators ?? [] : [];
  const loading = !hydrated || isLoading;
  const error = hydrated && isError;

  return (
    <section className={compact ? "market-card min-w-0 rounded-[1.5rem] bg-white p-5" : "market-section container-x"}>
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h2 className="market-title text-[19px]">Our Top Creators</h2>
          {!compact && <p className="mt-1 text-[12px] text-mute">Meet the makers behind PixelMart&apos;s products.</p>}
        </div>
        <Link href="/explore" className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#0f6b38] hover:text-[#084c2b]">
          View all <ArrowRight size={13} />
        </Link>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <div className="skeleton h-12 w-12 rounded-full" />
                <div className="skeleton h-2.5 w-12" />
              </div>
            ))
          : error
            ? <p role="alert" className="col-span-5 py-6 text-center text-xs text-mute">Creators could not be loaded right now.</p>
            : creators.length === 0
              ? <p className="col-span-5 py-6 text-center text-xs text-mute">No creators are featured yet.</p>
              : creators.slice(0, 4).map((creator) => (
                  <Link
                    key={creator._id}
                    href={`/creators/${creator._id}`}
                    className="group flex min-w-0 flex-col items-center text-center"
                  >
                    <Avatar
                      name={creator.user.name}
                      src={creator.user.image}
                      size={52}
                      className="border-2 border-white shadow-md ring-1 ring-emerald-100 transition-transform group-hover:scale-105"
                    />
                    <span className="mt-2 w-full truncate text-[10.5px] font-bold text-[#14251d]">{creator.user.name}</span>
                    <span className="text-[9px] font-medium text-[#087a3e]">Top Seller</span>
                    <span className="text-[8.5px] text-[#8b9a90]">{creator.productCount} products</span>
                  </Link>
                ))}
        <Link href="/become-seller" className="group flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-dashed border-emerald-300 bg-emerald-50 text-xl font-medium text-[#087a3e] transition-colors group-hover:bg-emerald-100">
            +
          </span>
          <span className="mt-2 text-[10.5px] font-bold text-[#087a3e]">Join Now</span>
          <span className="text-[9px] text-[#8b9a90]">Become a seller</span>
        </Link>
      </div>
    </section>
  );
}

/* ------------------------------- why choose ------------------------------ */

const reasons = [
  "Premium Quality Products",
  "Trusted Sellers",
  "Secure Payments",
  "Instant Access",
  "24/7 Support",
];

function CreatorIllustration() {
  return (
    <div className="relative mx-auto h-[235px] w-full max-w-[280px] site:h-[245px]" aria-hidden>
      <div className="absolute inset-x-[6%] inset-y-[4%] rounded-full bg-gradient-to-br from-[#d7f1ca] to-[#f4fbea]" />
      <div className="absolute left-[1%] top-[16%] flex h-9 w-9 -rotate-6 items-center justify-center rounded-xl bg-white text-sky-500 shadow-md">
        <Sparkles size={17} />
      </div>
      <div className="absolute right-[2%] top-[6%] flex h-12 w-12 rotate-6 items-center justify-center rounded-xl bg-[#202835] text-white shadow-lg">
        <span className="grid grid-cols-2 gap-0.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#f24e1e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff7262]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#a259ff]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#1abcfe]" />
        </span>
      </div>
      <div className="absolute right-[0%] top-[36%] flex h-12 w-12 -rotate-3 items-center justify-center rounded-xl bg-[#1e293b] text-lime-300 shadow-lg">
        <span className="font-mono text-sm font-bold">&lt;/&gt;</span>
      </div>
      <div className="absolute right-[9%] top-[56%] flex h-11 w-11 rotate-3 items-center justify-center rounded-xl bg-white text-sky-500 shadow-md">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <circle cx="8.5" cy="9.5" r="1.5" />
          <path d="m21 16-5-5L5 20" />
        </svg>
      </div>

      {/* seated creator, plant & laptop */}
      <svg viewBox="0 0 260 230" className="absolute bottom-0 left-[2%] h-[96%] w-[96%] drop-shadow-[0_14px_20px_rgba(20,70,35,0.14)]">
        <defs>
          <linearGradient id="hoodie" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#19d15a" />
            <stop offset="100%" stopColor="#069a3c" />
          </linearGradient>
          <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f6c8a2" />
            <stop offset="100%" stopColor="#e9a87a" />
          </linearGradient>
        </defs>

        {/* potted plant on the far left */}
        <path d="M36 186c-18-20-24-48-12-72 16 16 20 48 12 72Z" fill="#2e9e44" />
        <path d="M36 186c16-22 22-50 10-74-16 16-20 48-10 74Z" fill="#40c057" />
        <path d="M36 186c-25-8-36-28-32-48 20 6 30 26 32 48Z" fill="#37b24d" />
        <path d="M36 186c22-8 36-28 32-48-20 6-30 26-32 48Z" fill="#2b8a3e" />
        <path d="M18 180h38l-5 32H23l-5-32Z" fill="#fffdf5" stroke="#e4e3d4" strokeWidth="1" />
        <rect x="15" y="176" width="44" height="7" rx="3.5" fill="#fffef9" stroke="#e6e4d5" strokeWidth="1" />

        {/* crossed legs */}
        <path d="M88 178c-18 4-36 16-44 32h86l-10-28-32-4Z" fill="#1e3557" />
        <path d="M132 178c24 2 52 12 70 32h-54l-22-20 6-12Z" fill="#162a46" />
        <path d="M48 208c14 4 30 4 44 0" stroke="#0f2138" strokeWidth="2" fill="none" />
        {/* hoodie */}
        <path d="M92 112c-14 12-20 38-16 68 22 12 60 12 78 0 4-30-2-56-14-68-14-10-34-10-48 0Z" fill="url(#hoodie)" />
        <path d="M102 116c8 10 24 10 32 0l-5 22c-7 5-15 5-22 0l-5-22Z" fill="#068c36" />
        <path d="M84 160c-4 14-2 22 8 26" stroke="#07933a" strokeWidth="10" strokeLinecap="round" fill="none" />
        {/* left arm resting on laptop */}
        <path d="M86 134c-8 14-4 28 14 33l12 2-4-13-11-4 4-13-15-5Z" fill="#0aa743" />
        {/* neck + face */}
        <rect x="112" y="98" width="16" height="18" rx="7" fill="#e8aa7f" />
        <ellipse cx="120" cy="81" rx="21" ry="24" fill="url(#skin)" />
        <path d="M99 79c-3-22 10-34 23-34 15 0 24 12 22 32-6-12-15-17-25-15-9 2-16 8-20 17Z" fill="#181920" />
        <path d="M98 76c-2 10 0 18 4 22-2-14 2-24 6-28-5 0-9 2-10 6Z" fill="#181920" />
        <circle cx="111" cy="82" r="6.5" fill="none" stroke="#181920" strokeWidth="2.3" />
        <circle cx="129" cy="82" r="6.5" fill="none" stroke="#181920" strokeWidth="2.3" />
        <path d="M117.5 82h5M104.5 81l-6-2M135.5 81l6-2" stroke="#181920" strokeWidth="2" strokeLinecap="round" />
        <circle cx="111" cy="82" r="1.6" fill="#181920" />
        <circle cx="129" cy="82" r="1.6" fill="#181920" />
        <path d="M114 95c4 3 8 3 12 0" stroke="#b46f4d" strokeWidth="2" strokeLinecap="round" fill="none" />
        {/* raised pointing arm + hand */}
        <path d="M148 132c12-6 20-20 22-36l9 2c-2 20-10 34-25 42l-6-8Z" fill="#0aa743" />
        <ellipse cx="177" cy="91" rx="7" ry="8" fill="url(#skin)" />
        <path d="M176 84l3-13" stroke="#e9a87a" strokeWidth="5" strokeLinecap="round" />
        {/* laptop */}
        <path d="M116 142h78l10 30H106l10-30Z" fill="#1c2624" />
        <path d="M122 147h66l8 20h-82l8-20Z" fill="#0d1715" />
        <path d="M152 151v-2a4 4 0 0 1 8 0v2" fill="none" stroke="#08b54a" strokeWidth="2" />
        <rect x="147" y="152" width="18" height="18" rx="5" fill="#08b54a" />
        <path d="M152 159h6v8h-6zm6 4h3v4h-3z" fill="#fff" />
        <path d="M100 172h112l5 5H95l5-5Z" fill="#5b6b66" />
      </svg>
    </div>
  );
}

export function WhySection() {
  return (
    <section className="market-section container-x" data-home-why>
      <div className="relative overflow-hidden rounded-[2rem] border border-emerald-100 bg-gradient-to-br from-[#e6f7df] via-[#f5fbf1] to-[#e3f5db] px-5 py-7 sm:px-7 site:grid site:grid-cols-[0.95fr_1.1fr_0.85fr] site:items-center site:gap-5 site:px-6 site:py-8">
        <span className="pointer-events-none absolute -bottom-10 -right-8 h-32 w-32 rotate-45 rounded-3xl bg-[#9ee88d]/40 blur-[1px]" aria-hidden />
        <span className="pointer-events-none absolute -left-10 -top-10 h-28 w-28 rotate-45 rounded-3xl bg-[#b6eeaa]/50" aria-hidden />
        <svg className="pointer-events-none absolute -right-2 top-[16%] h-36 w-24 rotate-12 opacity-90" viewBox="0 0 90 140" fill="none" aria-hidden>
          <path d="M12 8C58 22 78 62 68 106 34 98 12 62 12 8Z" fill="#38b84e" />
          <path d="M16 18C44 46 58 74 64 102" stroke="#1c7a33" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M2 62C34 62 56 86 54 126 22 122 2 98 2 62Z" fill="#2ca546" />
          <path d="M8 70C26 84 40 102 50 122" stroke="#1c7a33" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <svg className="pointer-events-none absolute -left-2 bottom-[10%] h-28 w-20 -rotate-12 opacity-85" viewBox="0 0 80 120" fill="none" aria-hidden>
          <path d="M6 10C46 20 68 54 60 96 30 90 8 58 6 10Z" fill="#45c85b" />
          <path d="M10 20C34 44 48 68 56 92" stroke="#1c7a33" strokeWidth="1.5" strokeLinecap="round" />
        </svg>

        <Reveal className="relative">
          <CreatorIllustration />
        </Reveal>

        <Reveal className="relative text-center site:text-left">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white/90 px-3 py-1 text-[10.5px] font-bold text-[#087a3e]">
            <CheckCircle2 size={13} className="text-[#0abf4d]" /> Why Choose PixelMart?
          </span>
          <h2 className="market-title mt-3 !text-[clamp(1.55rem,2.7vw,2.15rem)]">
            A Marketplace Built for Creators
          </h2>
          <p className="mx-auto mt-3 max-w-md text-[12px] leading-relaxed text-[#5d6e64] site:mx-0">
            Whether you&apos;re a designer, developer or creator — PixelMart helps you share your work and reach more people with ease and confidence.
          </p>
          <Link href="/about" className="btn btn-volt btn-sm mt-5 gap-2 rounded-full px-5 text-xs">
            Learn More <ArrowRight size={13} />
          </Link>
        </Reveal>

