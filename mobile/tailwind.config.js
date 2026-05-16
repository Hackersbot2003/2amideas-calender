/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#6366f1',
        secondary: '#8b5cf6',
        accent: '#a78bfa',
        bg: '#0a0a0f',
        card: '#12121a',
        elevated: '#1a1a2e',
        border: '#1e1e30',
      },
    },
  },
  plugins: [],
};
