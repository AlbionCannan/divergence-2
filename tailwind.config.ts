import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Clean Strategy palette — light, modern, map-first.
        ocean: "#B9D4E0", // map background before/behind loaded polygons
        surface: {
          DEFAULT: "#F4F6F8", // app chrome background (rarely seen — chrome floats over the map)
          card: "#FFFFFF", // floating cards/rails
          line: "#E2E7EC", // hairline dividers
        },
        ink: "#16202E", // primary text
        muted: "#6B7A8C", // secondary text / eyebrows
        accent: {
          DEFAULT: "#3A6DF0",
          soft: "#EAF0FE",
        },
        confidence: {
          high: "#3E8C8C",
          moderate: "#D1A23E",
          low: "#A64B3C",
        },
      },
      fontFamily: {
        display: ["var(--font-manrope)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
