/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#171717',
        secondary: '#404040',
        accent: '#BE4A34',
        surface: '#FBF8F2',
        muted: '#6B6558',
      },
      fontFamily: {
        display: ['"Baloo 2"', 'cursive'],
        body: ['"Comic Neue"', 'cursive'],
      },
    },
  },
  plugins: [],
};
