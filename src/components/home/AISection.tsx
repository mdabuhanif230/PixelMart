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
import { formatMoney, mediaUrlSafe } from "@/lib/utils";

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
      const res = await api.post<AiResponse>("/ai/recommend", { query: q, limit: 6 }, { anonymous: true });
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

