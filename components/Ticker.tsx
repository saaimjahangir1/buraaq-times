"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Post, postHref } from "@/lib/types";

export default function Ticker({ posts, label, live = false }: { posts: Post[]; label: string; live?: boolean }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const items = [...posts, ...posts];

  useEffect(() => {
    const el = trackRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tween = gsap.to(el, { xPercent: -50, duration: Math.max(24, posts.length * 7), ease: "none", repeat: -1 });
    // Only scroll while the ticker is on screen and the tab is visible.
    let onScreen = true;
    let hovered = false;
    const update = () => (onScreen && !hovered && !document.hidden ? tween.play() : tween.pause());
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      update();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    const pause = () => {
      hovered = true;
      update();
    };
    const resume = () => {
      hovered = false;
      update();
    };
    el.addEventListener("mouseenter", pause);
    el.addEventListener("mouseleave", resume);
    el.addEventListener("focusin", pause);
    el.addEventListener("focusout", resume);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
      tween.kill();
      el.removeEventListener("mouseenter", pause);
      el.removeEventListener("mouseleave", resume);
      el.removeEventListener("focusin", pause);
      el.removeEventListener("focusout", resume);
    };
  }, [posts.length]);

  return (
    <div className="glass-pill flex items-center gap-3 overflow-hidden py-2 pl-2 pr-3">
      <span
        className={`flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 font-display text-xs font-bold ${
          live ? "bg-live text-white" : "bg-signal text-onsignal"
        }`}
      >
        {live ? (
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/80" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
          </span>
        ) : null}
        {label}
      </span>
      <div className="relative flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_4%,#000_96%,transparent)]">
        <div ref={trackRef} className="flex w-max gap-10 whitespace-nowrap">
          {items.map((p, i) => (
            <Link
              key={i}
              href={postHref(p)}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={i >= posts.length ? -1 : undefined}
              aria-hidden={i >= posts.length ? true : undefined}
              className="focus-ring rounded text-sm text-ink/75 transition hover:text-ink dark:text-white/70 dark:hover:text-white"
            >
              <span className="mr-2 font-display text-xs font-bold text-signal">{p.category}</span>
              {p.title}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
