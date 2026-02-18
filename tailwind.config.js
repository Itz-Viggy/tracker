/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        lavender: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
        },
        sage: {
          50: '#f6f7f6',
          100: '#e3e7e3',
          200: '#c7d0c7',
          300: '#a3b0a3',
          400: '#7d8d7d',
          500: '#627162',
          600: '#4d584d',
          700: '#404840',
          800: '#363c36',
          900: '#2e332e',
        },
        warm: {
          white: '#fefefe',
          gray: '#f5f5f5',
        }
      },
    },
  },
  plugins: [],
  darkMode: 'class',
}
