/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        gold: {
          100: '#FDF7E7',
          200: '#F8E7B5',
          300: '#F0D17E',
          400: '#E4B849',
          500: '#C99726',
          600: '#A37517',
        },
        obsidian: '#0B0D10',
        surface: '#13161C',
        surfaceLight: '#1B2028',
      },
      fontFamily: {
        serif: ['Cinzel', 'Playfair Display', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        gold: '0 0 25px -5px rgba(228, 184, 73, 0.25)',
        goldGlow: '0 0 45px rgba(228, 184, 73, 0.35)',
      },
    },
  },
  plugins: [],
};
