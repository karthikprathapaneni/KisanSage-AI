/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        },
        sage: {
          50: '#f4f7f4',
          100: '#e5ece5',
          200: '#cddbc9',
          300: '#a7c1a2',
          400: '#7fa377',
          500: '#618559',
          600: '#4b6b44',
          700: '#3c5437',
          800: '#32452e',
          900: '#2b3a27',
        },
        cream: {
          50: '#fdfbf7',
          100: '#f8f6f0',
          200: '#f0ece1',
          300: '#e3dcce',
          400: '#c5bbae',
        },
        earth: {
          50: '#faf6f0',
          100: '#f3eadf',
          200: '#e6d3bd',
          500: '#b47c48',
          700: '#815328',
          800: '#674121',
          900: '#52341b',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
