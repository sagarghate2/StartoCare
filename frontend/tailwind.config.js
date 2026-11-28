/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#18332d",
        muted: "#6d817b",
        forest: "#176b57",
        mint: "#eaf5f0",
        canvas: "#f5faf8",
        line: "#e3ece8",
        coral: "#e89172",
      },
      boxShadow: {
        soft: "0 16px 48px rgba(27, 68, 57, .08)",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
