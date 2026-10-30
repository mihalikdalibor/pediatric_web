import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: { "2xl": "1320px" },
    },
    extend: {
      screens: {
        xs: "440px",
      },
      fontFamily: {
        heading: ["Nunito", "ui-sans-serif", "system-ui", "sans-serif"],
        body: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        // Brand — derived from the original palette, refined.
        brand: {
          50: "#F4FCE2",
          100: "#EAF9CC",
          200: "#DBF2A6",
          300: "#C2E86E",
          400: "#A3DB2E", // lime
          500: "#7BC91E",
          600: "#66C41C", // signature green
          700: "#4F9D14",
          800: "#3E7A11",
          900: "#2C5A0E",
        },
        coral: {
          DEFAULT: "#F97316",
          light: "#FFF3E8",
          dark: "#EA6A0A",
        },
        gold: {
          DEFAULT: "#FBBF24",
          light: "#FCD34D",
          soft: "#FDE68A",
        },
        sky: {
          DEFAULT: "#5EC8E8",
          soft: "#CFEFF9",
        },
        ink: {
          DEFAULT: "#1E2A0F",
          light: "#516233",
          muted: "#86946A",
        },
        cream: "#FAFAF5",
        mint: "#F0FCD9",
        mist: "#E8FAC8",
        line: "#E2EFC4",
      },
      boxShadow: {
        soft: "0 2px 12px rgba(30,42,15,0.06)",
        card: "0 6px 30px rgba(30,42,15,0.08), 0 1px 4px rgba(30,42,15,0.04)",
        hover: "0 18px 50px rgba(30,42,15,0.14), 0 4px 12px rgba(30,42,15,0.06)",
        glow: "0 0 40px rgba(163,219,46,0.40)",
        coral: "0 8px 30px rgba(249,115,22,0.34)",
        brand: "0 10px 34px rgba(102,196,28,0.34)",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.75rem",
      },
      transitionTimingFunction: {
        spring: "cubic-bezier(0.34,1.56,0.64,1)",
        smooth: "cubic-bezier(0.22,1,0.36,1)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(26px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "float-y": {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-16px)" },
        },
        "float-soft": {
          "0%,100%": { transform: "translateY(0) rotate(0deg)" },
          "33%": { transform: "translateY(-12px) rotate(2deg)" },
          "66%": { transform: "translateY(6px) rotate(-2deg)" },
        },
        "blob": {
          "0%,100%": { transform: "translate(0,0) scale(1)" },
          "33%": { transform: "translate(28px,-38px) scale(1.1)" },
          "66%": { transform: "translate(-22px,18px) scale(0.92)" },
        },
        "spin-slow": {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
        "shimmer": {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "heartbeat": {
          "0%,100%": { transform: "scale(1)" },
          "14%": { transform: "scale(1.16)" },
          "28%": { transform: "scale(1)" },
          "42%": { transform: "scale(1.09)" },
          "56%": { transform: "scale(1)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.9)", opacity: "0.7" },
          "80%,100%": { transform: "scale(1.7)", opacity: "0" },
        },
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s var(--ease-smooth) forwards",
        "float-y": "float-y 7s ease-in-out infinite",
        "float-soft": "float-soft 9s ease-in-out infinite",
        "blob": "blob 22s ease-in-out infinite",
        "spin-slow": "spin-slow 26s linear infinite",
        "shimmer": "shimmer 3s linear infinite",
        "heartbeat": "heartbeat 2.6s ease-in-out infinite",
        "pulse-ring": "pulse-ring 2.4s ease-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
