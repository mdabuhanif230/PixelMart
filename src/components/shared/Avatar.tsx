"use client";

import { cn } from "@/lib/utils";
import { initials, mediaUrlSafe } from "@/lib/utils";
import { useState } from "react";

const backgrounds = [
  ["#fde8d7", "#d8a982"],
  ["#e5eefc", "#a8c4e8"],
  ["#f5e7f8", "#d3b3dd"],
  ["#e2f5e9", "#a9d8b9"],
  ["#fff0d9", "#e8c48c"],
];
const skins = ["#f2c49c", "#e8ad82", "#cf9167", "#f6d3b4", "#b97a56"];
const hairs = ["#23202a", "#3b261d", "#5b3a24", "#17171f", "#6b4630"];
const shirts = ["#0abf4d", "#2563eb", "#7c3aed", "#e11d48", "#0f766e"];

function hash(name: string) {
  let value = 0;
  for (let i = 0; i < name.length; i += 1) value = (value * 31 + name.charCodeAt(i)) >>> 0;
  return value;
}

/** Portrait avatar: real photo when available, otherwise a deterministic illustrated face. */
export function Avatar({
  name,
  src,
  size = 44,
  className,
}: {
  name: string;
  src?: string | null;
  size?: number;
  className?: string;
}) {
  const safeSrc = mediaUrlSafe(src);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (safeSrc && failedSrc !== safeSrc) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={safeSrc}
        alt={name}
        width={size}
        height={size}
        className={cn("shrink-0 rounded-full object-cover", className)}
        style={{ width: size, height: size }}
        onError={() => setFailedSrc(safeSrc)}
      />
    );
  }

  const seed = hash(name || "PixelMart");
  const [bg, bgDark] = backgrounds[seed % backgrounds.length];
  const skin = skins[(seed >>> 3) % skins.length];
  const hair = hairs[(seed >>> 6) % hairs.length];
  const shirt = shirts[(seed >>> 9) % shirts.length];
  const longHair = (seed >>> 12) % 2 === 0;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label={initials(name) || name}
      className={cn("shrink-0 rounded-full", className)}
    >
      <defs>
        <linearGradient id={`av-${seed}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={bg} />
          <stop offset="100%" stopColor={bgDark} />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="32" fill={`url(#av-${seed})`} />
      {longHair && <path d="M17 28c0-12 7-19 15-19s15 7 15 19v15c-5 5-25 5-30 0V28Z" fill={hair} />}
      <path d="M7 64c2-13 12-20 25-20s23 7 25 20H7Z" fill={shirt} />
      <rect x="28" y="39" width="8" height="9" rx="4" fill={skin} />
      <ellipse cx="19" cy="31" rx="2.6" ry="3.6" fill={skin} />
      <ellipse cx="45" cy="31" rx="2.6" ry="3.6" fill={skin} />
      <ellipse cx="32" cy="30" rx="13" ry="15" fill={skin} />
      <path d="M19 27c-1-11 5-17 13-17 8 0 14 6 13 17-3-6-7-8-13-8s-10 2-13 8Z" fill={hair} />
      <ellipse cx="27" cy="30" rx="1.9" ry="2.2" fill="#241d1d" />
      <ellipse cx="37" cy="30" rx="1.9" ry="2.2" fill="#241d1d" />
      <circle cx="27.6" cy="29.3" r="0.6" fill="#ffffff" />
      <circle cx="37.6" cy="29.3" r="0.6" fill="#ffffff" />
      <path d="M24 25.5c1.8-1 3.8-1 5.5 0M34.5 25.5c1.7-1 3.7-1 5.5 0" stroke={hair} strokeWidth="1.2" strokeLinecap="round" fill="none" />
      <path d="M27.5 37c2.8 2.4 6.2 2.4 9 0" stroke="#a85e47" strokeWidth="1.7" strokeLinecap="round" fill="none" />
    </svg>
  );
}
