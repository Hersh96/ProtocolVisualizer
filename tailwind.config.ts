import type { Config } from "tailwindcss";

/**
 * Dark-mode-first design system.
 * Slate/zinc surfaces with per-protocol neon accents exposed as CSS variables
 * (see src/index.css) so a single theme switch re-colors every data line.
 */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Accent is driven by a CSS variable set per active protocol.
        accent: {
          DEFAULT: "rgb(var(--accent) / <alpha-value>)",
          soft: "rgb(var(--accent-soft) / <alpha-value>)",
        },
        surface: {
          0: "#09090b", // zinc-950
          1: "#0f1117",
          2: "#16181d",
          3: "#1d1f26",
        },
      },
      fontFamily: {
        mono: ["'JetBrains Mono'", "ui-monospace", "SFMono-Regular", "monospace"],
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        neon: "0 0 0 1px rgb(var(--accent) / 0.4), 0 0 24px -4px rgb(var(--accent) / 0.55)",
        "neon-sm": "0 0 12px -2px rgb(var(--accent) / 0.5)",
      },
      keyframes: {
        "pulse-glow": {
          "0%, 100%": { opacity: "1", filter: "drop-shadow(0 0 6px rgb(var(--accent) / 0.7))" },
          "50%": { opacity: "0.55", filter: "drop-shadow(0 0 2px rgb(var(--accent) / 0.3))" },
        },
        "dash-flow": {
          to: { strokeDashoffset: "-24" },
        },
      },
      animation: {
        "pulse-glow": "pulse-glow 1.4s ease-in-out infinite",
        "dash-flow": "dash-flow 0.6s linear infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
