import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#14171F", // main background
          panel: "#1C212C", // panel background
          rail: "#181C25", // rail background
          line: "#2A303D", // hairline dividers
        },
        parchment: "#C9BA9B", // basemap paper tone
        brass: {
          DEFAULT: "#B8933F",
          bright: "#D4AF5C",
          dim: "#8A6E30",
        },
        confidence: {
          high: "#5C8A5C",
          moderate: "#C9A227",
          low: "#A64B3C",
        },
        ivory: "#EDEAE2",
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "serif"],
        body: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      backgroundImage: {
        "thread-fade": "linear-gradient(90deg, rgba(184,147,63,0) 0%, rgba(184,147,63,0.6) 50%, rgba(184,147,63,0) 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
