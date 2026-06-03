import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#080B14",
        panel: "rgba(255,255,255,0.06)",
        stroke: "rgba(255,255,255,0.14)",
        violet: "#7C3AED",
        magenta: "#EC4899",
        cyan: "#22D3EE",
        emerald: "#10B981",
        amber: "#F59E0B",
        slate: "#94A3B8",
        coral: "#EC4899",
        saffron: "#F59E0B",
        mint: "#10B981",
        aqua: "#22D3EE",
        iris: "#7C3AED"
      },
      boxShadow: {
        glow: "0 24px 90px rgba(124, 58, 237, 0.28)",
        card: "0 22px 70px rgba(0, 0, 0, 0.46)"
      },
      backdropBlur: {
        xs: "2px"
      }
    }
  },
  plugins: []
};

export default config;
