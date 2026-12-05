/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#eef0e9',
          900: '#f7f8f3',
          850: '#e4e8df',
          800: '#d9ded4',
          700: '#cbd3c7',
        },
        royal: {
          300: '#f6b86d',
          400: '#ed963e',
          500: '#df7727',
          600: '#c85b1c',
          700: '#a94619',
        },
        electric: {
          300: '#ffc86b',
          400: '#f3a43b',
          500: '#e88925',
          600: '#c86b1a',
        },
        cyan: {
          glow: '#b5c9ad',
        },
        violet2: {
          300: '#91a783',
          400: '#718c68',
          500: '#58754f',
        },
        mist: {
          100: '#272a24',
          200: '#40443b',
          300: '#5d6256',
          400: '#788074',
          500: '#98a096',
        },
        success: { 400: '#4f9663', 500: '#3e7d50' },
        warning: { 400: '#d99a2b', 500: '#bd7f13' },
        danger: { 400: '#c65a54', 500: '#ae403e' },
      },
      fontFamily: {
        display: ['Sora', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 18px 45px rgba(74, 77, 66, 0.14), 0 2px 8px rgba(74, 77, 66, 0.08)',
        'glass-lg': '0 28px 70px rgba(74, 77, 66, 0.19), 0 4px 12px rgba(74, 77, 66, 0.08)',
        glow: '0 10px 30px rgba(224, 119, 39, 0.25)',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0) scale(1)' },
          '50%': { transform: 'translateY(-14px) scale(1.02)' },
        },
        drift: {
          '0%, 100%': { transform: 'translate(0, 0)' },
          '33%': { transform: 'translate(40px, -30px)' },
          '66%': { transform: 'translate(-30px, 20px)' },
        },
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(18px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'float-slow': 'floatSlow 9s ease-in-out infinite',
        drift: 'drift 26s ease-in-out infinite',
        'drift-slow': 'drift 38s ease-in-out infinite reverse',
        'fade-up': 'fadeUp 0.55s ease both',
        shimmer: 'shimmer 2.6s linear infinite',
      },
    },
  },
  plugins: [],
};
