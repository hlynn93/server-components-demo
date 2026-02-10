/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      colors: {
        banking: {
          bg: "#0f172a",
          card: "#1e293b",
          border: "#334155",
          accent: "#38bdf8",
          positive: "#4ade80",
          negative: "#f87171",
          muted: "#94a3b8",
          text: "#f1f5f9",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
