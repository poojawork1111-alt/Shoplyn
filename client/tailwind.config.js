/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#F45B18',
          hover: '#D9480F',
          soft: '#FCE8DC',
        },
        brand: {
          black: '#171717',
          gray: '#303030',
          cream: '#FFF8F3',
          peach: '#FCE8DC',
          light: '#F5F5F5',
          border: '#E8E5E2',
          muted: '#777777',
          amber: '#D97706',
          red: '#DC2626',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        container: '1440px',
      },
      boxShadow: {
        card: '0 2px 12px rgba(23, 23, 23, 0.04)',
        'card-hover': '0 14px 32px rgba(23, 23, 23, 0.08)',
        drawer: '0 20px 50px rgba(23, 23, 23, 0.16)',
      },
    },
  },
  plugins: [],
};
