/** @type {import('tailwindcss').Config} */

const swatchColors = {
  "border-soft": "#EDEDED",
  ink: "#0e0e0e",
  dark: "#171717",
  "grey-50": "#CACACA",
  "grey-100": "#BABABA",
  "black-50": "#080808",
  "black-200": "#1A1A1A",
  primary: "rgb(var(--color-primary) / <alpha-value>)",
  bmw: "#1598ff",
}

module.exports = {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ...swatchColors,
      },
      fontFamily: {
        sans: ["Space Grotesk", "Segoe UI", "sans-serif"],
      },
    },
  },
  plugins: [],
}
