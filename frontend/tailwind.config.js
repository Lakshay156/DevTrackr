/** @type {import('tailwindcss').Config} */
export default {
  // Tell Tailwind which files to scan for class names
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      // Custom fonts
      fontFamily: {
        sans: ['"Space Grotesk"', 'sans-serif'],
        display: ['"Syne"', 'sans-serif'],
        mono: ['monospace'],
      },
      // Custom colors
      colors: {
        brand: {
          DEFAULT: '#7c6af7',
          light: '#a99af8',
          bg: '#0a0a0f',
          card: '#0d0d14',
        },
      },
    },
  },
  plugins: [],
};
