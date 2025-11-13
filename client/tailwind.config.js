/** @type {import("tailwindcss").Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#047857",
          dark: "#065f46",
          light: "#a7f3d0",
        },
        secondary: "#0ea5e9",
        surface: "#ecfdf5",
        slate: {
          300: "#1f1f1f",
          500: "#141414",
          600: "#101010",
          700: "#0c0c0c",
          900: "#000000",
        },
      },
    },
  },
  plugins: [],
};
