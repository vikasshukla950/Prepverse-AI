/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        slate: {
          50: '#f4f6fb', 100: '#e7ecf6', 200: '#d4ddec', 300: '#b9c6da',
          400: '#98a8c0', 500: '#72839e', 600: '#50617b', 700: '#35435c',
          800: '#263248', 900: '#171f30', 950: '#0d1320',
        },
        indigo: {
          50: '#f1efff', 100: '#e4dfff', 200: '#cbc1ff', 300: '#b7aaff',
          400: '#a294ff', 500: '#8270f5', 600: '#6855df', 700: '#5542c3',
          800: '#45339c', 900: '#342775', 950: '#221a50',
        },
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          900: '#312e81',
        },
        ai: {
          cyan: '#06b6d4',
          violet: '#8b5cf6',
          emerald: '#10b981',
          amber: '#f59e0b'
        }
      },
    },
  },
  plugins: [],
};
