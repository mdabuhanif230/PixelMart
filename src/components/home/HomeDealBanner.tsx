"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

function GiftIllustration() {
  return (
    <svg viewBox="0 0 120 120" className="h-[104px] w-[104px] shrink-0 drop-shadow-[0_14px_20px_rgba(0,0,0,0.28)] sm:h-[122px] sm:w-[122px]" aria-hidden>
      {/* box */}
      <rect x="18" y="52" width="84" height="56" rx="6" fill="#f7ebd4" />
      <rect x="14" y="44" width="92" height="16" rx="5" fill="#fff6e6" />
      <rect x="54" y="44" width="12" height="64" fill="#f6a623" />
      <rect x="18" y="72" width="84" height="10" fill="#f6a623" opacity="0.55" />
      {/* vertical ribbon */}
      <rect x="54" y="44" width="12" height="64" fill="#f5a524" />
      {/* bow loops */}
      <path d="M60 44C42 42 28 32 32 20c4-11 20-6 28 24Z" fill="#f7ad2c" />
      <path d="M60 44c18-2 32-12 28-24-4-11-20-6-28 24Z" fill="#e89116" />
      <path d="M60 44c-10-10-12-24-4-28 8-4 12 12 4 28Z" fill="#ffc24d" />
      <path d="M60 44c10-10 12-24 4-28-8-4-12 12-4 28Z" fill="#f7ad2c" />
      <circle cx="60" cy="44" r="7" fill="#e08a12" />
      <path d="M36 44c4 8 10 12 16 14M84 44c-4 8-10 12-16 14" stroke="#e08a12" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  );
}

function useCountdown() {
  const [remaining, setRemaining] = useState(2 * 86400 + 14 * 3600 + 36 * 60 + 27);

  useEffect(() => {
    const timer = window.setInterval(() => {
      // Stop at zero — previously the timer silently reset to 2 days,
      // manufacturing an endless "offer ends soon" urgency.
      setRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const expired = remaining === 0;
  const days = Math.floor(remaining / 86400);
  const hours = Math.floor((remaining % 86400) / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);
  const seconds = remaining % 60;
  return {
    expired,
    units: [
      { value: days, label: "Days" },
      { value: hours, label: "Hours" },
      { value: minutes, label: "Min" },
      { value: seconds, label: "Sec" },
    ],
  };
}

export function HomeDealBanner() {
  const { units, expired } = useCountdown();

  return (
    <section className="container-x pb-1 pt-1">
      <div className="relative isolate flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-[1.75rem] bg-gradient-to-r from-[#043b24] via-[#075b32] to-[#0d703b] px-5 py-4 text-white shadow-[0_18px_40px_-24px_rgba(5,75,38,0.75)] sm:px-8 sm:py-5">
        {/* decorative leaf shapes */}
        <div className="pointer-events-none absolute -left-10 -top-12 h-36 w-36 rotate-45 rounded-[45%_55%_60%_40%] bg-[#19934e]/35" aria-hidden />
        <div className="pointer-events-none absolute -bottom-16 right-6 h-40 w-40 -rotate-12 rounded-[55%_45%_45%_55%] bg-[#25a758]/35" aria-hidden />
        <div className="pointer-events-none absolute right-24 top-3 h-10 w-10 rotate-45 rounded-[50%_50%_50%_0] bg-[#7ddb69]/20" aria-hidden />
        <svg className="pointer-events-none absolute right-[30%] top-4 h-5 w-5 text-lime-300" viewBox="0 0 40 24" fill="none" aria-hidden>
          <path d="M3 20C11 5 25 3 35 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M35 9l-7-1m7 1l-3 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>

        <div className="relative z-10 flex items-center gap-4">
          <GiftIllustration />
          <div>
            <h2 className="font-display text-[clamp(1.35rem,2.6vw,2rem)] font-bold leading-[1.06] tracking-tight text-white">
              Get 50% OFF
              <span className="block text-[0.68em] font-semibold text-white/90">on Premium Digital Products</span>
            </h2>
          </div>
        </div>

        <div className="relative z-10 hidden h-14 w-px bg-white/25 lg:block" aria-hidden />

        <div className="relative z-10 flex items-center gap-2">
          {expired ? (
            <div className="flex h-[54px] items-center rounded-xl border border-white/25 bg-[#c7efb8]/95 px-4 text-[#084c2b] shadow-sm">
              <span className="font-display text-sm font-bold">Offer ended</span>
            </div>
          ) : (
            units.map((unit) => (
              <div
                key={unit.label}
                className="flex h-[54px] w-[52px] flex-col items-center justify-center rounded-xl border border-white/25 bg-[#c7efb8]/95 text-[#084c2b] shadow-sm"
              >
                <span className="font-display text-lg font-bold leading-none tabular-nums">
                  {String(unit.value).padStart(2, "0")}
                </span>
                <span className="mt-1 text-[9px] font-semibold uppercase tracking-wide text-[#1b6b41]">
                  {unit.label}
                </span>
              </div>
            ))
          )}
        </div>

        <Link
          href="/explore"
          className="relative z-10 inline-flex items-center gap-2 rounded-full bg-lime-300 px-6 py-3 text-[13px] font-bold text-[#084c2b] shadow-[0_12px_24px_-12px_rgba(163,230,53,0.8)] transition-transform hover:translate-x-1"
        >
          Grab the Deal <ArrowRight size={15} />
        </Link>
      </div>
    </section>
  );
}
