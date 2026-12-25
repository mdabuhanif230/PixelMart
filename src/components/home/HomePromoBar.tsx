"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Gift, X } from "lucide-react";

export function HomePromoBar() {
  const pathname = usePathname();
  if (pathname !== "/") return null;
  return <HomeOffer />;
}

function HomeOffer() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div data-announcement className="border-b border-emerald-200/80 bg-gradient-to-r from-[#dff4cd] via-[#d3f0c2] to-[#dff4cd]">
      <div className="container-x relative flex min-h-[31px] items-center justify-center gap-2 py-1 pr-7 text-center text-[11px] font-medium text-[#173b25] sm:text-[12px]">
        <Gift size={14} className="shrink-0 text-orange-500" aria-hidden />
        <span>Special Offer: Get 50% OFF on Premium Products!</span>
        <Link
          href="/explore"
          className="inline-flex items-center gap-1 rounded-full bg-[#084c2b] px-2.5 py-1 text-[10px] font-semibold text-white transition-colors hover:bg-[#063a21]"
        >
          Shop Now <ArrowRight size={11} />
        </Link>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss offer"
          className="absolute right-3 inline-flex h-6 w-6 items-center justify-center rounded-full text-[#173b25]/70 transition-colors hover:bg-white/60 hover:text-[#173b25]"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
