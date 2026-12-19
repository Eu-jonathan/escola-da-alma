/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        linen: {
          DEFAULT: '#FAF7F2',
          warm: '#F5EFE6',
          card: '#FFFFFF',
        },
        sage: {
          DEFAULT: '#4A665A',
          light: '#5F7E70',
          dark: '#395046',
          soft: '#E7EFEA',
          muted: '#8CA398',
        },
        terracotta: {
          DEFAULT: '#C47D64',
          light: '#D89A84',
          dark: '#AD674F',
          soft: '#F3E3DC',
          glow: '#EED6CB',
        },
        sand: {
          DEFAULT: '#EAE2D6',
          light: '#F2ECE3',
          dark: '#D8CEBF',
        },
        graphite: {
          DEFAULT: '#2F2E2C',
          muted: '#66635E',
          soft: '#8E8A83',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        editorial: '14px',
        card: '16px',
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(47, 46, 44, 0.05)',
        warm: '0 8px 28px -4px rgba(196, 125, 100, 0.12)',
        nav: '0 -4px 20px rgba(47, 46, 44, 0.06)',
      },
    },
  },
  plugins: [],
};
