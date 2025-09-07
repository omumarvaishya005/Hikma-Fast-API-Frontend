/** @type {import('tailwindcss').Config} */
// tailwind.config.js
export default {
  darkMode: ["class", '[data-theme="dark"]'], // allow dark mode toggle
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // adjust as needed
  ],
  theme: {
    extend: {
      colors: {
        // Map Tailwind classes to your CSS variables
        background: "rgb(var(--bg-primary) / <alpha-value>)",
        foreground: "rgb(var(--text-primary) / <alpha-value>)",
        "background-secondary": "rgb(var(--bg-secondary) / <alpha-value>)",
        "text-secondary": "rgb(var(--text-secondary) / <alpha-value>)",

        // Your custom brand colors
        primary: "rgb(var(--color-primary) / <alpha-value>)",
        secondary: "rgb(var(--color-secondary) / <alpha-value>)",
        accent: "rgb(var(--color-accent) / <alpha-value>)",
        neutral: "rgb(var(--color-neutral) / <alpha-value>)",
        "saudi-green": "rgb(var(--color-saudi-green) / <alpha-value>)",
        "saudi-white": "rgb(var(--color-saudi-white) / <alpha-value>)",
        border: '…',
      },
    },
  },
  plugins: [],
};


