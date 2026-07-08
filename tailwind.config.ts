import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      colors: {
        paper: "rgb(var(--color-paper) / <alpha-value>)",
        ink: "rgb(var(--color-ink) / <alpha-value>)",
        steel: "rgb(var(--color-steel) / <alpha-value>)",
        brass: "rgb(var(--color-brass) / <alpha-value>)",
        rule: "rgb(var(--color-rule) / <alpha-value>)",
        panel: "rgb(var(--color-panel) / <alpha-value>)",
        good: "rgb(var(--color-good) / <alpha-value>)",
        warn: "rgb(var(--color-warn) / <alpha-value>)",
        bad: "rgb(var(--color-bad) / <alpha-value>)",
      },
      boxShadow: {
        page: "0 1px 3px rgba(0,0,0,.08), 0 12px 32px rgba(0,0,0,.08)",
      },
    },
  },
  plugins: [],
};

export default config;
