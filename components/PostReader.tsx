"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import {
  Bookmark,
  Heart,
  Share2,
  Clock,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  Link2,
} from "lucide-react";
import { Post, postHref, type CommentView } from "@/lib/types";
import Comments from "./Comments";
import ReadingAssistant from "./ReadingAssistant";
import { Block, tableOfContents, paragraphsToBlocks } from "./ArticleBody";
import ProgressBar from "./ProgressBar";
import FurtherReading from "./FurtherReading";
import AdSlot from "./ads/AdSlot";
import { AD_SLOTS } from "@/lib/ads";
import PostCard from "./PostCard";
import SectionHeading from "./SectionHeading";

export interface ReaderPrefs {
  fontSize: number;
  lineHeight: number;
  width: number;
  font: "body" | "display" | "serif";
  focus: boolean;
  highlightMode: boolean;
}

// In-article ad placement: after the 3rd paragraph, and only in pieces long
// enough that it doesn't crowd the text (focus mode never shows ads).
const IN_ARTICLE_AD_AFTER = 2;
const MIN_PARAGRAPHS_FOR_IN_ARTICLE_AD = 6;

export default function PostReader({
  post,
  related,
  prev,
  next,
  initialComments = [],
  initialLiked = false,
  initialSaved = false,
}: {
  post: Post;
  related: Post[];
  prev?: Post;
  next?: Post;
  initialComments?: CommentView[];
  initialLiked?: boolean;
  initialSaved?: boolean;
}) {
  const [prefs, setPrefs] = useState<ReaderPrefs>({
    fontSize: 18,
    lineHeight: 1.8,
    width: 68,
    font: "serif",
    focus: false,
    highlightMode: false,
  });
  const [saved, setSaved] = useState(initialSaved);
  const [liked, setLiked] = useState(initialLiked);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [saveCount, setSaveCount] = useState(post.saveCount);
  const [pendingReaction, setPendingReaction] = useState<"LIKE" | "SAVE" | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const shareRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(null);
  const [copied, setCopied] = useState(false);

  // This reader's own Like/Save and comment votes. The page itself is cached for
  // everyone, so these arrive after it has shown (once the browser is idle).
  const [myVotes, setMyVotes] = useState<Record<string, "LIKE" | "DISLIKE">>({});
  useEffect(() => {
    let cancelled = false;
    const load = () => {
      fetch(`/api/post-reaction?type=${post.type}&slug=${encodeURIComponent(post.slug)}`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { liked?: boolean; saved?: boolean; votes?: Record<string, "LIKE" | "DISLIKE"> } | null) => {
          if (cancelled || !d) return;
          if (d.liked) setLiked(true);
          if (d.saved) setSaved(true);
          if (d.votes && Object.keys(d.votes).length) setMyVotes(d.votes);
        })
        .catch(() => {});
    };
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(load, { timeout: 2500 });
    else setTimeout(load, 600);
    return () => {
      cancelled = true;
    };
  }, [post.type, post.slug]);

  // Fire-and-forget view tracking — best effort, never blocks rendering.
  useEffect(() => {
    fetch("/api/track-view", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ type: post.type, slug: post.slug }),
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post.slug]);

  useEffect(() => {
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  useEffect(() => {
    if (!shareOpen) return;
    const onClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (shareRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      setShareOpen(false);
    };
    const onScroll = () => setShareOpen(false);
    document.addEventListener("mousedown", onClick);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("mousedown", onClick);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [shareOpen]);

  const shareUrl = () => (typeof window !== "undefined" ? window.location.href : "");

  const copyLink = async () => {
    const url = shareUrl();
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url);
        ok = true;
      }
    } catch {
      // fall through to manual fallback
    }
    if (!ok) {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = url;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        ok = document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch {
        ok = false;
      }
    }
    setCopied(ok);
    setTimeout(() => setCopied(false), 1500);
  };

  const toggleReaction = async (reaction: "LIKE" | "SAVE") => {
    if (pendingReaction) return;
    setPendingReaction(reaction);
    const wasActive = reaction === "LIKE" ? liked : saved;
    if (reaction === "LIKE") {
      setLiked(!wasActive);
      setLikeCount((c) => c + (wasActive ? -1 : 1));
    } else {
      setSaved(!wasActive);
      setSaveCount((c) => c + (wasActive ? -1 : 1));
    }
    try {
      const res = await fetch("/api/post-reaction", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ type: post.type, slug: post.slug, reaction }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setLikeCount(data.likeCount);
      setSaveCount(data.saveCount);
      if (reaction === "LIKE") setLiked(data.active);
      else setSaved(data.active);
    } catch {
      if (reaction === "LIKE") {
        setLiked(wasActive);
        setLikeCount((c) => c + (wasActive ? 1 : -1));
      } else {
        setSaved(wasActive);
        setSaveCount((c) => c + (wasActive ? 1 : -1));
      }
    } finally {
      setPendingReaction(null);
    }
  };

  // The formatted body (headings, bold, lists…); older data falls back to plain paragraphs.
  const blocks = useMemo(() => (post.blocks?.length ? post.blocks : paragraphsToBlocks(post.body)), [post.blocks, post.body]);
  const toc = useMemo(() => tableOfContents(blocks), [blocks]);
  // The in-article ad goes after the third paragraph, in longer pieces only.
  const adAfter = useMemo(() => {
    const paras = blocks.map((b, i) => (b.type === "p" ? i : -1)).filter((i) => i >= 0);
    return paras.length >= MIN_PARAGRAPHS_FOR_IN_ARTICLE_AD ? paras[IN_ARTICLE_AD_AFTER] : -1;
  }, [blocks]);

  const fontClass =
    prefs.font === "display" ? "font-display" : prefs.font === "serif" ? "font-serif" : "font-body";

  return (
    <article className="relative">
      <ProgressBar />
      <ReadingAssistant post={{ title: post.title, body: post.body }} prefs={prefs} setPrefs={setPrefs} />

      {/* Headline, standfirst and byline, then the photo: the newspaper order. */}
      <header className="mx-4 md:mx-8">
        <div className="mx-auto max-w-[54rem]">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-ink/55 dark:text-white/50">
            <Link href="/" className="focus-ring rounded hover:text-ink dark:hover:text-white">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href={post.type === "news" ? "/news" : "/articles"} className="focus-ring rounded hover:text-ink dark:hover:text-white">
              {post.type === "news" ? "News" : "Articles"}
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href={`/${post.type === "news" ? "news" : "articles"}?category=${post.category.toLowerCase()}`}
              className="focus-ring rounded font-semibold text-signal"
            >
              {post.category}
            </Link>
          </nav>
          <h1 className="headline mt-4 text-[2rem] leading-[1.1] text-ink dark:text-white sm:text-[2.6rem] lg:text-[3.1rem]">{post.title}</h1>
          {post.summary ? (
            <p className="mt-4 font-serif text-[1.15rem] leading-relaxed text-ink/70 dark:text-white/65 sm:text-[1.3rem]">{post.summary}</p>
          ) : null}
        </div>
      </header>

      {/* Byline and actions */}
      <div className="mx-4 mt-6 md:mx-8">
      <div className="mx-auto flex max-w-[54rem] flex-wrap items-center justify-between gap-4 border-y border-ink/10 py-4 dark:border-white/10">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-navy font-display text-sm font-bold text-gold ring-2 ring-gold/40">
            {post.author.split(" ").map((n) => n[0]).join("").slice(0, 2)}
          </div>
          <div className="text-sm">
            <p className="font-semibold text-ink dark:text-white">{post.author}</p>
            <p className="flex flex-wrap items-center gap-x-3 text-ink/55 dark:text-white/50">
              <span>{post.authorRole}</span>
              <span>{post.updated ? `Updated ${post.updated}` : post.date}</span>
              <span className="flex items-center gap-1">
                <Clock size={12} aria-hidden="true" /> {post.readTime}
              </span>
            </p>
          </div>
        </div>
        <div className="relative flex items-center gap-2">
          <button
            onClick={() => toggleReaction("LIKE")}
            disabled={pendingReaction === "LIKE"}
            className={`glass-pill focus-ring flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition hover:scale-[1.03] disabled:opacity-60 disabled:hover:scale-100 ${
              liked ? "!border-signal !bg-signal text-onsignal" : "text-ink/70 dark:text-white/70"
            }`}
          >
            <Heart size={15} fill={liked ? "currentColor" : "none"} /> Like{likeCount > 0 ? ` (${likeCount})` : ""}
          </button>
          <button
            onClick={() => toggleReaction("SAVE")}
            disabled={pendingReaction === "SAVE"}
            className={`glass-pill focus-ring flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition hover:scale-[1.03] disabled:opacity-60 disabled:hover:scale-100 ${
              saved ? "!border-signal !bg-signal text-onsignal" : "text-ink/70 dark:text-white/70"
            }`}
          >
            <Bookmark size={15} fill={saved ? "currentColor" : "none"} /> Save{saveCount > 0 ? ` (${saveCount})` : ""}
          </button>

          <div ref={shareRef} className="relative">
            <button
              onClick={() => {
                if (!shareOpen && shareRef.current) {
                  const rect = shareRef.current.getBoundingClientRect();
                  setMenuPos({ top: rect.bottom + 8, left: Math.max(8, rect.right - 224) });
                }
                setShareOpen((o) => !o);
              }}
              className="glass-pill focus-ring flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-ink/70 transition hover:scale-[1.03] dark:text-white/70"
            >
              <Share2 size={15} /> Share
            </button>

            {shareOpen && menuPos && createPortal(
              <div
                ref={menuRef}
                className="glass-strong z-[999] w-56 rounded-2xl p-2 shadow-2xl"
                style={{ position: "fixed", top: menuPos.top, left: menuPos.left }}
              >
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${post.title} ${shareUrl()}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ink/80 transition hover:bg-black/5 dark:text-white/80 dark:hover:bg-white/10"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#25D366] text-white">
                    <MessageCircle size={14} />
                  </span>
                  WhatsApp
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl())}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ink/80 transition hover:bg-black/5 dark:text-white/80 dark:hover:bg-white/10"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1877F2] text-sm font-bold text-white">
                    f
                  </span>
                  Facebook
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl())}&text=${encodeURIComponent(post.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ink/80 transition hover:bg-black/5 dark:text-white/80 dark:hover:bg-white/10"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black text-sm font-bold text-white">
                    X
                  </span>
                  X
                </a>
                {canNativeShare && (
                  <button
                    onClick={async () => {
                      try {
                        await navigator.share({ title: post.title, url: shareUrl() });
                        setShareOpen(false);
                      } catch {
                        // user cancelled the native sheet
                      }
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-ink/80 transition hover:bg-black/5 dark:text-white/80 dark:hover:bg-white/10"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/10 dark:bg-white/10">
                      <Share2 size={14} />
                    </span>
                    More (Instagram, etc.)
                  </button>
                )}
                <button
                  onClick={copyLink}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-ink/80 transition hover:bg-black/5 dark:text-white/80 dark:hover:bg-white/10"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/10 dark:bg-white/10">
                    <Link2 size={14} />
                  </span>
                  {copied ? "Copied!" : "Copy link"}
                </button>
              </div>,
              document.body
            )}
          </div>
        </div>
      </div>

      </div>

      {/* Photo */}
      <figure className="mx-4 mt-8 md:mx-8">
        <div className="relative mx-auto aspect-video max-w-[72rem] overflow-hidden rounded-[1.75rem] bg-ink/5 dark:bg-white/5">
          <Image src={post.image} alt="" fill priority className="object-cover" sizes="(max-width: 1200px) 100vw, 1150px" />
        </div>
      </figure>

      {/* Body + TOC */}
      <div className="mx-4 mt-10 grid grid-cols-1 gap-10 md:mx-8 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)_240px]">
        {!prefs.focus && (
          <aside className="hidden lg:block">
            <div className="sticky top-28 border-l-2 border-gold/50 pl-4">
              <p className="mb-3 font-display text-sm font-bold text-ink dark:text-white">On this page</p>
              <ul className="space-y-2 text-sm">
                {toc.map((t) => (
                  <li key={t.index}>
                    <a
                      href={`#section-${t.index}`}
                      className="focus-ring line-clamp-2 rounded text-ink/60 transition hover:text-signal dark:text-white/60"
                    >
                      {t.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        )}

        <div className="mx-auto w-full min-w-0" style={{ maxWidth: `${prefs.width}ch` }}>
          {/* break-words: a long address or word wraps instead of pushing the
              page wider than the phone screen. */}
          <div
            className={`${fontClass} ${prefs.highlightMode ? "selection:bg-signal/30" : ""} min-w-0 space-y-5 break-words text-ink/85 dark:text-white/80`}
            style={{ fontSize: prefs.fontSize, lineHeight: prefs.lineHeight }}
          >
            {blocks.map((b, i) => (
              <Fragment key={i}>
                <Block block={b} id={`section-${i}`} />
                {/* One ad partway through longer pieces only — never right under the
                    headline or next to the Like/Save buttons. */}
                {i === adAfter && !prefs.focus && <AdSlot slot={AD_SLOTS.inArticle} format="fluid" layout="in-article" minHeight={200} />}
              </Fragment>
            ))}
          </div>

          {!prefs.focus && <AdSlot slot={AD_SLOTS.endArticle} />}

          {/* AI-suggested further reading (replaces static references) */}
          <FurtherReading title={post.title} body={post.body} />

          {/* Tags */}
          <div className="mt-6 flex flex-wrap gap-2">
            {post.tags.map((t) => (
              <span
                key={t}
                className="glass-pill px-3 py-1 text-xs font-medium text-ink/60 dark:text-white/60"
              >
                #{t}
              </span>
            ))}
          </div>

          {/* Prev / Next */}
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {prev && (
              <Link
                href={postHref(prev)}
                target="_blank"
                rel="noopener noreferrer"
                className="glass focus-ring group flex items-center gap-2 rounded-glass p-4"
              >
                <ChevronLeft size={18} className="text-signal" />
                <div>
                  <p className="text-xs font-semibold text-ink/50 dark:text-white/45">Previous</p>
                  <p className="headline line-clamp-2 text-[0.95rem] text-ink dark:text-white">
                    {prev.title}
                  </p>
                </div>
              </Link>
            )}
            {next && (
              <Link
                href={postHref(next)}
                target="_blank"
                rel="noopener noreferrer"
                className="glass focus-ring group flex items-center justify-end gap-2 rounded-glass p-4 text-right"
              >
                <div>
                  <p className="text-xs font-semibold text-ink/50 dark:text-white/45">Next</p>
                  <p className="headline line-clamp-2 text-[0.95rem] text-ink dark:text-white">
                    {next.title}
                  </p>
                </div>
                <ChevronRight size={18} className="text-signal" />
              </Link>
            )}
          </div>

          {/* Comments */}
          {!prefs.focus && (
            <div className="mt-10">
              <Comments type={post.type as "news" | "article"} slug={post.slug} initial={initialComments} myVotes={myVotes} />
            </div>
          )}
        </div>
      </div>

      {/* Related */}
      {!prefs.focus && related.length > 0 && (
        <section className="mx-4 mt-16 mb-16 md:mx-8">
          <SectionHeading title={post.type === "news" ? "More news like this" : "More articles like this"} />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
