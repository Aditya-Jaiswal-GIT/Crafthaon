/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          navy: '#1B3A5F',
          blue: '#2C5282',
          light: '#4299E1',
        },
        neutral: {
          gray: {
            900: '#1A202C',
            700: '#4A5568',
            500: '#718096',
            300: '#CBD5E0',
            100: '#F7FAFC',
          }
        },
        success: '#2F855A',
        warning: '#B7791F',
        error: '#C53030',
        info: '#2B6CB0',
      },
      fontFamily: {
        sans: ['"Source Sans Pro"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}


