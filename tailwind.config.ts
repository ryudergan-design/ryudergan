import type { Config } from "tailwindcss"

const config: Config = {
  darkMode: "class",
  content: [
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
        chart: {
          "1": "var(--chart-1)",
          "2": "var(--chart-2)",
          "3": "var(--chart-3)",
          "4": "var(--chart-4)",
          "5": "var(--chart-5)",
        },
        sidebar: {
          DEFAULT: "var(--sidebar-background)",
          foreground: "var(--sidebar-foreground)",
          primary: "var(--sidebar-primary)",
          "primary-foreground": "var(--sidebar-primary-foreground)",
          accent: "var(--sidebar-accent)",
          "accent-foreground": "var(--sidebar-accent-foreground)",
          border: "var(--sidebar-border)",
          ring: "var(--sidebar-ring)",
        },
        teal: {
          DEFAULT: "var(--teal)",
          dim: "var(--teal-dim)",
          ghost: "var(--teal-ghost)",
          border: "var(--teal-border)",
          glow: "var(--teal-glow)",
        },
        semantic: {
          positive: "var(--positive)",
          negative: "var(--destructive)",
          warning: "var(--warning)",
          info: "var(--info)",
          purple: "var(--purple)",
        },
        metal: {
          white: "#E8F4FF",
          silverSoft: "#E8F4FF",
          silver: "#03DDDD",
          silverDim: "rgba(232,244,255,0.55)",
        },
        surface: {
          base: "#020F1A",
          DEFAULT: "#031824",
          alt: "#041F2E",
          raise: "#052840",
          overlay: "#052840",
          hover: "#063250",
          input: "#031824",
        },
      },
      fontFamily: {
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-sora)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      borderRadius: {
        sm: "4px",
        md: "8px",
        lg: "12px",
        xl: "14px",
        "2xl": "20px",
        full: "999px",
      },
      boxShadow: {
        sm: "0 1px 4px rgba(0,0,0,0.30)",
        md: "0 2px 12px rgba(0,0,0,0.35), inset 0 1px 0 rgba(200,205,214,0.05)",
        lg: "0 4px 24px rgba(0,0,0,0.50), inset 0 1px 0 rgba(200,205,214,0.07)",
        xl: "0 8px 48px rgba(0,0,0,0.60), inset 0 1px 0 rgba(200,205,214,0.08)",
        glow: "0 0 12px rgba(3,221,221,0.18)",
        focus: "0 0 0 3px rgba(3,221,221,0.07)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        fadeUp: {
          from: { opacity: "0", transform: "translateY(14px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        slideIn: {
          from: { opacity: "0", transform: "translateX(-8px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        pulse: {
          "0%,100%": { opacity: "1" },
          "50%": { opacity: "0.25" },
        },
        spin: {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
        heroIn: {
          from: { opacity: "0", transform: "translateY(28px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        spinR: {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(-360deg)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-up": "fadeUp 0.2s ease",
        "fade-in": "fadeIn 0.18s ease",
        shimmer: "shimmer 1.8s infinite",
        "slide-in": "slideIn 0.2s ease",
        "hero-in": "heroIn 1s cubic-bezier(.16,1,.3,1) forwards",
        "spin-r": "spinR 36s linear infinite",
      },
      transitionDuration: {
        fast: "120ms",
        base: "180ms",
        slow: "300ms",
      },
      zIndex: {
        base: "1",
        raised: "10",
        overlay: "20",
        sticky: "30",
        modal: "100",
        toast: "200",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}

export default config
