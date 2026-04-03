/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"DM Serif Display"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        sans: ['"Roboto"', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'count-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        'grain': {
          '0%, 100%': { transform: 'translate(0, 0)' },
          '10%': { transform: 'translate(-2%, -3%)' },
          '30%': { transform: 'translate(2%, 3%)' },
          '50%': { transform: 'translate(-2%, 2%)' },
          '70%': { transform: 'translate(3%, -2%)' },
          '90%': { transform: 'translate(-1%, 3%)' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        'fadeIn': {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        }
      },
      animation: {
        'count-up': 'count-up 0.6s ease-out forwards',
        'grain': 'grain 8s steps(10) infinite',
        'slide-up': 'slide-up 0.5s ease-out forwards',
        'fadeIn': 'fadeIn 0.3s ease-out forwards',
      },
      colors: {
        md: {
          background: '#FFFBFE',
          'on-background': '#1C1B1F',
          surface: '#FFFBFE',
          'on-surface': '#1C1B1F',
          primary: '#6750A4',
          'on-primary': '#FFFFFF',
          secondary: '#E8DEF8',
          'secondary-container': '#E8DEF8',
          'on-secondary-container': '#1D192B',
          tertiary: '#7D5260',
          'surface-container-lowest': '#FFFFFF',
          'surface-container-low': '#E7E0EC',
          'surface-container': '#F3EDF7',
          'surface-container-high': '#ECE6F0',
          'surface-container-highest': '#E6E0E9',
          outline: '#79747E',
          border: '#79747E',
          'surface-variant': '#E7E0EC',
          'on-surface-variant': '#49454F',
          error: '#B3261E',
        },
      },
    },
  },
  plugins: [],
}
