/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ns: {
          orange: "#EA580C",
          orangeDark: "#C2410C",
          orangeLight: "#FFF7ED",
          orangeMid: "#FED7AA",
          text: "#1C1917",
          textMuted: "#78716C",
          subtle: "#A8A29E",
          bgAlt: "#FAFAF9",
          border: "#E7E5E4",
          green: "#16A34A",
          red: "#DC2626",
          yellow: "#CA8A04",
        },
      },
      fontFamily: {
        display: ["Sora", "sans-serif"],
        body: ["DM Sans", "sans-serif"],
      },
      boxShadow: {
        glow: "0 10px 35px rgba(234,88,12,0.2)",
        soft: "0 8px 30px rgba(28,25,23,0.08)",
      },
      animation: {
        floaty: "floaty 6s ease-in-out infinite",
        pulseGlow: "pulseGlow 3s ease-in-out infinite",
      },
      keyframes: {
        floaty: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 0 rgba(234,88,12,0.25)" },
          "50%": { boxShadow: "0 0 24px rgba(234,88,12,0.35)" },
        },
      },
    },
  },
  plugins: [],
};
