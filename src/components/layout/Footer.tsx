"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, Mail } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { useCategories } from "@/lib/queries";
import { useHydrated } from "@/lib/useHydrated";
import { toast } from "@/lib/toast";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Browse" },
  { href: "/explore", label: "Categories" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const resources = [
  { href: "/contact", label: "Help Center" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/contact#faq", label: "FAQ" },
];

function XLogo({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookLogo({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M22 12a10 10 0 10-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.45 2.89h-2.33v6.99A10 10 0 0022 12z" />
    </svg>
  );
}

function YoutubeLogo({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function LinkedinLogo({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452z" />
    </svg>
  );
}

function DiscordLogo({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M20.317 4.37a19.79 19.79 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.099.246.198.373.292a.077.077 0 01-.006.127 12.3 12.3 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.028zM8.02 15.331c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

const socials = [
  { label: "Facebook", href: "https://facebook.com", icon: <FacebookLogo /> },
  { label: "X", href: "https://x.com", icon: <XLogo /> },
  { label: "YouTube", href: "https://youtube.com", icon: <YoutubeLogo /> },
  { label: "LinkedIn", href: "https://linkedin.com", icon: <LinkedinLogo /> },
  { label: "Discord", href: "https://discord.com", icon: <DiscordLogo /> },
];

/** Decorative QR-style mark for the app download block. */
function QrMark() {
  const cells = [
    "11101110111",
    "10101001001",
    "11101110111",
    "00001010000",
    "11010110101",
    "01101001010",
    "10110110110",
    "00001001101",
    "11101110010",
    "10101011101",
    "11101100110",
  ];
  return (
    <div className="grid h-16 w-16 shrink-0 grid-cols-11 gap-[1px] rounded-lg bg-white p-1.5 shadow-sm" aria-hidden>
      {cells.flatMap((row, r) =>
        row.split("").map((cell, c) => (
          <span key={`${r}-${c}`} className={cell === "1" ? "rounded-[1px] bg-[#064e32]" : "bg-transparent"} />
        ))
      )}
    </div>
  );
}

export function Footer() {
  const [year, setYear] = useState("2026");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const { data: categoryData } = useCategories();
  const hydrated = useHydrated();
  const categories = hydrated ? categoryData?.categories ?? [] : [];
  // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only year sync (prerender-safe)
  useEffect(() => setYear(String(new Date().getFullYear())), []);

  const requestNewsletter = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = newsletterEmail.trim();
    if (!email) return;
    toast.success("Almost subscribed", `Confirm your subscription for ${email} in your email app.`);
    window.location.href = `mailto:support@pixelmart.dev?subject=PixelMart%20newsletter&body=${encodeURIComponent(`Please add ${email} to PixelMart product updates.`)}`;
  };

  return (
    <footer className="rounded-t-[2rem] bg-[#064e32] text-white/75">
      <div className="container-x grid gap-9 py-12 md:grid-cols-2 site:grid-cols-12 site:gap-6">
        {/* brand */}
        <div className="site:col-span-3">
          <Link href="/" className="flex items-center gap-2.5">
            <Logo size={40} />
            <span className="font-display text-xl font-bold tracking-[-0.04em] text-white">
              Pixel<span className="text-lime-300">Mart</span>
            </span>
          </Link>
          <p className="mt-3 text-[12px] font-medium text-lime-200">Buy • Sell • Grow</p>
          <a
            href="mailto:support@pixelmart.dev"
            className="mt-4 inline-flex items-center gap-1.5 text-[11.5px] text-white/60 transition-colors hover:text-lime-200"
          >
            <Mail size={13} /> support@pixelmart.dev
          </a>
        </div>

        {/* quick links */}
        <nav className="site:col-span-2" aria-label="Quick links">
          <h3 className="font-display text-[13px] font-bold text-white">Quick Links</h3>
          <ul className="mt-3.5 space-y-2">
            {quickLinks.map((link, i) => (
              <li key={`${link.label}-${i}`}>
                <Link href={link.href} className="text-[12px] transition-colors hover:text-lime-200">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* resources */}
        <nav className="site:col-span-2" aria-label="Resources">
          <h3 className="font-display text-[13px] font-bold text-white">Resources</h3>
          <ul className="mt-3.5 space-y-2">
            {resources.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-[12px] transition-colors hover:text-lime-200">
                  {link.label}
                </Link>
              </li>
            ))}
            {categories[0] && (
              <li>
                <Link href={`/explore?category=${encodeURIComponent(categories[0].slug)}`} className="text-[12px] transition-colors hover:text-lime-200">
                  Categories
                </Link>
              </li>
            )}
          </ul>
        </nav>

        {/* stay connected */}
        <div className="site:col-span-3">
          <h3 className="font-display text-[13px] font-bold text-white">Stay Connected</h3>
          <p className="mt-3 text-[12px] text-white/65">Subscribe to our newsletter</p>
          <form onSubmit={requestNewsletter} className="mt-3 flex items-center gap-2">
            <label className="sr-only" htmlFor="newsletter-email">Email address</label>
            <input
              id="newsletter-email"
              type="email"
              required
              value={newsletterEmail}
              onChange={(event) => setNewsletterEmail(event.target.value)}
              placeholder="Enter your email address"
              className="h-9 min-w-0 flex-1 rounded-full border border-white/20 bg-white px-3.5 text-[11.5px] text-[#14251d] outline-none placeholder:text-[#8b9a90] focus:border-lime-300"
            />
            <button
              type="submit"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0abf4d] text-white transition-colors hover:bg-[#08a543]"
              aria-label="Subscribe to newsletter"
            >
              <ArrowRight size={15} />
            </button>
          </form>
          <div className="mt-4 flex items-center gap-2">
            {socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={social.label}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#064e32] transition-transform hover:-translate-y-0.5 hover:bg-lime-200"
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>

        {/* download app */}
        <div className="site:col-span-2">
          <h3 className="font-display text-[13px] font-bold text-white">Download Our App</h3>
          <p className="mt-3 text-[11.5px] text-white/65">Get the PixelMart app for a better experience.</p>
          <div className="mt-3 flex items-center gap-2.5">
            <div className="flex flex-1 flex-col gap-1.5">
              <a
                href="https://play.google.com/store"
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Get it on Google Play"
                className="flex h-8 items-center gap-1.5 rounded-md border border-white/20 bg-black/85 px-2 text-white transition-colors hover:border-lime-300"
              >
                <span className="text-[11px] font-bold text-lime-300">▶</span>
                <span className="leading-none">
                  <span className="block text-[6px] uppercase tracking-wide text-white/70">GET IT ON</span>
                  <span className="block text-[9px] font-semibold">Google Play</span>
                </span>
              </a>
              <a
                href="https://www.apple.com/app-store/"
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Download on the App Store"
                className="flex h-8 items-center gap-1.5 rounded-md border border-white/20 bg-black/85 px-2 text-white transition-colors hover:border-lime-300"
              >
                <span className="text-[12px] leading-none text-white">&#63743;</span>
                <span className="leading-none">
                  <span className="block text-[6px] uppercase tracking-wide text-white/70">Download on the</span>
                  <span className="block text-[9px] font-semibold">App Store</span>
                </span>
              </a>
            </div>
            <QrMark />
          </div>
        </div>
      </div>

      {/* bottom bar */}
      <div className="border-t border-white/15">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-4 text-[11px] text-white/55 md:flex-row">
          <p>© {year} PixelMart. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Made with <span className="text-rose-400">♥</span> for creators worldwide.
          </p>
        </div>
      </div>
    </footer>
  );
}
