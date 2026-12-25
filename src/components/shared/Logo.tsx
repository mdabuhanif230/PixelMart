import { cn } from "@/lib/utils";

/** PixelMart mark — a green tile with a bold white P, shared across the site. */
export function Logo({ size = 34, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden
      className={cn("shrink-0", className)}
    >
      <rect x="1" y="1" width="38" height="38" rx="10" fill="#08b54a" />
      <path
        d="M13 30V10h9.6c4.5 0 7.4 2.5 7.4 6.4 0 3.9-2.9 6.5-7.4 6.5h-4.5V30H13Zm5-10.2h4c1.8 0 2.9-.9 2.9-2.4s-1.1-2.4-2.9-2.4h-4v4.8Z"
        fill="#ffffff"
      />
    </svg>
  );
}

export function LogoWordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <Logo />
      {!compact && (
        <span className="font-display text-lg font-bold tracking-tight text-ink">
          Pixel<span className="text-volt">Mart</span>
        </span>
      )}
    </span>
  );
}

/** Four green rounded tiles used beside "Popular Categories". */
export function CategoryGridMark({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      className={cn("shrink-0", className)}
    >
      <rect x="2" y="2" width="9" height="9" rx="3" fill="#16b954" />
      <rect x="13" y="2" width="9" height="9" rx="3" fill="#16b954" />
      <rect x="2" y="13" width="9" height="9" rx="3" fill="#16b954" />
      <rect x="13" y="13" width="9" height="9" rx="3" fill="#16b954" />
    </svg>
  );
}
