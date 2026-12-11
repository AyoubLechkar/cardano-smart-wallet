/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg:       "#080d1b",
        bgSoft:   "#0d1427",
        panel:    "#111b31",
        panel2:   "#14213b",
        line:     "rgba(154,177,220,.13)",
        text:     "#f4f7ff",
        muted:    "#9ba9c3",
        brand:    "#6b9cff",
        brandHi:  "#8ab4ff",
        mint:     "#6de3ca",
        violet:   "#a78bfa"
      },
      fontFamily: {
        sans:    ["DM Sans", "sans-serif"],
        display: ["Space Grotesk", "sans-serif"]
      }
    }
  },
  plugins: []
};