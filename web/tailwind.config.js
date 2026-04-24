/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ah: { DEFAULT: '#0072CE', dark: '#004F9E', light: '#E8F0FB' },
        jumbo: { DEFAULT: '#F5C400', dark: '#D4A900', light: '#FEF8E1' },
      },
    },
  },
  plugins: [],
}
