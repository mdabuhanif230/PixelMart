"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Fragment, useEffect, useRef, useState, type FormEvent } from "react";
import {
  ChevronDown,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShoppingCart,
  UserRound,
  X,
} from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { Avatar } from "@/components/shared/Avatar";
import { NotificationCenter } from "@/components/shared/NotificationCenter";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { useSession } from "@/lib/auth-client";
import { useCategories } from "@/lib/queries";
import { useCart } from "@/store/cart";
import { useHydrated } from "@/lib/useHydrated";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/toast";

const browseOptions = [
  { href: "/explore", label: "All Products" },
  { href: "/explore?sort=recent", label: "New Arrivals" },
  { href: "/explore?sort=popular", label: "Best Selling" },
  { href: "/explore?sort=rating", label: "Top Rated" },
];

export function dashboardPath(role?: string | null) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/buyer";
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, loading, signOut } = useSession();
  const { data: categoryData } = useCategories();
  const hydrated = useHydrated();
  const storedCartCount = useCart((s) => s.lines.length);
  const cartCount = hydrated ? storedCartCount : 0;
  const accountLoading = !hydrated || loading;
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const categoryLinks = hydrated ? categoryData?.categories ?? [] : [];

  // eslint-disable-next-line react-hooks/set-state-in-effect -- close menu when the route changes
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (searchRef.current) {
          searchRef.current.focus();
          searchRef.current.select();
        } else {
          setOpen(true);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleLogout = async () => {
    await signOut();
    toast.success("Signed out", "See you again soon!");
    router.push("/");
  };

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    const q = term.trim();
    router.push(q ? `/explore?q=${encodeURIComponent(q)}` : "/explore");
    setOpen(false);
  };

  const navLinkClass = (active: boolean) =>
    cn(
      "inline-flex items-center gap-1 rounded-full px-1.5 py-1.5 text-[12px] font-medium transition-colors xl:px-3 xl:text-[12.5px]",
      active
        ? "bg-[#077a3e] text-white shadow-[0_8px_18px_-10px_rgba(7,122,62,0.7)]"
        : "text-[#18342c] hover:bg-emerald-50 hover:text-[#077a3e]"
    );

  return (
    <header className="sticky top-0 z-50 border-b border-emerald-100/90 bg-white/95 backdrop-blur-xl">
      <div className="container-x flex h-[58px] items-center justify-between gap-2 sm:h-[62px] sm:gap-3">
        {/* brand */}
        <Link href="/" className="group flex shrink-0 items-center gap-2" aria-label="PixelMart home">
          <Logo size={32} />
          <span className="font-display text-[19px] font-bold tracking-[-0.04em] text-[#123326] transition-colors group-hover:text-[#077a3e]">
            PixelMart
          </span>
        </Link>

        {/* desktop navigation */}
        <nav className="hidden shrink-0 items-center gap-0.5 site:flex" aria-label="Main">
          <Link href="/" className={navLinkClass(pathname === "/")}>
            <Home size={14} /> Home
          </Link>

          <div className="dropdown dropdown-hover dropdown-bottom">
            <button
              type="button"
              tabIndex={0}
              className={navLinkClass(false)}
              aria-label="Explore Products"
            >
              <span className="hidden xl:inline">Explore Products</span>
              <span className="xl:hidden">Explore</span>
              <ChevronDown size={13} className="opacity-70" />
            </button>
            <ul
              tabIndex={0}
              className="menu dropdown-content z-50 mt-2 w-48 rounded-xl border border-emerald-100 bg-white p-2 text-[#18342c] shadow-[0_18px_40px_-20px_rgba(20,60,35,0.35)]"
            >
              {browseOptions.map((option) => (
                <li key={option.href}>
                  <Link href={option.href} className="text-xs hover:bg-emerald-50 hover:text-[#077a3e]">
                    {option.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <Link
            href="/become-seller"
            className={navLinkClass(pathname === "/become-seller")}
            aria-label="Become a Seller"
            title="Become a Seller"
          >
            <span className="hidden xl:inline">Become a Seller</span>
            <span className="xl:hidden">Sell</span>
          </Link>

          <div className="dropdown dropdown-hover dropdown-bottom">
            <button
              type="button"
              tabIndex={0}
              className={navLinkClass(false)}
              aria-label="Browse categories"
            >
              Categories <ChevronDown size={13} className="opacity-70" />
            </button>
            <ul
              tabIndex={0}
              className="menu dropdown-content z-50 mt-2 max-h-72 w-52 overflow-y-auto rounded-xl border border-emerald-100 bg-white p-2 text-[#18342c] shadow-[0_18px_40px_-20px_rgba(20,60,35,0.35)]"
            >
              {categoryLinks.length > 0 ? (
                categoryLinks.map((category) => (
                  <li key={category._id}>
                    <Link
                      href={`/explore?category=${encodeURIComponent(category.slug)}`}
                      className="text-xs hover:bg-emerald-50 hover:text-[#077a3e]"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))
              ) : (
                <li><Link href="/explore" className="text-xs">Browse all products</Link></li>
              )}
            </ul>
          </div>

          <Link href="/about" className={navLinkClass(pathname === "/about")}>
            About
          </Link>
          <Link href="/contact" className={navLinkClass(pathname === "/contact")}>
            Contact
          </Link>
        </nav>

        {/* search + actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <form onSubmit={submitSearch} role="search" className="relative hidden site:block">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7a8c82]" />
            <input
              ref={searchRef}
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              aria-label="Search products"
              placeholder="Search products..."
              className="h-9 w-32 rounded-full border border-emerald-100 bg-[#f6faf5] pl-8 pr-12 text-[11.5px] text-[#18342c] outline-none transition-colors placeholder:text-[#8a9a90] focus:border-emerald-400 focus:bg-white lg:w-44 xl:w-52"
            />
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-emerald-100 bg-white px-1.5 py-0.5 text-[9px] font-medium text-[#7a8c82]">
              Ctrl + K
            </kbd>
          </form>

          <ThemeToggle />
          <NotificationCenter />

          <Link
            href="/checkout"
            className="relative hidden h-9 w-9 items-center justify-center rounded-full bg-[#0abf4d] text-white shadow-[0_8px_16px_-8px_rgba(10,191,77,0.8)] transition-colors hover:bg-[#089f40] sm:flex"
            aria-label={`Cart, ${cartCount} items`}
          >
            <ShoppingCart size={16} />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {accountLoading ? (
            <span className="skeleton hidden h-9 w-36 rounded-full site:block" />
          ) : isAuthenticated && user ? (
            <div className="hidden items-center gap-2 site:flex">
              <Link
                href={dashboardPath(user.role)}
                className="inline-flex h-9 items-center rounded-full bg-[#077a3e] px-4 text-[12.5px] font-semibold text-white shadow-[0_8px_18px_-10px_rgba(7,122,62,0.7)] transition-colors hover:bg-[#064e32]"
              >
                Dashboard
              </Link>
              <div className="dropdown dropdown-end">
                <button
                  tabIndex={0}
                  className="flex items-center gap-1 rounded-full p-0.5 transition-colors hover:bg-emerald-50"
                  aria-label="Account menu"
                >
                  <Avatar
                    name={user.name}
                    src={user.image}
                    size={32}
                    className="ring-2 ring-emerald-100"
                  />
                  <ChevronDown size={13} className="text-[#5d7267]" />
                </button>
                <ul
                  tabIndex={0}
                  className="menu dropdown-content z-50 mt-2 w-52 rounded-xl border border-emerald-100 bg-white p-2 text-[#18342c] shadow-xl"
                >
                  <li className="menu-title px-3 py-1 text-[11px] text-[#64746b]">{user.email}</li>
                  <li>
                    <Link href={dashboardPath(user.role)} className="gap-2 text-sm">
                      <LayoutDashboard size={15} /> Dashboard
                    </Link>
                  </li>
                  <li>
                    <Link href={`${dashboardPath(user.role)}/profile`} className="gap-2 text-sm">
                      <UserRound size={15} /> Profile
                    </Link>
                  </li>
                  <li>
                    <Link href="/checkout" className="gap-2 text-sm">
                      <ShoppingCart size={15} /> Cart {cartCount > 0 ? `(${cartCount})` : ""}
                    </Link>
                  </li>
                  <li>
                    <button onClick={handleLogout} className="gap-2 text-sm text-rose-600">
                      <LogOut size={15} /> Logout
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="hidden items-center gap-2.5 site:flex">
              <Link href="/login" className="text-[12.5px] font-medium text-[#18342c] hover:text-[#077a3e]">
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9 items-center rounded-full bg-[#077a3e] px-4 text-[12.5px] font-semibold text-white shadow-[0_8px_18px_-10px_rgba(7,122,62,0.7)] transition-colors hover:bg-[#064e32]"
              >
                Register
              </Link>
            </div>
          )}

          <button
            className="flex h-9 w-9 items-center justify-center rounded-full border border-emerald-100 text-[#18342c] site:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* mobile / tablet menu */}
      {open && (
        <div data-mobile-nav-shell className="border-t border-emerald-100 bg-white site:hidden">
          <nav className="container-x flex flex-col gap-1 py-4" aria-label="Mobile">
            <Fragment>
              {[
                { href: "/", label: "Home" },
                { href: "/explore", label: "Explore Products" },
                { href: "/about", label: "About" },
                { href: "/contact", label: "Contact" },
                { href: "/become-seller", label: "Become a Seller" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-sm font-medium",
                    pathname === link.href ? "bg-emerald-50 text-[#077a3e]" : "text-[#18342c] hover:bg-emerald-50"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </Fragment>
            <details className="rounded-lg px-3 py-2.5">
              <summary className="cursor-pointer text-sm font-medium text-[#18342c]">Categories</summary>
              <ul className="mt-2 space-y-1 border-l border-emerald-100 pl-3">
                {categoryLinks.map((category) => (
                  <li key={category._id}>
                    <Link
                      href={`/explore?category=${encodeURIComponent(category.slug)}`}
                      className="block rounded-md px-2 py-2 text-sm text-[#5d7267] hover:bg-emerald-50"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))}
                {categoryLinks.length === 0 && (
                  <li><Link href="/explore" className="block px-2 py-2 text-sm text-[#5d7267]">Browse all products</Link></li>
                )}
              </ul>
            </details>
            <form onSubmit={submitSearch} role="search" className="relative mt-2">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7a8c82]" />
              <input
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                aria-label="Search products"
                placeholder="Search products..."
                className="h-11 w-full rounded-full border border-emerald-100 bg-[#f6faf5] pl-9 pr-3 text-sm text-[#18342c] outline-none focus:border-emerald-400"
              />
            </form>
            <div className="mt-3 flex flex-col gap-2 border-t border-emerald-100 pt-4">
              <Link href="/checkout" className="inline-flex h-9 items-center justify-center gap-2 rounded-full border border-emerald-200 text-sm font-medium text-[#18342c]">
                <ShoppingCart size={15} /> Cart {cartCount > 0 ? `(${cartCount})` : ""}
              </Link>
              {accountLoading ? (
                <span className="skeleton h-9 w-full rounded-lg" aria-label="Loading account" />
              ) : isAuthenticated && user ? (
                <>
                  <Link href={dashboardPath(user.role)} className="inline-flex h-9 items-center justify-center gap-2 rounded-full bg-[#077a3e] text-sm font-semibold text-white">
                    <LayoutDashboard size={15} /> Dashboard
                  </Link>
                  <Link href={`${dashboardPath(user.role)}/profile`} className="inline-flex h-9 items-center justify-center gap-2 rounded-full border border-emerald-200 text-sm font-medium text-[#18342c]">
                    <UserRound size={15} /> Profile
                  </Link>
                  <button onClick={handleLogout} className="inline-flex h-9 items-center justify-center gap-2 text-sm font-medium text-rose-600">
                    <LogOut size={15} /> Logout
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" className="inline-flex h-9 items-center justify-center rounded-full border border-emerald-200 text-sm font-medium text-[#18342c]">
                    Login
                  </Link>
                  <Link href="/register" className="inline-flex h-9 items-center justify-center rounded-full bg-[#077a3e] text-sm font-semibold text-white">
                    Register
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
