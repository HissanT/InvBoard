import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
    "./store/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        cork: {
          50: "#faf3e2",
          100: "#f3dfb5",
          300: "#c68f45",
          500: "#8b5a2b",
          700: "#4c2f1d",
          900: "#23160f"
        },
        ink: {
          950: "#090b0f",
          900: "#11151d",
          800: "#1b202a",
          700: "#282f3a"
        }
      },
      boxShadow: {
        pin: "0 14px 35px rgba(0, 0, 0, 0.35)",
        glow: "0 0 0 1px rgba(217, 164, 65, 0.35), 0 18px 60px rgba(0, 0, 0, 0.45)"
      },
      backgroundImage: {
        "cork-board":
          "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.12) 1px, transparent 0), linear-gradient(135deg, #20150f 0%, #352116 42%, #1a1110 100%)"
      }
    }
  },
  plugins: []
};

export default config;
