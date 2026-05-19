/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        fleet: {
          bg: "#060d1a",
          surface: "#0a1628",
          card: "#0f1f35",
          border: "#1a3050",
          accent: "#3b82f6",
          active: "#10b981",
          alert: "#ef4444",
          warning: "#f59e0b",
          manual: "#a855f7",
          charging: "#06b6d4",
          idle: "#6b7280",
          text: "#e2e8f0",
          muted: "#64748b",
          cleaning: "#f97316",
        },
      },
      fontFamily: { mono: ["JetBrains Mono", "Fira Code", "monospace"] },
    },
  },
  plugins: [],
};
