/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        primary: {
          50: "#E6EEF8",
          100: "#C0D4F0",
          200: "#96B6E8",
          300: "#6C98E0",
          400: "#4D82DA",
          500: "#3E92CC",
          600: "#1A3A7A",
          700: "#0F2C5F",
          800: "#0A2463",
          900: "#051744",
        },
        secondary: {
          50: "#E0F7FA",
          100: "#B3EBF2",
          200: "#80DEEA",
          300: "#4DD0E1",
          400: "#26C6DA",
          500: "#00BCD4",
          600: "#00ACC1",
          700: "#0097A7",
          800: "#00838F",
          900: "#006064",
        },
        warning: {
          normal: "#2ECC71",
          attention: "#F1C40F",
          warning: "#E67E22",
          danger: "#E74C3C",
        },
        dark: {
          50: "#F0F4F8",
          100: "#D9E2EC",
          200: "#BCCCDC",
          300: "#9FB3C8",
          400: "#829AB1",
          500: "#627D98",
          600: "#486581",
          700: "#334E68",
          800: "#1B263B",
          900: "#0D1B2A",
          950: "#0A1929",
        },
      },
      fontFamily: {
        sans: ["PingFang SC", "Microsoft YaHei", "sans-serif"],
        display: ["Noto Sans SC", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      backgroundImage: {
        "gradient-dark": "linear-gradient(135deg, #0D1B2A 0%, #1B263B 100%)",
        "gradient-primary": "linear-gradient(135deg, #0A2463 0%, #3E92CC 100%)",
        "gradient-glow": "radial-gradient(circle at 50% 0%, rgba(62, 146, 204, 0.15) 0%, transparent 60%)",
      },
      boxShadow: {
        "glow-primary": "0 0 20px rgba(62, 146, 204, 0.3)",
        "glow-danger": "0 0 20px rgba(231, 76, 60, 0.4)",
        "glow-success": "0 0 20px rgba(46, 204, 113, 0.3)",
        "card-dark": "0 4px 20px rgba(0, 0, 0, 0.3)",
        "card-hover": "0 8px 30px rgba(0, 0, 0, 0.4)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float": "float 6s ease-in-out infinite",
        "shimmer": "shimmer 2s linear infinite",
        "slide-up": "slideUp 0.5s ease-out",
        "fade-in": "fadeIn 0.3s ease-out",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};
