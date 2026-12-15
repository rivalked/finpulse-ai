import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#eef3fb",
          100: "#d9e3f5",
          200: "#b3c7eb",
          300: "#7f9fd9",
          400: "#4f76c2",
          500: "#2f56a6",
          600: "#1f4287",
          700: "#18336b",
          800: "#122650",
          900: "#0b1a38",
          950: "#071127",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(11,26,56,0.04), 0 4px 16px rgba(11,26,56,0.06)",
      },
    },
  },
  plugins: [],
};
export default config;
