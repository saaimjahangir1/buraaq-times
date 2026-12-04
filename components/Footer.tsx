"use client";

import Link from "next/link";
import { Facebook, Instagram, Youtube, Linkedin, ArrowUp, type LucideIcon } from "lucide-react";
import BrandMark from "@/components/BrandMark";
import { CATEGORIES } from "@/lib/types";

const SOCIALS: { icon: LucideIcon | null; label: string; href: string }[] = [
  { icon: Facebook, label: "Facebook", href: "https://web.facebook.com/buraaqtimes" },
  { icon: null, label: "X", href: "#" },
  { icon: Instagram, label: "Instagram", href: "https://www.instagram.com/buraaqtimes/" },
  { icon: Youtube, label: "YouTube", href: "#" },
  { icon: Linkedin, label: "LinkedIn", href: "https://www.linkedin.com/company/82151810/" },
];

const COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Read",
    links: [
      { label: "Home", href: "/" },
      { label: "News", href: "/news" },
      { label: "Articles", href: "/articles" },
      { label: "Search", href: "/search" },
      { label: "Tools", href: "/tools" },
    ],
  },
  {
    title: "Sections",
    links: CATEGORIES.slice(0, 6).map((c) => ({ label: c, href: `/news?category=${c.toLowerCase()}` })),
  },
  {
    title: "Buraaq Times",
    links: [
      { label: "About us", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Privacy policy", href: "/privacy" },
      { label: "Terms of service", href: "/terms" },
    ],
  },
];

function Social({ icon: Icon, label, href }: { icon: LucideIcon | null; label: string; href: string }) {
  return (
    <a
      href={href}
      aria-label={label}
      {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="focus-ring flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/70 transition hover:-translate-y-0.5 hover:border-gold hover:text-gold"
    >
      {Icon ? <Icon size={16} strokeWidth={2} /> : <span className="text-sm font-bold">X</span>}
    </a>
  );
}

export default function Footer() {
  return (
    <footer className="relative mt-8 overflow-hidden bg-navy text-white dark:bg-[#081329]">
      {/* A gold hairline and a soft glow along the top edge */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 left-1/2 h-72 w-[60rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(242_181_58/0.12),transparent)]" />

      <div className="relative mx-auto max-w-[1336px] px-4 pb-8 pt-14 md:px-8">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.2fr)_repeat(3,minmax(0,0.6fr))]">
          <div>
            <Link href="/" aria-label="Buraaq Times home" className="focus-ring inline-block rounded">
              <BrandMark tone="ink" idle={false} className="aspect-[423/125] h-12 text-white sm:h-14" />
            </Link>
            <p className="mt-4 max-w-sm font-serif text-[0.98rem] leading-relaxed text-white/70">
              News and long reads from Pakistan and around the world, reported carefully and written to be understood.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {SOCIALS.map((s) => (
                <Social key={s.label} {...s} />
              ))}
            </div>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="font-display text-sm font-bold text-gold">{col.title}</p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="focus-ring rounded text-sm text-white/70 transition hover:text-white">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-white/50">© {new Date().getFullYear()} Buraaq Times. All rights reserved.</p>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="focus-ring group flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white/75 transition hover:border-gold hover:text-gold"
          >
            Back to top
            <ArrowUp size={14} aria-hidden="true" className="transition group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
