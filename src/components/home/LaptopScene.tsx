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

