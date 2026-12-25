"use client";

import { motion } from "framer-motion";

/** Detailed vector scene: angled laptop with keyboard, potted plant, pedestal & sparkles. */
export function LaptopScene() {
  return (
    <div className="relative mx-auto h-[205px] w-full max-w-[540px] site:h-[230px] lg:h-[260px]" aria-hidden>
      <motion.svg
        viewBox="0 0 560 320"
        className="h-full w-full"
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      >
        <defs>
          <radialGradient id="halo" cx="52%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#bdeba9" />
            <stop offset="58%" stopColor="#dff6d2" />
            <stop offset="100%" stopColor="#f4fbea" stopOpacity="0.2" />
          </radialGradient>
          <linearGradient id="pedestal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fffef6" />
            <stop offset="100%" stopColor="#e8e7d2" />
          </linearGradient>
          <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#142b24" />
            <stop offset="45%" stopColor="#0b1715" />
            <stop offset="100%" stopColor="#060e0c" />
          </linearGradient>
          <linearGradient id="bezel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2c3735" />
            <stop offset="100%" stopColor="#171f1e" />
          </linearGradient>
          <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#788681" />
            <stop offset="45%" stopColor="#46524e" />
            <stop offset="100%" stopColor="#252f2c" />
          </linearGradient>
          <linearGradient id="gloss" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="42%" stopColor="#ffffff" stopOpacity="0.07" />
            <stop offset="52%" stopColor="#ffffff" stopOpacity="0.02" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="pot" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#f1f0e6" />
            <stop offset="42%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#dcdaca" />
          </linearGradient>
          <linearGradient id="leaf1" x1="0" y1="1" x2="0.6" y2="0">
            <stop offset="0%" stopColor="#22853a" />
            <stop offset="100%" stopColor="#45c85b" />
          </linearGradient>
          <linearGradient id="leaf2" x1="0" y1="1" x2="0.5" y2="0">
            <stop offset="0%" stopColor="#1c7432" />
            <stop offset="100%" stopColor="#37b84e" />
          </linearGradient>
          <filter id="softShadow" x="-20%" y="-20%" width="140%" height="160%">
            <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#1b5a30" floodOpacity="0.22" />
          </filter>
        </defs>

        {/* organic backdrop */}
        <path
          d="M84 148C56 90 108 34 190 26c72-7 104 22 174 16 70-6 126 28 126 88 0 62-46 118-126 130-78 12-126-6-196-8-66-2-74-58-84-104Z"
          fill="url(#halo)"
        />
        <path
          d="M126 92c38-34 96-46 152-34M338 240c48 4 86-12 104-40"
          stroke="#ffffff"
          strokeOpacity="0.45"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />

        {/* hand-drawn accents */}
        <path d="M246 28c14-16 34-20 48-13" stroke="#159447" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M294 15l-10-2m10 2l-4 9" stroke="#159447" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path
          d="M518 42c2 9 6 13 15 15-9 2-13 6-15 15-2-9-6-13-15-15 9-2 13-6 15-15Z"
          fill="#e8f45a"
        />
        <path
          d="M520 250c2 8 6 12 14 14-8 2-12 6-14 14-2-8-6-12-14-14 8-2 12-6 14-14Z"
          fill="#84d92e"
        />

        {/* cream oval pedestal */}
        <ellipse cx="280" cy="279" rx="222" ry="29" fill="url(#pedestal)" filter="url(#softShadow)" />
        <ellipse cx="280" cy="276" rx="196" ry="16" fill="#ffffff" fillOpacity="0.65" />

        {/* laptop shadow on pedestal */}
        <ellipse cx="262" cy="268" rx="165" ry="12" fill="#1c4d30" fillOpacity="0.14" />

        {/* laptop lid */}
        <g>
          <path
            d="M150 78 L414 58 Q424 57 425 67 L414 216 Q413 224 404 225 L160 243 Q151 244 150 235 L141 88 Q140 79 150 78Z"
            fill="url(#bezel)"
            stroke="#3c4946"
            strokeWidth="2"
          />
          {/* right thickness edge */}
          <path d="M425 67 L432 72 L421 220 L414 225 Z" fill="#4d5b57" />
          {/* screen */}
          <path
            d="M157 88 L408 69 L398 208 L167 226 Z"
            fill="url(#screen)"
          />
          {/* glossy diagonal reflection */}
          <path d="M157 88 L408 69 L398 208 L167 226 Z" fill="url(#gloss)" />
          <path d="M230 78 L288 74 L244 219 L202 222 Z" fill="#ffffff" fillOpacity="0.035" />
          <circle cx="283" cy="78" r="2.2" fill="#6c8078" />

          {/* green shopping-bag P logo */}
          <g transform="translate(266 110)">
            <path d="M11 9V6a8 8 0 0 1 16 0v3" fill="none" stroke="#0abf4d" strokeWidth="4" strokeLinecap="round" />
            <rect x="2" y="8" width="34" height="34" rx="9" fill="#08b54a" />
            <path d="M12 34V16h9.4c4.4 0 7.1 2.4 7.1 6.2 0 3.8-2.7 6.2-7.1 6.2h-4V34H12Zm4.8-9.4h3.6c1.8 0 2.8-.8 2.8-2.2s-1-2.2-2.8-2.2h-3.6v4.4Z" fill="#ffffff" />
          </g>

          <text x="283" y="169" textAnchor="middle" fill="#ffffff" fontFamily="var(--font-space-grotesk), sans-serif" fontSize="26" fontWeight="700" letterSpacing="-0.03em">
            PixelMart
          </text>
          <text x="283" y="185" textAnchor="middle" fill="#b4cdc1" fontFamily="var(--font-inter), sans-serif" fontSize="10" fontWeight="500" letterSpacing="0.02em">
            Digital Marketplace
          </text>
          <rect x="240" y="195" width="86" height="21" rx="10.5" fill="#0abf4d" />
          <text x="283" y="209" textAnchor="middle" fill="#ffffff" fontFamily="var(--font-inter), sans-serif" fontSize="10" fontWeight="700">
            Explore Now →
          </text>
        </g>

        {/* keyboard deck */}
        <g>
          <path d="M160 243 L404 225 L466 259 Q469 263 464 266 L92 274 Q84 273 88 267 Z" fill="url(#metal)" stroke="#2b3532" strokeWidth="1.5" />
          {/* keyboard well */}
          <path d="M150 243 L396 226 L432 250 L119 262 Z" fill="#1c2422" />
          {/* key rows */}
          <g stroke="#424e4a" strokeWidth="1.4" strokeLinecap="round">
            <path d="M158 246 L390 230" />
            <path d="M150 250 L398 235" />
            <path d="M141 254 L408 240" />
            <path d="M132 258 L419 245" />
          </g>
          <g stroke="#2b3532" strokeWidth="1.2">
            <path d="M185 244 L175 261 M215 242 L205 259 M245 240 L235 257 M275 238 L265 256 M305 236 L296 254 M335 234 L327 252 M365 232 L358 250" />
          </g>
          {/* trackpad */}
          <path d="M236 262 L319 258 L330 265 L228 268 Z" fill="#5a6762" fillOpacity="0.75" />
          {/* front lip + right ports */}
          <path d="M88 267 L464 266 L461 272 L91 274 Z" fill="#2b3532" />
          <rect x="424" y="242" width="10" height="3" rx="1.5" fill="#0c1211" transform="rotate(8 424 242)" />
          <rect x="438" y="248" width="8" height="3" rx="1.5" fill="#0c1211" transform="rotate(8 438 248)" />
        </g>

        {/* potted plant */}
        <g transform="translate(-42 0)">
          <ellipse cx="444" cy="277" rx="34" ry="7" fill="#1b5a30" fillOpacity="0.14" />
          {/* leaves */}
          <path d="M444 238 C416 220 404 184 420 156 C440 172 448 210 444 238Z" fill="url(#leaf1)" />
          <path d="M444 238 C472 218 486 184 470 154 C450 172 440 210 444 238Z" fill="url(#leaf2)" />
          <path d="M444 238 C422 210 418 170 434 140 C450 162 452 206 444 238Z" fill="#3cc456" />
          <path d="M444 238 C466 210 474 172 456 142 C440 164 438 206 444 238Z" fill="#2ca546" />
          <path d="M444 238 C414 228 398 204 402 182 C424 190 440 214 444 238Z" fill="#2fae48" />
          <path d="M444 238 C474 228 490 204 486 182 C464 190 448 214 444 238Z" fill="#24913d" />
          <g stroke="#167132" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.65">
            <path d="M444 236 C436 208 430 182 432 156" />
            <path d="M444 236 C452 208 458 182 456 156" />
            <path d="M443 236 C424 220 412 204 406 188" />
            <path d="M445 236 C464 220 476 204 482 188" />
          </g>
          {/* pot */}
          <path d="M418 235 H470 L464 274 Q463 279 457 279 H431 Q425 279 424 274 Z" fill="url(#pot)" stroke="#e2e0cf" strokeWidth="1" />
          <rect x="414" y="230" width="60" height="9" rx="4.5" fill="#fffef9" stroke="#e6e4d5" strokeWidth="1" />
          <path d="M429 245 V270" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" fillOpacity="0.6" />
        </g>
      </motion.svg>
    </div>
  );
}
