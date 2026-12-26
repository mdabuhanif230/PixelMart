"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Reusable search component (Hero + Explore).
 * Submits the keyword to /explore?q=… so results appear automatically,
 * and supports editing the term in place on the Explore page.
 */
export function SearchBar({
  initial = "",
  size = "lg",
  className,
  autoFocus = false,
}: {
  initial?: string;
  size?: "lg" | "md";
  className?: string;
  autoFocus?: boolean;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [value, setValue] = useState(initial);
  const [lastInitial, setLastInitial] = useState(initial);

  // Keep the input in sync when the URL term changes underneath us
  // (reset links, back navigation, category chips) while we stay mounted.
  // React's documented "adjust state during render" pattern — no effect needed.
  if (initial !== lastInitial) {
    setLastInitial(initial);
    setValue(initial);
  }

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next = new URLSearchParams(params.toString());
    if (value.trim()) next.set("q", value.trim());
    else next.delete("q");
    next.delete("page");
    router.push(`/explore?${next.toString()}`);
  };

  return (
    <form
      onSubmit={submit}
      role="search"
      className={cn(
        "group flex items-center gap-2 rounded-xl border border-line bg-surface/80 p-2 backdrop-blur transition-colors focus-within:border-volt/50",
        size === "lg" ? "shadow-[0_24px_60px_-30px_rgba(203,255,61,0.35)]" : "",
        className
      )}
    >
      <Search size={18} className="ml-2 shrink-0 text-faint transition-colors group-focus-within:text-volt" />
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        autoFocus={autoFocus}
        aria-label="Search products"
        placeholder="Search for templates, UI kits, code, graphics..."
        className={cn(
          "w-full bg-transparent text-ink outline-none placeholder:text-faint",
          size === "lg" ? "h-11 text-[15px]" : "h-9 text-sm"
        )}
      />
      {value && (
        <button
          type="button"
          onClick={() => setValue("")}
          aria-label="Clear search"
          className="btn btn-circle btn-ghost btn-xs text-faint"
        >
          <X size={14} />
        </button>
      )}
      <button
        type="submit"
        className={cn("btn btn-volt shrink-0 gap-1.5 rounded-full", size === "lg" ? "btn-md" : "btn-sm")}
      >
        Search <ArrowRight size={14} />
      </button>
    </form>
  );
}
