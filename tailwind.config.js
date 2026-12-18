/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#2f5d3a",
        secondary: "#1e3526",
        accent: "#c08d2b",
        magical: "#9b59b6",
        background: "#0a0f0d",
        card: "#1a1f1d",
        text: "#f1f4f2",
      },
    },
  },
  plugins: [],
};
