"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Mail, CheckCircle2, Loader2 } from "lucide-react";

const NewsGlobe = dynamic(() => import("./NewsGlobe"), { ssr: false });

export default function Newsletter() {
  const [email, setEmail] = useState("");
  // Honeypot — hidden from people, often filled in by spam bots.
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [devLink, setDevLink] = useState<string | null>(null);

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setError(null);
    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, website }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Couldn't sign you up. Please try again.");
      setMessage(data.message || "Check your inbox to confirm.");
      setDevLink(data.devLink || null);
      setStatus("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't sign you up. Please try again.");
      setStatus("idle");
    }
  };

  return (
    <section className="relative isolate overflow-hidden rounded-[2rem] bg-navy text-white shadow-[0_40px_80px_-40px_rgb(var(--void)/0.6)] ring-1 ring-white/10">
      {/* Warm light from the globe side */}
      <div aria-hidden="true" className="absolute -right-24 top-1/2 -z-10 h-[34rem] w-[34rem] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(242_181_58/0.22),transparent_65%)]" />
      <div className="grid items-center lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="p-7 sm:p-10 lg:p-14">
          <p className="flex items-center gap-2 font-display text-sm font-bold text-gold">
            <Mail size={16} aria-hidden="true" /> The morning briefing
          </p>
          <h2 className="headline mt-3 text-[1.85rem] leading-tight text-white sm:text-4xl">
            Pakistan and the world, in your inbox by breakfast
          </h2>
          <p className="mt-3 max-w-md text-[0.95rem] leading-relaxed text-white/70">
            One email each morning we publish, with the stories that matter. Confirm once, unsubscribe any time.
          </p>
          <div className="mt-6 max-w-md">
            {status === "done" ? (
              <div className="mt-6" role="status">
                <p className="flex items-center gap-2 font-medium text-gold">
                  <CheckCircle2 size={18} className="shrink-0" /> {message}
                </p>
                <p className="mt-1 text-xs text-white/55">
                  Can&apos;t find it? Check your spam or promotions folder.
                </p>
                {devLink && (
                  <p className="mt-3 break-all rounded-xl bg-white/5 p-3 text-left text-xs text-white/60">
                    Dev mode (no SMTP configured):{" "}
                    <a href={devLink} className="text-gold underline">
                      {devLink}
                    </a>
                  </p>
                )}
              </div>
            ) : (
              <form onSubmit={subscribe} className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  style={{ position: "absolute", left: "-10000px", width: 1, height: 1, opacity: 0 }}
                />
                <input
                  required
                  type="email"
                  aria-label="Email address"
                  autoComplete="email"
                  disabled={status === "sending"}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="flex-1 rounded-full border border-white/15 bg-white/[0.07] px-5 py-3 text-[0.95rem] text-white outline-none transition placeholder:text-white/40 focus:border-gold focus:ring-2 focus:ring-gold/30"
                />
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="lg-droplet focus-ring flex items-center justify-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-bold text-ink transition hover:brightness-105 disabled:opacity-60"
                >
                  {status === "sending" && <Loader2 size={15} className="animate-spin" />}
                  Subscribe
                </button>
              </form>
            )}
            {error && (
              <p role="alert" className="mt-3 text-sm text-[#FF8A95]">
                {error}
              </p>
            )}
          </div>
        </div>
        <div className="relative h-[300px] sm:h-[360px] lg:h-[440px]" aria-hidden="true">
          <GlobeSlot />
        </div>
      </div>
    </section>
  );
}

/** Loads the 3D globe only when it scrolls into view, and never with "reduce motion". */
function GlobeSlot() {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !ref.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="absolute inset-0">
      {/* Still picture until (or instead of) the 3D globe */}
      <div
        className={`absolute left-1/2 top-1/2 aspect-square h-[70%] max-h-[330px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(rgb(242_181_58/0.5)_1px,transparent_1.5px),radial-gradient(circle_at_35%_30%,#173264,#0A1A38_70%)] bg-[length:9px_9px,100%_100%] shadow-[0_0_80px_rgb(242_181_58/0.15)] transition-opacity dark:bg-[radial-gradient(rgb(242_181_58/0.5)_1px,transparent_1.5px),radial-gradient(circle_at_35%_30%,#2A2A2D,#121213_70%)] duration-700 ${show ? "opacity-0" : "opacity-100"}`}
      />
      {show ? (
        <div className="absolute inset-0 animate-[globe-in_1s_ease-out_both]">
          <NewsGlobe />
        </div>
      ) : null}
    </div>
  );
}
