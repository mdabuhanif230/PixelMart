"use client";

import { useState } from "react";
import { cn, mediaUrlSafe } from "@/lib/utils";

/** Profile photo with a graceful initials fallback when a hosted link breaks. */
export function ProfileImage({
  src,
  name,
  className,
}: {
  src?: string | null;
  name?: string;
  className?: string;
}) {
  const safe = mediaUrlSafe(src);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (safe && failedSrc !== safe) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={safe}
        alt={name ?? "Profile photo"}
        className={cn("object-cover", className)}
        onError={() => setFailedSrc(safe)}
      />
    );
  }

  return (
    <span
      role="img"
      aria-label={name ?? "Profile photo"}
      className={cn("grid place-items-center bg-iris/15 font-display font-bold text-ink", className)}
    >
      {(name ?? "U")[0]?.toUpperCase()}
    </span>
  );
}
