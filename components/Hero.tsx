"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, Clock } from "lucide-react";
import { Post, postHref } from "@/lib/types";

// The lead story. Three layers give it depth: the photo, a soft light, and
// the glass caption. Moving the pointer shifts them by different amounts
// (the photo away from the pointer, the caption toward it), and scrolling
// lets the photo drift a little slower than the page.
export default function Hero({ post }: { post: Post }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 70, damping: 18 });
  const sy = useSpring(my, { stiffness: 70, damping: 18 });
  const photoX = useTransform(sx, (v) => v * -14);
  const photoY = useTransform(sy, (v) => v * -10);
  const capX = useTransform(sx, (v) => v * 8);
  const capY = useTransform(sy, (v) => v * 6);
  const capRotY = useTransform(sx, (v) => v * 2.2);
  const capRotX = useTransform(sy, (v) => v * -2.2);
  const lightX = useTransform(sx, (v) => `${50 + v * 40}%`);
  const lightY = useTransform(sy, (v) => `${40 + v * 40}%`);
  const light = useTransform([lightX, lightY], ([x, y]) => `radial-gradient(520px circle at ${x} ${y}, rgb(242 181 58 / 0.16), transparent 70%)`);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "10%"]);

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    mx.set(((e.clientX - r.left) / r.width - 0.5) * 2);
    my.set(((e.clientY - r.top) / r.height - 0.5) * 2);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const enter = (delay: number) =>
    reduce
      ? {}
      : {
          // Movement only, no fade: the headline and photo are what Google
          // measures as the page's main content, so they show at once.
          initial: { y: 14 },
          animate: { y: 0 },
          transition: { duration: 0.7, delay, ease: [0.2, 0.7, 0.2, 1] },
        };

  return (
    <section
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="group relative isolate h-full min-h-[520px] overflow-hidden rounded-[1.75rem] bg-navy [perspective:1200px] sm:min-h-[560px]"
    >
      {/* Photo: the outer layer drifts with scroll, the inner one with the pointer */}
      <motion.div className="absolute -inset-6" style={{ y: drift }}>
        <motion.div
          className="absolute inset-0"
          style={{ x: photoX, y: photoY }}
          initial={reduce ? false : { scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
        >
          <Image src={post.image} alt="" fill priority className="object-cover" sizes="(max-width: 1024px) 100vw, 66vw" />
        </motion.div>
      </motion.div>

      {/* Shade so white text always reads, and a warm light that follows the pointer */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#060C18]/90 via-[#060C18]/35 to-[#060C18]/5" />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100"
        style={{ background: light }}
      />

      {/* Caption */}
      <div className="absolute inset-x-0 bottom-0 p-3 sm:p-5 md:p-7">
        <motion.div
          style={{ x: capX, y: capY, rotateX: capRotX, rotateY: capRotY, transformStyle: "preserve-3d" }}
          className="glass-media max-w-2xl rounded-[1.4rem] p-5 sm:p-7"
        >
          <motion.div {...enter(0.25)} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-white/75">
            <span className="rounded-full bg-gold px-2.5 py-1 font-display text-xs font-bold text-[#0B1A33]">{post.category}</span>
            <span>{post.date}</span>
            <span className="flex items-center gap-1">
              <Clock size={12} aria-hidden="true" /> {post.readTime}
            </span>
          </motion.div>
          <motion.h1 {...enter(0.38)} className="headline mt-3 text-[1.65rem] leading-[1.12] text-white sm:text-4xl lg:text-[2.6rem]">
            <Link href={postHref(post)} target="_blank" rel="noopener noreferrer" className="focus-ring rounded">
              <span className="headline-link">{post.title}</span>
            </Link>
          </motion.h1>
          <motion.p {...enter(0.5)} className="mt-3 line-clamp-3 font-serif text-[0.98rem] leading-relaxed text-white/80 sm:text-[1.05rem]">
            {post.summary}
          </motion.p>
          <motion.div {...enter(0.6)} className="mt-5 flex items-center justify-between gap-3">
            <span className="min-w-0 truncate text-sm text-white/70">
              By <span className="font-medium text-white">{post.author}</span>
            </span>
            <Link
              href={postHref(post)}
              target="_blank"
              rel="noopener noreferrer"
              className="lg-droplet focus-ring group/btn flex shrink-0 items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#0B1A33] transition hover:bg-gold"
            >
              Read the story
              <ArrowUpRight size={15} aria-hidden="true" className="transition group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
