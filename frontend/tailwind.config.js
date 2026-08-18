/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#FAF7F2',
        surface: '#FFFFFF',
        ink: '#262220',
        'ink-soft': '#8A8478',
        purple: { DEFAULT: '#6C4FE0', dark: '#5A3FC7', soft: '#EFEAFC' },
        mint: { DEFAULT: '#2FB87F', soft: '#E4F7EE' },
        orange: { DEFAULT: '#F0963C', soft: '#FDEEDD' },
        blue: { DEFAULT: '#3E7BFA', soft: '#E9F0FF' },
        coral: { DEFAULT: '#E85C5C', soft: '#FCEAEA' },
        line: '#EAE5DC',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '10px',
        lg: '14px',
        xl: '18px',
      },
    },
  },
  plugins: [],
};
