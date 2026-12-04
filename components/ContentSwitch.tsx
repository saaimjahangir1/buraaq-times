"use client";

import { motion } from "framer-motion";
import { ContentType } from "@/lib/types";

export default function ContentSwitch({ value, onChange }: { value: ContentType; onChange: (v: ContentType) => void }) {
  return (
    <div role="tablist" aria-label="Show news or articles" className="glass-strong lg-refract relative flex rounded-full p-1">
      {(["news", "article"] as ContentType[]).map((t) => {
        const active = value === t;
        return (
          <button
            key={t}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(t)}
            className="focus-ring relative rounded-full px-6 py-2 text-sm font-semibold transition-colors"
          >
            {active && (
              <motion.span
                layoutId="switch-pill"
                className="lg-droplet absolute inset-0 rounded-full bg-signal"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            <span className={`relative z-10 ${active ? "text-onsignal" : "text-ink/60 hover:text-ink dark:text-white/60 dark:hover:text-white"}`}>
              {t === "news" ? "News" : "Articles"}
            </span>
          </button>
        );
      })}
    </div>
  );
}
