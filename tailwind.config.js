/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#171717',
        secondary: '#404040',
        accent: '#D4AF37',
        surface: '#FFFFFF',
        muted: '#475569',
      },
      fontFamily: {
        display: ['"Baloo 2"', 'cursive'],
        body: ['"Comic Neue"', 'cursive'],
      },
    },
  },
  plugins: [],
};
