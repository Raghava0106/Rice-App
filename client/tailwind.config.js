/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paddy: {
          50: "#f4f8ec",
          100: "#e5efd2",
          400: "#8fbf3f",
          600: "#5c8a26",
          700: "#476b1e",
          800: "#3a561b",
        },
        wheat: "#f6efe0",
      },
    },
  },
  plugins: [],
};
