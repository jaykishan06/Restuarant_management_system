/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        pos: {
          950: '#0c0d10', // Deepest background (matte charcoal)
          900: '#13151b', // Sidebars, navbars, modal backgrounds
          850: '#191c24', // Card base surface
          800: '#20242e', // Elevated cards & button states
          750: '#272c38', // Hover states
          700: '#2f3543', // 1px crisp borders
          600: '#404859', // Active borders / subtle dividers
          400: '#8a94a6', // Secondary text / metadata
          300: '#c5cdd9', // Primary body text
          100: '#f1f4f9', // High contrast white
        },
        brand: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#e55a1b', // Authentic warm terracotta copper (replaces neon orange)
          600: '#cb450a',
          700: '#a33306',
          800: '#822a08',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'pos': '0 2px 4px rgba(0, 0, 0, 0.3), 0 1px 2px rgba(0, 0, 0, 0.4)',
        'pos-lg': '0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.4)',
        'keypad': 'inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 2px 4px rgba(0, 0, 0, 0.4)',
        'keypad-active': 'inset 0 2px 4px rgba(0, 0, 0, 0.6)',
      },
    },
  },
  plugins: [],
}
