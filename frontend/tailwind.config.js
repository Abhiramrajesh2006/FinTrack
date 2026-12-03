/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#142B45',
          50: '#EEF3F8',
          100: '#D7E2EE',
          600: '#1D3E63',
          700: '#142B45',
          800: '#0F2136',
          900: '#0A1726',
        },
        emerald: {
          DEFAULT: '#16A779',
          50: '#ECFDF7',
          100: '#D1FAE9',
          500: '#16A779',
          600: '#128E67',
          700: '#0E7353',
        },
        surface: {
          bg: '#F6F8FA',
          card: '#FFFFFF',
          border: '#E5EAF0',
        },
        slate: {
          text: '#253449',
          muted: '#64748B',
        },
        warning: {
          DEFAULT: '#D97706',
          soft: '#FEF3C7',
          border: '#FCD34D',
        },
        danger: {
          DEFAULT: '#DC2626',
          soft: '#FEE2E2',
          border: '#FCA5A5',
        },
      },
      fontFamily: {
        sans: ['Manrope', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(20, 43, 69, 0.05), 0 1px 2px rgba(20, 43, 69, 0.03)',
        'card-hover': '0 10px 25px -5px rgba(20, 43, 69, 0.08), 0 4px 10px -2px rgba(20, 43, 69, 0.04)',
      },
    },
  },
  plugins: [],
};
