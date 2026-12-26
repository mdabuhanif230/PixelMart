"use client";

import Link from "next/link";
import { Suspense } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Braces,
  Code2,
  Flame,
  Image as ImageIcon,
  Layers3,
  LayoutGrid,
  LayoutTemplate,
  Palette,
  Presentation,
  ShieldCheck,
  Sparkles,
  Type,
  type LucideIcon,
} from "lucide-react";
import { SearchBar } from "@/components/shared/SearchBar";
import { CategoryGridMark } from "@/components/shared/Logo";
import { LaptopScene } from "./LaptopScene";
import { useCategories } from "@/lib/queries";
import { useHydrated } from "@/lib/useHydrated";

const floaters: {
  label: string;
  count: string;
  icon: LucideIcon;
  tile: string;
  className: string;
  delay: number;
}[] = [
  {
    label: "UI Kits",
    count: "+2.5k items",
    icon: LayoutGrid,
    tile: "bg-violet-100 text-violet-600",
    className: "left-[1%] top-[10%] -rotate-6",
    delay: 0.2,
  },
  {
    label: "Templates",
    count: "+5k items",
    icon: ImageIcon,
    tile: "bg-sky-100 text-sky-600",
    className: "left-[0%] top-[50%] rotate-3",
    delay: 0.55,
  },
  {
    label: "Graphics",
    count: "+3k items",
    icon: Palette,
    tile: "bg-orange-100 text-orange-600",
    className: "right-[0%] top-[21%] rotate-6",
    delay: 0.85,
  },
  {
    label: "E-Books",
    count: "+1k items",
    icon: BookOpen,
    tile: "bg-blue-100 text-blue-600",
    className: "right-[0%] top-[60%] -rotate-3",
    delay: 1.1,
  },
];

const categoryOrder = [
  "website-templates",
  "ui-kits",
  "source-code",
  "graphics",
  "ebooks",
  "presentations",
];

const categoryStyles: Record<
  string,
  { icon: LucideIcon; iconColor: string; card: string }
> = {
  "website-templates": {
    icon: LayoutTemplate,
    iconColor: "text-sky-600",
    card: "from-[#e8f3ff] via-[#f0f7ff] to-[#f8fbff]",
  },
  "ui-kits": {
    icon: Layers3,
    iconColor: "text-violet-600",
    card: "from-[#f1ebff] via-[#f6f2ff] to-[#fbf9ff]",
  },
  "source-code": {
    icon: Code2,
    iconColor: "text-orange-500",
    card: "from-[#fff1e3] via-[#fff6ec] to-[#fffbf5]",
  },
  graphics: {
    icon: ImageIcon,
    iconColor: "text-emerald-600",
    card: "from-[#e3f8e8] via-[#ecfbed] to-[#f6fdf5]",
  },
  ebooks: {
    icon: BookOpen,
    iconColor: "text-blue-600",
    card: "from-[#e8f1ff] via-[#f0f6ff] to-[#f8fbff]",
  },
  presentations: {
    icon: Presentation,
    iconColor: "text-rose-500",
    card: "from-[#ffe8ee] via-[#fff0f4] to-[#fff8fa]",
  },
};

const categoryFallbackIcons: Record<string, LucideIcon> = {
  layout: LayoutTemplate,
  component: Layers3,
  code: Braces,
  palette: Palette,
  book: BookOpen,
  presentation: Presentation,
  sparkles: Sparkles,
  type: Type,
};

const categoryHighlights: Record<string, string> = {
  "website-templates": "2.5k+ items",
  "ui-kits": "1.8k+ items",
  "source-code": "3.2k+ items",
  graphics: "2.1k+ items",
  ebooks: "1.3k+ items",
  presentations: "1.1k+ items",
};

const trendingSearches = ["React Template", "Dashboard UI", "Logo Design", "E-Book"];

function LaptopShowcase() {
  return (
    <div className="relative mx-auto w-full max-w-[540px]" aria-hidden>
      <LaptopScene />

      {/* floating asset-type cards */}
      {floaters.map((card) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: card.delay }}
          className={`absolute z-30 flex items-center gap-1.5 rounded-xl border border-emerald-100/90 bg-white/95 px-2 py-1.5 shadow-[0_18px_34px_-18px_rgba(24,72,36,0.5)] backdrop-blur sm:gap-2.5 sm:rounded-2xl sm:px-3 sm:py-2.5 ${card.className}`}
        >
          <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 sm:rounded-xl ${card.tile}`}>
            <card.icon size={14} strokeWidth={2} className="sm:hidden" />
            <card.icon size={20} strokeWidth={2} className="hidden sm:block" />
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block font-display text-[10px] font-bold text-[#14251d] sm:text-[12.5px]">{card.label}</span>
            <span className="block text-[8px] text-[#64746b] sm:text-[10px]">{card.count}</span>
          </span>
        </motion.div>
      ))}
    </div>
  );
}

export function Hero() {
  const hydrated = useHydrated();
  const { data: categoryData, isLoading, isError } = useCategories();
  const categoriesLoading = !hydrated || isLoading;
  const categoriesError = hydrated && isError;
  const categories = [...(hydrated ? categoryData?.categories ?? [] : [])]
    .sort((a, b) => {
      const aOrder = categoryOrder.indexOf(a.slug);
      const bOrder = categoryOrder.indexOf(b.slug);
      return (aOrder < 0 ? Number.MAX_SAFE_INTEGER : aOrder) - (bOrder < 0 ? Number.MAX_SAFE_INTEGER : bOrder);
    })
    .slice(0, 6);

  return (
    <section
      className="relative overflow-hidden bg-[radial-gradient(ellipse_at_72%_30%,rgba(190,235,174,0.55),transparent_40%),linear-gradient(180deg,#f3f9e9_0%,#fafbf5_88%)] pb-2 pt-2.5 md:pb-2.5 md:pt-3"
      data-home-hero
    >
      <div
        className="pointer-events-none absolute -left-24 top-0 h-56 w-56 rounded-full bg-lime-200/40 blur-3xl md:-left-32 md:h-72 md:w-72"
        aria-hidden
      />

      <div className="container-x relative grid min-w-0 grid-cols-1 items-center gap-4 site:grid-cols-[0.98fr_1.02fr] site:gap-2">
        {/* copy */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/90 bg-[#eaf8e4] px-3 py-1 text-[10.5px] font-semibold text-[#0f4d2b]">
            <ShieldCheck size={13} className="text-[#0abf4d]" /> Trusted Digital Marketplace
          </span>

          <h1 className="mt-2 max-w-[16ch] font-display text-[clamp(2rem,4.3vw,3.55rem)] font-bold leading-[1.03] tracking-[-0.05em] text-[#14251d]">
            Build, Sell &amp; Grow with{" "}
            <span className="market-underline text-[#15b24e]">PixelMart</span>
          </h1>

          <p className="mt-2 max-w-[34rem] text-[12.5px] leading-relaxed text-[#5d6e64] md:text-[13.5px]">
            Discover premium digital products — templates, UI kits, code, graphics and more. Start
            your journey today!
          </p>

          <div className="mt-3 max-w-[30rem]">
            <Suspense fallback={<div className="h-[46px] rounded-full border border-emerald-100 bg-white" />}>
              <SearchBar
                size="md"
                className="!rounded-full border-emerald-100/90 bg-white p-1.5 shadow-[0_18px_40px_-28px_rgba(21,128,61,0.35)]"
              />
            </Suspense>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] text-[#5d6e64]">
            <span className="mr-0.5 inline-flex items-center gap-1 font-semibold text-[#14251d]">
              <Flame size={13} className="fill-orange-500 text-orange-500" aria-hidden /> Trending:
            </span>
            {trendingSearches.map((term) => (
              <Link
                key={term}
                href={`/explore?q=${encodeURIComponent(term)}`}
                className="rounded-full border border-emerald-100/90 bg-[#eef7ea] px-2.5 py-1 font-medium text-[#4b6054] transition-colors hover:bg-[#e0f2d9] hover:text-[#0f4d2b]"
              >
                {term}
              </Link>
            ))}
          </div>
        </motion.div>

        {/* laptop + floating asset cards */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.1 }}
          className="min-w-0"
        >
          <LaptopShowcase />
        </motion.div>
      </div>

      {/* popular categories */}
      <div className="container-x relative mt-1">
        <div className="mb-2 flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-display text-[17px] font-bold tracking-tight text-[#14251d] md:text-[19px]">
            <CategoryGridMark size={20} />
            Popular Categories
          </h2>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#0f6b38] transition-colors hover:text-[#084c2b]"
          >
            View all categories <ArrowRight size={13} />
          </Link>
        </div>

        <div className="-mx-5 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0 site:grid-cols-6">
          {categoriesLoading
            ? Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="market-card min-h-[104px] w-[150px] shrink-0 animate-pulse rounded-2xl bg-white sm:w-auto"
                  aria-hidden
                />
              ))
            : categoriesError
              ? <p role="alert" className="col-span-full rounded-2xl border border-emerald-100 bg-white px-4 py-5 text-sm text-[#64746b]">Categories could not be loaded. Please try browsing all products.</p>
              : categories.length === 0
                ? <p className="col-span-full rounded-2xl border border-dashed border-emerald-200 bg-white/70 px-4 py-5 text-sm text-[#64746b]">No categories are available yet.</p>
                : categories.map((category, index) => {
                    const style = categoryStyles[category.slug];
                    const Icon = style?.icon ?? categoryFallbackIcons[(category.icon ?? "").toLowerCase()] ?? LayoutTemplate;
                    const itemLabel =
                      categoryHighlights[category.slug] ??
                      `${category.productCount ?? 0}+ items`;
                    return (
                      <motion.div
                        key={category._id}
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: "-40px" }}
                        transition={{ duration: 0.4, delay: index * 0.04 }}
                        className="flex"
                      >
                        <Link
                          href={`/explore?category=${encodeURIComponent(category.slug)}`}
                          className={`market-card flex h-full min-h-[104px] w-[150px] snap-start flex-col items-center justify-center gap-1.5 rounded-2xl border-white/90 bg-gradient-to-br ${style?.card ?? "from-[#eef9e8] to-white"} px-3 py-3.5 text-center shadow-[0_10px_24px_-20px_rgba(22,101,52,0.5)] sm:w-full`}
                        >
                          <Icon
                            size={30}
                            strokeWidth={1.8}
                            className={style?.iconColor ?? "text-emerald-600"}
                          />
                          <span className="text-[11.5px] font-bold leading-tight text-[#14251d]">
                            {category.name}
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-[#66776d]">
                            {itemLabel} <ArrowRight size={10} />
                          </span>
                        </Link>
                      </motion.div>
                    );
                  })}
        </div>
      </div>
    </section>
  );
}
