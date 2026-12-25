"use client";

import type { ReactNode } from "react";
import { Reveal } from "@/components/shared/Reveal";
import { cn } from "@/lib/utils";

/* --------------------------- stat cards --------------------------- */

export function StatCard({
  label,
  value,
  hint,
  icon,
  accent = "volt",
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
  accent?: "volt" | "iris" | "success" | "warning" | "danger";
}) {
  const accents = {
    volt: "bg-volt/12 text-volt",
    iris: "bg-iris/18 text-iris",
    success: "bg-success/15 text-success",
    warning: "bg-warning/15 text-warning",
    danger: "bg-danger/12 text-danger",
  } as const;

  return (
    <div className="card-flat p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-faint">{label}</p>
          <p className="mt-2 truncate font-display text-2xl font-bold text-ink md:text-[26px]">{value}</p>
          {hint && <p className="mt-1.5 truncate text-[11.5px] text-mute">{hint}</p>}
        </div>
        {icon && (
          <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", accents[accent])}>
            {icon}
          </span>
        )}
      </div>
    </div>
  );
}

/* ------------------------- panel (card w/ head) -------------------- */

export function Panel({
  title,
  subtitle,
  action,
  children,
  className,
  delay = 0,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <Reveal delay={delay} className={className}>
      <div className="card-flat flex h-full flex-col overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h2 className="font-display text-[15px] font-semibold text-ink">{title}</h2>
            {subtitle && <p className="mt-0.5 text-[11.5px] text-faint">{subtitle}</p>}
          </div>
          {action}
        </div>
        <div className="flex-1 p-5">{children}</div>
      </div>
    </Reveal>
  );
}

/* --------------------------- page heading -------------------------- */

