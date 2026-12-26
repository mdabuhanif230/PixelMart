"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Cpu, Send, Sparkles } from "lucide-react";
import { api } from "@/lib/api";
import { Reveal } from "@/components/shared/Reveal";
import { ProductCard } from "@/components/shared/ProductCard";
import { toast } from "@/lib/toast";
import { useForYou, useHomeList } from "@/lib/queries";
import { useSession } from "@/lib/auth-client";
import { useHydrated } from "@/lib/useHydrated";
import type { Product } from "@/lib/types";
import { effectivePrice, formatMoney, mediaUrlSafe } from "@/lib/utils";

interface AiResponse {
  success: boolean;
  source: "ai" | "local";
  model?: string | null;
  reason: string;
  query: string;
  products: Product[];
}

/**
 * AI-powered product recommendation banner (mandatory AI integration).
 * Calls POST /api/ai/recommend on the Express backend — the AI key stays
 * server-side, and failures degrade gracefully with clear feedback.
 */
export function AISection() {
  const [query, setQuery] = useState("");
  const [data, setData] = useState<AiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user, isAuthenticated } = useSession();
  const hydrated = useHydrated();
  const { data: forYou, isLoading: forYouLoading, isError: forYouError } = useForYou(user?.id, isAuthenticated);
  const { data: featured, isLoading: featuredLoading, isError: featuredError } = useHomeList("featured");
  const recommended: Product[] = hydrated ? (forYou?.products ?? featured?.products ?? []).slice(0, 4) : [];
  const picksLoading = !hydrated || (recommended.length === 0 && (forYouLoading || featuredLoading));
  const picksError = hydrated && recommended.length === 0 && forYouError && featuredError;
  const personalized = hydrated && forYou?.source === "personalized";
  const prompts = ["SaaS dashboard UI", "Brand identity assets", "Pitch deck template"];

  const ask = async (text?: string) => {
    const q = (text ?? query).trim();
    if (q.length < 2) {
      toast.warning("A bit more detail", "Describe what you're looking for (at least 2 characters).");
      return;
    }
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const res = await api.post<AiResponse>(
        "/ai/recommend",
        { query: q, limit: 6 },
        { anonymous: true, timeoutMs: 20_000 }
      );
      setData(res);
      if (!res.products.length) {
        setError(`No close matches for “${q}” — try a broader description.`);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "The AI engine is unavailable right now.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="market-section container-x" data-ai-discovery>
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] border border-line bg-surface text-ink shadow-card">
          <div
            className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-volt/10 blur-3xl"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -bottom-36 left-1/4 h-72 w-72 rounded-full bg-iris/10 blur-3xl"
            aria-hidden
          />

          <div className="relative grid min-w-0 grid-cols-1 gap-8 p-5 sm:p-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-10 lg:p-10">
            <div className="min-w-0 self-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-volt/30 bg-surface-2 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-volt">
                <Sparkles size={13} /> PixelMart AI discovery
              </span>
              <h2 className="mt-5 max-w-xl font-display text-[clamp(2rem,4vw,3.2rem)] font-bold leading-[1.05] tracking-[-0.045em] text-ink">
                What are you <span className="block text-volt">building?</span>
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-mute">
                Describe the project in your own words. AI searches approved marketplace products and finds a useful starting point.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {prompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={loading}
                    onClick={() => void ask(prompt)}
                    className="rounded-full border border-line bg-surface-2 px-3 py-2 text-[11px] font-medium text-ink transition-colors hover:border-volt/60 hover:text-volt disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void ask();
                }}
                className="mt-4 flex max-w-2xl items-center gap-2 rounded-2xl border border-line bg-surface-2 p-2 focus-within:border-volt"
              >
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  aria-label="Describe the digital product you need"
                  placeholder="e.g. a minimal finance dashboard for a startup"
                  className="h-11 min-w-0 flex-1 bg-transparent px-3 text-sm text-ink outline-none placeholder:text-faint"
                />
                <button
                  type="submit"
                  disabled={loading}
                  aria-label="Find products with AI"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-volt text-obsidian transition-transform hover:scale-105 disabled:opacity-60"
                >
                  {loading ? <Cpu size={17} className="animate-pulse" /> : <Send size={17} />}
                </button>
              </form>
              <p className="mt-2 text-[10px] text-faint">
                Search is grounded in PixelMart&apos;s live approved catalogue.
              </p>
            </div>

            <div className="min-w-0 rounded-2xl border border-line bg-surface-2 p-4 sm:p-5">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <Sparkles size={15} className="text-volt" />
                    {personalized ? "Picked for your taste" : "Explore popular picks"}
                  </p>
                  <p className="mt-1 text-[11px] text-faint">
                    {personalized
                      ? "Inspired by your saves and purchases"
                      : "A few ideas to get you started"}
                  </p>
                </div>
                <Link href="/explore" className="shrink-0 text-[11px] font-semibold text-volt hover:underline">
                  Browse all
                </Link>
              </div>

              <div className="space-y-2.5">
                {recommended.map((product, i) => (
                  <motion.div
                    key={product._id}
                    initial={{ opacity: 0, x: 8 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: i * 0.04 }}
                  >
                    <Link
                      href={`/products/${product._id}`}
                      className="group flex min-w-0 items-center gap-3 rounded-xl border border-line bg-surface p-2 transition-colors hover:border-volt/50"
                    >
                      <span className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-surface-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={mediaUrlSafe(product.thumbnail)}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform group-hover:scale-105"
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[10px] uppercase tracking-wide text-faint">
                          {product.categoryName}
                        </span>
                        <span className="mt-0.5 block truncate text-xs font-semibold text-ink group-hover:text-volt">
                          {product.name}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs font-bold text-ink">
                        {formatMoney(effectivePrice(product))}
                      </span>
                    </Link>
                  </motion.div>
                ))}
                {picksLoading && (
                  <p className="rounded-xl border border-line px-4 py-8 text-center text-xs text-faint">
                    Loading product picks…
                  </p>
                )}
                {!picksLoading && recommended.length === 0 && (
                  <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-xs text-faint">
                    {picksError
                      ? "Could not load product picks right now. Please try Explore."
                      : "No approved products are available yet. Check back soon."}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </Reveal>

      {/* recommendation results */}
      <div className="mt-8">
        <AnimatePresence mode="wait">
          {loading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-3 py-10 text-mute"
            >
              <span className="loading loading-spinner loading-lg text-volt" />
              <p className="flex items-center gap-2 text-sm">
                <Cpu size={14} className="text-volt" /> Analyzing the live catalogue…
              </p>
            </motion.div>
          )}

          {error && !loading && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              role="alert"
              className="mx-auto flex max-w-xl items-start gap-3 rounded-xl border border-warning/40 bg-warning/10 px-4 py-3.5 text-sm text-warning"
            >
              <AlertTriangle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          {data && !loading && data.products.length > 0 && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <p className="mb-5 flex flex-wrap items-center justify-center gap-2 text-sm text-mute">
                <span
                  className={`rounded-md px-2 py-1 text-[11px] font-bold uppercase tracking-wider ${
                    data.source === "ai" ? "bg-volt/15 text-volt" : "bg-surface-2 text-mute"
                  }`}
                >
                  {data.source === "ai" ? "AI match" : "Local ranking"}
                </span>
                {data.reason}
              </p>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {data.products.map((product, i) => (
                  <motion.div
                    key={product._id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                  >
                    <ProductCard product={product} className="h-full" />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
