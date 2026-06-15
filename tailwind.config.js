/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Premium yoga studio palette — warm, natural, grounded
        ivory: {
          50: "#FBF8F3",
          100: "#F6F1E7",
          200: "#EDE4D1",
        },
        sand: {
          50: "#F5EFE3",
          100: "#EBE2D0",
          200: "#D9CBB1",
          300: "#C3B091",
        },
        sage: {
          50: "#EEF0E8",
          100: "#DDE2D0",
          200: "#BAC4A4",
          300: "#94A37A",
          400: "#74855C",
          500: "#5A6A47",
          600: "#475436",
          700: "#384329",
        },
        clay: {
          50: "#F7EBE3",
          100: "#EDD6C4",
          200: "#D9A989",
          300: "#C18465",
          400: "#A66749",
          500: "#8A5238",
        },
        stone: {
          50: "#F4F1EC",
          100: "#E8E2D8",
          200: "#CDC2B0",
          300: "#A89A82",
          400: "#7E725D",
          500: "#5C5240",
          600: "#3F3829",
        },
        ink: {
          DEFAULT: "#1F1B16",
          soft: "#2D2822",
          muted: "#5C5240",
          subtle: "#857A66",
        },
      },
      fontFamily: {
        serif: ["'Cormorant Garamond'", "Georgia", "serif"],
        sans: ["'Inter'", "system-ui", "sans-serif"],
        display: ["'Fraunces'", "Georgia", "serif"],
      },
      letterSpacing: {
        wider2: "0.18em",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(31,27,22,0.04), 0 4px 16px rgba(31,27,22,0.06)",
        card: "0 2px 4px rgba(31,27,22,0.04), 0 12px 32px rgba(31,27,22,0.08)",
        deep: "0 6px 18px rgba(31,27,22,0.10), 0 30px 60px rgba(31,27,22,0.12)",
      },
      backgroundImage: {
        "grain": "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.6  0 0 0 0 0.55  0 0 0 0 0.45  0 0 0 0.18 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        breathe: {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.04)" },
        },
        slideIn: {
          "0%": { opacity: "0", transform: "translateX(8px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
      },
      animation: {
        fadeUp: "fadeUp 0.7s ease-out both",
        fadeIn: "fadeIn 0.5s ease-out both",
        breathe: "breathe 6s ease-in-out infinite",
        slideIn: "slideIn 0.4s ease-out both",
      },
    },
  },
  plugins: [],
};
