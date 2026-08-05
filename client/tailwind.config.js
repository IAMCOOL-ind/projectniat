/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        agri: {
          50: '#f2fbf5',
          100: '#e1f6e7',
          200: '#c5ebd1',
          300: '#99d9ae',
          400: '#64c084',
          500: '#3ba363',
          600: '#2b844c',
          700: '#24693f',
          800: '#215435',
          900: '#1c452d',
          950: '#0b2617',
        },
        earth: {
          50: '#faf7f2',
          100: '#f3ece0',
          200: '#e5d7c3',
          300: '#d3bb9c',
          400: '#bf9b75',
          500: '#ae8156',
          600: '#976947',
          700: '#7b513b',
          800: '#664335',
          900: '#55392f',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
