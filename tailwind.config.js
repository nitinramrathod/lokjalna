/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/ui/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: "rgb(var(--color-paper) / <alpha-value>)",
          subtle: "rgb(var(--color-paper-subtle) / <alpha-value>)",
          card: "rgb(var(--color-paper-card) / <alpha-value>)",
        },
        ink: {
          DEFAULT: "rgb(var(--color-ink) / <alpha-value>)",
          secondary: "rgb(var(--color-ink-secondary) / <alpha-value>)",
          muted: "rgb(var(--color-ink-muted) / <alpha-value>)",
          faint: "rgb(var(--color-ink-faint) / <alpha-value>)",
        },
        brand: {
          DEFAULT: "#B91C1C",
          hover: "#991B1B",
          light: "rgb(var(--color-brand-light) / <alpha-value>)",
          saffron: "#D97706",
          "saffron-light": "rgb(var(--color-saffron-light) / <alpha-value>)",
        },
        rule: {
          DEFAULT: "rgb(var(--color-rule) / <alpha-value>)",
          strong: "rgb(var(--color-ink) / <alpha-value>)",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "var(--font-devanagari)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "var(--font-devanagari)", "Georgia", "serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
      boxShadow: {
        editorial: "0 1px 3px rgba(17, 24, 39, 0.08), 0 1px 2px rgba(17, 24, 39, 0.04)",
        "editorial-md": "0 8px 24px rgba(17, 24, 39, 0.12)",
      },
    },
  },
  plugins: [],
};
