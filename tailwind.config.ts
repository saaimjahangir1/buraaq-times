import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Base colours are CSS variables (space-separated RGB channels) so the
        // public site (navy and gold) and the CMS (warm) can each set their own.
        // See globals.css. Opacity modifiers like text-ink/60 keep working.
        paper: "rgb(var(--paper) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        void: "rgb(var(--void) / <alpha-value>)",
        charcoal: "rgb(var(--charcoal) / <alpha-value>)",
        navy: "rgb(var(--navy) / <alpha-value>)",
        gold: "rgb(var(--gold) / <alpha-value>)",
        live: "rgb(var(--live) / <alpha-value>)",
        // Text on a solid accent fill (white on deep gold, navy on bright gold).
        onsignal: "rgb(var(--on-accent) / <alpha-value>)",
        // Shared accents
        // Accent colors are CSS variables so they can differ per theme
        // (blue in light mode, gold in dark mode) — see globals.css.
        signal: "rgb(var(--accent) / <alpha-value>)",
        cyan: "rgb(var(--accent-2) / <alpha-value>)",
        cyanDeep: "rgb(var(--accent-2-deep) / <alpha-value>)",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      backdropBlur: {
        xs: "2px",
        glass: "20px",
      },
      boxShadow: {
        glass: "0 8px 32px rgb(11 26 51 / 0.08)",
        "glass-dark": "0 8px 40px rgba(0, 0, 0, 0.5)",
        glow: "0 0 40px rgb(var(--accent) / 0.35)",
        "glow-cyan": "0 0 40px rgb(var(--accent-2) / 0.3)",
      },
      borderRadius: {
        glass: "1.75rem",
      },
      animation: {
        ticker: "ticker 32s linear infinite",
        float: "float 6s ease-in-out infinite",
        "aurora-shift": "aurora-shift 18s ease-in-out infinite",
        "pulse-glow": "pulse-glow 2.4s ease-in-out infinite",
      },
      keyframes: {
        ticker: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "aurora-shift": {
          "0%, 100%": { transform: "translate(0%, 0%) scale(1)" },
          "33%": { transform: "translate(4%, -6%) scale(1.08)" },
          "66%": { transform: "translate(-3%, 4%) scale(0.96)" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.6" },
          "50%": { opacity: "1" },
        },
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};

export default config;
