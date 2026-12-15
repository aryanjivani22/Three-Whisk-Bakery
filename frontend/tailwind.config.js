/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#fffaf4', ink: '#29221e', cocoa: '#76513e', rose: '#e9b9a7', sage: '#78846b',
      },
      fontFamily: { display: ['Georgia', 'serif'], sans: ['system-ui', 'sans-serif'] },
      boxShadow: { soft: '0 20px 55px rgba(67, 45, 32, .09)' },
    },
  },
  plugins: [],
};
