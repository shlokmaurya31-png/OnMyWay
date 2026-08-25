import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: { "2xl": "1280px" },
    },
    extend: {
      colors: {
        // Stamp-purple — the signature accent. Real Indian rubber stamps
        // run purple ink, not the terracotta/orange every AI-generated
        // "warm marketplace" palette reaches for.
        brand: {
          50: "#f3eef9",
          100: "#e4d9f1",
          200: "#c9b3e3",
          300: "#a98bd1",
          400: "#8b69bc",
          500: "#6b4a9e",
          600: "#4a2e73",
          700: "#3b2460",
          800: "#2e1b4b",
          900: "#21133a",
          950: "#150b26",
        },
        // Navy fountain-pen ink — the ledger's handwriting, not neutral SaaS gray.
        ink: {
          50: "#f3f5f6",
          100: "#e4e9ec",
          200: "#c7d0d6",
          300: "#a2afb9",
          400: "#75838f",
          500: "#566473",
          600: "#46586b",
          700: "#33445a",
          800: "#24344a",
          900: "#1b2a3a",
          950: "#101b27",
        },
        // Ledger paper — pale sage, not the cliché warm cream.
        paper: {
          DEFAULT: "#f7f8f2",
          50: "#f7f8f2",
          100: "#eef0e4",
          200: "#e3e7d6",
          rule: "#cbd3c2",
        },
        // Marigold — ratings, prices, warm emphasis. Used sparingly.
        marigold: {
          100: "#f7e9cc",
          400: "#e0a73c",
          500: "#c87f0a",
          600: "#a8690a",
        },
        ledger: {
          100: "#dcebe0",
          500: "#3f7d58",
          600: "#336749",
        },
        brick: {
          100: "#f3deda",
          500: "#a23b2e",
          600: "#872f24",
        },
        sky: {
          100: "#dfe9f0",
          500: "#3c6e97",
          600: "#305a7c",
        },
        surface: "#f7f8f2",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "ui-serif", "Georgia", "serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      borderRadius: {
        xl: "0.5rem",
        "2xl": "0.625rem",
        "3xl": "0.875rem",
      },
      boxShadow: {
        card: "0 1px 0 rgba(27,42,58,0.05), 0 1px 3px rgba(27,42,58,0.06)",
        pop: "0 10px 28px -8px rgba(27,42,58,0.22)",
        stamp: "0 0 0 1px rgba(74,46,115,0.15)",
      },
      backgroundImage: {
        ledger: "repeating-linear-gradient(to bottom, transparent, transparent 27px, rgba(203,211,194,0.6) 28px)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "stamp-in": {
          "0%": { opacity: "0", transform: "scale(1.4) rotate(-14deg)" },
          "60%": { opacity: "1", transform: "scale(0.94) rotate(-8deg)" },
          "100%": { opacity: "1", transform: "scale(1) rotate(-8deg)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s ease-out both",
        "stamp-in": "stamp-in 0.4s cubic-bezier(.2,.8,.3,1.3) both",
      },
    },
  },
  plugins: [],
};

export default config;
