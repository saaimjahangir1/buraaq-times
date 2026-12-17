"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search, User, Menu, X } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import NotifyBell from "./NotifyBell";
import BrandMark from "./BrandMark";

const LINKS = [
  { label: "Home", href: "/" },
  { label: "News", href: "/news" },
  { label: "Articles", href: "/articles" },
  { label: "Tools", href: "/tools" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname() || "/";
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-3 sm:pt-4 md:px-8">
      <div className="w-full max-w-[1336px]">
        <nav
          className={`glass-strong lg-refract flex w-full items-center justify-between gap-2 rounded-[1.4rem] px-2.5 transition-[padding,box-shadow] duration-300 sm:px-5 ${
            scrolled ? "py-1.5 shadow-[0_18px_40px_-24px_rgb(6_12_24/0.45)] sm:py-2" : "py-1.5 sm:py-3"
          }`}
        >
          <Link href="/" className="flex min-w-0 shrink-0 items-center">
            <BrandMark tone="ink" className={`aspect-[423/125] text-ink dark:text-white transition-[height] duration-300 ${scrolled ? "h-9 sm:h-10 md:h-11" : "h-9 sm:h-11 md:h-14"}`} />
          </Link>

          <ul className="hidden items-center gap-1 md:flex">
            {LINKS.map((l) => {
              const active = isActive(l.href);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className={`focus-ring relative block rounded-full px-3 py-2 text-sm font-semibold transition ${
                      active ? "text-ink dark:text-white" : "text-ink/65 hover:text-ink dark:text-white/65 dark:hover:text-white"
                    }`}
                  >
                    {l.label}
                    {active ? (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-x-3 -bottom-0.5 h-[3px] rounded-full bg-gold"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex shrink-0 items-center gap-0.5 sm:gap-2">
            <Link
              href="/search"
              aria-label="Search"
              className="focus-ring rounded-full p-1.5 text-ink/70 transition hover:bg-signal/10 hover:text-signal dark:text-white/70 sm:p-2"
            >
              <Search size={18} />
            </Link>
            <NotifyBell />
            <ThemeToggle />
            {/* Sign-in moves into the mobile panel below; stays inline from sm: up */}
            <Link
              href="/cms/login"
              // Opens in a new tab so the reader keeps their place on the site.
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Sign in"
              className="focus-ring hidden items-center gap-2 rounded-full bg-signal/10 px-3 py-2 text-sm font-medium text-signal transition hover:bg-signal/20 sm:flex"
            >
              <User size={16} />
              <span className="hidden sm:inline">Sign in</span>
            </Link>
            <button
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
              className="focus-ring rounded-full p-1.5 text-ink/70 transition hover:bg-signal/10 hover:text-signal dark:text-white/70 sm:p-2 md:hidden"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>

        {mobileOpen && (
          <div className="glass-strong lg-refract mt-2 rounded-glass p-2 md:hidden">
            <ul className="flex flex-col gap-1">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={isActive(l.href) ? "page" : undefined}
                    className={`focus-ring flex items-center justify-between rounded-full px-4 py-2.5 text-sm font-semibold transition hover:bg-signal/10 ${
                      isActive(l.href) ? "text-ink dark:text-white" : "text-ink/75 dark:text-white/75"
                    }`}
                  >
                    {l.label}
                    {isActive(l.href) ? <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" /> : null}
                  </Link>
                </li>
              ))}
              <li className="my-1 border-t border-black/10 dark:border-white/10" />
              <li>
                <Link
                  href="/cms/login"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="focus-ring flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-signal transition hover:bg-signal/10"
                >
                  <User size={16} />
                  Sign in
                </Link>
              </li>
            </ul>
          </div>
        )}
      </div>
    </header>
  );
}
